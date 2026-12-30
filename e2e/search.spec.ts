import zlib from "node:zlib";
import { expect, test, type Page } from "@playwright/test";
import {
  hasHangulSyllable,
  normalize,
  searchEntries,
  searchTags,
  findMatch,
  recentEntries,
  splitMatch,
  toChoseong,
  type SearchEntry,
  type SearchIndex,
  type SearchTag,
} from "../src/lib/search";
import { gotoHome } from "./support/home";

// PRD-004 5.7·G2-8, 디자인 25번 4장·31번 5장(O-8), PRD-005 5.5·G3-2·G3-4, 디자인 39번 D-18: 헤더 검색 팔레트.
const entry = (over: Partial<SearchEntry>): SearchEntry => ({
  t: "제목",
  desc: "설명",
  d: "2026-01-01",
  c: ["infra"],
  tags: [],
  h: [],
  u: "/posts/x",
  ...over,
});

const tag = (n: string, c: number, a: string[] = []): SearchTag => ({ n, c, a });

test.describe("검색 규칙", () => {
  const index = [
    entry({ t: "소제목만", d: "2026-03-01", u: "/a", h: ["ENI 설정"] }),
    entry({ t: "ENI 제목", d: "2026-01-01", u: "/b" }),
    entry({ t: "설명", desc: "eni를 다룬다", d: "2026-02-01", u: "/c" }),
    entry({ t: "다른 글", d: "2026-04-01", u: "/d" }),
  ];

  test("제목 일치 → 설명·태그·카테고리 → 소제목 순, 대소문자 무시", () => {
    const hits = searchEntries(index, "eni");
    expect(hits.map((hit) => hit.entry.u)).toEqual(["/b", "/c", "/a"]);
    expect(hits[2].heading).toBe("ENI 설정");
    expect(hits[0].heading).toBeNull();
  });

  test("같은 가중이면 최신 글 먼저", () => {
    const same = [
      entry({ t: "a", d: "2026-01-01", tags: ["k8s"], u: "/old" }),
      entry({ t: "b", d: "2026-05-01", tags: ["k8s"], u: "/new" }),
    ];
    expect(searchEntries(same, "k8s").map((hit) => hit.entry.u)).toEqual(["/new", "/old"]);
  });

  test("빈 입력은 최근 글 5편", () => {
    const many = Array.from({ length: 8 }, (_, i) =>
      entry({ d: `2026-01-0${i + 1}`, u: `/p${i}` }),
    );
    const hits = searchEntries(many, "  ");
    expect(hits).toHaveLength(5);
    expect(hits[0].entry.u).toBe("/p7");
    expect(recentEntries(many)).toEqual(hits);
  });

  test("맞는 글이 없으면 빈 목록, 맞은 글자는 나눠서 돌려준다", () => {
    expect(searchEntries(index, "zzzz")).toEqual([]);
    expect(splitMatch("Karpenter 설정", "PENT")).toEqual(["Kar", "pent", "er 설정"]);
    expect(splitMatch("Karpenter 설정", "zz")).toEqual(["Karpenter 설정", "", ""]);
  });
});

test.describe("정규화·별칭·초성 (PRD-005 5.5, G3-2)", () => {
  const tags = [
    tag("kubernetes", 7, ["k8s", "쿠버네티스"]),
    tag("karpenter", 3, ["카펜터"]),
    tag("custom-networking", 2),
    tag("eks", 8),
    tag("terraform", 3, ["테라폼"]),
  ];
  const index = [
    entry({ t: "EKS Custom Networking", tags: ["eks", "custom-networking"], u: "/cn", d: "2026-01-01" }),
    entry({ t: "Karpenter로 Node 늘리기", tags: ["karpenter", "kubernetes"], u: "/karp", d: "2026-02-01" }),
    entry({ t: "클러스터 구축", tags: ["eks", "kubernetes"], u: "/k8s", d: "2026-03-01" }),
    entry({
      t: "Terraform Associate 자격증 취득 후기",
      tc: toChoseong("Terraform Associate 자격증 취득 후기"),
      tags: ["terraform"],
      u: "/review",
      d: "2026-04-01",
      h: ["시험 후기 정리"],
    }),
    entry({ t: "회의록", tc: "ㅎㅇㄹ", tags: [], u: "/meeting", d: "2026-05-01", h: ["ㅎㄱ 소제목"] }),
  ];
  const urls = (query: string) => searchEntries(index, query, tags).map((hit) => hit.entry.u);

  test("띄어쓰기·하이픈·밑줄·대소문자·NFC 차이를 무시한다", () => {
    expect(normalize("Custom_Networking-A b")).toBe("customnetworkingab");
    // 자모가 풀려 있는(NFD) 한글도 같다
    expect(normalize("카펜터".normalize("NFD"))).toBe("카펜터");
    for (const query of ["custom networking", "custom-networking", "customnetworking", "CUSTOM  Networking"]) {
      expect(urls(query)).toEqual(["/cn"]);
    }
    expect(splitMatch("EKS Custom Networking", "custom-networking")).toEqual(["EKS ", "Custom Networking", ""]);
    expect(splitMatch("Karpenter 설정", "karpenter")).toEqual(["", "Karpenter", " 설정"]);
  });

  test("별칭은 정규 태그로 바꿔 그 태그가 달린 글도 찾는다(`k8s`, `카펜터`)", () => {
    expect(urls("k8s")).toEqual(["/k8s", "/karp"]);
    expect(urls("쿠버네티스")).toEqual(["/k8s", "/karp"]);
    expect(urls("카펜터")).toEqual(["/karp"]);
    // 정규 태그 이름 그대로면 지금처럼 태그 일치로 찾는다
    expect(urls("karpenter")).toEqual(["/karp"]);
  });

  test("초성(2자 이상)은 제목과 한글 별칭만 본다. 소제목은 뺀다. 가중은 가장 낮다", () => {
    // `ㅎㄱ`: 제목 "후기"의 초성 → /review. 소제목 "ㅎㄱ 소제목"은 글자 그대로 맞아(가중 100) 뒤에 온다
    expect(urls("ㅎㄱ")).toEqual(["/meeting", "/review"]);
    // `ㅋㅍㅌ`: 한글 별칭 "카펜터"의 초성 → karpenter 태그가 달린 글
    expect(urls("ㅋㅍㅌ")).toEqual(["/karp"]);
    // 1자는 초성 검색이 아니다
    expect(urls("ㅎ")).toEqual(["/meeting"]);
    // 소제목의 한글은 초성 대상이 아니다: "시험 후기 정리"로는 맞지 않는다
    expect(urls("ㅅㅎㅎㄱ")).toEqual([]);
    expect(hasHangulSyllable("EKS")).toBe(false);
    expect(toChoseong("후기 Karpenter 쌍")).toBe("ㅎㄱ Karpenter ㅆ");
  });

  test("태그 결과: 이름 완전 일치 > 앞부분 > 중간 > 별칭, 같으면 글 수 순, 최대 3개, total은 전체", () => {
    const many = [tag("eks", 8), tag("eks-anywhere", 1), tag("steks", 5), tag("kubernetes", 7, ["eks용"]), tag("aws", 6)];
    const { hits, total } = searchTags(many, "eks");
    expect(hits.map((hit) => hit.tag.n)).toEqual(["eks", "eks-anywhere", "steks"]);
    expect(total).toBe(4);
    expect(searchTags(many, "  ")).toEqual({ hits: [], total: 0 });
    expect(searchTags(many, "zzzz").total).toBe(0);
  });

  test("별칭으로 맞으면 그 별칭을 알려 주고, 이름으로 맞으면 알리지 않는다", () => {
    expect(searchTags(tags, "k8s").hits).toEqual([{ tag: tags[0], alias: "k8s" }]);
    expect(searchTags(tags, "ㅋㅍㅌ").hits).toEqual([{ tag: tags[1], alias: "카펜터" }]);
    expect(searchTags(tags, "kuber").hits).toEqual([{ tag: tags[0], alias: null }]);
    // 이름에 공백을 넣어도 이름으로 맞는다
    expect(searchTags(tags, "custom networking").hits).toEqual([{ tag: tags[2], alias: null }]);
  });

  test("한글 조합 중인 입력(`카펜ㅌ`, `캎`)도 결과가 비지 않는다(R1-1)", () => {
    // 카펜터를 치는 동안의 값. 중간의 `카페`는 그 자체로 다른 말(카페 ≠ 카펜의 앞)이라 맞추지 않는다
    for (const typing of ["카", "캎", "카펜", "카펜ㅌ", "카펜터"]) {
      expect(searchTags(tags, typing).hits.map((hit) => hit.tag.n), typing).toContain("karpenter");
    }
    // 글 결과는 별칭을 2자 이상 쳤을 때부터 넓어진다(R1-3)
    for (const typing of ["카펜", "카펜ㅌ", "카펜터"]) {
      expect(urls(typing), typing).toContain("/karp");
    }
    expect(searchTags(tags, "쿠버네티ㅅ").hits.map((hit) => hit.tag.n)).toEqual(["kubernetes"]);
    // 받침이 겹받침이라 초성이 될 수 없으면 다음 음절로 보지 않는다
    expect(findMatch("카펜터", "\uce7f")).toBeNull();
    // 맞은 곳 표시는 다음 음절까지 한 글자로 잡는다
    expect(splitMatch("카펜터 설치", "카펜ㅌ")).toEqual(["", "카펜터", " 설치"]);
    expect(splitMatch("카펜터 설치", "캎")).toEqual(["", "카펜", "터 설치"]);
    // 앞이 음절이 아닌 낱자 자음은 조합 중이 아니라 초성 검색어다
    expect(findMatch("ㅎㅇㄹ", "ㅎㄱ")).toBeNull();
    // 조합 중인 값이 엉뚱한 곳에 맞지는 않는다
    expect(searchTags(tags, "카펜ㅋ").total).toBe(0);
  });

  test("별칭으로 글까지 넓히는 것은 검색어가 2자 이상일 때만(R1-3)", () => {
    expect(searchTags(tags, "스").hits.map((hit) => hit.tag.n)).toEqual(["kubernetes"]);
    // 제목 "클러스터"에 글자 그대로 맞는 글만 나오고, 별칭으로 넓어진 kubernetes 글(/karp)은 없다
    expect(urls("스")).toEqual(["/k8s"]);
    expect(urls("네티")).toEqual(["/k8s", "/karp"]);
  });

  test("G3-4: 글 100편 규모에서 한 번 검색이 100ms 안에 끝난다", () => {
    const many = Array.from({ length: 100 }, (_, i) =>
      entry({
        t: `글 제목 ${i} 후기 Karpenter`,
        tc: toChoseong(`글 제목 ${i} 후기 Karpenter`),
        d: `2026-01-${String((i % 28) + 1).padStart(2, "0")}`,
        u: `/p${i}`,
        tags: ["eks", `tag-${i % 30}`],
        h: Array.from({ length: 12 }, (_, k) => `소제목 ${i}-${k}`),
      }),
    );
    const manyTags = Array.from({ length: 60 }, (_, i) => tag(`tag-${i}`, i + 1, [`별칭${i}`]));
    for (const query of ["karpenter", "ㅎㄱ", "별칭3", "zzzz"]) {
      const started = performance.now();
      searchTags(manyTags, query);
      searchEntries(many, query, manyTags);
      expect(performance.now() - started).toBeLessThan(100);
    }
  });
});

const palette = (page: Page) => page.getByRole("dialog", { name: "사이트 검색" });
// 하이드레이션 전에 누른 단축키는 무시되므로, 열릴 때까지 1초 간격으로 다시 누른다
const open = async (page: Page) => {
  await page.waitForLoadState("networkidle");
  await expect(async () => {
    if (!(await palette(page).isVisible())) await page.keyboard.press("ControlOrMeta+k");
    await expect(palette(page)).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10000 });
};

for (const route of ["/", "/about", "/posts/karpenter"]) {
  test(`G2-8 ${route}: ⌘K → 검색어 → ↓ → Enter로 글에 도달한다(마우스 없이)`, async ({ page }) => {
    await page.goto(route);
    await open(page);
    await expect(page.getByRole("combobox")).toBeFocused();
    await page.keyboard.type("terraform");
    await expect(page.getByRole("option").first()).toBeVisible();
    await page.keyboard.press("ArrowDown");
    const target = page.getByRole("option", { selected: true });
    const href = await target.getAttribute("href");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${href}/?$`));
    await expect(palette(page)).toBeHidden();
  });
}

test("헤더 버튼: 이름 `검색 (search)`, aria-keyshortcuts, 클릭으로 열린다", async ({ page }) => {
  await gotoHome(page);
  const button = page.getByRole("button", { name: "검색 (search)" });
  await expect(button).toHaveAttribute("aria-keyshortcuts", "Meta+K Control+K");
  await page.waitForLoadState("networkidle");
  await expect(async () => {
    if (!(await palette(page).isVisible())) await button.click();
    await expect(palette(page)).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10000 });
});

test("처음 열 때 300ms를 기다리지 않고 입력란에 포커스가 간다(QA-11)", async ({ page }) => {
  await page.goto("/about", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    let pressed = 0;
    document.addEventListener("keydown", () => (pressed ||= performance.now()), true);
    document.addEventListener("focusin", (event) => {
      if ((event.target as Element).matches(".palette__input"))
        document.body.dataset.paletteMs = String(performance.now() - pressed);
    });
  });
  await page.keyboard.press("ControlOrMeta+k");
  await expect(page.locator("body")).toHaveAttribute("data-palette-ms", /\d/);
  const ms = Number(await page.locator("body").getAttribute("data-palette-ms"));
  expect(ms).toBeLessThan(200);
});

test("버튼에 마우스를 올리면 팔레트 코드를 미리 받고, 열자마자 친 글자가 남는다(QA-11)", async ({ page }) => {
  await page.goto("/about", { waitUntil: "networkidle" });
  const script = page.waitForResponse((response) => response.url().endsWith(".js"));
  await page.getByRole("button", { name: "검색 (search)" }).hover();
  await (await script).finished();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("karp");
  await expect(page.getByRole("combobox", { name: "글 검색" })).toHaveValue("karp");
});

// 느린 네트워크: 팔레트 코드가 도착하기 전에 친 글자(선로딩하지 않는다)
const delayScripts = async (page: Page) => {
  let release!: () => void;
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*.js", async (route) => {
    await released;
    await route.continue();
  });
  return release;
};

test("팔레트 코드가 오기 전에 친 글자가 남고, Esc는 열기 전 자리로 돌아간다", async ({ page }) => {
  await page.goto("/about", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 300));
  const before = await page.evaluate(() => window.scrollY);
  const release = await delayScripts(page);
  const button = page.getByRole("button", { name: "검색 (search)" });
  const input = page.getByRole("textbox", { name: "글 검색" });
  // focus()는 sticky 헤더의 버튼에서 문서를 맨 위로 스크롤한다
  await button.evaluate((el) => el.focus({ preventScroll: true }));
  await page.keyboard.press("Enter");
  await expect(input).toBeFocused();
  await page.keyboard.type("karp");
  await expect(palette(page)).toHaveCount(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  release();
  await expect(page.getByRole("combobox", { name: "글 검색" })).toHaveValue("karp");
  await expect(page.getByRole("combobox", { name: "글 검색" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("팔레트 코드를 기다리다 Esc를 누르면 코드가 와도 열지 않는다", async ({ page }) => {
  await page.goto("/about", { waitUntil: "networkidle" });
  const release = await delayScripts(page);
  const button = page.getByRole("button", { name: "검색 (search)" });
  await page.evaluate(() => window.scrollTo(0, 300));
  await button.evaluate((el) => el.focus({ preventScroll: true }));
  await page.keyboard.press("ControlOrMeta+k");
  await expect(page.getByRole("textbox", { name: "글 검색" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(300);
  const script = page.waitForResponse((response) => response.url().endsWith(".js"));
  release();
  await (await script).finished();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "글 검색" })).toHaveCount(0);
});

test("팔레트 코드를 못 받으면 닫힌 상태로 돌아가고, 다시 열면 받아서 열린다", async ({ page }) => {
  await page.goto("/about", { waitUntil: "networkidle" });
  let failed = 0;
  await page.route("**/*.js", (route) => {
    failed += 1;
    return route.abort();
  });
  const input = page.getByRole("textbox", { name: "글 검색" });
  await page.keyboard.press("ControlOrMeta+k");
  await expect.poll(() => failed).toBeGreaterThan(0);
  await expect(input).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.unroute("**/*.js");
  await page.keyboard.press("ControlOrMeta+k");
  const combobox = page.getByRole("combobox", { name: "글 검색" });
  await expect(combobox).toBeFocused();
  // 빈 입력은 최근 글을 보여 준다(특정 검색어에 묶지 않는다)
  await expect(palette(page).getByRole("option").first()).toBeVisible();
  await page.keyboard.type("karp");
  await expect(combobox).toHaveValue("karp");
});

test("`/`는 입력란 밖에서 열고, 입력 중에는 열지 않는다", async ({ page }) => {
  await gotoHome(page);
  await page.waitForLoadState("networkidle");
  await expect(async () => {
    if (!(await palette(page).isVisible())) await page.keyboard.press("/");
    await expect(palette(page)).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10000 });
  await page.keyboard.type("a/b");
  await expect(page.getByRole("combobox")).toHaveValue("a/b");
});

test("Esc로 닫으면 열기 전 자리로 포커스가 돌아온다", async ({ page }) => {
  await gotoHome(page);
  const button = page.getByRole("button", { name: "검색 (search)" });
  await page.waitForLoadState("networkidle");
  await button.focus();
  await expect(async () => {
    if (!(await palette(page).isVisible())) await page.keyboard.press("Enter");
    await expect(palette(page)).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10000 });
  await page.keyboard.press("Escape");
  await expect(palette(page)).toBeHidden();
  await expect(button).toBeFocused();
});

test("터치용 닫기 버튼(esc)으로 닫을 수 있다", async ({ page }) => {
  await gotoHome(page);
  await open(page);
  const close = palette(page).getByRole("button", { name: "esc 닫기" });
  // 보이는 글자: 640px 이상은 키 모양 esc, 미만(터치)은 닫기. 이름은 둘 다 포함한다
  await expect(close).toContainText((page.viewportSize()?.width ?? 0) >= 640 ? "esc" : "닫기");
  await close.click();
  await expect(palette(page)).toBeHidden();
});

test("Tab은 팔레트 안에 머문다(포커스 트랩)", async ({ page }) => {
  await gotoHome(page);
  await open(page);
  for (let i = 0; i < 4; i += 1) await page.keyboard.press("Tab");
  await expect(page.getByRole("combobox")).toBeFocused();
});

test("빈 입력은 최근 글 5편, 결과 수를 role=status로 알린다", async ({ page }) => {
  await gotoHome(page);
  await open(page);
  await expect(page.getByRole("option")).toHaveCount(5);
  await expect(palette(page).getByRole("status")).toHaveText("최근 글 5편");
  await page.keyboard.type("karpenter");
  const posts = (await page.getByRole("option").count()) - (await page.locator(".palette__item--tag").count());
  await expect(palette(page).getByRole("status")).toHaveText(`태그 1개, 글 ${posts}개`);
  await page.keyboard.type("zzzz");
  await expect(palette(page).getByRole("status")).toHaveText("검색 결과 없음");
  await expect(page.getByRole("combobox")).toHaveAttribute("aria-expanded", "false");
});

test("시안 예시: karpenter → 3편, ENI → 3편(소제목 일치 줄 포함)", async ({ page }) => {
  await gotoHome(page);
  await open(page);
  await page.keyboard.type("karpenter");
  // 태그 1개(`#karpenter`) + 글 3편
  await expect(page.getByRole("option")).toHaveCount(4);
  await expect(page.locator(".palette__item--tag")).toHaveCount(1);
  await page.getByRole("combobox").fill("ENI");
  await expect(page.getByRole("option")).toHaveCount(3);
});

test("소제목에서만 맞은 글은 `# 소제목` 줄이 보인다", async ({ page }) => {
  await gotoHome(page);
  await open(page);
  await page.keyboard.type("시험 난이도");
  const row = page.getByRole("option").first();
  await expect(row.locator(".palette__item-sub")).toContainText("# 시험 난이도");
});

test("처음 열기 전에는 팔레트 코드·인덱스를 내려받지 않는다", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await gotoHome(page);
  await page.waitForLoadState("networkidle");
  expect(requests.some((url) => url.includes("search-index.json"))).toBe(false);
  await open(page);
  await expect.poll(() => requests.some((url) => url.includes("search-index.json"))).toBe(true);
});

test("/search-index.json: 글 목록과 같은 수, draft 없음, 소제목·제목 초성 포함, 태그는 태그 페이지와 같다", async ({ request }) => {
  const response = await request.get("/search-index.json");
  expect(response.ok()).toBe(true);
  const index = (await response.json()) as SearchIndex;
  expect(index.posts.length).toBeGreaterThan(0);
  expect(index.posts.every((item) => item.u.startsWith("/posts/"))).toBe(true);
  expect(index.posts.some((item) => item.h.length > 0)).toBe(true);
  // 제목에 한글이 있으면 초성이 있고, 없으면 없다
  for (const item of index.posts) {
    expect(item.tc).toBe(hasHangulSyllable(item.t) ? toChoseong(item.t) : undefined);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const item of index.posts) expect(sitemap).toContain(item.u);
  // 태그: 글 수가 있는 정규 태그만, 많은 순. 한글 별칭이 들어 있다
  expect(index.tags.length).toBeGreaterThan(0);
  for (const item of index.tags) {
    expect(item.c).toBeGreaterThan(0);
    expect(sitemap).toContain(`/tags/${item.n}<`);
  }
  expect(index.tags.map((item) => item.c)).toEqual([...index.tags.map((item) => item.c)].sort((a, b) => b - a));
  expect(index.tags.find((item) => item.n === "karpenter")?.a).toContain("카펜터");
  // 이름과 같은 별칭(`custom networking`)은 인덱스에서 뺀다
  expect(index.tags.find((item) => item.n === "custom-networking")?.a ?? []).not.toContain("custom networking");
});

test("G3-4: 검색 인덱스는 글 100편으로 늘려도 gzip 50KB 아래다", async ({ request }) => {
  const body = await (await request.get("/search-index.json")).body();
  const posts = (JSON.parse(body.toString("utf8")) as SearchIndex).posts.length;
  expect((zlib.gzipSync(body).length / posts) * 100).toBeLessThan(50 * 1024);
});

test("O-8: 팔레트가 열린 동안 배경 스크롤이 잠기고 닫으면 위치가 그대로다", async ({ page }) => {
  await page.goto("/posts/karpenter");
  await page.evaluate(() => window.scrollTo(0, 600));
  const before = await page.evaluate(() => window.scrollY);
  await open(page);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
  await page.mouse.move(5, 5);
  await page.mouse.wheel(0, 800);
  await page.keyboard.press("PageDown");
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  await page.keyboard.press("Escape");
  await expect(palette(page)).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).overflow))
    .not.toBe("hidden");
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("홈에는 글 검색창이 없다(검색은 헤더 팔레트 하나)", async ({ page }) => {
  await gotoHome(page);
  await expect(page.getByRole("searchbox")).toHaveCount(0);
  await expect(page.locator('main input[type="search"]')).toHaveCount(0);
});

// G3-2, 디자인 39번 D-18: 팔레트 태그 그룹
const typeQuery = async (page: Page, query: string) => {
  await gotoHome(page);
  await open(page);
  await page.keyboard.type(query);
};
const tagRows = (page: Page) => page.locator(".palette__item--tag");
const group = (page: Page, label: RegExp) =>
  palette(page).locator(".palette__group").filter({ hasText: label });

test("G3-2 `카펜터` → `#karpenter`(`카펜터 → karpenter`)와 Karpenter 글", async ({ page }) => {
  await typeQuery(page, "카펜터");
  await expect(group(page, /^tags 1$/)).toBeVisible();
  const row = tagRows(page).first();
  await expect(row.locator(".palette__item-title")).toHaveText("#karpenter");
  await expect(row.locator(".palette__item-sub")).toHaveText("카펜터 → karpenter");
  await expect(row.locator(".palette__item-meta")).toHaveText(/^\d+편$/);
  await expect(group(page, /^posts \d+$/)).toBeVisible();
  const titles = await page.locator(".palette__item:not(.palette__item--tag) .palette__item-title").allTextContents();
  expect(titles.length).toBeGreaterThan(0);
  expect(titles.some((title) => /karpenter/i.test(title))).toBe(true);
  await expect(palette(page).getByRole("status")).toHaveText(`태그 1개, 글 ${titles.length}개`);
});

test("G3-2 `k8s` → `#kubernetes`(`k8s → kubernetes`)와 kubernetes 글, Enter로 태그 페이지", async ({ page }) => {
  await typeQuery(page, "k8s");
  const row = tagRows(page).first();
  await expect(row.locator(".palette__item-title")).toHaveText("#kubernetes");
  await expect(row.locator(".palette__item-sub")).toHaveText("k8s → kubernetes");
  await expect(row).toHaveAttribute("aria-selected", "true");
  await expect(group(page, /^posts \d+$/)).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/tags\/kubernetes\/?$/);
  await expect(palette(page)).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("#kubernetes");
});

test("G3-2 `custom networking`은 `custom-networking` 글을 찾고, 태그 행은 보조 줄이 없다", async ({ page }) => {
  await typeQuery(page, "custom networking");
  const row = tagRows(page).first();
  await expect(row.locator(".palette__item-title")).toHaveText("#custom-networking");
  await expect(row.locator(".palette__item-sub")).toHaveCount(0);
  const titles = await page.locator(".palette__item:not(.palette__item--tag) .palette__item-title").allTextContents();
  expect(titles.some((title) => /custom network/i.test(title))).toBe(true);
});

test("G3-2 초성 `ㅎㄱ` → 제목에 `후기`가 든 글 모두, `ㅋㅍㅌ` → `#karpenter`", async ({ page, request }) => {
  // 기대값은 인덱스에서 읽는다(제목에 "후기"가 든 글 전부가 결과에 있어야 한다)
  const index = (await (await request.get("/search-index.json")).json()) as SearchIndex;
  const expected = index.posts.filter((post) => post.t.includes("후기")).map((post) => post.u);
  expect(expected.length).toBeGreaterThan(0);

  await typeQuery(page, "ㅎㄱ");
  // evaluateAll은 결과가 그려지길 기다리지 않으므로, 인덱스가 늦게 오면 빈 배열이 된다. 다 나올 때까지 다시 읽는다
  await expect
    .poll(() => page.locator(".palette__item:not(.palette__item--tag)").evaluateAll((els) => els.map((el) => el.getAttribute("href"))))
    .toEqual(expect.arrayContaining(expected));

  await page.getByRole("combobox").fill("ㅋㅍㅌ");
  await expect(tagRows(page).first().locator(".palette__item-title")).toHaveText("#karpenter");
  await expect(tagRows(page).first().locator(".palette__item-sub")).toHaveText("카펜터 → karpenter");
});

test("태그는 글 위에 최대 3개, `tags N`의 N은 맞은 전체 수. 선택은 태그·글 전체 행을 지나간다", async ({ page }) => {
  await typeQuery(page, "e");
  const rows = tagRows(page);
  await expect(rows).toHaveCount(3);
  const label = await group(page, /^tags \d+$/).textContent();
  expect(Number(label?.replace("tags ", ""))).toBeGreaterThan(3);
  // 태그가 글보다 위
  const order = await palette(page).locator(".palette__group").allTextContents();
  expect(order[0]).toMatch(/^tags /);
  expect(order[1]).toMatch(/^posts /);
  // ↓로 태그 행 3개를 지나 첫 글에 닿는다
  const input = page.getByRole("combobox");
  for (let i = 0; i < 3; i += 1) await page.keyboard.press("ArrowDown");
  const firstPost = page.locator(".palette__item:not(.palette__item--tag)").first();
  await expect(firstPost).toHaveAttribute("aria-selected", "true");
  await expect(input).toHaveAttribute("aria-activedescendant", (await firstPost.getAttribute("id")) ?? "");
});

test("한글 조합 중인 값(`카펜ㅌ`)에서도 태그 행이 남는다(R1-1)", async ({ page }) => {
  await typeQuery(page, "카펜ㅌ");
  await expect(tagRows(page).first().locator(".palette__item-title")).toHaveText("#karpenter");
  await expect(tagRows(page).first().locator(".palette__item-sub")).toHaveText("카펜터 → karpenter");
  await expect(palette(page).getByRole("status")).not.toHaveText("검색 결과 없음");
});

test("구분 문자만 치면(`-`) 입력이 없는 것과 같다: recent 라벨과 `최근 글 5편`(R1-2)", async ({ page }) => {
  await typeQuery(page, "-");
  await expect(page.getByRole("option")).toHaveCount(5);
  await expect(group(page, /^recent$/)).toBeVisible();
  await expect(group(page, /^posts/)).toHaveCount(0);
  await expect(palette(page).getByRole("status")).toHaveText("최근 글 5편");
});

test("글도 태그도 없으면 안내 문구와 `검색 결과 없음`, 그룹 라벨은 없다", async ({ page }) => {
  await typeQuery(page, "zzzz");
  await expect(palette(page).locator(".palette__empty")).toContainText("‘zzzz’에 대한 글이나 태그가 없습니다.");
  await expect(palette(page).locator(".palette__empty")).toContainText("한글 이름(카펜터)이나 초성(ㅋㅍㅌ)으로도 찾을 수 있습니다.");
  await expect(palette(page).getByRole("status")).toHaveText("검색 결과 없음");
  await expect(group(page, /^tags/)).toHaveCount(0);
  await expect(group(page, /^posts/)).toHaveCount(0);
});

test("자음 한 글자(`ㅎ`)의 빈 결과는 초성 2자 규칙을 알려 준다(디자인 41번 ②)", async ({ page }) => {
  await typeQuery(page, "ㅎ");
  // 낱자 `ㅎ`이 그대로 든 글·태그가 없어 결과는 비고, 안내 문구가 2자 규칙을 알려 준다
  const empty = palette(page).locator(".palette__empty");
  await expect(page.getByRole("option")).toHaveCount(0);
  await expect(empty).toContainText("초성은 두 글자 이상 입력해 주세요(예: ㅋㅍㅌ).");
  await page.getByRole("combobox").fill("zzzz");
  await expect(empty).not.toContainText("초성은 두 글자");
  await expect(empty).toContainText("초성(ㅋㅍㅌ)으로도 찾을 수 있습니다.");
});

test("태그 행의 `N편`은 360px에서도 이름 줄 오른쪽에 있다(디자인 41번 ③)", async ({ page }) => {
  await typeQuery(page, "k8s");
  const row = tagRows(page).first();
  const title = await row.locator(".palette__item-title").boundingBox();
  const sub = await row.locator(".palette__item-sub").boundingBox();
  const meta = await row.locator(".palette__item-meta").boundingBox();
  // 이름 줄과 같은 줄(보조 줄보다 위)이고 이름보다 오른쪽
  expect(meta!.y).toBeLessThan(sub!.y);
  expect(meta!.x).toBeGreaterThan(title!.x + 40);
  expect(Math.abs(meta!.y + meta!.height / 2 - (title!.y + title!.height / 2))).toBeLessThan(title!.height);
});

test("긴 결과 제목은 640px 미만에서 두 줄까지 보이고, 그 이상은 한 줄이다(디자인 46번 V4)", async ({ page }) => {
  await page.goto("/about");
  await open(page);
  const title = page.locator(".palette__item-title").first();
  await title.evaluate((el) => (el.textContent = "Cilium과 Istio Ambient를 함께 쓸 때 새 노드의 네트워크가 끊기는 문제 ".repeat(3)));
  const lines = await title.evaluate((el) => Math.round(el.clientHeight / parseFloat(getComputedStyle(el).lineHeight)));
  expect(lines).toBe((page.viewportSize()?.width ?? 0) < 640 ? 2 : 1);
});

test("팔레트 결과 목록은 스크롤을 넘기지 않고, 안내 문구는 …로 끝난다(V19)", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/search-index.json", async (route) => {
    await held;
    await route.continue();
  });
  await gotoHome(page);
  const dialog = page.locator("dialog.palette");
  await expect(async () => {
    await page.keyboard.press("ControlOrMeta+k");
    await expect(dialog).toBeVisible({ timeout: 1000 });
  }).toPass();

  await expect(dialog.getByText("검색 목록을 불러오는 중…")).toBeAttached();
  await expect(dialog.getByRole("combobox", { name: "글 검색" })).toHaveAttribute("placeholder", /…$/);
  await expect(dialog.locator(".palette__results")).toHaveCSS("overscroll-behavior-y", "contain");
  release();
});
