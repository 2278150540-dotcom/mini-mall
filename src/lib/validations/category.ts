// 分类相关 Zod 校验
import { z } from "zod";

/** 新增/编辑分类校验 */
export const categorySchema = z.object({
  name: z.string().min(1, "请输入分类名称").max(50, "名称不能超过50字"),
  description: z.string().optional(),
});

export type CategoryInput = z.infer<typeof categorySchema>;
