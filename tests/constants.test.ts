// src/lib/constants.ts 单元测试 — 会员等级与折扣
import { describe, it, expect } from "vitest";
import {
  getMembershipLevel,
  getDiscountRate,
  MEMBERSHIP_CONFIG,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
  PAGE_SIZE,
} from "@/lib/constants";

describe("getMembershipLevel", () => {
  it("累计消费 0 → NONE", () => {
    expect(getMembershipLevel(0)).toBe("NONE");
  });

  it("累计消费 7999 → NONE", () => {
    expect(getMembershipLevel(7999)).toBe("NONE");
  });

  it("累计消费 8000 → XINYUE_1", () => {
    expect(getMembershipLevel(8000)).toBe("XINYUE_1");
  });

  it("累计消费 79999 → XINYUE_1", () => {
    expect(getMembershipLevel(79999)).toBe("XINYUE_1");
  });

  it("累计消费 80000 → XINYUE_2", () => {
    expect(getMembershipLevel(80000)).toBe("XINYUE_2");
  });

  it("累计消费 799999 → XINYUE_2", () => {
    expect(getMembershipLevel(799999)).toBe("XINYUE_2");
  });

  it("累计消费 800000 → XINYUE_3", () => {
    expect(getMembershipLevel(800000)).toBe("XINYUE_3");
  });

  it("累计消费 1000000 → XINYUE_3", () => {
    expect(getMembershipLevel(1000000)).toBe("XINYUE_3");
  });
});

describe("getDiscountRate", () => {
  it("NONE 折扣率 0", () => {
    expect(getDiscountRate("NONE")).toBe(0);
  });

  it("XINYUE_1 折扣率 0.02", () => {
    expect(getDiscountRate("XINYUE_1")).toBe(0.02);
  });

  it("XINYUE_2 折扣率 0.05", () => {
    expect(getDiscountRate("XINYUE_2")).toBe(0.05);
  });

  it("XINYUE_3 折扣率 0.10", () => {
    expect(getDiscountRate("XINYUE_3")).toBe(0.1);
  });
});

describe("MEMBERSHIP_CONFIG", () => {
  it("所有等级都有 label 和 rateText", () => {
    for (const [key, config] of Object.entries(MEMBERSHIP_CONFIG)) {
      expect(config.label).toBeTruthy();
      expect(config.rateText).toBeTruthy();
      expect(typeof config.minSpent).toBe("number");
      expect(typeof config.discountRate).toBe("number");
    }
  });

  it("等级门槛递增", () => {
    const tiers = Object.values(MEMBERSHIP_CONFIG);
    for (let i = 1; i < tiers.length; i++) {
      expect(tiers[i].minSpent).toBeGreaterThan(tiers[i - 1].minSpent);
    }
  });

  it("折扣率递增", () => {
    const tiers = Object.values(MEMBERSHIP_CONFIG);
    for (let i = 1; i < tiers.length; i++) {
      expect(tiers[i].discountRate).toBeGreaterThan(tiers[i - 1].discountRate);
    }
  });
});

describe("ORDER_STATUS_LABELS", () => {
  it("5 种状态都有中文标签", () => {
    const keys = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
    for (const key of keys) {
      expect(ORDER_STATUS_LABELS[key]).toBeTruthy();
    }
  });
});

describe("ORDER_STATUS_COLORS", () => {
  it("5 种状态都有颜色", () => {
    const keys = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
    for (const key of keys) {
      expect(ORDER_STATUS_COLORS[key]).toBeTruthy();
    }
  });
});

describe("PAGE_SIZE", () => {
  it("默认分页大小为 12", () => {
    expect(PAGE_SIZE).toBe(12);
  });
});
