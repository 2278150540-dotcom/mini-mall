"use server";

/**
 * 后台管理 Server Actions
 * 所有操作均需管理员权限，调用前校验 auth().role === "ADMIN"
 */
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { productSchema } from "@/lib/validations/product";
import { categorySchema } from "@/lib/validations/category";
import { revalidatePath } from "next/cache";
import { PAGE_SIZE } from "@/lib/constants";

// === 权限校验工具 ===
async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session.user as Record<string, unknown>).role !== "ADMIN") {
    throw new Error("无权限访问");
  }
  return session;
}

// === 仪表盘统计 ===

/**
 * 获取后台仪表盘汇总数据
 */
export async function getDashboardStats() {
  await requireAdmin();

  const [
    totalProducts,
    activeProducts,
    totalOrders,
    totalRevenue,
    totalUsers,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.user.count(),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true, stock: { lte: 10 } },
      take: 5,
      orderBy: { stock: "asc" },
      select: { id: true, name: true, slug: true, stock: true },
    }),
  ]);

  return {
    totalProducts,
    activeProducts,
    totalOrders,
    totalRevenue: totalRevenue._sum.total ?? 0,
    totalUsers,
    recentOrders,
    lowStockProducts,
  };
}

// === 商品管理 ===

/**
 * 后台商品列表（含已下架商品）
 */
export async function getAdminProducts(params?: {
  query?: string;
  category?: string;
  page?: number;
  pageSize?: number;
  showInactive?: boolean;
}) {
  await requireAdmin();

  const page = params?.page ?? 1;
  const pageSize = params?.pageSize ?? PAGE_SIZE;
  const query = params?.query?.trim();
  const category = params?.category;
  const showInactive = params?.showInactive ?? true;

  const where: Record<string, unknown> = {};

  if (!showInactive) {
    where.isActive = true;
  }

  if (query) {
    where.OR = [
      { name: { contains: query } },
      { description: { contains: query } },
    ];
  }

  if (category) {
    where.category = { slug: category };
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { name: true, slug: true } },
        _count: { select: { orderItems: true, cartItems: true } },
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
 * 获取单个商品详情（编辑用）
 */
export async function getAdminProductById(id: string) {
  await requireAdmin();
  return prisma.product.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true } } },
  });
}

/**
 * 新增商品
 */
export async function createProduct(formData: FormData) {
  await requireAdmin();

  const raw = Object.fromEntries(formData.entries());
  const parsed = productSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.errors.map((e) => e.message).join("；") };
  }

  const { name, description, price, stock, images, categoryId, isActive } = parsed.data;

  // 生成唯一 slug
  let slug = slugify(name);
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) {
    slug = `${slug}-${Date.now()}`;
  }

  // 处理图片：逗号或换行分隔的URL → JSON数组
  const imageList = images
    ? images
        .split(/[\n,]/)
        .map((u: string) => u.trim())
        .filter((u: string) => u.length > 0)
    : [];

  await prisma.product.create({
    data: {
      name,
      slug,
      description,
      price,
      stock,
      images: JSON.stringify(imageList),
      categoryId,
      isActive: isActive ?? true,
    },
  });

  revalidatePath("/admin/products");
  return { success: true };
}

/**
 * 更新商品
 */
export async function updateProduct(id: string, formData: FormData) {
  await requireAdmin();

  const raw = Object.fromEntries(formData.entries());
  const parsed = productSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.errors.map((e) => e.message).join("；") };
  }

  const { name, description, price, stock, images, categoryId, isActive } = parsed.data;

  // 重新生成 slug（如果名称变更）
  let slug = slugify(name);
  const existing = await prisma.product.findFirst({
    where: { slug, NOT: { id } },
  });
  if (existing) {
    slug = `${slug}-${Date.now()}`;
  }

  const imageList = images
    ? images
        .split(/[\n,]/)
        .map((u: string) => u.trim())
        .filter((u: string) => u.length > 0)
    : [];

  await prisma.product.update({
    where: { id },
    data: {
      name,
      slug,
      description,
      price,
      stock,
      images: JSON.stringify(imageList),
      categoryId,
      isActive: isActive ?? true,
    },
  });

  revalidatePath("/admin/products");
  return { success: true };
}

/**
 * 删除商品
 */
export async function deleteProduct(id: string) {
  await requireAdmin();

  // 检查是否有未完成订单关联此商品
  const activeOrders = await prisma.orderItem.count({
    where: {
      productId: id,
      order: { status: { in: ["PENDING", "CONFIRMED", "SHIPPED"] } },
    },
  });

  if (activeOrders > 0) {
    return { error: "该商品有关联的进行中订单，无法删除" };
  }

  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  return { success: true };
}

// === 订单管理 ===

/**
 * 后台订单列表
 */
export async function getAdminOrders(params?: {
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  await requireAdmin();

  const page = params?.page ?? 1;
  const pageSize = params?.pageSize ?? PAGE_SIZE;
  const status = params?.status;

  const where: Record<string, unknown> = {};
  if (status && status !== "ALL") {
    where.status = status;
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: {
          include: {
            product: { select: { name: true, slug: true, images: true } },
          },
        },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    total,
    totalPages: Math.ceil(total / pageSize),
    currentPage: page,
  };
}

/**
 * 后台订单详情
 */
export async function getAdminOrderDetail(id: string) {
  await requireAdmin();
  return prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, membershipLevel: true } },
      items: {
        include: {
          product: { select: { name: true, slug: true, images: true, price: true } },
        },
      },
    },
  });
}

/**
 * 更新订单状态
 */
export async function updateOrderStatus(id: string, status: string) {
  await requireAdmin();

  const validStatuses = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
  if (!validStatuses.includes(status)) {
    return { error: "无效的订单状态" };
  }

  await prisma.order.update({
    where: { id },
    data: { status },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  return { success: true };
}

// === 分类管理 ===

/**
 * 后台分类列表（含商品数量统计）
 */
export async function getAdminCategories() {
  await requireAdmin();
  return prisma.category.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { products: true } },
    },
  });
}

/**
 * 新增分类
 */
export async function createCategory(formData: FormData) {
  await requireAdmin();

  const raw = Object.fromEntries(formData.entries());
  const parsed = categorySchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.errors.map((e) => e.message).join("；") };
  }

  const { name, description } = parsed.data;
  let slug = slugify(name);

  // 检查 slug 唯一性
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) {
    slug = `${slug}-${Date.now()}`;
  }

  await prisma.category.create({
    data: { name, slug, description: description ?? null },
  });

  revalidatePath("/admin/categories");
  return { success: true };
}

/**
 * 更新分类
 */
export async function updateCategory(id: string, formData: FormData) {
  await requireAdmin();

  const raw = Object.fromEntries(formData.entries());
  const parsed = categorySchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.errors.map((e) => e.message).join("；") };
  }

  const { name, description } = parsed.data;
  let slug = slugify(name);

  const existing = await prisma.category.findFirst({
    where: { slug, NOT: { id } },
  });
  if (existing) {
    slug = `${slug}-${Date.now()}`;
  }

  await prisma.category.update({
    where: { id },
    data: { name, slug, description: description ?? null },
  });

  revalidatePath("/admin/categories");
  return { success: true };
}

/**
 * 删除分类
 */
export async function deleteCategory(id: string) {
  await requireAdmin();

  // 检查是否有关联商品
  const productCount = await prisma.product.count({ where: { categoryId: id } });
  if (productCount > 0) {
    return { error: `该分类下有 ${productCount} 个商品，请先删除或转移商品` };
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  return { success: true };
}
