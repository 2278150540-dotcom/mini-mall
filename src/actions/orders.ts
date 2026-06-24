"use server";

// 订单相关 Server Actions — 下单、查询
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validations/order";
import {
  getMembershipLevel,
  getDiscountRate,
  MEMBERSHIP_CONFIG,
} from "@/lib/constants";
import type { MembershipLevel } from "@/lib/constants";

/** 获取当前用户 ID */
async function getUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("请先登录");
  }
  return session.user.id;
}

/**
 * 创建订单
 * 1. 读取购物车 → 2. 计算金额 + 会员折扣 → 3. 创建订单 → 4. 清空购物车 → 5. 更新会员等级
 */
export async function createOrder(formData: FormData) {
  const userId = await getUserId();

  // 校验收货地址
  const raw = {
    shippingAddress: {
      name: formData.get("name"),
      phone: formData.get("phone"),
      address: formData.get("address"),
      city: formData.get("city"),
      zipCode: formData.get("zipCode"),
    },
  };

  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  // 获取购物车
  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: true,
    },
  });

  if (cartItems.length === 0) {
    return { error: "购物车为空" };
  }

  // 检查库存
  for (const item of cartItems) {
    if (!item.product.isActive) {
      return { error: `"${item.product.name}"已下架，请先移出购物车` };
    }
    if (item.quantity > item.product.stock) {
      return { error: `"${item.product.name}"库存不足（仅剩 ${item.product.stock} 件）` };
    }
  }

  // 获取用户会员等级
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { membershipLevel: true },
  });

  const currentLevel = (user?.membershipLevel ?? "NONE") as MembershipLevel;
  const discountRate = getDiscountRate(currentLevel);

  // 计算金额
  let subtotal = 0;
  const orderItems = cartItems.map((item) => {
    const lineTotal = item.product.price * item.quantity;
    subtotal += lineTotal;
    return {
      productId: item.product.id,
      quantity: item.quantity,
      unitPrice: item.product.price, // 价格快照
    };
  });

  const discount = Math.round(subtotal * discountRate * 100) / 100;
  const total = Math.round((subtotal - discount) * 100) / 100;

  // 事务：创建订单 + 扣库存 + 清空购物车 + 确认 + 更新消费
  const [order, updatedUser] = await prisma.$transaction(async (tx) => {
    // 1. 创建订单 + OrderItems
    const created = await tx.order.create({
      data: {
        userId,
        subtotal,
        discount,
        total,
        shippingAddress: JSON.stringify(parsed.data.shippingAddress),
        status: "CONFIRMED", // 模拟支付，直接确认
        items: { create: orderItems },
      },
      include: { items: true },
    });

    // 2. 扣减库存
    for (const item of cartItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // 3. 清空购物车
    await tx.cartItem.deleteMany({ where: { userId } });

    // 4. 更新累计消费
    const user = await tx.user.update({
      where: { id: userId },
      data: { totalSpent: { increment: total } },
      select: { totalSpent: true, membershipLevel: true },
    });

    return [created, user] as const;
  });

  // 检查会员升级（在事务外，失败不影响订单）
  const newLevel = getMembershipLevel(updatedUser.totalSpent);
  if (newLevel !== currentLevel) {
    await prisma.user.update({
      where: { id: userId },
      data: { membershipLevel: newLevel },
    });
    revalidatePath("/cart");
    revalidatePath("/orders");
    return {
      success: true,
      orderId: order.id,
      upgraded: true,
      oldLevel: MEMBERSHIP_CONFIG[currentLevel].label,
      newLevel: MEMBERSHIP_CONFIG[newLevel].label,
    };
  }

  revalidatePath("/cart");
  revalidatePath("/orders");
  return { success: true, orderId: order.id, upgraded: false };
}

/**
 * 获取当前用户的所有订单
 */
export async function getOrders() {
  const userId = await getUserId();

  return prisma.order.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          product: { select: { name: true, slug: true, images: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * 获取单个订单详情（用户归属校验）
 */
export async function getOrderById(orderId: string) {
  const userId = await getUserId();

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      items: {
        include: {
          product: { select: { name: true, slug: true, images: true } },
        },
      },
    },
  });

  if (!order) {
    return null;
  }

  return order;
}
