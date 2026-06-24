/**
 * E2E: 支付流程 — 使用 JWT 注入绕过登录
 */
import { test, expect } from "@playwright/test";
import { injectSession } from "./helpers/auth";

// 测试用户（从数据库种子数据）
const TEST_USER = {
  id: "cmqs5g2wi000110sps8zsoaj7",
  email: "test@minimall.com",
  name: "测试用户",
  role: "CUSTOMER",
  membershipLevel: "XINYUE_1",
};

const ADMIN_USER = {
  id: "cmqs5g2uc000010speld23dbt",
  email: "admin@minimall.com",
  name: "管理员",
  role: "ADMIN",
  membershipLevel: "XINYUE_3",
};

test.describe("已登录用户页面访问", () => {
  test("登录后可正常访问购物车", async ({ page }) => {
    await injectSession(page, TEST_USER);
    await page.goto("/cart");
    await page.waitForTimeout(1000);

    // 购物车页面应正常加载（不跳转登录页）
    expect(page.url()).toContain("/cart");
  });

  test("登录后可正常访问结账页", async ({ page }) => {
    await injectSession(page, TEST_USER);
    await page.goto("/checkout");
    await page.waitForTimeout(1000);

    // 应停在结账页（可能有空购物车提示）
    expect(page.url()).toContain("/checkout");
  });

  test("登录后可正常访问订单页", async ({ page }) => {
    await injectSession(page, TEST_USER);
    await page.goto("/orders");
    await page.waitForTimeout(1000);

    expect(page.url()).toContain("/orders");
  });
});

test.describe("管理员页面访问", () => {
  test("管理员可访问后台仪表盘", async ({ page }) => {
    await injectSession(page, ADMIN_USER);
    await page.goto("/admin");
    await page.waitForTimeout(1000);

    expect(page.url()).toContain("/admin");
    // 仪表盘应有统计数字
    await expect(page.locator("text=商品总数")).toBeVisible({ timeout: 5000 });
  });

  test("管理员可访问商品管理", async ({ page }) => {
    await injectSession(page, ADMIN_USER);
    await page.goto("/admin/products");
    await page.waitForTimeout(1000);

    expect(page.url()).toContain("/admin/products");
    await expect(page.locator("text=新增商品")).toBeVisible({ timeout: 5000 });
  });

  test("管理员可访问订单管理", async ({ page }) => {
    await injectSession(page, ADMIN_USER);
    await page.goto("/admin/orders");
    await page.waitForTimeout(1000);

    expect(page.url()).toContain("/admin/orders");
  });

  test("管理员可访问分类管理", async ({ page }) => {
    await injectSession(page, ADMIN_USER);
    await page.goto("/admin/categories");
    await page.waitForTimeout(1000);

    expect(page.url()).toContain("/admin/categories");
  });

  test("普通用户访问 /admin 被拒绝", async ({ page }) => {
    await injectSession(page, TEST_USER);
    await page.goto("/admin");
    await page.waitForTimeout(2000);

    // 普通用户应被重定向到首页
    expect(page.url()).not.toContain("/admin");
  });
});
