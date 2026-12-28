import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { loadSeriesRegistry } from "../src/lib/content/registry";
import { loadPopular } from "../src/lib/popular";
import { gotoHome } from "./support/home";
import { publishedSeries } from "./support/series";

// PRD-004 5.2·28번 8장·32번 "홈": 히어로(`$ history`), 사이드바(popular·series·tags), 첫 화면.
test("히어로: h1 하나(sr-only 사이트 이름), 명령 줄은 aria-hidden, 문구는 한 줄", async ({ page }) => {
  await gotoHome(page);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1, name: "Comstering's Dev Notes" })).toBeVisible();
  await expect(page.locator("h1 > span[aria-hidden='true']")).toHaveText("$ history");
  const sub = page.locator(".hero__sub");
  await expect(sub).toHaveText("실행해 본 것만 기록합니다");
  const lines = await sub.evaluate(
    (el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)),
  );
  expect(lines).toBe(1);
  // 지난 히어로 요소는 없다
  await expect(page.locator("main")).not.toContainText("최한수");
  await expect(page.getByRole("link", { name: /resume|about me/i })).toHaveCount(0);
});

test("첫 화면: 첫 글 제목이 스크롤 없이 보이고 가로로 넘치지 않는다", async ({ page }) => {
  await gotoHome(page);
  const viewport = page.viewportSize()!;
  // 홈 목록은 하이드레이션 때 Suspense 폴백(정적 HTML)에서 클라이언트 렌더로 교체된다(useSearchParams).
  // 교체 직전의 요소를 재면 boundingBox가 null이라 간헐적으로 실패하므로, 목록이 자리 잡을 때까지
  // 측정과 검사를 통째로 다시 시도한다. 검사 기준 자체는 그대로다(모든 조건이 한 번에 만족해야 통과).
  await expect(async () => {
    const box = await page.locator("article h3").first().boundingBox();
    expect(box, "첫 글 제목이 아직 그려지지 않았다").not.toBeNull();
    const bottom = box!.y + box!.height;
    expect(bottom).toBeLessThanOrEqual(viewport.height);
    // 디자인 측정값(1280×720 458px, 360×640 437px)에서 ±20px 이내(히어로 위 여백 0, 디자인 36번 3.3)
    expect(bottom).toBeLessThanOrEqual(viewport.width >= 1024 ? 478 : 457);
  }).toPass({ timeout: 10000 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  ).toBeLessThanOrEqual(0);
});

test("커서 깜빡임: 히어로 한 곳뿐이고 prefers-reduced-motion이면 정지", async ({ page }) => {
  await gotoHome(page);
  await expect(page.locator(".cursor-blink")).toHaveCount(1);
  expect(
    await page.locator(".cursor-blink").evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("cursor-blink");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await page.locator(".cursor-blink").evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  // 로고 커서는 정지(애니메이션 없음)
  expect(
    await page.locator(".site-header a").first().evaluate((el) => getComputedStyle(el.querySelector("span")!).animationName),
  ).toBe("none");
});

test("사이드바: 인기글 데이터가 없으면 popular를 숨기고 series·tags를 보인다", async ({ page }) => {
  await gotoHome(page);
  const aside = page.getByRole("complementary", { name: "사이드바" });
  await expect(aside.getByRole("heading", { level: 2 })).toHaveText(["// series", "// tags"]);
  // 공개 글이 있는 시리즈가 전부, 편수와 함께 나온다. 순서는 content/series.yaml 등록 순(/series 목록의 최신순과 다르다)
  const expected = Object.keys(loadSeriesRegistry()).flatMap((slug) => publishedSeries.filter((item) => item.slug === slug));
  expect(expected.length).toBe(publishedSeries.length);
  await expect(aside.locator(".feat-row__title a")).toHaveText(expected.map(({ slug }) => slug));
  await expect(aside.locator(".feat-row__year")).toHaveText(expected.map(({ ids }) => `${ids.length}편`));
  // 카테고리·최근글·About 링크는 없다
  await expect(aside.getByRole("link", { name: /about/i })).toHaveCount(0);
});

test("태그: 글 수 상위 10개는 태그 페이지 링크이고(44px), 블록 끝에 all tags →가 있다", async ({ page }) => {
  await gotoHome(page);
  const tags = page.locator(".side-tags a");
  await expect(tags).toHaveCount(10);
  const counts = await tags.locator("small").allTextContents();
  const numbers = counts.map(Number);
  expect(numbers).toEqual([...numbers].sort((a, b) => b - a));
  // 버튼이 아니라 링크(PRD-005 5.4, 디자인 39번 D-17), 터치 영역 44px
  await expect(page.locator(".side-tags button")).toHaveCount(0);
  // 링크 글자 `#eks`(글 수 small은 뺀다)와 href가 같은 태그를 가리킨다. 이름이 숫자로 끝나도(`ec2`) 안 깨진다
  const label = await tags
    .first()
    .evaluate((el) =>
      [...el.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent).join(""),
    );
  const name = label.replace(/^#/, "");
  await expect(tags.first()).toHaveAttribute("href", `/tags/${name}`);
  expect((await tags.first().boundingBox())!.height).toBeGreaterThanOrEqual(44);

  const all = page.getByRole("complementary", { name: "사이드바" }).getByRole("link", { name: /all tags/ });
  await expect(all).toHaveAttribute("href", "/tags");
  expect((await all.boundingBox())!.height).toBeGreaterThanOrEqual(44);

  await tags.first().click();
  await expect(page).toHaveURL(new RegExp(`/tags/${name}$`));
  await expect(page.locator("h1")).toHaveText(`#${name}`);
});

test("배치: 1024px 이상은 오른쪽 열, 미만은 글 목록 아래", async ({ page }) => {
  await gotoHome(page);
  const list = (await page.locator(".home__list").boundingBox())!;
  const aside = (await page.locator(".home__aside").boundingBox())!;
  if ((page.viewportSize()?.width ?? 0) >= 1024) {
    expect(aside.x).toBeGreaterThan(list.x + list.width - 1);
  } else {
    expect(aside.y).toBeGreaterThanOrEqual(list.y + list.height - 1);
  }
});

test("글 목록: 연도별 세로 리스트와 카테고리 칩은 그대로, 검색창은 없다", async ({ page }) => {
  await gotoHome(page);
  await expect(page.getByRole("group", { name: "카테고리 필터" })).toBeVisible();
  await expect(page.locator("main input")).toHaveCount(0);
  expect(await page.locator("article").count()).toBeGreaterThan(5);
});

test.describe("인기글 데이터(.cache/popular.json)", () => {
  const withFile = (content: string | null, fn: () => void) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "popular-"));
    const previous = process.cwd();
    try {
      if (content !== null) {
        fs.mkdirSync(path.join(dir, ".cache"));
        fs.writeFileSync(path.join(dir, ".cache", "popular.json"), content);
      }
      process.chdir(dir);
      fn();
    } finally {
      process.chdir(previous);
      fs.rmSync(dir, { recursive: true });
    }
  };
  const ids = new Set(["a", "b", "c", "d", "e", "f"]);

  test("파일이 없거나 깨졌거나 모양이 다르면 빈 목록(빌드는 실패하지 않는다)", () => {
    withFile(null, () => expect(loadPopular(ids)).toEqual([]));
    withFile("{not json", () => expect(loadPopular(ids)).toEqual([]));
    withFile('{"items":"x"}', () => expect(loadPopular(ids)).toEqual([]));
    withFile('{"items":[{"id":1}]}', () => expect(loadPopular(ids)).toEqual([]));
  });

  test("없는 글·draft는 빼고 최대 5편", () => {
    const items = ["a", "zzz", "b", "c", "d", "e", "f"].map((id, i) => ({ id, views: 100 - i }));
    withFile(JSON.stringify({ items }), () =>
      expect(loadPopular(ids).map((item) => item.id)).toEqual(["a", "b", "c", "d", "e"]),
    );
  });
});
