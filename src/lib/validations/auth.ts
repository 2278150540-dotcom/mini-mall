// 认证相关 Zod 校验
import { z } from "zod";

/** 登录校验 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "请输入邮箱")
    .email("邮箱格式不正确"),
  password: z
    .string()
    .min(1, "请输入密码")
    .min(6, "密码至少 6 位"),
});

/** 注册校验 */
export const registerSchema = z.object({
  name: z
    .string()
    .min(1, "请输入用户名")
    .max(20, "用户名最多 20 个字符"),
  email: z
    .string()
    .min(1, "请输入邮箱")
    .email("邮箱格式不正确"),
  password: z
    .string()
    .min(1, "请输入密码")
    .min(6, "密码至少 6 位"),
  confirmPassword: z
    .string()
    .min(1, "请确认密码"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "两次密码输入不一致",
  path: ["confirmPassword"],
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
