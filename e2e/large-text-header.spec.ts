import { expect, test, type Page } from "@playwright/test";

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
  await page.goto("/");
  await page.locator("main article h3 a").first().waitFor();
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
  await page.goto("/");
  await expect(header(page)).toHaveCSS("position", "relative");
  await expect(page.locator(".home__aside-inner")).toHaveCSS("top", "32px");
});
