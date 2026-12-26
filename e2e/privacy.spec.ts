import { expect, test } from "@playwright/test";
import { gotoHome } from "./support/home";

// PRD-006 AD-4·PR-AD1, 디자인 40번 A-D2: 개인정보처리방침 `/privacy`, 푸터 링크(`사이트 링크`), sitemap.
const SECTION_IDS = ["ads", "stats", "comments", "storage", "hosting", "contact"];

test("/privacy: 경로·h1·시행일(time)·6개 절, 제목 단계를 건너뛰지 않는다", async ({ page }) => {
  await page.goto("/privacy");
  const nav = page.getByRole("navigation", { name: "현재 위치" });
  await expect(nav.locator("[aria-current='page']")).toHaveText("privacy");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("개인정보처리방침");

  const time = page.locator("p.doc-meta time");
  await expect(time).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}$/);
  await expect(page.locator("p.doc-meta")).toContainText("시행일");
  expect(await time.textContent()).toBe(await time.getAttribute("datetime"));

  const ids = await page.locator(".doc h2").evaluateAll((els) => els.map((el) => el.id));
  expect(ids).toEqual(SECTION_IDS);
  // 기획 메모·자리표시자가 화면에 남지 않는다
  const text = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  for (const leftover of ["배포일", "작성자 확인", "S2", "*(", "(PR-AD1"]) expect(text).not.toContain(leftover);
  // 1번 끝의 유럽 동의 메시지 문장(콘솔의 유럽 규정 메시지가 게시된 뒤에만 사실, W4 2026-12-23 확인)
  expect(text).toContain("유럽 경제 지역·영국·스위스 방문자에게는 Google 동의 메시지가 표시됩니다.");
  // 2번은 GoatCounter 안내 페이지 근거 범위의 문장이다
  expect(text).toContain("메모리에 최대 8시간 동안만 보관하고 데이터베이스에는 저장하지 않습니다");
  expect(text).toContain("GoatCounter와 별개로, 사이트 자체는");
  const levels = await page
    .locator("h1, h2, h3, h4")
    .evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
  expect(levels[0]).toBe(1);
  for (let i = 1; i < levels.length; i += 1) expect(levels[i]).toBeLessThanOrEqual(levels[i - 1] + 1);
});

test("/privacy: 사이드바·목차·광고·댓글·진행률이 없다(읽기 폭 문서)", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.locator("aside, ins.adsbygoogle, .giscus, .read-progress")).toHaveCount(0);
  const html = await page.content();
  expect(html).not.toContain("adsbygoogle");
  const width = await page.locator("main > div").first().evaluate((el) => el.getBoundingClientRect().width);
  expect(width).toBeLessThanOrEqual(720);
});

test("/privacy: 외부 링크 4개는 새 창 + noopener noreferrer + sr-only 안내를 갖는다", async ({ page }) => {
  await page.goto("/privacy");
  const links = page.locator(".doc a");
  const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  expect(hrefs).toEqual([
    "https://adssettings.google.com",
    "https://policies.google.com/technologies/partner-sites",
    "https://www.goatcounter.com/help/privacy",
    "https://github.com/comstering",
  ]);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("target", "_blank");
    expect(await link.getAttribute("rel")).toContain("noopener");
    expect(await link.getAttribute("rel")).toContain("noreferrer");
    await expect(link.locator(".sr-only")).toHaveText(" (새 창에서 열림)");
  }
});

test("메타: title·description·canonical, noindex 없음, OG 기본 이미지", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page).toHaveTitle("개인정보처리방침 · Comstering");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Google AdSense.*GoatCounter.*Giscus/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/privacy$/);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\.png$/);
});

test("푸터: 링크 줄 맨 끝 `privacy`, nav 이름은 `사이트 링크`, 모든 페이지에 같은 줄, 터치 영역 44px", async ({ page }) => {
  for (const route of ["/", "/about", "/posts/karpenter", "/tags", "/series", "/privacy", "/no-such-page"]) {
    await page.goto(route);
    const nav = page.getByRole("navigation", { name: "사이트 링크" });
    await expect(nav, route).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: "외부 링크" }), route).toHaveCount(0);
    const names = await nav.getByRole("link").allInnerTexts();
    expect(names.map((name) => name.replace(/\s*\(새 창에서 열림\)$/, "").trim()), route).toEqual([
      "github",
      "linkedin",
      "email",
      "rss",
      "privacy",
    ]);
    const privacy = nav.getByRole("link", { name: "privacy", exact: true });
    await expect(privacy, route).toHaveAttribute("href", "/privacy");
    expect((await privacy.boundingBox())!.height, route).toBeGreaterThanOrEqual(44);
  }
});

test("푸터 privacy 링크로 /privacy에 간다", async ({ page }) => {
  await gotoHome(page);
  await page.getByRole("navigation", { name: "사이트 링크" }).getByRole("link", { name: "privacy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("개인정보처리방침");
});

test("헤더 메뉴·검색 팔레트에는 privacy가 없다, sitemap에는 있다", async ({ page, request }) => {
  await gotoHome(page);
  await expect(page.getByRole("banner").getByRole("link", { name: /privacy/ })).toHaveCount(0);
  const index = (await (await request.get("/search-index.json")).json()) as { posts: { u: string }[] };
  expect(index.posts.some((post) => post.u.includes("privacy"))).toBe(false);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("https://comstering.github.io/privacy<");
});

test("/privacy는 360px에서도 가로로 넘치지 않는다", async ({ page }) => {
  await page.goto("/privacy");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("문서 본문은 글꼴이 늦게 와도 바꿔 끼우지 않는다(font-display: optional, 리눅스 CI CLS 0.112 회귀 방지)", async ({ page }) => {
  await page.goto("/privacy");
  const display = await page.evaluate(() => {
    const face = [...document.fonts].find((font) => font.family.replace(/"/g, "") === "Pretendard Doc");
    return face?.display;
  });
  expect(display).toBe("optional");
  expect(await page.locator(".doc").evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^"?Pretendard Doc"?,/);
  // 제목은 전역 swap 그대로(h1 한 줄이라 바뀌어도 줄 수가 달라지지 않는다)
  expect(await page.locator("h1").evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/Pretendard Variable/);
});
