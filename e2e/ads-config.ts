import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { parse } from "yaml";

// 광고 E2E의 기대값을 content/site.yaml(ads.enabled)과 글 frontmatter(ads)에서 읽는다.
// 되돌리기 스위치(`ads.enabled: false`, 글 `ads: false`)를 켠 PR에서도 같은 테스트가 "광고 0개"를 기대하며 통과해야 한다(PRD-006).
const siteEnabled = (): boolean =>
  parse(fs.readFileSync(path.resolve("content", "site.yaml"), "utf8"))?.ads?.enabled !== false;

/** 이 글 상세에 광고 자리가 있어야 하는지(설정 켬 && 글 `ads: false` 아님) */
export const adExpected = (postId: string): boolean => {
  const { data } = matter(fs.readFileSync(path.resolve("posts", `${postId}.md`), "utf8"));
  return siteEnabled() && data.ads !== false;
};

/** 광고가 있어야 하는 공개 글 id 하나(되돌리기로 모두 꺼졌으면 undefined) */
export const anyAdPost = (): string | undefined =>
  fs
    .readdirSync(path.resolve("posts"))
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.replace(/\.md$/, ""))
    .filter((id) => !matter(fs.readFileSync(path.resolve("posts", `${id}.md`), "utf8")).data.draft)
    .find((id) => adExpected(id));
