import { expect, test } from "@playwright/test";
import { loadSeriesRegistry } from "../src/lib/content/registry";
import { gotoHome } from "./support/home";
import { publishedSeries } from "./support/series";

// PRD-005 F-SR-05·D1·D2, 디자인 38번: 시리즈 페이지(/series/[slug])와 목록(/series), 들어가는 길.
const SLUG = "eks-from-scratch";
// seriesOrder 순서(1편 → N편)
const EPISODES = publishedSeries.find(({ slug }) => slug === SLUG)!.ids;

test("시리즈 페이지: 경로·h1·메타 줄·편 목록(시리즈 순서)·사이드바 없음", async ({ page }) => {
  await page.goto(`/series/${SLUG}`);
  const nav = page.getByRole("navigation", { name: "현재 위치" });
  await expect(nav).toContainText("series");
  await expect(nav.locator("[aria-current='page']")).toHaveText(SLUG);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("EKS");

  const meta = page.locator(".series-meta");
  await expect(meta).toContainText(`${EPISODES.length}편`);
  await expect(meta).toContainText("→");
  await expect(page.locator("aside")).toHaveCount(0);

  const items = page.locator("ol.ep-list > li");
  await expect(items).toHaveCount(EPISODES.length);
  const hrefs = await items.locator("h3 a").evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  expect(hrefs).toEqual(EPISODES.map((id) => `/posts/${id}`));
  // 번호는 장식(aria-hidden), 스크린리더용 `N편.` 접두는 제목 링크 안에 있다
  await expect(items.first().locator(".ep__no")).toHaveAttribute("aria-hidden", "true");
  await expect(items.first().locator("h3 a .sr-only")).toHaveText("1편. ");
  await expect(items.last().locator("h3 a")).toHaveAccessibleName(new RegExp(`^${EPISODES.length}편\\. `));
});

test("1편부터 읽기는 시리즈 1편으로 가고, 행 전체가 눌린다", async ({ page }) => {
  await page.goto(`/series/${SLUG}`);
  await page.getByRole("link", { name: /1편부터 읽기/ }).click();
  await expect(page).toHaveURL(new RegExp(`/posts/${EPISODES[0]}$`));

  await page.goto(`/series/${SLUG}`);
  // 제목 링크의 ::before가 행을 덮어 locator.click()이 가로채인다(e2e.md) → 좌표로 누른다
  const row = page.locator("ol.ep-list > li").nth(2);
  await row.scrollIntoViewIfNeeded();
  const box = (await row.boundingBox())!;
  await page.mouse.click(box.x + box.width - 20, box.y + box.height / 2);
  await expect(page).toHaveURL(new RegExp(`/posts/${EPISODES[2]}$`));
});

test("다른 시리즈 블록: 지금 시리즈를 뺀 시리즈가 링크로 나온다", async ({ page }) => {
  await page.goto(`/series/${SLUG}`);
  const other = page.getByRole("region", { name: "other series" });
  const others = publishedSeries.filter(({ slug }) => slug !== SLUG);
  expect(others.length).toBeGreaterThan(0);
  await expect(other.getByRole("link")).toHaveText(others.map(({ slug }) => slug));
  for (const { slug } of others) {
    await expect(other.getByRole("link", { name: slug })).toHaveAttribute("href", `/series/${slug}`);
  }
});

test("소개(description)는 있을 때만 그린다(없으면 소개 줄도 없다)", async ({ page }) => {
  await page.goto(`/series/${SLUG}`);
  const lead = page.locator("header p.text-lead");
  // 기대값은 content/series.yaml에서 읽는다(작성자가 쓰면 소개 줄이, 안 쓰면 없음이 맞다)
  const description = loadSeriesRegistry()[SLUG].description;
  if (description) await expect(lead).toHaveText(description);
  else await expect(lead).toHaveCount(0);
});

test("시리즈 목록: 마지막 글이 최신인 시리즈가 위, 편수와 기간, 읽기 폭(사이드바 없음)", async ({ page }) => {
  await page.goto("/series");
  await expect(page.locator("h1")).toHaveText("series");
  expect(publishedSeries.length).toBeGreaterThan(1);
  const total = publishedSeries.reduce((sum, { ids }) => sum + ids.length, 0);
  await expect(page.locator("main")).toContainText(`${publishedSeries.length}개의 시리즈 · 글 ${total}편`);
  const rows = page.locator("ul.series-index > li");
  await expect(rows).toHaveCount(publishedSeries.length);
  for (const [index, { slug, ids }] of publishedSeries.entries()) {
    await expect(rows.nth(index)).toContainText(slug);
    await expect(rows.nth(index)).toContainText(`${ids.length}편`);
    await expect(rows.nth(index).locator("h2 a")).toHaveAttribute("href", `/series/${slug}`);
  }
  await expect(page.locator("aside")).toHaveCount(0);
});

test("들어가는 길: 홈 사이드바 시리즈 이름·all series, 글 상세 시리즈 박스", async ({ page }) => {
  await gotoHome(page);
  const side = page.getByRole("complementary", { name: "사이드바" });
  await expect(side.getByRole("link", { name: SLUG })).toHaveAttribute("href", `/series/${SLUG}`);
  await side.getByRole("link", { name: /all series/ }).click();
  await expect(page).toHaveURL(/\/series$/);

  await page.goto(`/posts/${EPISODES[2]}`);
  await page.getByRole("button", { name: "시리즈 전체 목록 열기" }).click();
  const all = page.getByRole("link", { name: "시리즈 전체 보기" });
  await expect(all).toBeVisible();
  await all.click();
  await expect(page).toHaveURL(new RegExp(`/series/${SLUG}$`));
});

test("글 목록 메타의 `series eks 3/N`은 시리즈 페이지 링크이고 행 클릭보다 우선한다", async ({ page }) => {
  await gotoHome(page);
  // 홈 목록은 하이드레이션 때 교체되므로 요소가 자리 잡을 때까지 다시 시도한다
  const link = page.getByRole("link", { name: new RegExp(`^series eks 3/${EPISODES.length}$`) });
  await expect(link).toHaveAttribute("href", `/series/${SLUG}`);
  await expect(async () => {
    await link.click({ timeout: 2000 });
    await expect(page).toHaveURL(new RegExp(`/series/${SLUG}$`));
  }).toPass();
});

test("시리즈 페이지·목록은 360px에서도 가로로 넘치지 않는다", async ({ page }) => {
  for (const route of [`/series/${SLUG}`, "/series"]) {
    await page.goto(route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, route).toBeLessThanOrEqual(0);
  }
});

test("메타·OG·sitemap: canonical, og:image, 모든 시리즈 페이지를 색인(D2)", async ({ page, request }) => {
  await page.goto(`/series/${SLUG}`);
  await expect(page).toHaveTitle(/EKS.* · Comstering$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/series\/eks-from-scratch$/);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toMatch(/\/series\/eks-from-scratch\/og\.png$/);
  const png = await request.get(new URL(og!).pathname);
  expect(png.status()).toBe(200);
  expect(png.headers()["content-type"]).toContain("image/png");

  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const loc of ["/series", ...publishedSeries.map(({ slug }) => `/series/${slug}`)]) {
    expect(sitemap, loc).toMatch(new RegExp(`<loc>[^<]*${loc.replace(/\//g, "\\/")}</loc>`));
  }
});

test("`1편부터 읽기`는 accent 색이다(디자인 41번 V3)", async ({ page }) => {
  await page.goto(`/series/${SLUG}`);
  const color = await page.getByRole("link", { name: /1편부터 읽기/ }).evaluate((el) => getComputedStyle(el).color);
  const accent = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--accent)";
    document.body.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  });
  expect(color).toBe(accent);
});
