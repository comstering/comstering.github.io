import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Locator } from "@playwright/test";
import matter from "gray-matter";
import { gotoHome } from "./support/home";

// QA-13: 보이는 크기는 그대로 두고 ::after로 넓힌 터치 영역이 44px인지 좌표로 확인한다
const posts = readdirSync("posts")
  .filter((file) => file.endsWith(".md"))
  .map((file) => ({ id: file.replace(/\.md$/, ""), ...matter(readFileSync(`posts/${file}`, "utf8")) }))
  .filter((post) => !post.data.draft);
// 특정 글에 고정하지 않는다: 코드 블록이 있고 카테고리가 많은 글을 고른다
const post = posts
  .filter((p) => p.content.includes("\n```"))
  .sort((a, b) => [b.data.categories].flat().length - [a.data.categories].flat().length)[0];

// 보이는 상자의 가운데에서 1px씩 나가며 같은 요소가 잡히는 길이를 잰다(위아래가 비대칭일 수 있다)
const touchSize = (target: Locator) =>
  target.evaluate((el) => {
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    const run = (dx: number, dy: number) => {
      let n = 0;
      for (; n < 60; n++) {
        const found = document.elementFromPoint(r.x + r.width / 2 + dx * (n + 0.5), r.y + r.height / 2 + dy * (n + 0.5));
        if (!found || (found !== el && !el.contains(found))) break;
      }
      return n;
    };
    return { width: run(-1, 0) + run(1, 0), height: run(0, -1) + run(0, 1) };
  });

const expectTouchTarget = async (target: Locator, checkWidth = false) => {
  await expect(async () => {
    const size = await touchSize(target);
    expect(size.height).toBeGreaterThanOrEqual(44);
    if (checkWidth) expect(size.width).toBeGreaterThanOrEqual(44);
  }).toPass({ timeout: 5000 });
};

test("터치 영역: 글 머리 카테고리 링크·복사 버튼·작성자 about이 44px이다", async ({ page }) => {
  await page.goto(`/posts/${post.id}`);
  const categories = page.locator("main header a[href^='/?category=']");
  for (const link of await categories.all()) await expectTouchTarget(link, true);
  await expectTouchTarget(page.locator(".code__copy").first());
  await expectTouchTarget(page.getByRole("region", { name: "글쓴이" }).getByRole("link", { name: "about" }));
});

test("터치 영역: 홈 카테고리 칩이 44px이다", async ({ page }) => {
  await gotoHome(page);
  // 하이드레이션 때 칩이 교체되므로 매번 다시 찾는다
  await expectTouchTarget(page.getByRole("group", { name: "카테고리 필터" }).getByRole("button").first());
});

test("경로의 ~ 링크는 누르는 폭이 24px 이상이다(V17)", async ({ page }) => {
  await page.goto("/tags");
  const home = page.getByRole("navigation", { name: "현재 위치" }).getByRole("link", { name: "~" });
  // 뒤의 / 구분자가 위에 그려지면 ::after로 넓힌 자리가 눌리지 않는다. 가운데 높이를 1px씩 훑는다
  const width = await home.evaluate((link) => {
    const { left, right, top, height } = link.getBoundingClientRect();
    let hits = 0;
    for (let x = Math.floor(left) - 16; x <= right + 16; x += 1) {
      if (document.elementFromPoint(x + 0.5, top + height / 2) === link) hits += 1;
    }
    return hits;
  });
  expect(width).toBeGreaterThanOrEqual(24);
});

test("V15: 본문 제목의 # 링크는 누르는 영역이 44px이고 문서는 넘치지 않는다", async ({ page }) => {
  await page.goto(`/posts/${post.id}`);
  // 다른 링크가 든 제목은 그 링크가 영역 일부를 가져간다(다음 테스트)
  const anchors = page.locator(".prose :is(h2, h3):not(:has(a:not(.heading-anchor))) .heading-anchor");
  expect(await anchors.count()).toBeGreaterThan(0);
  const size = await touchSize(anchors.first());
  expect(size.width).toBeGreaterThanOrEqual(44);
  expect(size.height).toBeGreaterThanOrEqual(44);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
});

test("V15: 제목 안 링크의 오른쪽 끝은 # 가 아니라 그 링크가 눌린다", async ({ page }) => {
  const linked = posts.find((p) => /^#{2,4} .*\]\(http/m.test(p.content));
  test.skip(!linked, "링크가 든 제목이 있는 글이 없다");
  await page.goto(`/posts/${linked!.id}`);
  for (const link of await page.locator(".prose :is(h2, h3, h4) a:not(.heading-anchor)").all()) {
    const hit = await link.evaluate((el) => {
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const boxes = el.getClientRects();
      const last = boxes[boxes.length - 1];
      return el.contains(document.elementFromPoint(last.right - 1, last.top + last.height / 2));
    });
    expect(hit).toBe(true);
  }
});
