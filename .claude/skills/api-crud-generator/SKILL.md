---
name: api-crud-generator
description: Use when creating CRUD operations for Prisma models with Next.js Server Actions — triggers include "add CRUD for [model]", "create API for [entity]", "generate CRUD", "create Server Actions for [model]"
---

# API CRUD Generator

## 概述

根据 Prisma Schema 中的模型，自动生成标准的 Next.js Server Actions CRUD 代码。生成内容包括：Zod 校验 schema、Server Actions（含权限守卫）、单元测试。

## 核心原则

- **一致性**：所有 CRUD 遵循相同的文件结构和命名模式
- **类型安全**：从 Prisma Client 推导类型，Zod 校验输入
- **安全优先**：管理员操作自动加入 `auth()` 守卫
- **TDD 驱动**：每个 action 先生成测试、再生成实现

## 生成文件清单

针对每个 Prisma 模型（如 `Product`），生成以下文件：

| 文件 | 内容 |
|------|------|
| `src/lib/validations/{model}.ts` | Zod 校验 schema（create + update） |
| `src/actions/{model}.ts` | Server Actions（list / getById / create / update / delete） |
| `tests/unit/actions/{model}.test.ts` | 单元测试（mock Prisma + auth） |

## Zod Schema 模板

```ts
// src/lib/validations/{model}.ts
import { z } from "zod";

// 从 Prisma 模型推导字段：
// - 必填字段 → z.string() / z.number() / z.boolean()
// - 可选字段 → .optional() 或 .nullable()
// - 关联外键 → z.string()（CUID）
// - 枚举 → z.nativeEnum()

export const create{Model}Schema = z.object({
  // 示例：
  name: z.string().min(1, "名称不能为空"),
  // categoryId: z.string().min(1, "分类不能为空"),
});

export const update{Model}Schema = create{Model}Schema.partial();

export type Create{Model}Input = z.infer<typeof create{Model}Schema>;
export type Update{Model}Input = z.infer<typeof update{Model}Schema>;
```

## Server Actions 模板

```ts
// src/actions/{model}.ts
"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { create{Model}Schema, update{Model}Schema } from "@/lib/validations/{model}";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";

// === 查询列表（公开或需登录） ===
export async function get{Model}s(params?: {
  page?: number;
  pageSize?: number;
}) {
  const page = params?.page ?? 1;
  const pageSize = params?.pageSize ?? 12;

  const [items, total] = await Promise.all([
    prisma.{model}.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      // include 关联表（如需要）
    }),
    prisma.{model}.count(),
  ]);

  return { items, total, totalPages: Math.ceil(total / pageSize) };
}

// === 查询单个（公开或需登录） ===
export async function get{Model}ById(id: string) {
  return prisma.{model}.findUnique({ where: { id } });
}

// === 创建（管理员） ===
export async function create{Model}(input: Create{Model}Input) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("无权限操作");
  }

  const validated = create{Model}Schema.parse(input);
  const item = await prisma.{model}.create({ data: validated });

  revalidatePath("/admin/{models}");
  return item;
}

// === 更新（管理员） ===
export async function update{Model}(id: string, input: Update{Model}Input) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("无权限操作");
  }

  const validated = update{Model}Schema.parse(input);
  const item = await prisma.{model}.update({
    where: { id },
    data: validated,
  });

  revalidatePath("/admin/{models}");
  return item;
}

// === 删除（管理员） ===
export async function delete{Model}(id: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("无权限操作");
  }

  await prisma.{model}.delete({ where: { id } });

  revalidatePath("/admin/{models}");
  return { success: true };
}
```

## 测试模板

```ts
// tests/unit/actions/{model}.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock Prisma
vi.mock("@/lib/prisma", () => ({
  prisma: {
    {model}: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
  },
}));

// Mock auth（管理员场景）
vi.mock("@/lib/auth", () => ({
  auth: vi.fn().mockResolvedValue({
    user: { id: "admin-1", role: "ADMIN" },
  }),
}));

import { get{Model}s, create{Model}, update{Model}, delete{Model} } from "@/actions/{model}";
import { prisma } from "@/lib/prisma";

describe("{Model} Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("get{Model}s", () => {
    it("应该返回分页列表", async () => {
      // 测试实现
    });
  });

  describe("create{Model}", () => {
    it("应该成功创建", async () => { /* ... */ });
    it("校验失败时应该抛出错误", async () => { /* ... */ });
    it("非管理员应该被拒绝", async () => { /* ... */ });
  });

  describe("update{Model}", () => {
    it("应该成功更新", async () => { /* ... */ });
  });

  describe("delete{Model}", () => {
    it("应该成功删除", async () => { /* ... */ });
  });
});
```

## 生成流程

1. **读取 Prisma Schema**：解析 `prisma/schema.prisma`，定位目标 model
2. **分析字段**：区分必填/可选、关联关系、枚举类型
3. **判断权限**：
   - 有 `Role` / `User` 关联 → 部分操作为管理员专属
   - 纯数据模型（如 Product、Category）→ 全部写操作为管理员
   - 用户数据（如 CartItem、Order）→ 按用户隔离 + 管理员可查全部
4. **生成文件**：按模板输出所有文件
5. **写入磁盘**：检查文件是否已存在，已存在则跳过并提示

## 命名约定

| 原始 | 转换后 |
|------|--------|
| Model 名 | `Product` → 保持 PascalCase |
| 文件名 | `Product` → `product.ts`（小写开头） |
| Action 函数 | `getProducts`、`createProduct`、`updateProduct`、`deleteProduct` |
| Schema 变量 | `createProductSchema`、`updateProductSchema` |
| 校验文件 | `product.ts` |
| 测试文件 | `product.test.ts` |

## 常见模式

### 公开查询（无需登录）
```ts
export async function getProducts(params: { page?: number; category?: string }) { }
```

### 用户隔离查询（仅查询自己的数据）
```ts
export async function getMyOrders() {
  const session = await auth();
  if (!session?.user) throw new Error("请先登录");
  return prisma.order.findMany({ where: { userId: session.user.id } });
}
```

### 管理员专属（CRUD 操作 + 权限守卫）
```ts
export async function deleteProduct(id: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("无权限操作");
  }
  // ...删除逻辑
}
```

## 注意事项

- 生成代码后必须运行测试验证：`npm run test`
- 如果目标 actions 文件已存在，追加新函数而非覆盖
- 关联数据查询使用 Prisma `include` 而非多次查询
- `revalidatePath` 路径与路由结构对应
