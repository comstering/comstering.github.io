import { expect, test } from "@playwright/test";
import { gotoHome } from "./support/home";

// PRD-005 F-SR-04·D2, 디자인 39번(D-16): 태그 목록(/tags)과 태그 상세(/tags/[tag]).
const TAG = "kubernetes";
const SINGLE = "blog"; // 글이 1편뿐인 태그(없어지면 이 테스트의 기준 태그만 바꾼다)

test("/tags: 글 수 묶음(많은 순), 묶음 안은 이름순, 묶음의 태그 수가 맞다", async ({ page }) => {
  await page.goto("/tags");
  await expect(page.locator("h1")).toHaveText("tags");
  await expect(page.locator("header p")).toHaveText(/^글 \d+편 · 태그 \d+개\. 글이 많은 태그부터 보여 줍니다\.$/);

  const groups = page.locator("section.tag-group");
  const count = await groups.count();
  expect(count).toBeGreaterThan(2);

  let previous = Infinity;
  let totalTags = 0;
  for (let i = 0; i < count; i += 1) {
    const group = groups.nth(i);
    const posts = Number((await group.locator("h2 span").first().textContent())!.replace("편", ""));
    expect(posts).toBeLessThan(previous); // 묶음은 글 수 내림차순
    previous = posts;

    const names = await group.locator(".tag-links a").evaluateAll((els) =>
      els.map((el) => el.textContent!.replace(/^#/, "")),
    );
    expect(names, `${posts}편 묶음 이름순`).toEqual([...names].sort());
    const label = await group.locator(".tag-group__n").textContent();
    expect(label).toBe(`${names.length} ${names.length === 1 ? "tag" : "tags"}`);
    totalTags += names.length;
  }
  // 리드의 태그 수와 모든 묶음의 태그 수 합이 같다
  const lead = await page.locator("header p").textContent();
  expect(Number(lead!.match(/태그 (\d+)개/)![1])).toBe(totalTags);
  // 1편 태그도 다른 태그와 같게 나온다(흐리게 하지 않음)
  await expect(page.getByRole("link", { name: `#${SINGLE}`, exact: true })).toBeVisible();
});

test("/tags: 링크는 태그 상세로 가고 터치 영역이 44px 이상이다", async ({ page }) => {
  await page.goto("/tags");
  const link = page.getByRole("link", { name: `#${TAG}`, exact: true });
  await expect(link).toHaveAttribute("href", `/tags/${TAG}`);
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.click();
  await expect(page).toHaveURL(new RegExp(`/tags/${TAG}$`));
});

test("/tags/[tag]: 경로·h1(#만 mute)·글 수·최신순 목록·h2 sr-only", async ({ page }) => {
  await page.goto(`/tags/${TAG}`);
  const nav = page.getByRole("navigation", { name: "현재 위치" });
  await expect(nav.getByRole("link", { name: "tags" })).toHaveAttribute("href", "/tags");
  await expect(nav.locator("[aria-current='page']")).toHaveText(TAG);
  await expect(page.locator("h1")).toHaveText(`#${TAG}`);
  await expect(page.locator("h1 span")).toHaveText("#");

  const rows = page.locator(".tag-posts article");
  const n = await rows.count();
  await expect(page.locator("header p")).toHaveText(`${n}개의 글`);
  expect(n).toBeGreaterThanOrEqual(2);
  const dates = await rows.locator("time").evaluateAll((els) => els.map((el) => el.getAttribute("datetime")!));
  expect(dates).toEqual([...dates].sort().reverse());
  // 모든 글에 이 태그가 달려 있다
  for (let i = 0; i < n; i += 1) await expect(rows.nth(i)).toContainText(`#${TAG}`);

  // 제목 단계: h1 → (sr-only) h2 → (연도 머리가 있으면) h3 → 글 제목 h3
  await expect(page.locator("h2.sr-only").first()).toHaveText(`${TAG} 태그 글 목록`);
  const years = new Set(dates.map((date) => date.slice(0, 4)));
  const yearHeads = page.locator("h3[id^='year-']");
  await expect(yearHeads).toHaveCount(n >= 6 && years.size > 1 ? years.size : 0);
});

test("관련 태그: 최대 5개, 자기 자신 제외, 태그 상세로 간다. all tags가 목록으로 돌려보낸다", async ({ page }) => {
  await page.goto(`/tags/${TAG}`);
  const related = page.getByRole("region", { name: "related tags" });
  const links = related.getByRole("link");
  const count = await links.count();
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThanOrEqual(5);
  const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute("href")!));
  expect(hrefs).not.toContain(`/tags/${TAG}`);
  expect(hrefs.every((href) => /^\/tags\/[a-z0-9-]+$/.test(href))).toBe(true);
  expect((await links.first().boundingBox())!.height).toBeGreaterThanOrEqual(44);

  await page.getByRole("link", { name: "all tags" }).click();
  await expect(page).toHaveURL(/\/tags$/);
});

test("1편뿐인 태그 페이지도 같은 틀이고 색인된다(D2: noindex 없음)", async ({ page, request }) => {
  await page.goto(`/tags/${SINGLE}`);
  await expect(page.locator("h1")).toHaveText(`#${SINGLE}`);
  await expect(page.locator("header p")).toHaveText("1개의 글");
  await expect(page.locator(".tag-posts article")).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/tags/${SINGLE}$`));

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toMatch(new RegExp(`<loc>[^<]*/tags/${SINGLE}</loc>`));
});

test("메타·OG: title, description, og:image(PNG), sitemap에 모든 태그", async ({ page, request }) => {
  await page.goto(`/tags/${TAG}`);
  await expect(page).toHaveTitle(`#${TAG} · Comstering`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    new RegExp(`^${TAG} 태그 글 \\d+편: `),
  );
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toMatch(new RegExp(`/tags/${TAG}/og\\.png$`));
  const png = await request.get(new URL(og!).pathname);
  expect(png.status()).toBe(200);
  expect(png.headers()["content-type"]).toContain("image/png");
  expect((await request.get("/tags/og.png")).status()).toBe(200);

  await page.goto("/tags");
  await expect(page).toHaveTitle("tags · Comstering");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /^주제별로 글 찾기\. 태그 \d+개$/);

  // 목록의 모든 태그가 sitemap에 있다
  const names = await page.locator(".tag-links a").evaluateAll((els) => els.map((el) => el.getAttribute("href")!));
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toMatch(/<loc>[^<]*\/tags<\/loc>/);
  for (const href of names) expect(sitemap, href).toContain(`${href}</loc>`);
});

test("태그 페이지는 360px에서도 가로로 넘치지 않는다", async ({ page }) => {
  for (const route of ["/tags", `/tags/${TAG}`, `/tags/${SINGLE}`]) {
    await page.goto(route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, route).toBeLessThanOrEqual(0);
  }
});

test("글 상세 끝 #tag는 태그 페이지 링크이고 터치 영역이 44px이다(PRD-005 5.4)", async ({ page }) => {
  await page.goto("/posts/karpenter");
  const links = page.locator("article > footer ul").first().getByRole("link");
  const count = await links.count();
  expect(count).toBeGreaterThan(1);
  const first = links.first();
  const name = ((await first.textContent()) ?? "").replace("#", "");
  await expect(first).toHaveAttribute("href", `/tags/${name}`);
  expect((await first.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await first.click();
  await expect(page).toHaveURL(new RegExp(`/tags/${name}$`));
  await expect(page.locator("h1")).toHaveText(`#${name}`);
});

test("홈 목록 항목의 #tag는 링크가 아니다(행 전체가 글 링크, 링크 안에 링크를 넣지 않는다)", async ({ page }) => {
  await gotoHome(page);
  const row = page.locator("article").first();
  await expect(row.locator("ul a")).toHaveCount(0);
});

test("없는 태그는 404다", async ({ request }) => {
  const response = await request.get("/tags/no-such-tag");
  expect(response.status()).toBe(404);
});

test("/tags 묶음은 ul > li > a 목록이다(PRD-005 6장, 디자인 41번 V7)", async ({ page }) => {
  await page.goto("/tags");
  const lists = page.locator("section ul.tag-links");
  expect(await lists.count()).toBeGreaterThan(0);
  await expect(page.locator("div.tag-links")).toHaveCount(0);
  for (const list of await lists.all()) {
    const items = list.locator(":scope > li");
    await expect(items.first().locator("> a")).toHaveAttribute("href", /^\/tags\//);
    await expect(list.getByRole("link")).toHaveCount(await items.count());
  }
  // li 기본 마커·여백이 없다
  const style = await lists.first().evaluate((el) => {
    const css = getComputedStyle(el);
    return [css.listStyleType, css.paddingLeft];
  });
  expect(style).toEqual(["none", "0px"]);
});

test("경로(breadcrumb) 링크는 터치 영역 44px 이상이다(NF-04, QA-1)", async ({ page }) => {
  for (const route of ["/tags/kubernetes", "/tags", "/series/eks-from-scratch", "/posts/karpenter"]) {
    await page.goto(route);
    const links = page.getByRole("navigation", { name: "현재 위치" }).getByRole("link");
    expect(await links.count(), route).toBeGreaterThanOrEqual(1);
    for (const link of await links.all()) {
      expect((await link.boundingBox())!.height, route).toBeGreaterThanOrEqual(44);
    }
  }
});
