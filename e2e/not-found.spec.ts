import { expect, test } from "@playwright/test";

test("404: 안내와 최신 글, 홈 링크를 보여 준다", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(
    page.getByRole("heading", { level: 1, name: /페이지를 찾을 수 없어요/ }),
  ).toBeVisible();
  await expect(page.locator("a[href^='/posts/']")).toHaveCount(3);

  await page.getByRole("link", { name: "cd ~" }).click();
  await expect(page).toHaveURL("/");
});

test("404: 방문자가 연 경로를 풀어서 보여 주고, 긴 경로도 넘치지 않는다", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const path = `/tags/없는-태그-${"a".repeat(80)}`;
  await page.goto(`${encodeURI(path)}?q=1#top`);
  const term = page.locator("section[aria-labelledby='not-found-title'] > div").first();
  await expect(term.locator("p").nth(0)).toHaveText(`~ $ cd ${path}`);
  await expect(term.locator("p").nth(1)).toHaveText(`cd: no such file or directory: ${path}`);
  await expect(page.locator("main")).not.toContainText("missing-page");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test.describe("404: JS를 끈 화면", () => {
  test.use({ javaScriptEnabled: false });

  test("경로 자리에 중립 문구를 보인다", async ({ page }) => {
    await page.goto("/no-such-page");
    await expect(page.getByText("cd: no such file or directory: <요청한 주소>")).toBeVisible();
  });
});
