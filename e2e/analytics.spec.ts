import { expect, test, type Page } from "@playwright/test";

// GoatCounter: 사이트 안 이동도 페이지마다 한 번 센다(QA-10). count.js는 모의한다.
// 모의 스크립트는 실제처럼 로드할 때 한 번 스스로 세고, 이후는 count() 호출을 기록한다.
const FAKE_COUNT_JS = `
  window.__hits = [];
  window.goatcounter = {
    count: (vars) => window.__hits.push({
      path: vars ? vars.path : location.pathname,
      referrer: vars ? vars.referrer : null,
      title: document.title,
    }),
  };
  window.goatcounter.count();
`;

type Hit = { path: string; referrer: string | null; title: string };
const hits = (page: Page) =>
  page.evaluate(() => (window as unknown as { __hits?: Hit[] }).__hits ?? []);

test.beforeEach(async ({ page }) => {
  await page.route(/gc\.zgo\.at\/count\.js/, (route) =>
    route.fulfill({ contentType: "text/javascript", body: FAKE_COUNT_JS }),
  );
});

test("조회 집계: 첫 로드는 한 번, 링크 이동·뒤로가기는 페이지마다 한 번", async ({
  page,
  baseURL,
}) => {
  await page.goto("/");
  await expect.poll(async () => (await hits(page)).map((h) => h.path)).toEqual(["/"]);

  await page.locator('a[href="/posts/karpenter"]').first().click();
  await expect
    .poll(async () => (await hits(page)).map((h) => h.path))
    .toEqual(["/", "/posts/karpenter"]);
  const post = (await hits(page))[1];
  expect(post.referrer).toBe(`${baseURL}/`);
  // 보낼 때 문서 제목이 이미 새 페이지의 것이어야 한다
  expect(post.title).toContain("Karpenter");

  await page.goBack();
  await expect
    .poll(async () => (await hits(page)).map((h) => h.path))
    .toEqual(["/", "/posts/karpenter", "/"]);
});

test("조회 집계: 카테고리 필터와 해시 이동은 세지 않는다", async ({ page }) => {
  await page.goto("/");
  await expect.poll(async () => (await hits(page)).length).toBe(1);

  await page.getByRole("button", { name: /^oss/ }).click();
  await expect(page).toHaveURL(/category=oss$/);
  await page.evaluate(() => (location.hash = "x"));
  // 다음 실제 이동이 바로 두 번째여야 그 사이에 보낸 것이 없다
  await page.locator('header a[href="/about"]').click();
  await expect
    .poll(async () => (await hits(page)).map((h) => h.path))
    .toEqual(["/", "/about"]);
});
