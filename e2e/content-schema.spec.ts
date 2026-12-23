import { expect, test } from "@playwright/test";
import {
  frontmatterSchema,
  seriesRegistrySchema,
} from "../src/lib/content/schema";
import { checkTagRegistry } from "../src/lib/content/registry";
import { adsSchema, checkAdsTxt } from "../src/lib/content/profile-schema";

// 브라우저 없이 frontmatter 규칙만 검사한다(PRD-003 PR-9 수용 기준 3).
const valid = {
  title: "t",
  description: "d",
  date: "2026-10-28",
  categories: ["oss", "infra"],
  tags: ["aws"],
};

const messages = (data: unknown) => {
  const result = frontmatterSchema.safeParse(data);
  return result.success
    ? []
    : result.error.issues.map((issue) => issue.message);
};

test("categories는 고정 순서로 정렬된다", () => {
  const result = frontmatterSchema.parse(valid);
  expect(result.categories).toEqual(["infra", "oss"]);
});

test("단수 category 필드는 빌드 실패", () => {
  const { categories, ...rest } = valid;
  void categories;
  expect(messages({ ...rest, category: "infra" }).length).toBeGreaterThan(0);
});

test("updated 필드는 빌드 실패", () => {
  expect(messages({ ...valid, updated: "2026-10-29" }).join()).toMatch(
    /unrecognized|Unrecognized/i,
  );
});

test("categories는 1~2개, 중복 금지", () => {
  expect(messages({ ...valid, categories: [] }).join()).toContain("1개 이상");
  expect(
    messages({ ...valid, categories: ["infra", "oss", "note"] }).join(),
  ).toContain("최대 2개");
  expect(messages({ ...valid, categories: ["infra", "infra"] }).join()).toContain(
    "중복",
  );
  expect(messages({ ...valid, categories: ["devops"] }).length).toBeGreaterThan(0);
});

test("tags.yaml: URL에 못 쓰는 태그 이름, 중복·충돌 별칭은 빌드 실패(PRD-005 4.3)", () => {
  expect(checkTagRegistry({ kubernetes: ["k8s"], "custom-networking": ["custom networking"], iac: ["IaC"] })).toEqual([]);
  // 대문자·공백·점은 URL에 그대로 못 쓴다
  expect(checkTagRegistry({ Kubernetes: [] }).join()).toContain("소문자 영문·숫자·하이픈");
  expect(checkTagRegistry({ "next js": [] }).join()).toContain("소문자 영문·숫자·하이픈");
  expect(checkTagRegistry({ "next.js": [] }).length).toBe(1);
  // 같은 별칭이 두 정규 태그에
  expect(checkTagRegistry({ kubernetes: ["k8s"], karpenter: ["K8S"] }).join()).toContain("동시에");
  // 별칭이 다른 정규 태그 이름과 같다
  expect(checkTagRegistry({ eks: [], kubernetes: ["eks"] }).join()).toContain("다른 정규 태그");
  // 검색이 띄어쓰기·하이픈·밑줄·대소문자를 무시하므로 같음도 그 기준으로 본다(PRD-005 5.5). 자기 이름과 같은 별칭은 괜찮다
  expect(checkTagRegistry({ "new-year": ["new year"], karpenter: ["카펜터"] })).toEqual([]);
  expect(checkTagRegistry({ a: ["new year"], b: ["New-Year"] }).join()).toContain("동시에");
  expect(checkTagRegistry({ "new-year": [], kubernetes: ["new year"] }).join()).toContain("다른 정규 태그");
});

test("series.yaml: slug는 URL에 쓸 수 있는 문자만(리뷰 B-2)", () => {
  const entry = { label: "l", title: "t" };
  expect(seriesRegistrySchema.safeParse({ "eks-from-scratch": entry }).success).toBe(true);
  for (const bad of ["EKS", "my series", "a_b", "시리즈", "-a", "a--b"]) {
    expect(seriesRegistrySchema.safeParse({ [bad]: entry }).success, bad).toBe(false);
  }
});

test("series label은 8자 이하", () => {
  const ok = seriesRegistrySchema.safeParse({ s: { label: "12345678", title: "t" } });
  const long = seriesRegistrySchema.safeParse({ s: { label: "123456789", title: "t" } });
  expect(ok.success).toBe(true);
  expect(long.success).toBe(false);
});

// PRD-006 8.1: site.yaml `ads`, 글 frontmatter `ads`
test("글 frontmatter `ads`는 선택 boolean이다(false면 광고 자리 없음)", () => {
  expect(frontmatterSchema.parse(valid).ads).toBeUndefined();
  expect(frontmatterSchema.parse({ ...valid, ads: false }).ads).toBe(false);
  expect(messages({ ...valid, ads: "no" }).length).toBeGreaterThan(0);
});

test("site.yaml ads: 게시자 ID·광고 단위 형식, 알 수 없는 키는 실패", () => {
  const ok = { enabled: true, client: "ca-pub-123", slots: { postBottom: "456" } };
  expect(adsSchema.safeParse(ok).success).toBe(true);
  expect(adsSchema.safeParse({ ...ok, client: "pub-123" }).success).toBe(false);
  expect(adsSchema.safeParse({ ...ok, slots: { postBottom: "abc" } }).success).toBe(false);
  expect(adsSchema.safeParse({ ...ok, extra: 1 }).success).toBe(false);
  expect(adsSchema.safeParse({ client: ok.client, slots: ok.slots }).success).toBe(false);
});

test("ads.client가 public/ads.txt의 게시자 ID와 다르면 빌드 실패", () => {
  const adsTxt = "# 주석\ngoogle.com, pub-123, DIRECT, f08c47fec0942fa0\n";
  expect(checkAdsTxt("ca-pub-123", adsTxt)).toEqual([]);
  expect(checkAdsTxt("ca-pub-999", adsTxt).join()).toContain("ads.txt");
  expect(checkAdsTxt("ca-pub-123", "").join()).toContain("google.com 줄 없음");
});
