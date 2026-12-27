import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import matter from "gray-matter";
import { remark } from "remark";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import { convert } from "./support/mermaid";

// PRD-008: 빌드 타임 mermaid. 공개 글에는 시험 다이어그램을 넣지 않고 같은 변환을 직접 돌린다.
const PATH = "posts/fixture.md";

const fence = (code: string) => "```mermaid\n" + code + "\n```\n";
const ALT = "  accTitle: 이름\n  accDescr: 설명\n";

test.describe("변환", () => {
  // 화면과 무관하므로 한 번만 돈다
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "데스크톱에서만"));

  for (const [name, code, message] of [
    ["accTitle 누락", "flowchart LR\n  accDescr: 설명\n  A-->B", "accTitle이 없습니다"],
    ["accDescr 누락", "flowchart LR\n  accTitle: 이름\n  A-->B", "accDescr가 없습니다"],
    ["문법 오류", `flowchart LR\n${ALT}  A--[[`, "렌더에 실패했습니다"],
    ["외부 링크", `flowchart LR\n${ALT}  A-->B\n  click A href "https://example.com"`, "쓸 수 없습니다"],
  ]) {
    test(`${name}이면 파일과 순번을 알리고 실패한다`, async () => {
      const markdown = fence(`flowchart LR\n${ALT}  X-->Y`) + "\n" + fence(code);
      expect(() => convert(markdown)).toThrow(
        new RegExp(`${PATH}: 2번째 mermaid 다이어그램: .*${message}`),
      );
    });
  }

  test("mermaid가 없는 본문은 바뀌지 않고, 다이어그램끼리 id가 겹치지 않는다", async () => {
    const plain = "## 제목\n\n```bash\nkubectl get pods\n```\n";
    const without = String(
      await remark().use(remarkRehype).use(rehypeStringify).process(plain),
    );
    expect(convert(plain)).toBe(without);

    // actor 그림(위아래에 그려진다)까지 본다
    const sequence = fence(`sequenceDiagram\n${ALT}  actor U as 사용자\n  U->>U: 요청`);
    const html = convert(fence(`flowchart LR\n${ALT}  A-->B`).repeat(2) + "\n" + sequence.repeat(2));
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    expect(ids.length).toBeGreaterThan(2);
    expect(new Set(ids).size).toBe(ids.length);
    expect(html).not.toContain("language-mermaid");
  });
});

// 빌드된 공개 글 아무거나
const anyPost = fs
  .readdirSync(path.resolve("posts"))
  .filter((name) => name.endsWith(".md"))
  .find((name) => !matter(fs.readFileSync(path.resolve("posts", name), "utf8")).data.draft)!
  .replace(/\.md$/, "");

// 빌드된 글 페이지(사이트 CSS·글꼴)의 본문을 변환 결과로 바꿔 화면을 잰다
const show = async (page: Page, markdown: string) => {
  const html = convert(markdown);
  await page.goto(`/posts/${anyPost}`);
  await page.locator(".prose").evaluate((el, content) => (el.innerHTML = content), html);
  await page.evaluate(() => document.fonts.ready);
};

const WIDE =
  `flowchart LR\n${ALT}  subgraph VPC["가상 네트워크"]\n  A["파드 서브넷 100.64.0.0/16"] -->|요청| B{라우팅 결정}\n  end\n` +
  "  B -->|외부| C[(NAT 게이트웨이)] --> D([서비스 메시 프록시]) --> E[컨트롤 플레인 노드 그룹]";
const SEQUENCE =
  `sequenceDiagram\n${ALT}  autonumber\n  participant U as 사용자\n  participant S as 서버\n` +
  "  U->>S: 조회 요청\n  Note over S: 캐시 확인\n  S-->>U: 응답";

const tokenColor = (page: Page, token: string) =>
  page.evaluate((name) => {
    const probe = document.body.appendChild(document.createElement("span"));
    probe.style.color = `var(${name})`;
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, token);

test("라벨이 상자를 넘지 않고, Mermaid 기본 스타일 대신 토큰 색을 쓰며 테마를 따라간다", async ({ page }) => {
  await show(page, fence(WIDE) + "\n" + fence(SEQUENCE));
  await expect(page.locator(".mermaid-diagram")).toHaveCount(2);
  await expect(page.locator(".mermaid-diagram style")).toHaveCount(0);

  const overflowing = await page.locator(".mermaid-diagram .node").evaluateAll((nodes) =>
    nodes
      .map((node) => {
        const shape = node.querySelector(":scope > rect, :scope > polygon, :scope > path, :scope > g")!;
        const label = node.querySelector("text")!.getBoundingClientRect();
        const box = shape.getBoundingClientRect();
        return label.left >= box.left && label.right <= box.right ? "" : node.textContent;
      })
      .filter(Boolean),
  );
  expect(overflowing).toEqual([]);

  const fills = () =>
    page.evaluate(() => [
      getComputedStyle(document.querySelector(".mermaid-diagram .node rect")!).fill,
      getComputedStyle(document.querySelector(".mermaid-diagram .node text")!).fill,
      getComputedStyle(document.querySelector(".mermaid-diagram rect.actor")!).fill,
    ]);
  const seen: string[] = [];
  for (const theme of ["light", "dark"]) {
    await page.evaluate((name) => {
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(name);
    }, theme);
    const surface = await tokenColor(page, "--surface");
    const fg = await tokenColor(page, "--fg");
    await expect.poll(fills).toEqual([surface, fg, surface]);
    seen.push(surface);
  }
  expect(seen[0]).not.toBe(seen[1]);
});

test("보이지 않는 연결·box·참여자 type에도 토큰 밖 색이 남지 않는다", async ({ page }) => {
  const types = ["database", "queue", "boundary", "control", "entity", "collections"];
  await show(
    page,
    fence(`flowchart TB\n${ALT}  A[위] ~~~ B[아래]\n  A --> C[다른]`) +
      "\n" +
      fence(
        `sequenceDiagram\n${ALT}  box rgb(200,220,255) 묶음\n    participant A\n  end\n` +
          types.map((type, i) => `  participant P${i}@{ "type": "${type}" }`).join("\n") +
          "\n  rect rgb(200, 220, 255)\n    A->>P0: 요청\n  end\n  P0->>A: 응답",
      ),
  );
  for (const theme of ["light", "dark"]) {
    await page.evaluate((name) => {
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(name);
    }, theme);
    const tokens = await Promise.all(
      ["--fg", "--mute", "--surface", "--canvas", "--line-strong"].map((name) => tokenColor(page, name)),
    );
    const allowed = [...tokens, "none", "rgba(0, 0, 0, 0)"];
    await expect
      .poll(() =>
        page.evaluate((colors) => {
          const shapes = document.querySelectorAll(
            ".mermaid-diagram :is(rect, path, circle, polygon, line, text)",
          );
          return [...shapes].flatMap((el) => {
            const { fill, stroke } = getComputedStyle(el);
            return [fill, stroke]
              .filter((color) => !colors.includes(color))
              .map((color) => `${el.tagName}.${el.getAttribute("class")} ${color}`);
          });
        }, allowed),
      )
      .toEqual([]);
    // box 제목은 subgraph 제목처럼 mute, 색 영역 뒤의 메시지 글자는 fg 그대로다
    await expect(page.locator(".mermaid-diagram g > rect.rect ~ text").first()).toHaveCSS("fill", tokens[1]);
    await expect(page.locator(".mermaid-diagram .messageText").last()).toHaveCSS("fill", tokens[0]);
    // 보이지 않는 연결은 칠하지도 긋지도 않는다
    const hidden = page.locator(".edge-thickness-invisible");
    await expect(hidden).toHaveCSS("fill", "none");
    await expect(hidden).toHaveCSS("stroke", "none");
    // database 원통은 참여자 상자와 같은 칠이다
    await expect(page.locator("g.actor path").first()).toHaveCSS("fill", tokens[2]);
  }
});

test("accTitle의 `<`·`&`는 한 번만 이스케이프된다", async ({ page }) => {
  await show(page, fence("flowchart LR\n  accTitle: 지연 < 5초 & 재시도\n  accDescr: 설명 < 1 & 2\n  A-->B"));
  await expect(page.getByRole("group", { name: "지연 < 5초 & 재시도" })).toHaveCount(1);
  await expect(page.locator(".mermaid-diagram svg > title")).toHaveText("지연 < 5초 & 재시도");
  await expect(page.locator(".mermaid-diagram svg > desc")).toHaveText("설명 < 1 & 2");
});

test("이름·설명이 있고, 넓으면 자기 상자 안에서만 스크롤하며 글자는 12px 이상이다", async ({ page }) => {
  await show(page, fence(WIDE));
  const box = page.getByRole("group", { name: "이름" });
  const svg = box.locator("svg");
  await expect(svg.locator(":scope > title")).toHaveText("이름");
  await expect(svg.locator(":scope > desc")).toHaveText("설명");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  ).toBe(0);

  if ((page.viewportSize()?.width ?? 0) < 640) {
    expect(await box.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    // 왼쪽 끝이 잘리지 않는다
    expect(
      await box.evaluate((el) => el.firstElementChild!.getBoundingClientRect().left >= el.getBoundingClientRect().left),
    ).toBe(true);
    await box.focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => box.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  }
});

test("줄어들어도 번호를 포함한 모든 글자가 12px 이상이다", async ({ page }) => {
  // 참여자가 많아 어느 폭에서나 최소 배율까지 줄어드는 순서도
  const names = ["가", "나", "다", "라", "마", "바"];
  const messages = names.slice(1).map((name, i) => `  ${names[i]}->>${name}: 요청`);
  const steps = [...messages, ...messages].join("\n");
  await show(page, fence(WIDE) + "\n" + fence(`sequenceDiagram\n${ALT}  autonumber\n${steps}`));
  const sizes = await page.locator(".mermaid-diagram text").evaluateAll((texts) =>
    texts.map((text) => {
      const svg = (text as SVGTextElement).ownerSVGElement!;
      const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      return parseFloat(getComputedStyle(text).fontSize) * scale;
    }),
  );
  expect(sizes.length).toBeGreaterThan(20);
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(11.9);
});

test("지원 밖 종류는 Mermaid 스타일을 두고 밝은 배경을 깐다", async ({ page }) => {
  await show(page, fence(`stateDiagram-v2\n${ALT}  [*] --> 대기`));
  const box = page.locator(".mermaid-diagram[data-diagram='other']");
  await expect(box.locator("style")).toHaveCount(1);
  await expect(box).toHaveCSS("background-color", await tokenColor(page, "--code-fg"));
});
