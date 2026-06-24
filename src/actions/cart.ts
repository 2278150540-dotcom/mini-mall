"use server";

// 购物车相关 Server Actions — 仅限登录用户
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

/** 获取当前用户 ID，未登录抛出错误 */
async function getUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("请先登录");
  }
  return session.user.id;
}

/**
 * 获取当前用户的购物车（含商品详情）
 */
export async function getCart() {
  const userId = await getUserId();

  return prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        select: {
          slug: true,
          name: true,
          price: true,
          stock: true,
          images: true,
          isActive: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * 加入购物车
 * 已存在的商品自动增加数量
 */
export async function addToCart(productId: string, quantity: number = 1) {
  const userId = await getUserId();

  // 验证商品存在且可购买
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product || !product.isActive) {
    return { error: "商品不存在或已下架" };
  }

  if (product.stock < quantity) {
    return { error: "库存不足" };
  }

  // upsert：已存在则增加数量，否则创建
  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    const newQuantity = existing.quantity + quantity;
    if (newQuantity > product.stock) {
      return { error: "超出库存上限" };
    }
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { userId, productId, quantity },
    });
  }

  revalidatePath("/cart");
  return { success: true };
}

/**
 * 更新购物车商品数量
 * 数量为 0 时自动删除该条记录
 */
export async function updateQuantity(cartItemId: string, quantity: number) {
  const userId = await getUserId();

  const cartItem = await prisma.cartItem.findFirst({
    where: { id: cartItemId, userId },
    include: { product: true },
  });

  if (!cartItem) {
    return { error: "购物车记录不存在" };
  }

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: cartItemId } });
  } else {
    if (quantity > cartItem.product.stock) {
      return { error: "超出库存上限" };
    }
    await prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity },
    });
  }

  revalidatePath("/cart");
  return { success: true };
}

/**
 * 从购物车移出商品
 */
export async function removeFromCart(cartItemId: string) {
  const userId = await getUserId();

  const cartItem = await prisma.cartItem.findFirst({
    where: { id: cartItemId, userId },
  });

  if (!cartItem) {
    return { error: "购物车记录不存在" };
  }

  await prisma.cartItem.delete({ where: { id: cartItemId } });

  revalidatePath("/cart");
  return { success: true };
}

/**
 * 清空当前用户购物车
 */
export async function clearCart() {
  const userId = await getUserId();

  await prisma.cartItem.deleteMany({ where: { userId } });

  revalidatePath("/cart");
  return { success: true };
}
