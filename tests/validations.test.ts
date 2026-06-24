// src/lib/validations/* 单元测试
import { describe, it, expect } from "vitest";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { productSchema } from "@/lib/validations/product";
import { categorySchema } from "@/lib/validations/category";
import { shippingAddressSchema } from "@/lib/validations/order";

describe("loginSchema", () => {
  it("合法邮箱+密码通过", () => {
    const result = loginSchema.safeParse({
      email: "test@example.com",
      password: "123456",
    });
    expect(result.success).toBe(true);
  });

  it("空邮箱 → 报错", () => {
    const result = loginSchema.safeParse({ email: "", password: "123456" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0].path).toContain("email");
    }
  });

  it("非法邮箱格式 → 报错", () => {
    const result = loginSchema.safeParse({ email: "notanemail", password: "123456" });
    expect(result.success).toBe(false);
  });

  it("密码不足 6 位 → 报错", () => {
    const result = loginSchema.safeParse({ email: "a@b.com", password: "12345" });
    expect(result.success).toBe(false);
  });

  it("空密码 → 报错", () => {
    const result = loginSchema.safeParse({ email: "a@b.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  const valid = {
    name: "张三",
    email: "zhangsan@example.com",
    password: "123456",
    confirmPassword: "123456",
  };

  it("合法输入通过", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("用户名超过 20 字符 → 报错", () => {
    const result = registerSchema.safeParse({
      ...valid,
      name: "这是一段超过二十个字符的超长用户名称测试文本",
    });
    expect(result.success).toBe(false);
  });

  it("两次密码不一致 → 报错", () => {
    const result = registerSchema.safeParse({
      ...valid,
      confirmPassword: "654321",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const confirmError = result.error.errors.find(
        (e) => e.path.includes("confirmPassword"),
      );
      expect(confirmError).toBeTruthy();
    }
  });

  it("缺少用户名 → 报错", () => {
    const result = registerSchema.safeParse({ ...valid, name: "" });
    expect(result.success).toBe(false);
  });
});

describe("productSchema", () => {
  const valid = {
    name: "测试商品",
    description: "测试描述",
    price: "99.99",
    stock: "10",
    categoryId: "cat123",
  };

  it("合法输入通过", () => {
    expect(productSchema.safeParse(valid).success).toBe(true);
  });

  it("价格 0 → 报错", () => {
    const result = productSchema.safeParse({ ...valid, price: "0" });
    expect(result.success).toBe(false);
  });

  it("价格为负 → 报错", () => {
    const result = productSchema.safeParse({ ...valid, price: "-10" });
    expect(result.success).toBe(false);
  });

  it("库存为负数 → 报错", () => {
    const result = productSchema.safeParse({ ...valid, stock: "-1" });
    expect(result.success).toBe(false);
  });

  it("库存为非整数 → 报错", () => {
    const result = productSchema.safeParse({ ...valid, stock: "1.5" });
    expect(result.success).toBe(false);
  });

  it("无分类 → 报错", () => {
    const result = productSchema.safeParse({ ...valid, categoryId: "" });
    expect(result.success).toBe(false);
  });

  it("名称超过100字 → 报错", () => {
    const result = productSchema.safeParse({ ...valid, name: "x".repeat(101) });
    expect(result.success).toBe(false);
  });

  it("isActive 可选，默认为 true（需服务端处理）", () => {
    const result = productSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isActive).toBeUndefined();
    }
  });
});

describe("categorySchema", () => {
  it("合法输入通过", () => {
    const result = categorySchema.safeParse({ name: "手机数码" });
    expect(result.success).toBe(true);
  });

  it("描述可选", () => {
    const result = categorySchema.safeParse({ name: "分类A", description: "描述" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.description).toBe("描述");
    }
  });

  it("空名称 → 报错", () => {
    const result = categorySchema.safeParse({ name: "" });
    expect(result.success).toBe(false);
  });

  it("名称超过50字 → 报错", () => {
    const result = categorySchema.safeParse({ name: "x".repeat(51) });
    expect(result.success).toBe(false);
  });
});

describe("shippingAddressSchema", () => {
  const valid = {
    name: "张三",
    phone: "13800138000",
    address: "朝阳区某街道100号",
    city: "北京",
  };

  it("合法输入通过", () => {
    expect(shippingAddressSchema.safeParse(valid).success).toBe(true);
  });

  it("邮编可选", () => {
    const result = shippingAddressSchema.safeParse({
      ...valid,
      zipCode: "100000",
    });
    expect(result.success).toBe(true);
  });

  it("手机号不足11位 → 报错", () => {
    const result = shippingAddressSchema.safeParse({
      ...valid,
      phone: "1380013800",
    });
    expect(result.success).toBe(false);
  });

  it("手机号不是1开头 → 报错", () => {
    const result = shippingAddressSchema.safeParse({
      ...valid,
      phone: "23800138000",
    });
    expect(result.success).toBe(false);
  });

  it("缺少收货人 → 报错", () => {
    const result = shippingAddressSchema.safeParse({ ...valid, name: "" });
    expect(result.success).toBe(false);
  });

  it("缺少详细地址 → 报错", () => {
    const result = shippingAddressSchema.safeParse({ ...valid, address: "" });
    expect(result.success).toBe(false);
  });

  it("缺少城市 → 报错", () => {
    const result = shippingAddressSchema.safeParse({ ...valid, city: "" });
    expect(result.success).toBe(false);
  });
});
