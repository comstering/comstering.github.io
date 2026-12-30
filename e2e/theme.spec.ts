import { expect, test } from "@playwright/test";
import { gotoHome } from "./support/home";

test("테마 토글: 전환하고 새로고침 후에도 유지한다", async ({ page }) => {
  await gotoHome(page);
  const html = page.locator("html");
  await expect(html).toHaveClass(/dark/);

  await page.getByRole("button", { name: "라이트 모드로 전환" }).click();
  await expect(html).toHaveClass(/light/);

  await page.reload();
  await expect(html).toHaveClass(/light/);
  await expect(
    page.getByRole("button", { name: "다크 모드로 전환" }),
  ).toBeVisible();
});

test("theme-color는 지금 테마의 --canvas이고 토글·이동 뒤에도 맞다", async ({ page }) => {
  await gotoHome(page);
  const meta = page.locator('meta[name="theme-color"]');
  const canvas = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--canvas").trim());

  await expect(meta).toHaveCount(1);
  const dark = await canvas();
  await expect(meta).toHaveAttribute("content", dark);

  await page.getByRole("button", { name: "라이트 모드로 전환" }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  const light = await canvas();
  expect(light).not.toBe(dark);
  await expect(meta).toHaveAttribute("content", light);

  await page.getByRole("navigation", { name: "주요 메뉴" }).getByRole("link", { name: "about" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(meta).toHaveCount(1);
  await expect(meta).toHaveAttribute("content", light);
});
