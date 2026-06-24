// 购物车相关 Zod 校验
import { z } from "zod";

export const addToCartSchema = z.object({
  productId: z.string().min(1, "商品不能为空"),
  quantity: z.number().int().min(1, "数量至少为 1"),
});

export const updateQuantitySchema = z.object({
  cartItemId: z.string().min(1),
  quantity: z.number().int().min(0, "数量不能为负数"),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateQuantityInput = z.infer<typeof updateQuantitySchema>;
