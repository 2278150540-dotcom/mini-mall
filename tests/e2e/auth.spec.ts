/**
 * E2E: 认证 — 页面加载、表单渲染、中间件重定向
 */
import { test, expect } from "@playwright/test";

test.describe("登录页", () => {
  test("页面加载正常，表单可见", async ({ page }) => {
    await page.goto("/login");

    // 表单元素可见
    await expect(page.locator('input[name="email"]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();

    // 注册链接
    await expect(page.locator("text=还没有账号？")).toBeVisible();
    await expect(page.getByRole("link", { name: "立即注册" })).toBeVisible();
  });

  test("已有账号链接跳转到登录页", async ({ page }) => {
    await page.goto("/register");

    await expect(page.locator('input[name="name"]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator("text=立即登录")).toBeVisible();
  });
});

test.describe("路由保护（Middleware）", () => {
  test("未登录访问 /cart → 重定向到 /login", async ({ page }) => {
    await page.goto("/cart");
    await page.waitForURL(/\/login/, { timeout: 10000 });
  });

  test("未登录访问 /checkout → 重定向到 /login", async ({ page }) => {
    await page.goto("/checkout");
    await page.waitForURL(/\/login/, { timeout: 10000 });
  });

  test("未登录访问 /orders → 重定向到 /login", async ({ page }) => {
    await page.goto("/orders");
    await page.waitForURL(/\/login/, { timeout: 10000 });
  });

  test("未登录访问 /admin → 重定向到 /login", async ({ page }) => {
    await page.goto("/admin");
    await page.waitForURL(/\/login/, { timeout: 10000 });
  });
});
