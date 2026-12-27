import fs from "node:fs";
import path from "node:path";
import { expect, test, type Locator } from "@playwright/test";
import matter from "gray-matter";
import { gotoHome } from "./support/home";

// 디자인 42번(실제 Chrome 대조) R1~R5

const px = (locator: Locator) =>
  locator.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));

// 본문에 h2가 있는 공개 글 아무거나. 코드 블록 안의 `## `는 제목이 아니다
const postWithH2 = () => {
  const file = fs
    .readdirSync(path.resolve("posts"))
    .filter((name) => name.endsWith(".md"))
    .find((name) => {
      const { data, content } = matter(fs.readFileSync(path.resolve("posts", name), "utf8"));
      return !data.draft && /^## /m.test(content.replace(/^\s*(```|~~~)[\s\S]*?^\s*\1/gm, ""));
    });
  if (!file) throw new Error("h2가 있는 공개 글이 없습니다");
  return `/posts/${file.replace(/\.md$/, "")}`;
};

test("R1: 본문 글자는 DESIGN.md 크기이고 h2는 h1보다 작다", async ({ page }) => {
  await page.goto(postWithH2());
  // 콜아웃·표 안의 문단은 크기가 다를 수 있어 본문 바로 아래 문단을 잰다
  const body = await px(page.locator(".prose > p").first());
  expect(body).toBeGreaterThanOrEqual(16);
  expect(body).toBeLessThanOrEqual(17);
  const h2 = await px(page.locator(".prose h2").first());
  expect(h2).toBeGreaterThanOrEqual(21.9);
  expect(h2).toBeLessThanOrEqual(26);
  expect(h2).toBeLessThan(await px(page.locator("h1")));
});

test("R1: /privacy의 h2는 h3 크기다", async ({ page }) => {
  await page.goto("/privacy");
  const h2 = await px(page.locator(".prose h2").first());
  expect(h2).toBeGreaterThanOrEqual(18);
  expect(h2).toBeLessThanOrEqual(20);
});

test("R2: mono 화살표가 두 배 폭으로 그려지지 않는다", async ({ page }) => {
  await page.goto("/series");
  const width = await page.evaluate(async () => {
    const span = document.createElement("span");
    span.textContent = "→";
    span.style.cssText = "font: 13px var(--font-mono); white-space: nowrap; width: max-content";
    document.body.append(span);
    await document.fonts.ready;
    return span.getBoundingClientRect().width;
  });
  expect(width).toBeLessThan(12);
  // --font-mono가 next/font가 만든 글꼴 이름을 그대로 가리키고 그 글꼴이 로드된다
  const names = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    const first = (name: string) =>
      style.getPropertyValue(name).split(",")[0].replace(/["']/g, "").trim();
    return {
      mono: first("--font-mono"),
      next: first("--font-jetbrains-mono"),
      loaded: [...document.fonts]
        .filter((face) => face.status === "loaded")
        .map((face) => face.family.replace(/["']/g, "")),
    };
  });
  expect(names.mono).toBe(names.next);
  expect(names.loaded).toContain(names.mono);
});

test("R3: 헤더의 현재 위치에 2px 밑줄이 있다", async ({ page }) => {
  await page.goto("/about");
  const nav = page.getByRole("navigation", { name: "주요 메뉴" });
  const underline = (name: string) =>
    nav
      .getByRole("link", { name })
      .evaluate((el) => getComputedStyle(el, "::before").height);
  expect(await underline("about")).toBe("2px");
  expect(await underline("posts")).not.toBe("2px");
});

test("R4: 404의 검색 버튼이 팔레트를 연다", async ({ page }) => {
  await page.goto("/no-such-page");
  await page.getByRole("button", { name: "검색", exact: true }).click();
  await expect(page.getByRole("combobox", { name: "글 검색" })).toBeFocused();
});

test("R5: 카테고리 칩 테두리는 line-strong이다", async ({ page }) => {
  await gotoHome(page);
  const border = (locator: Locator) =>
    locator.evaluate((el) => getComputedStyle(el).borderTopColor);
  const chip = page.locator("button[aria-pressed='false']").first();
  // 홈 칩은 하이드레이션 때 교체된다. 다시 찾아 재시도하는 단정으로 비교한다(e2e.md)
  await expect(chip).toHaveCSS(
    "border-top-color",
    await border(page.getByRole("button", { name: "검색 (search)" })),
  );
});
