// src/lib/utils.ts 单元测试
import { describe, it, expect } from "vitest";
import {
  slugify,
  formatPrice,
  formatDate,
  formatDateTime,
  calculateOrderAmount,
  truncate,
} from "@/lib/utils";

describe("slugify", () => {
  it("空格替换为连字符", () => {
    expect(slugify("iPhone 15 Pro")).toBe("iphone-15-pro");
  });

  it("移除特殊字符", () => {
    expect(slugify("Hello! World?")).toBe("hello-world");
  });

  it("合并多余连字符", () => {
    expect(slugify("a   b---c")).toBe("a-b-c");
  });

  it("移除首尾连字符", () => {
    expect(slugify("-hello-")).toBe("hello");
  });

  it("中文保留", () => {
    const result = slugify("手机数码");
    expect(result).toBe("手机数码");
  });

  it("中英混合保留中文", () => {
    expect(slugify("iPhone 15 手机")).toBe("iphone-15-手机");
  });
});

describe("formatPrice", () => {
  it("整数价格", () => {
    expect(formatPrice(1299)).toBe("¥1,299.00");
  });

  it("小数价格", () => {
    expect(formatPrice(99.5)).toBe("¥99.50");
  });

  it("零元", () => {
    expect(formatPrice(0)).toBe("¥0.00");
  });

  it("大额", () => {
    expect(formatPrice(12999)).toBe("¥12,999.00");
  });
});

describe("formatDate", () => {
  it("Date 对象", () => {
    const result = formatDate(new Date("2026-06-24"));
    expect(result).toContain("2026");
    expect(result).toContain("6");
    expect(result).toContain("24");
  });

  it("ISO 字符串", () => {
    const result = formatDate("2026-01-15");
    expect(result).toContain("2026");
    expect(result).toContain("1");
    expect(result).toContain("15");
  });
});

describe("formatDateTime", () => {
  it("包含时间", () => {
    const result = formatDateTime(new Date("2026-06-24T14:30:00"));
    expect(result).toContain("2026");
    expect(result).toContain("14");
    expect(result).toContain("30");
  });
});

describe("calculateOrderAmount", () => {
  it("无折扣", () => {
    const items = [
      { price: 100, quantity: 2 },
      { price: 50, quantity: 1 },
    ];
    const result = calculateOrderAmount(items);
    expect(result.subtotal).toBe(250);
    expect(result.discountRate).toBe(0);
    expect(result.discount).toBe(0);
    expect(result.total).toBe(250);
  });

  it("2% 折扣（心悦1级）", () => {
    const items = [{ price: 1000, quantity: 1 }];
    const result = calculateOrderAmount(items, 0.02);
    expect(result.subtotal).toBe(1000);
    expect(result.discount).toBe(20);
    expect(result.total).toBe(980);
  });

  it("5% 折扣（心悦2级）", () => {
    const items = [{ price: 1000, quantity: 1 }];
    const result = calculateOrderAmount(items, 0.05);
    expect(result.subtotal).toBe(1000);
    expect(result.discount).toBe(50);
    expect(result.total).toBe(950);
  });

  it("10% 折扣（心悦3级）", () => {
    const items = [{ price: 1000, quantity: 1 }];
    const result = calculateOrderAmount(items, 0.1);
    expect(result.subtotal).toBe(1000);
    expect(result.discount).toBe(100);
    expect(result.total).toBe(900);
  });

  it("空购物车", () => {
    const result = calculateOrderAmount([]);
    expect(result.subtotal).toBe(0);
    expect(result.total).toBe(0);
  });

  it("折扣精度保留两位小数", () => {
    const items = [{ price: 33.33, quantity: 3 }];
    const result = calculateOrderAmount(items, 0.02);
    // 33.33 * 3 = 99.99, discount = 99.99 * 0.02 = 1.9998 → 2.00
    expect(result.total).toBe(97.99);
  });
});

describe("truncate", () => {
  it("短文本原样返回", () => {
    expect(truncate("hello", 10)).toBe("hello");
  });

  it("长文本截断加省略号", () => {
    expect(truncate("hello world", 5)).toBe("hello…");
  });

  it("刚好等于长度", () => {
    expect(truncate("hello", 5)).toBe("hello");
  });
});
