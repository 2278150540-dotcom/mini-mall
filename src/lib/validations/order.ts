// 订单相关 Zod 校验
import { z } from "zod";

/** 收货地址校验 */
export const shippingAddressSchema = z.object({
  name: z.string().min(1, "请输入收货人姓名"),
  phone: z
    .string()
    .min(1, "请输入手机号")
    .regex(/^1\d{10}$/, "手机号格式不正确"),
  address: z.string().min(1, "请输入详细地址"),
  city: z.string().min(1, "请输入城市"),
  zipCode: z.string().optional(),
});

/** 下单校验 */
export const checkoutSchema = z.object({
  shippingAddress: shippingAddressSchema,
});

export type ShippingAddress = z.infer<typeof shippingAddressSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
