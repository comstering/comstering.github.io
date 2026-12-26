import { expect, test, type Page } from "@playwright/test";
import { gotoHome } from "./support/home";

// PR-24(PRD-004 5.6): 홈 WebSite·About Person JSON-LD, 홈 description.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;
const jsonLd = async (page: Page) =>
  (
    await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((els) => els.map((el) => el.textContent ?? ""))
  ).map((raw) => JSON.parse(raw) as Json);

test("홈: WebSite JSON-LD와 description(80~160자)", async ({ page }) => {
  await gotoHome(page);
  const webSite = (await jsonLd(page)).find((d) => d["@type"] === "WebSite");
  expect(webSite).toMatchObject({
    "@context": "https://schema.org",
    name: "Comstering's Dev Notes",
  });
  expect(webSite!.url).toMatch(/^https:\/\/comstering\.github\.io/);

  const description = await page
    .locator('head meta[name="description"]')
    .getAttribute("content");
  expect(description).toContain("실행해 본 것만 기록합니다.");
  const length = [...description!].length;
  expect(length).toBeGreaterThanOrEqual(80);
  expect(length).toBeLessThanOrEqual(160);
});

test("About: ProfilePage > Person(alumniOf·hasCredential, worksFor 없음)", async ({ page }) => {
  await page.goto("/about");
  const profilePage = (await jsonLd(page)).find((d) => d["@type"] === "ProfilePage");
  const person = profilePage!.mainEntity;
  expect(person["@type"]).toBe("Person");
  expect(person.name).toBe("최한수");
  expect(person.alternateName).toBe("comstering");
  expect(person.jobTitle).toBeTruthy();
  expect(person.sameAs.length).toBeGreaterThanOrEqual(2);
  expect(person.alumniOf[0]).toMatchObject({ "@type": "CollegeOrUniversity" });
  expect(person.hasCredential.length).toBeGreaterThanOrEqual(1);
  expect(person.hasCredential).toContainEqual(
    expect.objectContaining({
      "@type": "EducationalOccupationalCredential",
      recognizedBy: {
        "@type": "Organization",
        name: "Amazon Web Services Training and Certification",
      },
    }),
  );
  expect(person).not.toHaveProperty("worksFor");
});

test("글 상세: 기존 BlogPosting JSON-LD 유지", async ({ page }) => {
  await page.goto("/posts/karpenter");
  const types = (await jsonLd(page)).map((d) => d["@type"]);
  expect(types).toContain("BlogPosting");
});

// PRD-005 6장: 태그·시리즈 페이지 CollectionPage + BreadcrumbList, 상세는 글 ItemList(시리즈는 시리즈 순서)
const graph = async (page: Page) => {
  const nodes = (await jsonLd(page)).flatMap((d) => (d["@graph"] as Json[] | undefined) ?? [d]);
  return {
    collection: nodes.find((n) => n["@type"] === "CollectionPage")!,
    crumbs: nodes.find((n) => n["@type"] === "BreadcrumbList")!,
  };
};
const crumbNames = (crumbs: Json) =>
  (crumbs.itemListElement as Json[]).map((item) => [item.position, item.name, new URL(item.item).pathname]);

test("/tags·/series: CollectionPage + BreadcrumbList(홈 → 구간), 글 목록은 없다", async ({ page }) => {
  for (const [path, name] of [["/tags", "tags"], ["/series", "series"]]) {
    await page.goto(path);
    const { collection, crumbs } = await graph(page);
    expect(collection.name).toBe(name);
    expect(collection.url).toBe(`https://comstering.github.io${path}`);
    expect(collection).not.toHaveProperty("mainEntity");
    expect(crumbNames(crumbs)).toEqual([
      [1, "Comstering's Dev Notes", "/"],
      [2, name, path],
    ]);
  }
});

test("/tags/[tag]: BreadcrumbList 홈 → tags → #tag, ItemList는 글 수와 같다", async ({ page }) => {
  await page.goto("/tags/kubernetes");
  const { collection, crumbs } = await graph(page);
  expect(collection.name).toBe("#kubernetes");
  expect(crumbNames(crumbs).map((row) => row.slice(1))).toEqual([
    ["Comstering's Dev Notes", "/"],
    ["tags", "/tags"],
    ["#kubernetes", "/tags/kubernetes"],
  ]);
  const items = collection.mainEntity.itemListElement as Json[];
  expect(collection.mainEntity["@type"]).toBe("ItemList");
  expect(collection.mainEntity.numberOfItems).toBe(items.length);
  expect(items.length).toBeGreaterThan(1);
  expect(items.every((item) => /^https:\/\/comstering\.github\.io\/posts\//.test(item.url))).toBe(true);
  // 화면의 글 목록과 같은 수다
  await expect(page.locator("article")).toHaveCount(items.length);
});

test("/series/[slug]: ItemList는 시리즈 순서(1편 → N편)", async ({ page }) => {
  await page.goto("/series/eks-from-scratch");
  const { collection, crumbs } = await graph(page);
  expect(crumbNames(crumbs).map((row) => row[2])).toEqual(["/", "/series", "/series/eks-from-scratch"]);
  const items = collection.mainEntity.itemListElement as Json[];
  expect(items.map((item) => item.position)).toEqual(items.map((_, i) => i + 1));
  const onPage = await page.locator("ol.ep-list > li h3 a").evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  expect(items.map((item) => new URL(item.url).pathname)).toEqual(onPage);
});
