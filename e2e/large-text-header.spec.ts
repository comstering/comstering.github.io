import { expect, test, type Page } from "@playwright/test";
import { gotoHome } from "./support/home";

// 디자인 44번: 큰 글자(폭 20em 미만 또는 높이 14em 이하)에서는 헤더를 고정하지 않는다. 뷰포트를 직접 정하므로 한 번만 돈다
test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name !== "desktop", "뷰포트를 직접 정한다"));

const setBrowserFontSize = async (page: Page, size: number) => {
  const session = await page.context().newCDPSession(page);
  await session.send("Page.enable");
  await session.send("Page.setFontSizes", { fontSizes: { standard: size, fixed: size } });
};
const header = (page: Page) => page.locator(".site-header");

test("16px: 320px 이상 폭·225px 이상 높이에서는 헤더 65px 고정 그대로다", async ({ page }) => {
  await page.goto("/privacy");
  for (const [width, height] of [[320, 640], [360, 640], [640, 360], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    await expect(header(page)).toHaveCSS("position", "sticky");
    expect((await header(page).boundingBox())!.height, `${width}×${height}`).toBe(65);
  }
});

test("32px: 좁거나 낮으면 고정을 풀고, 앵커로 간 제목이 화면 위 24px에 온다", async ({ page }) => {
  await setBrowserFontSize(page, 32);
  await page.goto("/privacy");
  for (const [width, height] of [[360, 640], [640, 360]]) {
    await page.setViewportSize({ width, height });
    await expect(header(page)).toHaveCSS("position", "relative");
    const top = await page.evaluate(() => {
      const heading = document.querySelector("main h2[id]")!;
      history.replaceState(null, "", location.pathname);
      window.scrollTo(0, 0);
      location.hash = heading.id;
      return heading.getBoundingClientRect().top;
    });
    expect(Math.abs(top - 24), `${width}×${height}`).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(header(page)).toHaveCSS("position", "sticky");
});

// 목차가 있는 글 하나를 홈 목록에서 고른다(특정 글에 고정하지 않는다)
const gotoPostWithToc = async (page: Page) => {
  await gotoHome(page);
  const links = await page.locator("main article h3 a").evaluateAll((els) => els.map((el) => el.getAttribute("href")!));
  for (const href of links) {
    await page.goto(href);
    if (await page.locator(".toc__list a").count()) return;
  }
  throw new Error("목차가 있는 글이 없습니다");
};

test("32px: 고정이 풀리면 읽기 진행률 바는 맨 위에 붙는다", async ({ page }) => {
  await setBrowserFontSize(page, 32);
  await page.setViewportSize({ width: 360, height: 640 });
  await gotoPostWithToc(page);
  await expect(page.locator(".reading-progress")).toHaveCSS("top", "0px");
});

test("고정이 풀린 낮은 창에서 앵커로 간 제목이 목차의 현재 항목이 된다", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 220 });
  await gotoPostWithToc(page);
  const link = page.locator(".toc__list a").nth(1);
  const id = (await link.getAttribute("href"))!.slice(1);
  // 관찰자는 하이드레이션 뒤에 붙으므로 처음부터 다시 이동한다
  await expect(async () => {
    await page.evaluate((id) => {
      history.replaceState(null, "", location.pathname);
      window.scrollTo(0, 0);
      location.hash = id;
    }, id);
    await expect(page.locator(`.toc__list a[href="#${id}"]`).first()).toHaveAttribute("aria-current", "true", { timeout: 1000 });
  }).toPass({ timeout: 10000 });
});

test("낮은 창(16px): 홈 사이드바는 화면 위 32px에 붙는다", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 220 });
  await gotoHome(page);
  await expect(header(page)).toHaveCSS("position", "relative");
  await expect(page.locator(".home__aside-inner")).toHaveCSS("top", "32px");
});

const headerVar = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--header-h"));
const headerBottom = (page: Page) => header(page).evaluate((el) => el.getBoundingClientRect().bottom);
const headingTop = (page: Page, id: string) => page.evaluate((id) => document.getElementById(id)!.getBoundingClientRect().top, id);

test("16px: --header-h는 64px 그대로고 앵커 제목은 화면 위 88px이다", async ({ page }) => {
  await page.goto("/privacy");
  const id = (await page.locator("main h2[id]").first().getAttribute("id"))!;
  for (const [width, height] of [[320, 640], [480, 800], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => headerVar(page)).toBe("64px");
    await page.goto(`/privacy?${width}#${id}`);
    // 글꼴·소수점 때문에 0.5px 안팎으로 다르다
    await expect.poll(async () => Math.abs((await headingTop(page, id)) - 88)).toBeLessThanOrEqual(1);
  }
});

// 고정이 남는 큰 글자 창(QA-20): 헤더가 한 줄이거나 두 줄이어도 제목이 헤더 아래에 온다
for (const [size, width, height] of [[24, 480, 800], [24, 1280, 800], [32, 768, 1024], [32, 1280, 800]]) {
  test(`${size}px ${width}×${height}: 주소로 바로 연 앵커와 누른 앵커의 제목이 고정 헤더 아래에 온다`, async ({ page }) => {
    await setBrowserFontSize(page, size);
    await page.setViewportSize({ width, height });
    await page.goto("/privacy");
    await expect(header(page)).toHaveCSS("position", "sticky");
    await expect.poll(async () => (await headerVar(page)) === `${(await headerBottom(page)) - 1}px`).toBe(true);
    const ids = await page.locator("main h2[id]").evaluateAll((els) => els.map((el) => el.id));

    await page.goto(`/privacy?direct#${ids[1]}`);
    await expect.poll(async () => (await headingTop(page, ids[1])) - (await headerBottom(page))).toBeGreaterThanOrEqual(0);

    await page.evaluate((id) => (location.hash = id), ids[2]);
    await expect.poll(async () => (await headingTop(page, ids[2])) - (await headerBottom(page))).toBeGreaterThanOrEqual(0);
  });
}

test("32px: 진행률 바는 헤더 아래 끝에 붙고, 창 높이를 바꾸면 --header-h가 따라간다", async ({ page }) => {
  await setBrowserFontSize(page, 32);
  await page.setViewportSize({ width: 1280, height: 800 });
  await gotoPostWithToc(page);
  await expect.poll(async () => (await page.locator(".reading-progress").boundingBox())!.y).toBe((await headerBottom(page)) - 1);
  await page.setViewportSize({ width: 1280, height: 400 });
  await expect.poll(() => headerVar(page)).toBe("0px");
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect.poll(() => headerVar(page)).toBe("128px");
});

test("32px: 글에 바로 들어와도 목차는 실제 헤더 높이를 기준으로 현재 항목을 잰다", async ({ page }) => {
  await setBrowserFontSize(page, 32);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => {
    const Native = window.IntersectionObserver;
    const margins: string[] = ((window as unknown as { margins: string[] }).margins = []);
    window.IntersectionObserver = class extends Native {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super(callback, options);
        if (options?.rootMargin) margins.push(options.rootMargin);
      }
    };
  });
  await gotoPostWithToc(page);
  // 128px + 16px
  await expect.poll(() => page.evaluate(() => (window as unknown as { margins: string[] }).margins)).toContain("-144px 0px -65% 0px");
});

test("16px: #앵커에서 조금 내리고 새로고침해도 읽던 위치가 그대로다", async ({ page }) => {
  // /privacy 본문은 font-display: optional이라 로드마다 웹 글꼴일 수도 폴백일 수도 있다. 브라우저는 새로고침에서 scrollY를
  // 복원하므로 두 글꼴의 줄 수가 다르면 제목이 한 줄(30.6px) 밀린다(리눅스 CI). 모든 로드를 폴백으로 고정해 글꼴 차이를 뺀다
  await page.route("**/*.woff2", (route) => route.abort());
  await page.goto("/privacy");
  const id = (await page.locator("main h2[id]").nth(1).getAttribute("id"))!;
  await page.goto(`/privacy?reload#${id}`);
  await expect.poll(async () => Math.abs((await headingTop(page, id)) - 88)).toBeLessThanOrEqual(1);
  // 휠은 애니메이션이라 도중의 값을 읽을 수 있어 한 번에 옮긴다
  await page.evaluate(() => scrollBy({ top: 40, behavior: "instant" }));
  await expect.poll(async () => (await headingTop(page, id)) < 60).toBe(true);
  const before = await headingTop(page, id);
  await page.reload();
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((done) => setTimeout(done, 200))));
  await expect.poll(async () => Math.abs((await headingTop(page, id)) - before)).toBeLessThanOrEqual(1);
});

test("32px: 글꼴이 늦게 와도 그사이 사용자가 스크롤한 위치를 되돌리지 않는다", async ({ page }) => {
  await setBrowserFontSize(page, 32);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/privacy");
  const id = (await page.locator("main h2[id]").nth(1).getAttribute("id"))!;
  let release = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*.woff2", async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto(`/privacy?late#${id}`, { waitUntil: "domcontentloaded" });
  await expect.poll(() => headerVar(page)).toBe("128px");
  await page.mouse.move(600, 400);
  await page.mouse.wheel(0, 60);
  await expect.poll(async () => (await headingTop(page, id)) < 100).toBe(true);
  release();
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((done) => setTimeout(done, 200))));
  expect(await headingTop(page, id)).toBeLessThan(128);
});
