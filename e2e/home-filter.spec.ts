import { expect, test } from "@playwright/test";
import { gotoHome } from "./support/home";

const BITNAMI = "/posts/bitnami-helm-chart-contribute";

test("?category=infra로 직접 들어가면 infra 칩이 선택되고 Bitnami 글이 포함된다", async ({
  page,
}) => {
  await gotoHome(page, "/?category=infra");
  await expect(page.getByRole("button", { name: /^infra/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(`a[href="${BITNAMI}"]`)).toBeVisible();
});

test("칩을 누르면 URL이 바뀌고 뒤로가기로 이전 필터가 복원된다", async ({
  page,
}) => {
  await gotoHome(page);
  await page.getByRole("button", { name: /^oss/ }).click();
  await expect(page).toHaveURL(/\?category=oss$/);
  await expect(page.getByRole("button", { name: /^oss/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: /^all/ }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goBack();
  await expect(page).toHaveURL(/\?category=oss$/);
  await expect(page.getByRole("button", { name: /^oss/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("잘못된 category 값은 all로 본다", async ({ page }) => {
  await gotoHome(page, "/?category=xyz");
  await expect(page.getByRole("button", { name: /^all/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("칩 숫자는 누르면 나오는 글 수와 같다", async ({ page }) => {
  await gotoHome(page);
  const chips = page.getByRole("group", { name: "카테고리 필터" }).locator("button");
  const total = await chips.count();
  expect(total).toBeGreaterThan(1);

  for (let i = 0; i < total; i += 1) {
    const chip = chips.nth(i);
    const count = Number((await chip.textContent())?.match(/(\d+)\s*$/)?.[1]);
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("article")).toHaveCount(count);
  }
});

test("홈 목록에는 이미지가 없다", async ({ page }) => {
  await gotoHome(page);
  await expect(page.locator("article").first()).toBeVisible();
  await expect(page.locator("main img")).toHaveCount(0);
});

test("글 상세 헤더의 카테고리는 필터 링크다", async ({ page }) => {
  await page.goto(BITNAMI);
  const links = page.locator("header a[href^='/?category=']");
  await expect(links).toHaveText(["infra", "oss"]);
  await links.nth(1).click();
  await expect(page).toHaveURL(/\?category=oss$/);
});

// 회귀: 데스크톱(≥1024px) 홈에서 글이 적은 카테고리를 고르면 칩 줄과 글 목록이 아래로 밀렸다(사이드바가 두 그리드 행에 걸쳐
// hero 행이 늘어남, 라이브 1280px에서 200~285px). 필터를 바꿔도 위쪽 레이아웃(hero 높이, 칩 줄 위치)은 그대로여야 한다.
// 기대값은 칩의 글 수에서 읽는다(글 수가 가장 적은 칩부터 고른다. 특정 카테고리·수치에 고정하지 않는다).
test("카테고리 필터를 바꿔도 hero 높이와 칩 줄 위치는 변하지 않는다(글 수가 적은 칩 포함)", async ({ page }) => {
  await gotoHome(page);
  const chips = page.getByRole("group", { name: "카테고리 필터" }).getByRole("button");
  await expect(chips.first()).toBeVisible();
  const entries = (await chips.allTextContents())
    .map((text) => ({ name: text.trim().split(/\s+/)[0], count: Number(text.trim().match(/(\d+)$/)?.[1] ?? 0) }))
    .filter((chip) => chip.name !== "all");
  expect(entries.length).toBeGreaterThan(1);
  const order = [...entries].sort((a, b) => a.count - b.count).map((chip) => chip.name);

  const top = () =>
    page.evaluate(() => ({
      chips: Math.round(document.querySelector('[aria-label="카테고리 필터"]')!.getBoundingClientRect().top + window.scrollY),
      hero: Math.round(document.querySelector(".home__hero")!.getBoundingClientRect().height),
    }));
  // 기준값은 글꼴 교체(한글 줄 높이 변화)가 끝난 뒤에 잰다(리눅스 CI는 글꼴 타이밍이 다르다)
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const baseline = await top();
  for (const name of [...order, "all", order[0], "all"]) {
    await page.getByRole("button", { name: new RegExp(`^${name}\\b`) }).click();
    await expect(page.getByRole("button", { name: new RegExp(`^${name}\\b`) })).toHaveAttribute("aria-pressed", "true");
    expect(await top(), `${name} 선택 후`).toEqual(baseline);
  }
});
