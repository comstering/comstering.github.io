import { expect, test } from "@playwright/test";
import { getAdsMode, shouldRenderAd } from "../src/lib/ads";
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { adExpected, anyAdPost } from "./ads-config";

// PRD-006 AD-1·AD-5(기본 빌드), 디자인 40번 A-D1: 광고 자리. 기본 빌드(NEXT_PUBLIC_ADS_LIVE 없음)는 점선 자리 표시만 그린다.
// 라이브 빌드(AD-1의 ins, AD-2 지연 로드, unfilled)는 `yarn test:e2e:live`(e2e/ads-live.spec.ts).
// 광고가 있어야 하는 글 하나. 되돌리기 스위치(`ads.enabled: false`, 글 `ads: false`)를 켜도 아래 "글마다" 테스트가 0개를 기대하며 통과한다
const AD_POST = anyAdPost();
const POST = `/posts/${AD_POST ?? "karpenter"}`;
const OTHER_PAGES = ["/", "/about", "/tags", "/tags/kubernetes", "/series", "/series/eks-from-scratch", "/privacy", "/no-such-page"];

test.describe("광고 규칙 (순수 함수)", () => {
  test("NEXT_PUBLIC_ADS_LIVE: 1 live, 0 off, 없음 dev", () => {
    expect(getAdsMode("1")).toBe("live");
    expect(getAdsMode("0")).toBe("off");
    expect(getAdsMode(undefined)).toBe("dev");
    expect(getAdsMode("")).toBe("dev");
  });

  test("설정 끔·draft·`ads: false`·off 모드는 광고 자리를 렌더하지 않는다", () => {
    const base = { mode: "dev", enabled: true, draft: false, postAds: undefined } as const;
    expect(shouldRenderAd(base)).toBe(true);
    expect(shouldRenderAd({ ...base, mode: "live" })).toBe(true);
    expect(shouldRenderAd({ ...base, postAds: true })).toBe(true);
    expect(shouldRenderAd({ ...base, postAds: false })).toBe(false);
    expect(shouldRenderAd({ ...base, enabled: false })).toBe(false);
    expect(shouldRenderAd({ ...base, draft: true })).toBe(false);
    expect(shouldRenderAd({ ...base, mode: "off" })).toBe(false);
  });
});

test("AD-1 공개 글 상세에 광고 자리가 1개이고 본문 끝 → 광고 → 태그 순서다", async ({ page }) => {
  test.skip(!AD_POST, "광고가 모두 꺼져 있다(content/site.yaml ads.enabled: false 또는 모든 글 ads: false)");
  await page.goto(POST);
  const slots = page.locator('section[aria-label="광고"]');
  await expect(slots).toHaveCount(1);
  // footer의 첫 항목(태그 목록 앞)
  const order = await page.locator("article > footer").evaluate((footer) =>
    [...footer.children].slice(0, 2).map((el) => el.tagName),
  );
  expect(order).toEqual(["SECTION", "UL"]);
  const [slot, tags, content] = await Promise.all([
    slots.boundingBox(),
    page.locator("article > footer ul").first().boundingBox(),
    page.locator(".prose").first().boundingBox(),
  ]);
  expect(slot!.y).toBeGreaterThan(content!.y + content!.height - 1);
  expect(tags!.y).toBeGreaterThan(slot!.y + slot!.height);
  // 프레임과 #tag 행은 48px 떨어진다(디자인 40번)
  expect(Math.round(tags!.y - (slot!.y + slot!.height))).toBe(48);
});

test("개발 빌드의 자리: 점선 프레임, 안내 문구, 280px 예약, ins·스크립트 없음", async ({ page }) => {
  test.skip(!AD_POST, "광고가 모두 꺼져 있다(content/site.yaml ads.enabled: false 또는 모든 글 ads: false)");
  await page.goto(POST);
  const slot = page.locator('section[aria-label="광고"]');
  await expect(slot).toHaveClass(/ad-slot--dev/);
  await expect(slot.locator("ins")).toHaveCount(0);
  await expect(slot.locator(".ad-slot__note")).toHaveText("광고 자리 · 개발 환경에서는 광고를 불러오지 않습니다");
  // 라벨 `광고`는 장식(aria-hidden), 이름은 section이 맡는다
  await expect(slot.locator(".ad-slot__label")).toHaveAttribute("aria-hidden", "true");
  await expect(slot.locator(".ad-slot__label")).toHaveText("광고");
  const box = slot.locator(".ad-slot__box");
  expect(await box.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe("dashed");
  // 프레임 안쪽 280px + 테두리 2px가 서버 렌더 HTML 때부터 예약돼 있다(CLS 0)
  expect((await box.boundingBox())!.height).toBeGreaterThanOrEqual(282);
  const ssr = await (await page.request.get(POST)).text();
  expect(ssr).toContain('<section class="ad-slot ad-slot--dev" aria-label="광고">');
  expect(ssr).not.toContain('<ins class="adsbygoogle"');
  expect(ssr).not.toMatch(/<script[^>]+adsbygoogle\.js/);
});

test("모바일은 프레임이 화면 끝까지, 가로 넘침 0", async ({ page }) => {
  test.skip(!AD_POST, "광고가 모두 꺼져 있다(content/site.yaml ads.enabled: false 또는 모든 글 ads: false)");
  await page.goto(POST);
  const width = page.viewportSize()!.width;
  const box = (await page.locator(".ad-slot__box").boundingBox())!;
  if (width < 640) {
    expect(Math.round(box.x)).toBe(0);
    expect(Math.round(box.width)).toBe(width);
  } else {
    expect(box.width).toBeLessThanOrEqual(720);
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("인쇄에서는 숨겨진다", async ({ page }) => {
  test.skip(!AD_POST, "광고가 모두 꺼져 있다(content/site.yaml ads.enabled: false 또는 모든 글 ads: false)");
  await page.goto(POST);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator('section[aria-label="광고"]')).toBeHidden();
});

test("AD-1 홈·About·태그·시리즈·privacy·404에는 광고 자리가 없다", async ({ page }) => {
  for (const route of OTHER_PAGES) {
    await page.goto(route);
    await expect(page.locator('section[aria-label="광고"]'), route).toHaveCount(0);
    await expect(page.locator(".ad-slot"), route).toHaveCount(0);
  }
});

test("AD-5 모든 페이지에서 광고 서버(googlesyndication) 요청과 광고 스크립트 태그가 0이다", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const routes = [...sitemap.matchAll(/<loc>https:\/\/comstering\.github\.io([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
  expect(routes.length).toBeGreaterThan(20);
  const requests: string[] = [];
  page.on("request", (req) => {
    if (/googlesyndication|adsbygoogle|doubleclick|googleads/.test(req.url())) requests.push(req.url());
  });
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('script[src*="adsbygoogle"], ins.adsbygoogle'), route).toHaveCount(0);
  }
  await page.waitForTimeout(500);
  expect(requests).toEqual([]);
});

test("글마다 광고 자리 수가 설정과 같다: site.yaml ads.enabled·글 ads: false면 0개, 아니면 1개", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const ids = [...sitemap.matchAll(/<loc>https:\/\/comstering\.github\.io\/posts\/([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(ids.length).toBeGreaterThan(10);
  for (const id of ids) {
    await page.goto(`/posts/${id}`);
    await expect(page.locator('section[aria-label="광고"]'), id).toHaveCount(adExpected(id) ? 1 : 0);
  }
});

// 배포 변수는 job env 한 곳(Build·check:output이 같이 읽음)에만 있다. 단계마다 따로 두면 "광고만 끄기"가 어긋나 배포가 막힌다(PR-AD2 리뷰 R2-1)
test("deploy.yaml: NEXT_PUBLIC_ADS_LIVE는 build job env 한 곳에만 있고 값은 0 또는 1, ci.yaml에는 없다", () => {
  const read = (name: string) => parse(fs.readFileSync(path.resolve(".github", "workflows", name), "utf8"));
  const deploy = read("deploy.yaml");
  expect(["0", "1"]).toContain(String(deploy.jobs.build.env.NEXT_PUBLIC_ADS_LIVE));
  for (const step of deploy.jobs.build.steps as { name?: string; env?: Record<string, string> }[]) {
    expect(step.env?.NEXT_PUBLIC_ADS_LIVE, step.name).toBeUndefined();
  }
  expect(JSON.stringify(read("ci.yaml"))).not.toContain("NEXT_PUBLIC_ADS_LIVE=");
  expect(JSON.stringify(read("ci.yaml").jobs)).not.toMatch(/"NEXT_PUBLIC_ADS_LIVE"\s*:/);
});
