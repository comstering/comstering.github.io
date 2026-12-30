import { expect, test } from "@playwright/test";

// PRD-010 V6: 시리즈·태그는 글의 하위 구역이라 헤더 posts에 현재 위치를 표시한다
const SECTIONS = [
  { list: "/series", item: "main a[href^='/series/']" },
  { list: "/tags", item: "main a[href^='/tags/']" },
];

test("/series·/tags와 그 상세에서 posts가 현재 위치이고 밑줄이 있다", async ({ page }) => {
  const nav = page.getByRole("navigation", { name: "주요 메뉴" });
  const posts = nav.getByRole("link", { name: "posts" });
  const underline = () => posts.evaluate((el) => getComputedStyle(el, "::before").height);

  for (const { list, item } of SECTIONS) {
    await page.goto(list);
    const detail = (await page.locator(item).first().getAttribute("href"))!;
    for (const path of [list, detail]) {
      await page.goto(path);
      await expect(posts, path).toHaveAttribute("aria-current", "true");
      expect(await underline(), path).toBe("2px");
      await expect(nav.getByRole("link", { name: "about" })).not.toHaveAttribute("aria-current");
    }
  }

  await page.goto("/");
  await expect(posts).toHaveAttribute("aria-current", "page");
  await page.goto("/about");
  await expect(posts).not.toHaveAttribute("aria-current");
});
