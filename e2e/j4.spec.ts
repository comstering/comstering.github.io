import { expect, test } from "@playwright/test";
import { gotoHome } from "./support/home";

// PRD-005 G3-1: J4(검색으로 글 한 편에 들어온 독자가 태그·시리즈를 눌러 같은 주제 글을 이어 읽는다).
// 기대값은 화면에서 읽은 링크로 이어 간다(특정 태그·시리즈 이름을 고정하지 않는다).

test("G3-1 ① 글 상세 끝 태그 → 태그 페이지 → 다른 글", async ({ page }) => {
  await page.goto("/posts/karpenter");
  const tag = page.locator("article > footer ul").first().getByRole("link").first();
  const href = (await tag.getAttribute("href"))!;
  expect(href).toMatch(/^\/tags\/[a-z0-9-]+$/);
  await tag.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));

  // 이 태그의 글 중 지금 읽던 글이 아닌 글로 이어진다
  const targets = await page
    .locator('article a[href^="/posts/"]')
    .evaluateAll((els) => [...new Set(els.map((el) => el.getAttribute("href")!))].filter((url) => url !== "/posts/karpenter"));
  expect(targets.length).toBeGreaterThan(0);
  await page.locator(`article a[href="${targets[0]}"]`).first().click();
  await expect(page).toHaveURL(new RegExp(`${targets[0]}$`));
  await expect(page.locator("h1")).toBeVisible();
});

test("G3-1 ② 홈 사이드바 태그 → 태그 페이지", async ({ page }) => {
  await gotoHome(page);
  const tag = page.locator(".side-tags a").first();
  const href = (await tag.getAttribute("href"))!;
  await tag.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.locator("h1")).toHaveText(`#${href.replace("/tags/", "")}`);
  await expect(page.locator("article").first()).toBeVisible();
});

test("G3-1 ③ 글 메타 `series …` → 시리즈 페이지 → 다른 편", async ({ page }) => {
  await gotoHome(page);
  // 홈 목록은 하이드레이션 때 교체되므로 요소가 자리 잡을 때까지 다시 시도한다
  // "다른 편"으로 이어 가야 하므로 2편 이상인 시리즈의 링크를 고른다(1편뿐인 시리즈는 `1/1`)
  const meta = page.getByRole("link", { name: /^series \S+ \d+\/([2-9]|[1-9]\d+)$/ }).first();
  const href = (await meta.getAttribute("href"))!;
  expect(href).toMatch(/^\/series\/[a-z0-9-]+$/);
  await expect(async () => {
    await meta.click({ timeout: 2000 });
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  }).toPass();

  const episodes = page.locator("ol.ep-list > li h3 a");
  expect(await episodes.count()).toBeGreaterThan(1);
  const second = (await episodes.nth(1).getAttribute("href"))!;
  await episodes.nth(1).click();
  await expect(page).toHaveURL(new RegExp(`${second}$`));
});

test("G3-1 ④ 홈 사이드바 `all series →` → /series → 시리즈 페이지", async ({ page }) => {
  await gotoHome(page);
  await page
    .getByRole("complementary", { name: "사이드바" })
    .getByRole("link", { name: /all series/ })
    .click();
  await expect(page).toHaveURL(/\/series$/);
  const first = page.locator("ul.series-index > li h2 a").first();
  const href = (await first.getAttribute("href"))!;
  await first.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.locator("ol.ep-list > li").first()).toBeVisible();
});
