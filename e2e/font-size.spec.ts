import { expect, test, type Page } from "@playwright/test";

// QA-18(디자인 43번): 브라우저 글자 크기 설정 32px. `html { font-size }`를 바꾸면 rem 미디어 쿼리가 따라오지 않는다
const setBrowserFontSize = async (page: Page, size: number) => {
  const session = await page.context().newCDPSession(page);
  await session.send("Page.enable");
  await session.send("Page.setFontSizes", { fontSizes: { standard: size, fixed: size } });
};

test("QA-18: 글자 크기 32px에서 홈 목록의 제목·요약과 키 표시가 커진다", async ({ page }) => {
  await setBrowserFontSize(page, 32);
  await page.goto("/");
  // sm(40rem)은 32px에서 1280px에 걸린다
  const title = (page.viewportSize()?.width ?? 1280) >= 1280 ? "44px" : "40px";
  const item = page.locator("main article").first();
  await expect(item.getByRole("heading")).toHaveCSS("font-size", title);
  await expect(item.locator("p[class*='line-clamp']")).toHaveCSS("font-size", "30px");

  // 키 표시가 커지고 상자 안에 있다
  await page.keyboard.press("ControlOrMeta+k");
  const key = page.getByRole("dialog").locator(".palette__close");
  await expect(key).toHaveCSS("font-size", "22px");
  // height가 20px로 고정이면 22px 글자가 상자를 넘는다(min-height라 상자도 큰다)
  expect((await key.boundingBox())!.height).toBeGreaterThanOrEqual(22);
});
