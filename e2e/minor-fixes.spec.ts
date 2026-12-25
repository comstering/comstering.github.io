import { expect, test, type Page } from "@playwright/test";

/** 지금까지 받은 스크립트 중 검색 팔레트 코드가 있는지 센다 */
const watchPaletteCode = (page: Page) => {
  const bodies: Promise<boolean>[] = [];
  page.on("response", (response) => {
    if (!new URL(response.url()).pathname.endsWith(".js")) return;
    bodies.push(
      response.text().then(
        (text) => text.includes("palette__input"),
        () => false,
      ),
    );
  });
  return async () => (await Promise.all(bodies)).filter(Boolean).length;
};

test("404: 팔레트 코드를 미리 받아, 버튼을 누른 직후 친 글자가 남는다", async ({ page }) => {
  const paletteCode = watchPaletteCode(page);
  await page.goto("/no-such-page", { waitUntil: "networkidle" });
  expect(await paletteCode()).toBeGreaterThan(0);
  // 누른 뒤에는 코드를 새로 받을 수 없다
  await page.route("**/*.js", (route) => route.abort());
  await page.getByRole("button", { name: "검색", exact: true }).click();
  await page.keyboard.type("karp");
  await expect(page.getByRole("combobox", { name: "글 검색" })).toHaveValue("karp");
});

for (const route of ["/", "/about"]) {
  test(`${route}: 팔레트 코드는 열기 전에 받지 않는다(PRD-004 5.7)`, async ({ page }) => {
    const paletteCode = watchPaletteCode(page);
    await page.goto(route, { waitUntil: "networkidle" });
    expect(await paletteCode()).toBe(0);
  });
}

test("QA-17: 글자 200%에서 시리즈 박스의 번호 열이 번호보다 좁지 않고, 기본 크기는 28px이다", async ({ page }) => {
  // 어느 시리즈든 첫 글
  await page.goto("/series");
  await page.locator("main a[href^='/series/']").first().click();
  await page.getByRole("link", { name: "1편부터 읽기" }).click();
  await page.getByRole("button", { name: /시리즈 전체 목록 열기/ }).click();

  const row = page.locator(".series__list li > *").first();
  const measure = () =>
    row.evaluate((el) => {
      const number = getComputedStyle(el, "::before");
      const probe = document.createElement("span");
      probe.textContent = "01";
      probe.style.cssText = `position: absolute; white-space: nowrap; font: ${number.fontSize} ${number.fontFamily}`;
      document.body.append(probe);
      const need = probe.getBoundingClientRect().width;
      probe.remove();
      return { column: parseFloat(getComputedStyle(el).gridTemplateColumns), need };
    });

  expect((await measure()).column).toBe(28);
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  const large = await measure();
  expect(large.column).toBeGreaterThanOrEqual(large.need - 0.1);
});
