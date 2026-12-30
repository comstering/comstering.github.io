import { expect, test } from "@playwright/test";
import { gotoHome } from "./support/home";

const gotoFirstPost = async (page: import("@playwright/test").Page) => {
  await gotoHome(page);
  await page.goto((await page.locator('main article a[href^="/posts/"]').first().getAttribute("href"))!);
};

test("X1: 글 머리는 제목 → 설명 → 메타 한 줄(분류·날짜·읽는 시간·조회) 순이다", async ({ page }) => {
  await gotoFirstPost(page);
  const head = page.locator("article header");
  const parts = await head.locator(":scope > *").evaluateAll((els) => els.map((el) => el.tagName));
  expect(parts[0]).toBe("H1");
  expect(parts.filter((tag) => tag === "H1" || tag === "P")).toEqual(parts);
  const meta = head.locator(":scope > p").last();
  await expect(meta.getByRole("link")).toHaveAttribute("href", /^\/\?category=/);
  await expect(meta).toContainText(/\d{4}-\d{2}-\d{2}.*\d+ min read.*views/);
  await expect(page.locator("h1")).toHaveCSS("text-wrap-style", "balance");
});

test("X1: 글 목록 항목은 meta → title 그대로다", async ({ page }) => {
  await gotoHome(page);
  const item = page.locator("main article").first();
  const meta = (await item.locator("time").boundingBox())!;
  const title = (await item.getByRole("heading").boundingBox())!;
  expect(meta.y).toBeLessThan(title.y);
});

test("V16: 640px 미만은 본문 위 여백이 24px이다", async ({ page }) => {
  await page.goto("/tags");
  const small = (page.viewportSize()?.width ?? 1280) < 640;
  await expect(page.locator("main")).toHaveCSS("padding-top", small ? "24px" : "48px");
});

// 디자인 48번 6.1
test("V24: 글을 인쇄하면 코드가 본문 색이고 잘리지 않으며 도구 상자는 빠진다", async ({ page }) => {
  await page.goto("/posts/custom-networking-karpenter-eni-troubleshooting");
  await page.emulateMedia({ media: "print" });
  const fg = await page.evaluate(() => getComputedStyle(document.body).color);
  for (const token of await page.locator(".prose pre .ln span").all()) {
    const inComment = await token.evaluate((el) => !!el.closest(".hljs-comment"));
    if (!inComment) await expect(token).toHaveCSS("color", fg);
  }
  const cut = await page
    .locator(".prose pre")
    .evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth).length);
  expect(cut).toBe(0);
  for (const hidden of [".post-tools", ".code__copy", 'nav[aria-label="이전/다음 글"]', 'section[aria-labelledby="comments-title"]']) {
    for (const element of await page.locator(hidden).all()) await expect(element, hidden).toBeHidden();
  }
  await expect(page.locator("h1")).toBeVisible();
});
