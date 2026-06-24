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
 * 创建订单（状态 PENDING，需后去支付确认）
 * 1. 校验收货地址 → 2. 读取购物车 → 3. 计算金额 + 会员折扣 → 4. 创建订单 + 扣库存 + 清空购物车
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

  // 事务：创建订单（PENDING）+ 扣库存 + 清空购物车
  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        userId,
        subtotal,
        discount,
        total,
        shippingAddress: JSON.stringify(parsed.data.shippingAddress),
        status: "PENDING", // 待支付
        items: { create: orderItems },
      },
      include: { items: true },
    });

    // 扣减库存
    for (const item of cartItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // 清空购物车
    await tx.cartItem.deleteMany({ where: { userId } });

    return created;
  });

  revalidatePath("/cart");
  revalidatePath("/orders");
  return { success: true, orderId: order.id };
}

/**
 * 确认支付：PENDING → CONFIRMED + 累计消费 + 检查会员升级
 */
export async function confirmOrder(orderId: string) {
  const userId = await getUserId();

  // 获取订单并校验归属 + 状态
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId, status: "PENDING" },
  });

  if (!order) {
    return { error: "订单不存在或已支付" };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { membershipLevel: true },
  });

  const currentLevel = (user?.membershipLevel ?? "NONE") as MembershipLevel;

  // 事务：确认订单 + 累计消费
  const updatedUser = await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { status: "CONFIRMED" },
    });

    const updated = await tx.user.update({
      where: { id: userId },
      data: { totalSpent: { increment: order.total } },
      select: { totalSpent: true, membershipLevel: true },
    });

    return updated;
  });

  // 检查会员升级
  const newLevel = getMembershipLevel(updatedUser.totalSpent);
  if (newLevel !== currentLevel) {
    await prisma.user.update({
      where: { id: userId },
      data: { membershipLevel: newLevel },
    });
    revalidatePath("/orders");
    return {
      success: true,
      upgraded: true,
      oldLevel: MEMBERSHIP_CONFIG[currentLevel].label,
      newLevel: MEMBERSHIP_CONFIG[newLevel].label,
    };
  }

  revalidatePath("/orders");
  return { success: true, upgraded: false };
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
