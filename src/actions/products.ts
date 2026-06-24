"use server";

// 商品相关 Server Actions — 查询列表、详情
import { prisma } from "@/lib/prisma";
import { PAGE_SIZE } from "@/lib/constants";

/**
 * 查询商品列表，支持搜索、分类筛选和分页
 */
export async function getProducts(params?: {
  query?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = params?.page ?? 1;
  const pageSize = params?.pageSize ?? PAGE_SIZE;
  const query = params?.query?.trim();
  const category = params?.category;

  // 构建查询条件
  const where: Record<string, unknown> = {
    isActive: true,
  };

  // 按名称或描述搜索
  if (query) {
    where.OR = [
      { name: { contains: query } },
      { description: { contains: query } },
    ];
  }

  // 按分类筛选
  if (category) {
    where.category = {
      slug: category,
    };
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { name: true, slug: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    total,
    totalPages: Math.ceil(total / pageSize),
    currentPage: page,
  };
}

/**
 * 根据 slug 查询单个商品详情
 */
export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: { select: { name: true, slug: true } },
    },
  });

  if (!product || !product.isActive) {
    return null;
  }

  return product;
}

/**
 * 获取首页推荐商品（最新上架的前 8 个）
 */
export async function getFeaturedProducts() {
  return prisma.product.findMany({
    where: { isActive: true },
    take: 8,
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true, slug: true } },
    },
  });
}
