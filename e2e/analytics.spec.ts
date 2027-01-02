import { expect, test, type Page } from "@playwright/test";
import { gotoHome } from "./support/home";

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
  await gotoHome(page);
  await expect.poll(async () => (await hits(page)).map((h) => h.path)).toEqual(["/"]);

  const link = page.locator('main article a[href^="/posts/"]').first();
  const href = (await link.getAttribute("href"))!;
  const homeTitle = await page.title();
  await link.click();
  await expect
    .poll(async () => (await hits(page)).map((h) => h.path))
    .toEqual(["/", href]);
  const post = (await hits(page))[1];
  expect(post.referrer).toBe(`${baseURL}/`);
  // 보낼 때 문서 제목이 이미 새 페이지의 것이어야 한다
  expect(post.title).not.toBe(homeTitle);
  expect(post.title).toBe(await page.title());

  await page.goBack();
  await expect
    .poll(async () => (await hits(page)).map((h) => h.path))
    .toEqual(["/", href, "/"]);
});

test("조회 집계: 카테고리 필터와 해시 이동은 세지 않는다", async ({ page }) => {
  await gotoHome(page);
  await expect.poll(async () => (await hits(page)).length).toBe(1);

  // "all"이 아닌 첫 칩
  await page.locator('main button[aria-pressed="false"]').first().click();
  await expect(page).toHaveURL(/category=/);
  await page.evaluate(() => (location.hash = "x"));
  // 다음 실제 이동이 바로 두 번째여야 그 사이에 보낸 것이 없다
  await page.locator('header a[href="/about"]').click();
  await expect
    .poll(async () => (await hits(page)).map((h) => h.path))
    .toEqual(["/", "/about"]);
});

test("조회 집계: <title>이 늦게 채워지면 기다렸다가 보낸다", async ({ page }) => {
  await gotoHome(page);
  await expect.poll(async () => (await hits(page)).length).toBe(1);
  // 느린 연결처럼 이동 직후 600ms 동안 제목이 비어 있게 한다
  await page.evaluate(() => {
    const real = Object.getOwnPropertyDescriptor(Document.prototype, "title")!;
    let until = 0;
    Object.defineProperty(document, "title", {
      get: () => (performance.now() < until ? "" : real.get!.call(document)),
    });
    const push = history.pushState.bind(history);
    history.pushState = (...args) => {
      until = performance.now() + 600;
      push(...args);
    };
  });
  await page.locator('header a[href="/about"]').click();
  await expect.poll(async () => (await hits(page)).length).toBe(2);
  expect((await hits(page))[1].title).not.toBe("");
});

test.describe("글 머리 조회수", () => {
  const COUNTER = /comstering\.goatcounter\.com\/counter\//;
  // 메타 줄의 마지막 칸
  const views = (page: Page) => page.locator("article header p").last().locator(":scope > span").last();
  const firstPost = async (page: Page) => {
    await gotoHome(page);
    return (await page.locator('main article a[href^="/posts/"]').first().getAttribute("href"))!;
  };

  for (const { count, text } of [
    { count: "1", text: "1 view" },
    { count: "1 234", text: "1,234 views" },
  ]) {
    test(`받은 값이 ${count}이면 ${text}`, async ({ page }) => {
      await page.route(COUNTER, (route) => route.fulfill({ json: { count } }));
      await page.goto(await firstPost(page));
      await expect(views(page)).toHaveText(text);
    });
  }

  for (const failure of ["404", "차단"]) {
    test(`받지 못하면(${failure}) 숨기고 폭은 그대로다`, async ({ page }) => {
      let release = () => {};
      const held = new Promise<void>((resolve) => (release = resolve));
      await page.route(COUNTER, async (route) => {
        await held;
        await (failure === "404" ? route.fulfill({ status: 404, body: "" }) : route.abort());
      });
      await page.goto(await firstPost(page));
      await expect(views(page)).toHaveText("- views");
      await expect(views(page)).toBeVisible();
      const loading = (await views(page).boundingBox())!.width;

      release();
      await expect(views(page)).toBeHidden();
      expect((await views(page).boundingBox())!.width).toBe(loading);
    });
  }
});
