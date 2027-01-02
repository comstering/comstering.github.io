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

// 디자인 52번: 경로는 첫 그리기 전에 들어간다
test("404: 긴 경로가 본문을 밀지 않고, 앱 코드 없이도 경로가 보인다", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    // 404 응답 자체의 메시지는 뺀다
    if (message.type() === "error" && !message.text().includes("404")) errors.push(message.text());
  });
  await page.addInitScript(() => {
    const w = window as unknown as { __cls: number };
    w.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[])
        if (!entry.hadRecentInput) w.__cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  // 앱 코드를 늦춰, 첫 그리기와 하이드레이션 사이를 벌린다
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js", async (route) => {
    await held;
    await route.continue();
  });
  const path = `/posts/${"없는-글-아주-긴-주소-".repeat(4)}`;
  await page.goto(encodeURI(path), { waitUntil: "commit" });
  const lines = page.locator("[data-requested-path]");
  await expect(lines).toHaveText([path, path]);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const before = (await page.getByRole("heading", { level: 1 }).boundingBox())!.y;

  release();
  await page.waitForLoadState("networkidle");
  // 하이드레이션 뒤에도 남는다
  await expect(lines).toHaveText([path, path]);
  expect((await page.getByRole("heading", { level: 1 }).boundingBox())!.y).toBe(before);
  expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThanOrEqual(0.1);
  expect(errors).toEqual([]);
});
