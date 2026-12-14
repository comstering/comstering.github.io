import fs from "fs";
import path from "path";
import { parse } from "yaml";
import { normalize } from "../search";
import { seriesRegistrySchema, type SeriesRegistry } from "./schema";

const contentDirectory = path.join(process.cwd(), "content");

const readYaml = (fileName: string): unknown =>
  parse(fs.readFileSync(path.join(contentDirectory, fileName), "utf8"));

export interface TagRegistry {
  canonical: Set<string>;
  /** 소문자로 바꾼 별칭 → 정규 태그 */
  aliases: Map<string, string>;
  /** 정규 태그 → 별칭 목록(tags.yaml에 쓴 그대로). 검색 인덱스에 쓴다 */
  aliasesByTag: Map<string, string[]>;
}

// 정규 태그 이름은 URL(/tags/<태그>)에 그대로 쓰이므로 소문자 영문·숫자·하이픈만 허용한다(PRD-005 4.3).
const TAG_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// tags.yaml 규칙 검사(빌드 실패 조건): URL에 못 쓰는 태그 이름, 두 정규 태그에 같은 별칭, 다른 정규 태그 이름과 같은 별칭.
// 검색이 대소문자·띄어쓰기·하이픈·밑줄을 무시하므로(PRD-005 5.5) 같음도 그 기준으로 본다(`new year` = `new-year`).
export const checkTagRegistry = (
  raw: Record<string, string[] | null>,
): string[] => {
  const issues: string[] = [];
  const file = "content/tags.yaml";
  const nameOf = new Map(Object.keys(raw).map((tag) => [normalize(tag), tag]));
  const owner = new Map<string, string>();

  for (const [tag, tagAliases] of Object.entries(raw)) {
    if (!TAG_NAME.test(tag)) {
      issues.push(
        `${file}: 태그 "${tag}"는 소문자 영문·숫자·하이픈만 쓸 수 있습니다(URL에 그대로 쓰입니다)`,
      );
    }
    for (const alias of tagAliases ?? []) {
      const key = normalize(alias);
      const named = nameOf.get(key);
      if (named && named !== tag) {
        issues.push(`${file}: 별칭 "${alias}"는 다른 정규 태그 "${named}"의 이름과 같습니다`);
      }
      const prev = owner.get(key);
      if (prev && prev !== tag) {
        issues.push(`${file}: 별칭 "${alias}"가 "${prev}"와 "${tag}"에 동시에 있습니다`);
      }
      owner.set(key, tag);
    }
  }
  return issues;
};

// content/tags.yaml: 정규 태그를 키로, 별칭 목록을 값으로 둔다.
export const loadTagRegistry = (): TagRegistry => {
  const raw = (readYaml("tags.yaml") ?? {}) as Record<string, string[] | null>;
  const issues = checkTagRegistry(raw);
  if (issues.length > 0) {
    throw new Error(
      `콘텐츠 검증에 실패했습니다 (${issues.length}건):\n${issues.map((issue) => `  - ${issue}`).join("\n")}`,
    );
  }
  const canonical = new Set<string>();
  const aliases = new Map<string, string>();
  const aliasesByTag = new Map<string, string[]>();

  for (const [tag, tagAliases] of Object.entries(raw)) {
    canonical.add(tag);
    aliasesByTag.set(tag, tagAliases ?? []);
    for (const alias of tagAliases ?? []) {
      aliases.set(alias.toLowerCase(), tag);
    }
  }
  return { canonical, aliases, aliasesByTag };
};

// content/series.yaml: slug → { label, title }
export const loadSeriesRegistry = (): SeriesRegistry =>
  seriesRegistrySchema.parse(readYaml("series.yaml") ?? {});
