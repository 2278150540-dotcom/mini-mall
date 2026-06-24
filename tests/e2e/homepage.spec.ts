/**
 * E2E: 首页 — 加载、推荐商品、导航
 */
import { test, expect } from "@playwright/test";

test.describe("首页", () => {
  test("加载成功，显示标题和导航", async ({ page }) => {
    await page.goto("/");

    // Header Logo（hero 也有 "Mini Mall"，限 header 避免歧义）
    await expect(page.locator("header").getByText("Mini Mall")).toBeVisible();

    // 导航链接
    await expect(page.locator("text=全部商品")).toBeVisible();

    // 登录/注册按钮（限定 header 避免与其他元素歧义）
    await expect(page.locator("header").getByRole("link", { name: "登录" })).toBeVisible();
    await expect(page.locator("header").getByRole("link", { name: "注册", exact: true })).toBeVisible();
  });

  test("显示推荐商品", async ({ page }) => {
    await page.goto("/");

    // 页面应显示商品链接（种子数据有 10 个商品，取 8 个推荐）
    const links = page.locator('a[href^="/products/"]');
    const count = await links.count();
    expect(count).toBeGreaterThan(0);
  });
});
