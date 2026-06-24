// 商品相关 Zod 校验
import { z } from "zod";

/** 新增/编辑商品校验 */
export const productSchema = z.object({
  name: z.string().min(1, "请输入商品名称").max(100, "名称不能超过100字"),
  description: z.string().min(1, "请输入商品描述"),
  price: z.coerce.number().min(0.01, "价格必须大于0"),
  stock: z.coerce.number().int("库存必须为整数").min(0, "库存不能为负数"),
  images: z.string().optional(), // 逗号分隔的图片URL，服务端解析为JSON数组
  categoryId: z.string().min(1, "请选择分类"),
  isActive: z.coerce.boolean().optional(),
});

export type ProductInput = z.infer<typeof productSchema>;
