import { expect, test, type Page } from "@playwright/test";
import { adExpected, anyAdPost } from "./ads-config";

// PRD-006 AD-1(라이브)·AD-2, 디자인 40번: 광고 라이브 빌드(`yarn build:live` → out-live/)의 광고 자리.
// 실제 광고는 불러오지 않는다: 광고 스크립트 요청은 route로 모의한다. `yarn test:e2e:live`.
const AD_POST = anyAdPost();
const POST = `/posts/${AD_POST ?? "karpenter"}`;
const SCRIPT = "**/pagead2.googlesyndication.com/pagead/js/adsbygoogle.js**";
const ASIDE = 'section[aria-label="광고"]';

// 광고 스크립트 요청 URL을 모으고 실제 광고 대신 아무것도 하지 않는 스크립트로 응답한다
const mockAdScript = async (page: Page) => {
  const urls: string[] = [];
  await page.route(SCRIPT, (route) => {
    urls.push(route.request().url());
    return route.fulfill({ contentType: "application/javascript", body: "window.__adsScriptRuns=(window.__adsScriptRuns||0)+1;" });
  });
  return urls;
};

// 광고 자리의 위쪽이 뷰포트 위쪽에서 `ratio` 화면 높이만큼 아래에 오도록 스크롤한다(ratio 1.5 = 접힌 화면 아래 반 화면)
const scrollAsideTo = (page: Page, ratio: number) =>
  page.evaluate((r) => {
    const top = document.querySelector('section[aria-label="광고"]')!.getBoundingClientRect().top + scrollY;
    window.scrollTo(0, top - innerHeight * r);
  }, ratio);

test("AD-1 라이브: 공개 글 상세에 광고 자리(section) 1개와 ins.adsbygoogle 1개, 그 밖의 페이지에는 둘 다 0", async ({ page }) => {
  test.skip(!AD_POST, "광고가 모두 꺼져 있다(content/site.yaml ads.enabled: false 또는 모든 글 ads: false)");
  await page.goto(POST);
  await expect(page.locator(ASIDE)).toHaveCount(1);
  const ins = page.locator(`${ASIDE} ins.adsbygoogle`);
  await expect(ins).toHaveCount(1);
  await expect(ins).toHaveAttribute("data-ad-client", "ca-pub-2657417531473772");
  await expect(ins).toHaveAttribute("data-ad-slot", "4759556285");
  await expect(ins).toHaveAttribute("data-ad-format", "auto");
  await expect(ins).toHaveAttribute("data-full-width-responsive", "true");
  await expect(page.locator(`${ASIDE}.ad-slot--dev`)).toHaveCount(0);
  for (const route of ["/", "/about", "/tags", "/series", "/privacy", "/no-such-page"]) {
    await page.goto(route);
    await expect(page.locator(ASIDE), route).toHaveCount(0);
    await expect(page.locator("ins.adsbygoogle"), route).toHaveCount(0);
  }
});

test("AD-2: 첫 화면에서는 광고 스크립트 요청이 0, 자리가 1 화면 안으로 오면 1회, 더 내려도 1회", async ({ page }) => {
  test.skip(!AD_POST, "광고가 모두 꺼져 있다(content/site.yaml ads.enabled: false 또는 모든 글 ads: false)");
  const urls = await mockAdScript(page);
  const html = await (await page.request.get(POST)).text();
  expect(html).not.toMatch(/<script[^>]+adsbygoogle\.js/);

  await page.goto(POST);
  await page.waitForLoadState("networkidle");
  expect(urls).toEqual([]);

  // 자리가 화면 아래 3 화면 높이쯤에 있을 때(1 화면보다 확실히 멀다)
  await scrollAsideTo(page, 3);
  await page.waitForTimeout(400);
  expect(urls).toEqual([]);

  // 자리가 화면 아래 반 화면에 있을 때(1 화면 안)
  await scrollAsideTo(page, 1.5);
  await expect.poll(() => urls.length).toBe(1);
  expect(urls[0]).toContain("client=ca-pub-2657417531473772");
  const script = page.locator("script[data-ads-loader]");
  await expect(script).toHaveCount(1);
  await expect(script).toHaveAttribute("crossorigin", "anonymous");
  await expect.poll(() => page.evaluate(() => window.adsbygoogle?.length)).toBe(1);

  // 더 내려가고 되돌아와도 총 1회
  await scrollAsideTo(page, 0.3);
  await scrollAsideTo(page, 2);
  await scrollAsideTo(page, 0.3);
  await page.waitForTimeout(500);
  expect(urls).toHaveLength(1);
  await expect(script).toHaveCount(1);
  expect(await page.evaluate(() => window.adsbygoogle?.length)).toBe(1);
});

test("unfilled: 화면 아래에 있으면 접고(hidden), 보고 있으면 접지 않고 안내만 둔다", async ({ page }) => {
  test.skip(!AD_POST, "광고가 모두 꺼져 있다(content/site.yaml ads.enabled: false 또는 모든 글 ads: false)");
  await mockAdScript(page);

  // ① 화면 아래(자리가 아직 보이지 않음)에서 unfilled → 접는다
  await page.goto(POST);
  await scrollAsideTo(page, 1.5);
  await expect.poll(() => page.evaluate(() => window.adsbygoogle?.length)).toBe(1);
  await page.locator(`${ASIDE} ins`).evaluate((el) => el.setAttribute("data-ad-status", "unfilled"));
  await expect(page.locator(ASIDE)).toBeHidden();
  expect(await page.locator(ASIDE).evaluate((el) => (el as HTMLElement).hidden)).toBe(true);

  // ② 보고 있을 때 unfilled → 접지 않고 프레임에 안내 문구, 높이는 그대로
  await page.goto(POST);
  await scrollAsideTo(page, 0.3);
  await expect.poll(() => page.evaluate(() => window.adsbygoogle?.length)).toBe(1);
  const before = (await page.locator(`${ASIDE} .ad-slot__box`).boundingBox())!;
  await page.locator(`${ASIDE} ins`).evaluate((el) => el.setAttribute("data-ad-status", "unfilled"));
  await expect(page.locator(ASIDE)).toBeVisible();
  await expect(page.locator(ASIDE)).toHaveClass(/ad-slot--empty/);
  await expect(page.locator(`${ASIDE} .ad-slot__note`)).toHaveText("표시할 광고가 없습니다");
  const after = (await page.locator(`${ASIDE} .ad-slot__box`).boundingBox())!;
  expect(Math.round(after.height)).toBe(Math.round(before.height));
});

// 광고를 채우기 "전후 차이"만 잰다. 페이지 전체 CLS에는 광고와 무관한 기존 이동(글꼴 교체 등, 리눅스 CI에서 글 상세 ~0.03)이 섞인다
// (PR #116 첫 CI: 전체 CLS 0.0197이었지만 태그 위치는 그대로였고 이동은 채우기 이전의 것이었다). 채운 시각 이후의 이동만 합친다.
const fillAndMeasure = async (page: Page, adHeight: number) => {
  await mockAdScript(page);
  await page.addInitScript(() => {
    const w = window as unknown as { __shifts: { value: number; at: number; nodes: string[] }[] };
    w.__shifts = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as { value: number; startTime: number; hadRecentInput: boolean; sources?: { node?: Element }[] }[]) {
        if (entry.hadRecentInput) continue;
        w.__shifts.push({
          value: entry.value,
          at: entry.startTime,
          nodes: (entry.sources ?? []).map((src) => `${src.node?.nodeName}.${(src.node as HTMLElement | undefined)?.className ?? ""}`.slice(0, 80)),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(POST);
  await scrollAsideTo(page, 0.3);
  await expect.poll(() => page.evaluate(() => window.adsbygoogle?.length)).toBe(1);
  // 기존 이동(글꼴 교체 등)이 끝나도록 글꼴이 준비될 때까지 기다린 뒤 잠깐 더 둔다
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const tagsBefore = (await page.locator("article > footer ul").first().boundingBox())!;
  const filledAt = await page.evaluate(() => performance.now());
  // 광고가 채워진 모습을 흉내 낸다(실제 광고는 불러오지 않는다)
  await page.locator(`${ASIDE} ins`).evaluate((ins, h) => {
    ins.innerHTML = `<div style="width:336px;height:${h}px;margin:auto;background:#888"></div>`;
    ins.setAttribute("data-ad-status", "filled");
  }, adHeight);
  await page.waitForTimeout(400);
  const tagsAfter = (await page.locator("article > footer ul").first().boundingBox())!;
  const shifts = await page.evaluate(
    (t0) => (window as unknown as { __shifts: { value: number; at: number; nodes: string[] }[] }).__shifts.filter((entry) => entry.at >= t0),
    filledAt,
  );
  // 채우기 전의 이동은 실패 조건이 아니지만 원인 확인용으로 남긴다(리눅스 CI 로그·리포트에서 글꼴 교체 등인지 본다)
  const before = await page.evaluate(
    (t0) => (window as unknown as { __shifts: { value: number; at: number; nodes: string[] }[] }).__shifts.filter((entry) => entry.at < t0),
    filledAt,
  );
  test.info().annotations.push({ type: "채우기 전 layout-shift(참고)", description: JSON.stringify(before) });
  return { moved: Math.round(tagsAfter.y - tagsBefore.y), after: shifts.reduce((sum, entry) => sum + entry.value, 0), shifts };
};

test("광고가 채워져도(280px) 아래 내용이 밀리지 않는다(채운 뒤 CLS 0)", async ({ page }) => {
  test.skip(!AD_POST, "광고가 모두 꺼져 있다(content/site.yaml ads.enabled: false 또는 모든 글 ads: false)");
  const { moved, after, shifts } = await fillAndMeasure(page, 280);
  expect(moved).toBe(0);
  expect(after, JSON.stringify(shifts)).toBeLessThan(0.001);
});

test("측정이 유효한지: 280px보다 큰 광고가 채워지면 프레임이 자라 이동이 잡힌다", async ({ page }) => {
  test.skip(!AD_POST, "광고가 모두 꺼져 있다(content/site.yaml ads.enabled: false 또는 모든 글 ads: false)");
  const { moved, after } = await fillAndMeasure(page, 600);
  expect(moved).toBeGreaterThan(0);
  expect(after).toBeGreaterThan(0);
});

test("모바일 360px에서 가로 넘침 0, 프레임은 화면 끝까지", async ({ page }) => {
  test.skip(!AD_POST, "광고가 모두 꺼져 있다(content/site.yaml ads.enabled: false 또는 모든 글 ads: false)");
  await page.goto(POST);
  const width = page.viewportSize()!.width;
  const box = (await page.locator(".ad-slot__box").boundingBox())!;
  if (width < 640) expect(Math.round(box.width)).toBe(width);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("글마다 광고 자리·ins 수가 설정과 같다(라이브): 켬이면 1·1, 끔이면 0·0", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const ids = [...sitemap.matchAll(/<loc>https:\/\/comstering\.github\.io\/posts\/([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(ids.length).toBeGreaterThan(10);
  for (const id of ids) {
    await page.goto(`/posts/${id}`);
    const n = adExpected(id) ? 1 : 0;
    await expect(page.locator('section[aria-label="광고"]'), id).toHaveCount(n);
    await expect(page.locator("ins.adsbygoogle"), id).toHaveCount(n);
  }
});

test("스크립트를 못 받으면(광고 차단 등) 빈 상자를 남기지 않는다: 화면 아래면 접고 보고 있으면 안내", async ({ page }) => {
  test.skip(!AD_POST, "광고가 모두 꺼져 있다");
  await page.route(SCRIPT, (route) => route.abort());
  await page.goto(POST);
  await scrollAsideTo(page, 1.5); // 1 화면 안(스크립트 요청은 실패)
  await expect(page.locator(ASIDE)).toBeHidden();

  await page.goto(POST);
  await scrollAsideTo(page, 0.3);
  await expect(page.locator(ASIDE)).toHaveClass(/ad-slot--empty/);
  await expect(page.locator(`${ASIDE} .ad-slot__note`)).toHaveText("표시할 광고가 없습니다");
});
