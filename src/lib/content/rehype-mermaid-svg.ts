import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Element, Root } from "hast";
import { createMermaidRenderer } from "mermaid-isomorphic";
import { visit } from "unist-util-visit";
import type { VFile } from "vfile";

// PRD-008: `mermaid` 펜스를 빌드 때 SVG로 바꾼다. 방문자 브라우저에서는 Mermaid를 실행하지 않는다.
// 실패·대체 텍스트 누락·위험한 내용은 빌드를 멈춘다. 색은 mermaid.css가 토큰으로 덮어 테마 토글을 따른다.

// 브라우저는 다이어그램이 있는 글을 처음 만날 때 뜬다(없으면 뜨지 않는다)
const render = createMermaidRenderer();

const MERMAID_CONFIG = {
  theme: "neutral",
  fontFamily: '"Pretendard Variable"',
  // 라벨을 HTML(foreignObject)이 아니라 SVG text로 그린다(본문 CSS가 끼어들지 않는다)
  htmlLabels: false,
  // 글자 12px 미만으로 줄지 않게 폭은 CSS가 정한다(useMaxWidth를 끈다). 간격은 디자인 45번
  flowchart: { htmlLabels: false, useMaxWidth: false, nodeSpacing: 40, rankSpacing: 40, padding: 12 },
  sequence: { useMaxWidth: false },
  securityLevel: "strict",
  deterministicIds: true,
} as const;

// 태그와 <style> 안만 본다(라벨 글자에 `url(`·`onx=`가 있어도 걸리지 않게)
const UNSAFE_TAG = /<(script|foreignObject|image|a|iframe)[\s/>]|<[^>]*\son[a-z]+\s*=/i;
const UNSAFE_REF = /@import|url\(\s*(?!["']?#)/i;

const isUnsafe = (svg: string) =>
  UNSAFE_TAG.test(svg) ||
  (svg.match(/<style[\s\S]*?<\/style>|<[^>]+>/g) ?? []).some((part) => UNSAFE_REF.test(part));

interface Diagram {
  code: string;
  replace: (node: Element) => void;
}

const mermaidSource = (node: Element): string | null => {
  const code = node.children[0];
  if (node.tagName !== "pre" || code?.type !== "element" || code.tagName !== "code") return null;
  const classes = code.properties.className;
  if (!Array.isArray(classes) || !classes.includes("language-mermaid")) return null;
  return code.children.map((child) => (child.type === "text" ? child.value : "")).join("");
};

// 색을 토큰으로 칠하는 종류(디자인 45번). 나머지는 Mermaid 기본 스타일을 둔다
const isSupported = (svg: string) => /^<svg[^>]*\saria-roledescription="(flowchart|sequence)/.test(svg);

// accTitle·accDescr에 `<`와 `&`가 같이 있으면 Mermaid가 두 번 이스케이프해 화면 낭독기가 `&lt;`를 읽는다
const ENTITIES: Record<string, string> = { lt: "<", gt: ">", amp: "&", quot: '"', "#39": "'" };
const unescapeText = (text: string) => text.replace(/&(lt|gt|amp|quot|#39);/g, (_, name) => ENTITIES[name]);
const fixAltMarkup = (svg: string) =>
  svg.replace(/<(title|desc)\b[^>]*>[^<]*<\/\1>/g, (node) =>
    node.replace(/&amp;(lt|gt|amp|quot|#39);/g, "&$1;"),
  );

// Mermaid가 접두사 없이 붙이는 actor 그림의 id는 같은 값이 위아래 두 번 나온다. 가리키는 곳이 없어 뺀다
const dropDuplicateIds = (svg: string) => svg.replace(/\sid="actor-man-(torso|arms)\d+"/g, "");

// 크기는 CSS가 정한다(자연 폭만 변수로 넘긴다). 지원 종류는 Mermaid의 <style>을 빼 토큰 CSS만 남긴다
const prepare = (svg: string, width: number, supported: boolean) =>
  (supported ? svg.replace(/<style>[\s\S]*?<\/style>/g, "") : svg).replace(
    /^<svg([^>]*)>/,
    (_, attributes: string) => {
      const rest = attributes.replace(/\s(style|width|height)="[^"]*"/g, "");
      return `<svg${rest} style="--diagram-width: ${Math.ceil(width)}">`;
    },
  );

export const rehypeMermaidSvg = () => async (tree: Root, file: VFile) => {
  const diagrams: Diagram[] = [];
  visit(tree, "element", (node, index, parent) => {
    if (!parent || index === undefined) return;
    const code = mermaidSource(node);
    if (code === null) return;
    diagrams.push({ code, replace: (next) => (parent.children[index] = next) });
    return "skip";
  });
  if (diagrams.length === 0) return;

  const source = file.path ?? "(알 수 없는 글)";
  const slug = path.basename(source, ".md").replace(/[^A-Za-z0-9-]/g, "-");
  const results = await render(
    diagrams.map((diagram) => diagram.code),
    {
      prefix: `mermaid-${slug}`,
      css: pathToFileURL(path.resolve("src/lib/content/mermaid-font.css")),
      mermaidConfig: MERMAID_CONFIG,
    },
  );

  results.forEach((result, order) => {
    const fail = (reason: string) => {
      throw new Error(`${source}: ${order + 1}번째 mermaid 다이어그램: ${reason}`);
    };
    if (result.status === "rejected") {
      fail(`렌더에 실패했습니다\n${(result.reason as Error).message}`);
      return;
    }
    const { svg, width, title, description } = result.value;
    if (!title?.trim()) fail("accTitle이 없습니다");
    if (!description?.trim()) fail("accDescr가 없습니다");
    if (isUnsafe(svg)) fail("스크립트·링크·이벤트 속성·외부 참조·HTML 라벨은 쓸 수 없습니다");

    const supported = isSupported(svg);
    diagrams[order].replace({
      type: "element",
      tagName: "div",
      // 넓은 다이어그램은 이 상자 안에서 가로 스크롤한다(키보드 초점·이름)
      properties: {
        className: ["mermaid-diagram"],
        role: "group",
        tabIndex: 0,
        ariaLabel: unescapeText(title!),
        dataDiagram: supported ? undefined : "other",
      },
      children: [{ type: "raw", value: prepare(dropDuplicateIds(fixAltMarkup(svg)), width, supported) } as never],
    });
  });
};
