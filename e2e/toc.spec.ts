import { expect, test, type Page } from "@playwright/test";

// 디자인 46번 V3: 목차의 현재 위치. 1280px 이상의 오른쪽 목차로 잰다(접힌 목차도 같은 훅이다).
const LINKS = "[data-toc-aside] .toc__list a";

// 특정 글에 고정하지 않고 제목이 가장 많은 글을 고른다
const gotoPostWithMostHeadings = async (page: Page) => {
  const { posts } = (await (await page.request.get("/search-index.json")).json()) as {
    posts: { u: string; h: unknown[] }[];
  };
  await page.goto([...posts].sort((a, b) => b.h.length - a.h.length)[0].u);
};

const scrollToY = (page: Page, y: number) =>
  page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);

// 관찰자는 다음 렌더에 알려 주므로 두 프레임을 기다린 뒤 단정한다
const nextFrames = (page: Page) =>
  page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

test.beforeEach(async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1280, "데스크톱에서만");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoPostWithMostHeadings(page);
  await expect(page.locator(LINKS).first()).toBeVisible();
  await page.waitForLoadState("networkidle");
});

test("긴 절 한가운데로 한 번에 건너뛰어도 그 절이 현재다", async ({ page }) => {
  // 다음 제목까지가 가장 긴 절
  const section = await page.locator(LINKS).evaluateAll((links) => {
    const tops = links.map(
      (a) => document.getElementById(a.getAttribute("href")!.slice(1))!.getBoundingClientRect().top + scrollY,
    );
    const gaps = tops.slice(1).map((top, i) => top - tops[i]);
    const index = gaps.indexOf(Math.max(...gaps));
    return { href: links[index].getAttribute("href")!, gap: gaps[index], middle: tops[index] + gaps[index] / 2 };
  });
  // 절의 가운데에서 그 제목은 화면 위로 지나갔고 다음 제목은 35% 선 아래에 있어야 한다
  expect(section.gap).toBeGreaterThan(600);
  const current = page.locator(`${LINKS}[aria-current="true"]`);
  const bottom = await page.evaluate(() => document.documentElement.scrollHeight);

  // 맨 위에서 건너뛰기, 그리고 맨 아래에서 올라오기(끝 절이 현재로 남지 않는다)
  for (const from of [0, bottom]) {
    await expect(async () => {
      await scrollToY(page, from);
      await nextFrames(page);
      await scrollToY(page, section.middle);
      await expect(current).toHaveAttribute("href", section.href, { timeout: 1000 });
    }).toPass({ timeout: 10000 });
    await expect(current).toHaveCount(1);
  }
});

test("목차를 누르면 바로 아래에 다음 제목이 있어도 누른 항목이 현재다", async ({ page }) => {
  const links = page.locator(LINKS);
  // 페이지 끝까지 내려도 화면 위 35%에 못 올라오는 제목은 뺀다(글의 끝 절 길이에 기대지 않게)
  const reachable = await links.evaluateAll((els) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    return els.flatMap((a, i) => {
      const heading = document.getElementById(a.getAttribute("href")!.slice(1))!;
      const top = heading.getBoundingClientRect().top + window.scrollY;
      return top - maxScroll <= window.innerHeight * 0.35 ? [i] : [];
    });
  });
  expect(reachable.length).toBeGreaterThan(0);
  for (const i of reachable) {
    await scrollToY(page, 0);
    await nextFrames(page);
    await links.nth(i).click();
    await nextFrames(page);
    await expect(links.nth(i)).toHaveAttribute("aria-current", "true");
  }
});
