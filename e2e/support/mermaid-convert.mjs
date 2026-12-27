// 표준 입력의 마크다운을 글 본문과 같은 mermaid 변환에 넣어 HTML을 출력한다. 실패하면 메시지를 내고 1로 끝난다.
// Playwright 테스트 러너는 워커 안에서 띄운 브라우저를 스스로 닫아 라이브러리의 close와 부딪혀서 별도 프로세스로 돌린다.
import fs from "node:fs";
import { remark } from "remark";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import { rehypeMermaidSvg } from "../../src/lib/content/rehype-mermaid-svg.ts";

try {
  const html = await remark()
    .use(remarkRehype)
    .use(rehypeMermaidSvg)
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process({ value: fs.readFileSync(0, "utf8"), path: "posts/fixture.md" });
  process.stdout.write(String(html));
} catch (error) {
  process.stderr.write(error.message);
  process.exitCode = 1;
}
