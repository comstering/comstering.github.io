import { expect, test, type Locator, type Page } from "@playwright/test";

const BIG = "/posts/custom-networking-karpenter-eni-troubleshooting"; // 확대 가능한 이미지가 많은 글
const SMALL = "/posts/introduce-cilium-cni"; // 본문 폭(720px) 이하 이미지 1개(compare-latency-service)

test("본문 이미지는 변환본이고 크기 속성이 있으며 첫 이미지만 바로 불러온다", async ({
  page,
}) => {
  await page.goto(BIG);
  const images = page.locator(".prose img");
  const count = await images.count();
  expect(count).toBeGreaterThan(2);
  for (let i = 0; i < count; i += 1) {
    const img = images.nth(i);
    await expect(img).toHaveAttribute("src", /^\/_img\/.+\.webp$/);
    await expect(img).toHaveAttribute("width", /^\d+$/);
    await expect(img).toHaveAttribute("height", /^\d+$/);
    await expect(img).toHaveAttribute("decoding", "async");
    if (i === 0) {
      await expect(img).not.toHaveAttribute("loading", "lazy");
    } else {
      await expect(img).toHaveAttribute("loading", "lazy");
    }
  }
});

test("확대: 클릭하면 열리고 Esc로 닫히며 포커스가 이미지로 돌아온다", async ({
  page,
}) => {
  await page.goto(BIG);
  const img = page.locator(".prose img.zoomable").first();
  await img.scrollIntoViewIfNeeded();
  await img.click();
  const dialog = page.locator("dialog.lightbox");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("img")).toHaveAttribute("src", /\/_img\//);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(img).toBeFocused();
});

test("확대: 닫기 버튼은 44px 이상이고 배경 클릭으로도 닫힌다", async ({
  page,
}) => {
  await page.goto(BIG);
  const img = page.locator(".prose img.zoomable").first();
  await img.scrollIntoViewIfNeeded();
  await img.click();
  const dialog = page.locator("dialog.lightbox");
  const close = dialog.getByRole("button", { name: "닫기" });
  const box = await close.boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await close.click();
  await expect(dialog).toBeHidden();

  await img.click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(5, 40); // 그림 바깥(배경). 모바일은 버튼 줄 왼쪽이 배경이다
  await expect(dialog).toBeHidden();
});

test("확대: 키보드(Enter)로 열 수 있다", async ({ page }) => {
  await page.goto(BIG);
  const img = page.locator(".prose img.zoomable").first();
  await img.scrollIntoViewIfNeeded();
  await img.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("dialog.lightbox")).toBeVisible();
});

test("본문 폭 이하 이미지는 확대 표시가 없다", async ({ page }) => {
  await page.goto(SMALL);
  const small = page.locator(".prose img", {
    has: page.locator("xpath=self::*[@width<=720]"),
  });
  await expect(small).toHaveCount(1);
  await expect(small).not.toHaveAttribute("role", "button");
  await expect(small).not.toHaveClass(/zoomable/);
});

test("O-8: 확대 창이 열린 동안 배경 스크롤이 잠기고 닫으면 위치가 그대로다", async ({
  page,
}) => {
  await page.goto(BIG);
  const img = page.locator(".prose img.zoomable").first();
  await img.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await img.click();
  const dialog = page.locator("dialog.lightbox");
  await expect(dialog).toBeVisible();
  expect(
    await page.evaluate(() => getComputedStyle(document.documentElement).overflow),
  ).toBe("hidden");
  await page.mouse.wheel(0, 800);
  await page.keyboard.press("PageDown");
  expect(await page.evaluate(() => window.scrollY)).toBe(before);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect
    .poll(() =>
      page.evaluate(() => getComputedStyle(document.documentElement).overflow),
    )
    .not.toBe("hidden");
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

const openFirst = async (page: Page) => {
  await page.goto(BIG);
  const img = page.locator(".prose img.zoomable").first();
  await img.scrollIntoViewIfNeeded();
  const natural = Number(await img.getAttribute("width"));
  await img.click();
  const dialog = page.locator("dialog.lightbox");
  await expect(dialog).toBeVisible();
  return { img, natural, dialog, view: dialog.locator("img") };
};
// 여는 애니메이션(scale)에 흔들리지 않게 레이아웃 폭을 잰다
const layoutWidth = (target: Locator) =>
  target.evaluate((el) => (el as HTMLElement).offsetWidth);
const scrollOf = (dialog: Locator) =>
  dialog.evaluate((el) => ({
    left: el.scrollLeft,
    top: el.scrollTop,
    moreX: el.scrollWidth - el.clientWidth,
    moreY: el.scrollHeight - el.clientHeight,
  }));

test("X3: 확대 창 버튼은 44px 이상이고 모서리가 radius-md다", async ({ page }) => {
  const { dialog } = await openFirst(page);
  const radius = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--radius-md").trim(),
  );
  const buttons = dialog.locator("button:visible");
  for (const button of await buttons.all()) {
    await expect(button).toHaveCSS("border-radius", radius);
    const box = await button.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
});

test.describe("V1 확대: 640px 미만", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "mobile", "모바일 폭에서만"));

  test("크게 열리고 화살표로 밀어 보며, 문서는 넘치지 않는다", async ({ page }) => {
    const { natural, dialog, view } = await openFirst(page);
    expect(await layoutWidth(view)).toBe(Math.min(natural, 900));
    await expect(dialog).toBeFocused();
    expect((await scrollOf(dialog)).moreX).toBeGreaterThan(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);

    await page.keyboard.press("ArrowRight");
    await expect.poll(async () => (await scrollOf(dialog)).left).toBeGreaterThan(0);
  });

  test("버튼과 그림 누르기로 화면 맞춤을 바꾸고, 다시 열면 크게 본다", async ({ page }) => {
    const { img, natural, dialog, view } = await openFirst(page);
    const big = Math.min(natural, 900);
    const viewport = page.viewportSize()!.width;

    await dialog.getByRole("button", { name: "fit 화면에 맞추기" }).click();
    expect(await layoutWidth(view)).toBeLessThanOrEqual(viewport);
    await expect(dialog.getByRole("button", { name: "zoom 크게 보기" })).toHaveText("zoom");

    await view.click();
    expect(await layoutWidth(view)).toBe(big);
    await view.click();
    expect(await layoutWidth(view)).toBeLessThanOrEqual(viewport);

    await dialog.getByRole("button", { name: "닫기" }).click();
    await expect(dialog).toBeHidden();
    await expect(img).toBeFocused();
    await img.click();
    expect(await layoutWidth(view)).toBe(big);
    expect((await scrollOf(dialog)).left).toBe(0);
  });

  test("키보드로 다시 크게 보면 초점이 창으로 돌아와 화살표가 듣는다", async ({ page }) => {
    const { dialog } = await openFirst(page);
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button", { name: "fit 화면에 맞추기" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(dialog.getByRole("button", { name: "zoom 크게 보기" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeFocused();
    // 화면 전체인 창의 초점 표시는 안쪽에 그린다(디자인 51번)
    await expect(dialog).toHaveCSS("outline-style", "solid");
    await expect(dialog).toHaveCSS("outline-offset", "-2px");
    await page.keyboard.press("ArrowRight");
    await expect.poll(async () => (await scrollOf(dialog)).left).toBeGreaterThan(0);
  });
});

test.describe("V1 확대: 640px 이상", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "PC 폭에서만"));

  test("폭은 원본·창·비율로 정해지고 본문보다 작지 않으며 버튼이 없다", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BIG);
    const images = page.locator(".prose img.zoomable");
    const dialog = page.locator("dialog.lightbox");
    for (const img of await images.all()) {
      await img.scrollIntoViewIfNeeded();
      const width = Number(await img.getAttribute("width"));
      const height = Number(await img.getAttribute("height"));
      const inline = await layoutWidth(img);
      await img.click();
      const view = dialog.locator("img");
      const expected = Math.min(width, 1280 - 48, Math.max(720, (800 - 120) * (width / height)));
      expect(Math.abs((await layoutWidth(view)) - expected)).toBeLessThanOrEqual(1);
      expect(await layoutWidth(view)).toBeGreaterThanOrEqual(inline);
      await expect(dialog.locator(".lightbox__zoom")).toBeHidden();

      await view.click(); // PC에서는 그림을 눌러도 바뀌거나 닫히지 않는다
      await expect(dialog).toBeVisible();
      await expect(dialog).not.toHaveClass(/is-fit/);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test("창보다 긴 그림은 위가 잘리지 않고 화살표로 내려 본다", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 300 });
    await page.goto(BIG);
    // 가로/세로가 가장 작은(가장 긴) 그림을 고른다. 첫 그림이 납작하면 넘치지 않는다
    const images = page.locator(".prose img.zoomable");
    const ratios = await images.evaluateAll((els) =>
      els.map((el) => Number(el.getAttribute("width")) / Number(el.getAttribute("height"))),
    );
    const img = images.nth(ratios.indexOf(Math.min(...ratios)));
    await img.scrollIntoViewIfNeeded();
    await img.click();
    const dialog = page.locator("dialog.lightbox");
    await expect(dialog).toBeVisible();
    const view = dialog.locator("img");
    const before = await scrollOf(dialog);
    expect(before.moreY).toBeGreaterThan(0);
    expect(before.top).toBe(0);
    expect((await view.boundingBox())!.y).toBeGreaterThanOrEqual(0);

    await page.keyboard.press("ArrowDown");
    await expect.poll(async () => (await scrollOf(dialog)).top).toBeGreaterThan(0);
  });
});

// 디자인 51번: 그림·캡션 밖의 빈 곳을 누르면 닫힌다
const settled = (dialog: Locator) =>
  dialog.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));

test("51번: 캡션이 그림보다 넓어도 그림 옆을 누르면 닫히고, 캡션을 누르면 남는다", async ({ page }, info) => {
  // 640px 미만은 화면 맞춤(fit)에서, 이상은 그대로. 낮은 창이라 그림 옆이 빈다
  const small = info.project.name === "mobile";
  await page.setViewportSize(small ? { width: 568, height: 320 } : { width: 1280, height: 600 });
  await page.goto(BIG);
  const images = page.locator(".prose img.zoomable");
  // 옆이 비는 그림: 가로/세로 비가 가장 작은 것
  const ratios = await images.evaluateAll((els) =>
    els.map((el) => Number(el.getAttribute("width")) / Number(el.getAttribute("height"))),
  );
  const narrowest = images.nth(ratios.indexOf(Math.min(...ratios)));
  await narrowest.scrollIntoViewIfNeeded();
  await narrowest.click();
  const dialog = page.locator("dialog.lightbox");
  const view = dialog.locator("img");
  if (small) await dialog.getByRole("button", { name: "fit 화면에 맞추기" }).click();
  const caption = dialog.locator("figcaption");
  await caption.evaluate((el) => (el.textContent = "긴 설명 ".repeat(40)));
  await settled(dialog);

  await caption.click();
  await expect(dialog).toBeVisible();

  // figure 상자 안이면서 그림 왼쪽인 빈 곳
  const figure = (await dialog.locator("figure").boundingBox())!;
  const image = (await view.boundingBox())!;
  expect(image.x - figure.x).toBeGreaterThan(20);
  await page.mouse.click((figure.x + image.x) / 2, image.y + image.height / 2);
  await expect(dialog).toBeHidden();
});

test("51번: 640px 미만 크게 보기에서는 figure의 빈 곳이 닫지 않는다", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "모바일 폭에서만");
  const { dialog } = await openFirst(page);
  await expect(dialog.locator("figure")).toHaveCSS("pointer-events", "auto");
  await dialog.getByRole("button", { name: "fit 화면에 맞추기" }).click();
  await expect(dialog.locator("figure")).toHaveCSS("pointer-events", "none");
});

test.describe("51번: 터치 기기", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("fit·zoom을 누른 뒤 hover 색이 남지 않는다", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "모바일 폭에서만");
    const { dialog } = await openFirst(page);
    const plain = await dialog
      .getByRole("button", { name: "닫기" })
      .evaluate((el) => getComputedStyle(el).color);
    await dialog.getByRole("button", { name: "fit 화면에 맞추기" }).tap();
    const zoom = dialog.getByRole("button", { name: "zoom 크게 보기" });
    // 터치 뒤에도 브라우저는 :hover를 남긴다. 그 상태에서 재야 뜻이 있다
    await expect.poll(() => zoom.evaluate((el) => el.matches(":hover"))).toBe(true);
    // 다시 시도하는 단정은 나중에 풀린 값으로도 통과하므로 그 자리의 값을 한 번만 읽는다
    expect(await zoom.evaluate((el) => getComputedStyle(el).color)).toBe(plain);
  });
});
