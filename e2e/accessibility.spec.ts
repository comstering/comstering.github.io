import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { gotoHome } from "./support/home";

// 디자인 19번 Q9 새 규칙: 제목 단계를 건너뛰지 않고, 버튼 이름은 보이는 글자를 포함하며,
// 글자색을 opacity로 낮추지 않는다(대비 4.5:1은 토큰으로).
const PAGES = ["/", "/about", "/posts/karpenter", "/posts/custom-networking-karpenter-eni-troubleshooting"];

for (const route of PAGES) {
  test(`제목 단계를 건너뛰지 않는다: ${route}`, async ({ page }) => {
    await page.goto(route);
    const levels = await page
      .locator("h1, h2, h3, h4, h5, h6")
      .evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i], `${route} 제목 순서 ${levels.join("")}`).toBeLessThanOrEqual(
        levels[i - 1] + 1,
      );
    }
  });
}

test("코드 복사 버튼의 접근 가능한 이름은 보이는 글자(copy)다", async ({ page }) => {
  await page.goto("/posts/custom-networking-karpenter-eni-troubleshooting");
  const buttons = page.locator(".code__copy");
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i += 1) {
    await expect(buttons.nth(i)).not.toHaveAttribute("aria-label", /.+/);
    await expect(buttons.nth(i)).toHaveText("copy");
  }
});

test("칩 숫자는 opacity로 흐리게 하지 않는다", async ({ page }) => {
  await gotoHome(page);
  const counts = page.getByRole("group", { name: "카테고리 필터" }).locator("button > span");
  const total = await counts.count();
  expect(total).toBeGreaterThan(0);
  for (let i = 0; i < total; i += 1) {
    // 홈 칩은 하이드레이션 때 교체된다. 다시 찾아 재시도하는 단정을 쓴다(e2e.md)
    await expect(counts.nth(i)).toHaveCSS("opacity", "1");
  }
});

// 디자인 21번(impeccable audit, Q14)
const CODE_POST = "/posts/install-cilium-eks";

test("코드 블록 <pre>는 키보드로 닿고 이름이 있다 (WCAG 2.1.1)", async ({ page }) => {
  await page.goto(CODE_POST);
  const pres = page.locator(".code pre");
  const count = await pres.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i += 1) {
    await expect(pres.nth(i)).toHaveAttribute("tabindex", "0");
    await expect(pres.nth(i)).toHaveAttribute("role", "group");
    await expect(pres.nth(i)).toHaveAttribute("aria-label", /\S+ 코드$/);
  }
  // 복사 버튼 다음 Tab이 코드 블록으로 간다
  await page.locator(".code__copy").first().focus();
  await page.keyboard.press("Tab");
  await expect(pres.first()).toBeFocused();
});

for (const route of ["/", "/about", CODE_POST]) {
  test(`글자 200%에서 가로로 넘치지 않는다: ${route}`, async ({ page }) => {
    await page.goto(route);
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

// 시리즈 글의 도구 줄(목차·시리즈)은 좁은 폭에서만 넘친다. 위 루프는 데스크톱 1280 폭에서 돌아 못 잡는다.
// 댓글(giscus) iframe은 로딩 중에 320px에서 잠깐 넘쳐, 외부 요청을 막고 잰다.
const SERIES_POSTS = fs
  .readdirSync(path.resolve("out/posts"))
  .filter((name) => name.endsWith(".html"))
  .filter((name) =>
    fs.readFileSync(path.resolve("out/posts", name), "utf8").includes("series__toggle"),
  )
  .map((name) => name.replace(/\.html$/, ""));

for (const width of [320, 360, 406]) {
  test(`글자 200%·폭 ${width}에서 시리즈 글의 도구 줄이 넘치지 않는다`, async ({ page }) => {
    await page.route(/giscus\.app/, (route) => route.abort());
    await page.setViewportSize({ width, height: 800 });
    expect(SERIES_POSTS.length).toBeGreaterThan(0);
    const measure = () =>
      page.evaluate(() => {
        const root = document.documentElement;
        const toggle = document.querySelector(".series__toggle")!.getBoundingClientRect();
        return {
          page: root.scrollWidth - root.clientWidth,
          toggle: Math.ceil(toggle.right - root.clientWidth),
        };
      });
    for (const slug of SERIES_POSTS) {
      await page.goto(`/posts/${slug}`);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      for (const state of ["접힘", "펼침"]) {
        if (state === "펼침") {
          await page.locator(".series__toggle").click();
          await expect(page.locator(".series__toggle")).toHaveAttribute("aria-expanded", "true");
        }
        const overflow = await measure();
        expect.soft(overflow.page, `${slug} ${state}: 페이지`).toBeLessThanOrEqual(0);
        expect.soft(overflow.toggle, `${slug} ${state}: 시리즈 버튼`).toBeLessThanOrEqual(0);
      }
    }
  });
}

// 목차를 펼치면 시리즈 박스가 다음 줄로 가는데, 640px 이상에서는 현재 글 제목(nowrap)이 보여 따로 잰다.
for (const width of [640, 768]) {
  test(`글자 200%·폭 ${width}에서 목차를 펼쳐도 넘치지 않는다`, async ({ page }) => {
    await page.route(/giscus\.app/, (route) => route.abort());
    await page.setViewportSize({ width, height: 800 });
    for (const slug of SERIES_POSTS) {
      await page.goto(`/posts/${slug}`);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const summary = page.locator(".toc-inline > summary");
      if ((await summary.count()) === 0) continue;
      await summary.click();
      await expect(page.locator(".toc-inline")).toHaveAttribute("open", "");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect.soft(overflow, slug).toBeLessThanOrEqual(0);
    }
  });
}

// 1280px 이상에서 시리즈 없는 글의 도구 줄은 비어 있다. 비어 있으면 자리를 차지하지 않아야 한다.
test("1280px: 빈 도구 줄은 본문을 밀지 않는다", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  // 시리즈가 아니면서 목차가 있는 글이면 도구 줄이 그려지지만 1280px에서는 비어 있다
  const slug = fs
    .readdirSync(path.resolve("out/posts"))
    .filter((name) => name.endsWith(".html"))
    .map((name) => name.replace(/\.html$/, ""))
    .find((name) => {
      const html = fs.readFileSync(path.resolve("out/posts", `${name}.html`), "utf8");
      return html.includes("post-tools") && !html.includes("series__toggle");
    });
  expect(slug).toBeDefined();
  await page.goto(`/posts/${slug}`);
  const prose = page.locator(".prose");
  await expect(page.locator(".post-tools")).toHaveCount(1);
  const before = (await prose.boundingBox())!.y;
  await page.addStyleTag({ content: ".post-tools { display: none !important; }" });
  expect((await prose.boundingBox())!.y).toBe(before);
});

test("히트 영역: 헤더 링크·로고·칩은 위아래로 넓혀 44px가 된다", async ({ page }) => {
  await gotoHome(page);
  const targets = [
    page.getByRole("link", { name: /comstering/ }).first(),
    page.getByRole("navigation", { name: "주요 메뉴" }).getByRole("link", { name: "posts" }),
    page.getByRole("group", { name: "카테고리 필터" }).getByRole("button").first(),
  ];
  for (const target of targets) {
    const box = await target.boundingBox();
    expect(box).not.toBeNull();
    // 요소 위쪽 5px 지점을 눌러도 같은 요소가 잡힌다
    const hit = await target.evaluate((el, [x, y]) => {
      const found = document.elementFromPoint(x, y);
      return found === el || el.contains(found);
    }, [box!.x + box!.width / 2, box!.y - 5]);
    expect(hit).toBe(true);
  }
});

test("PC 목차는 aside 랜드마크가 아니다(landmark-complementary-is-top-level)", async ({ page }) => {
  await page.goto(CODE_POST);
  // 광고 자리도 aside가 아니라 `section[aria-label="광고"]`다(디자인 40번 부록 B)
  await expect(page.locator("aside")).toHaveCount(0);
});

test("본문 외부 링크는 noopener noreferrer를 명시한다", async ({ page }) => {
  await page.goto("/posts/bitnami-helm-chart-contribute");
  const rels = await page
    .locator(".prose a[target='_blank']")
    .evaluateAll((links) => links.map((a) => a.getAttribute("rel") ?? ""));
  expect(rels.length).toBeGreaterThan(0);
  for (const rel of rels) {
    expect(rel).toContain("noopener");
    expect(rel).toContain("noreferrer");
  }
});

// 지금 콘텐츠에 고정하지 않는다: 표와 코드 블록이 같이 있는 글을 산출물에서 고른다
const postWithTableAndCode = () => {
  const file = fs.readdirSync(path.resolve("out/posts")).find((name) => {
    if (!name.endsWith(".html")) return false;
    const html = fs.readFileSync(path.resolve("out/posts", name), "utf8");
    return html.includes('class="table-scroll"') && html.includes('class="code"');
  });
  if (!file) throw new Error("표와 코드 블록이 같이 있는 글이 out/posts에 없습니다");
  return `/posts/${file.replace(/\.html$/, "")}`;
};

test("표와 코드 블록은 키보드로 닿는 group이고 랜드마크를 늘리지 않는다", async ({ page }) => {
  await page.goto(postWithTableAndCode());
  const tables = page.locator(".prose .table-scroll");
  await expect(tables.first()).toBeVisible();
  await expect(page.locator('.prose .table-scroll[tabindex="0"][role="group"][aria-label="표"]')).toHaveCount(
    await tables.count(),
  );
  await expect(page.getByRole("group", { name: / 코드$/ }).first()).toBeVisible();
  await expect(page.getByRole("region", { name: / 코드$/ })).toHaveCount(0);
});

test("강제 색상(대비 테마)에서도 선택·현재 상태와 일치 표시가 남는다", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await gotoHome(page);
  const style = (selector: string, property: string) =>
    page.locator(selector).first().evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), property);

  const chips = '[aria-label="카테고리 필터"] button';
  expect(await style(`${chips}[aria-pressed="true"]`, "background-color")).not.toBe(
    await style(`${chips}[aria-pressed="false"]`, "background-color"),
  );
  expect(await style("header nav a[aria-current]", "text-decoration-line")).toBe("underline");

  await expect(async () => {
    await page.keyboard.press("ControlOrMeta+k");
    await expect(page.getByRole("dialog", { name: "사이트 검색" })).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10000 });
  // 검색어는 지금 색인의 첫 태그. 태그 행에 일치 표시가 생긴다
  const { tags } = (await (await page.request.get("/search-index.json")).json()) as { tags: { n: string }[] };
  await page.keyboard.type(tags[0].n);
  await expect(page.locator(".palette__item mark").first()).toBeVisible();
  expect(await style(".palette__item mark", "background-color")).not.toBe("rgba(0, 0, 0, 0)");
  expect(await style('.palette__item[aria-selected="true"]', "outline-style")).toBe("solid");
});

test("강제 색상에서도 About 외부 링크 화살표가 보인다", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/about");
  const links = page.locator(".about .link-ext");
  await expect(links.first()).toBeVisible();
  await expect(page.locator(".about .link-ext > svg")).toHaveCount(await links.count());
  for (const arrow of await page.locator(".about .link-ext > svg").all()) await expect(arrow).toBeVisible();
});
