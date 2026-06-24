"use server";

// 分类相关 Server Actions
import { prisma } from "@/lib/prisma";

/**
 * 获取所有分类（包含商品数量）
 */
export async function getCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { products: { where: { isActive: true } } },
      },
    },
  });
}
