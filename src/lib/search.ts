// 헤더 검색 팔레트의 인덱스 모양과 검색 규칙(PRD-004 5.7, PRD-005 5.5, 디자인 25번 4장·39번 D-18). 서버·클라이언트가 같이 쓰는 순수 모듈이다.

/** 다른 곳에서 팔레트를 검색어와 함께 여는 window 이벤트. detail: { query: string } */
export const SEARCH_OPEN_EVENT = "search:open";

/** /search-index.json의 글 항목. 글(draft 제외)만 들어간다. */
export interface SearchEntry {
  /** 제목 */
  t: string;
  /** 제목의 초성(한글 음절만 초성으로 바꾼 것). 제목에 한글이 없으면 없다 */
  tc?: string;
  /** 설명 */
  desc: string;
  /** 날짜 YYYY-MM-DD */
  d: string;
  /** 카테고리 */
  c: string[];
  tags: string[];
  /** 소제목(h2·h3) */
  h: string[];
  /** 글 주소 */
  u: string;
}

/** /search-index.json의 태그 항목. 공개 글이 1편 이상인 정규 태그만 들어간다(디자인 39번의 SEARCH_TAGS). */
export interface SearchTag {
  /** 정규 태그 이름 */
  n: string;
  /** 공개 글 수 */
  c: number;
  /** 별칭(이름과 같은 별칭은 뺀다) */
  a: string[];
}

export interface SearchIndex {
  posts: SearchEntry[];
  tags: SearchTag[];
}

export interface SearchHit {
  entry: SearchEntry;
  /** 소제목에서만 맞았을 때 그 소제목 */
  heading: string | null;
}

export interface TagHit {
  tag: SearchTag;
  /** 별칭으로 맞았을 때 그 별칭(이름으로 맞으면 null) */
  alias: string | null;
}

/** 팔레트에 보이는 태그 수의 한도(PRD-005 5.5) */
export const TAG_LIMIT = 3;

// ---------- 정규화 ----------

interface Normalized {
  /** NFC로 바꾼 원문 */
  text: string;
  /** 소문자로 바꾸고 공백·하이픈·밑줄을 뺀 글자 */
  norm: string;
  /** norm의 i번째 글자가 text에서 시작하는 위치 */
  map: number[];
}

const SEPARATOR = /[\s\-_]/;

// 한글 자모 정규화(NFC) + 대소문자 무시 + 띄어쓰기·하이픈·밑줄 무시. 맞은 곳을 원문에 표시할 수 있게 위치를 같이 돌려준다.
const normalizeMapped = (input: string): Normalized => {
  const text = input.normalize("NFC");
  let norm = "";
  const map: number[] = [];
  let at = 0;
  for (const char of text) {
    if (!SEPARATOR.test(char)) {
      const lower = char.toLowerCase();
      for (let i = 0; i < lower.length; i += 1) map.push(at);
      norm += lower;
    }
    at += char.length;
  }
  return { text, norm, map };
};

export const normalize = (input: string): string => normalizeMapped(input).norm;

// ---------- 초성 ----------

const CHOSEONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const HANGUL_FIRST = 0xac00;
const HANGUL_LAST = 0xd7a3;
const SYLLABLE_SPAN = 588; // 21 중성 × 28 종성

/** 한글 음절을 초성으로 바꾼다("후기" → "ㅎㄱ"). 다른 글자는 그대로 둔다. */
export const toChoseong = (input: string): string => {
  let out = "";
  for (const char of input.normalize("NFC")) {
    const code = char.codePointAt(0) ?? 0;
    out +=
      code >= HANGUL_FIRST && code <= HANGUL_LAST
        ? CHOSEONG[Math.floor((code - HANGUL_FIRST) / SYLLABLE_SPAN)]
        : char;
  }
  return out;
};

export const hasHangulSyllable = (input: string): boolean =>
  /[가-힣]/.test(input.normalize("NFC"));

/** 초성 검색: 정규화한 검색어가 한글 자음만 2자 이상(PRD-005 5.5) */
export const isChoseongQuery = (normalizedQuery: string): boolean =>
  /^[ㄱ-ㅎ]{2,}$/.test(normalizedQuery);

// ---------- 한글 조합 중인 입력 ----------
// 입력란에는 조합 중인 글자가 그대로 들어온다. `카펜터`를 치는 동안 값은 카 → 캎 → 카페 → 카펜 → 카펜ㅌ → 카펜터가 된다.
// 끝 자음(`캎`의 받침 ㅍ, `카펜ㅌ`의 ㅌ)은 다음 음절의 초성일 수 있으므로 그렇게도 맞춘다. 안 그러면 한 글자 걸러 결과가 빈다.

// 받침(종성) 번호 → 초성으로 쓸 수 있는 자음(겹받침은 초성이 될 수 없어 빈 문자열)
const JONGSEONG_AS_CHOSEONG = [
  "", "ㄱ", "ㄲ", "", "ㄴ", "", "", "ㄷ", "ㄹ", "", "", "", "", "", "", "",
  "ㅁ", "ㅂ", "", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

const isSyllable = (char: string | undefined): boolean => {
  const code = char?.charCodeAt(0) ?? 0;
  return code >= HANGUL_FIRST && code <= HANGUL_LAST;
};

const choseongOf = (char: string | undefined): string | null =>
  char && isSyllable(char)
    ? CHOSEONG[Math.floor((char.charCodeAt(0) - HANGUL_FIRST) / SYLLABLE_SPAN)]
    : null;

// 조합 중일 수 있는 끝 글자를 "앞부분 + 다음 음절의 초성"으로 나눈다. 해당이 없으면 null.
const splitComposing = (qn: string): { prefix: string; next: string } | null => {
  const last = qn[qn.length - 1];
  if (/[ㄱ-ㅎ]/.test(last)) {
    return isSyllable(qn[qn.length - 2]) ? { prefix: qn.slice(0, -1), next: last } : null;
  }
  if (!isSyllable(last)) return null;
  const jong = (last.charCodeAt(0) - HANGUL_FIRST) % 28;
  const next = JONGSEONG_AS_CHOSEONG[jong];
  if (!next) return null;
  return {
    prefix: qn.slice(0, -1) + String.fromCharCode(last.charCodeAt(0) - jong),
    next,
  };
};

/** 정규화한 글에서 정규화한 검색어를 찾는다. 못 찾으면 조합 중인 끝 글자로 다시 찾는다. len은 맞은 글자 수. */
export const findMatch = (
  haystack: string,
  qn: string,
): { at: number; len: number } | null => {
  if (!qn) return null;
  const exact = haystack.indexOf(qn);
  if (exact > -1) return { at: exact, len: qn.length };
  const composing = splitComposing(qn);
  if (!composing) return null;
  for (let from = haystack.indexOf(composing.prefix); from > -1; ) {
    const after = haystack[from + composing.prefix.length];
    if (choseongOf(after) === composing.next) {
      return { at: from, len: composing.prefix.length + 1 };
    }
    from = haystack.indexOf(composing.prefix, from + 1);
  }
  return null;
};

const matches = (text: string, qn: string): boolean =>
  findMatch(normalize(text), qn) !== null;

// ---------- 글 검색 ----------

const newestFirst = (a: SearchEntry, b: SearchEntry) =>
  a.d < b.d ? 1 : a.d > b.d ? -1 : 0;

/** 빈 입력: 최근 글 5편 */
export const recentEntries = (index: SearchEntry[], limit = 5): SearchHit[] =>
  [...index]
    .sort(newestFirst)
    .slice(0, limit)
    .map((entry) => ({ entry, heading: null }));

// 별칭이 검색어와 맞는 정규 태그. 글 검색은 이 태그가 달린 글도 찾는다(`k8s` → kubernetes 글).
// 한글 별칭은 초성으로도 맞는다(`ㅋㅍㅌ` → 카펜터).
const aliasMatches = (alias: string, qn: string): "text" | "choseong" | null => {
  if (matches(alias, qn)) return "text";
  if (isChoseongQuery(qn) && normalize(toChoseong(alias)).includes(qn)) {
    return "choseong";
  }
  return null;
};

const SCORE = {
  titleBase: 300,
  rest: 200,
  heading: 100,
  choseong: 50,
} as const;

// 가중: 제목 일치 > 설명·태그·카테고리·별칭으로 맞은 태그 > 소제목 > 초성. 같으면 최신 글 먼저.
// 대소문자·띄어쓰기·하이픈·밑줄 무시, 부분 일치. 초성은 제목과 한글 별칭만 본다(소제목은 오탐이 많아 뺀다).
export const searchEntries = (
  index: SearchEntry[],
  query: string,
  tags: SearchTag[] = [],
): SearchHit[] => {
  const qn = normalize(query);
  if (!qn) return recentEntries(index);

  // 글 결과로 넓히는 것은 검색어가 2자 이상일 때만 한다(`스` 한 글자가 별칭 부분 일치로 글을 잔뜩 끌어오지 않게)
  const byAlias = new Set<string>();
  const byAliasChoseong = new Set<string>();
  if (qn.length >= 2) {
    for (const tag of tags) {
      for (const alias of tag.a) {
        const kind = aliasMatches(alias, qn);
        if (kind === "text") byAlias.add(tag.n);
        else if (kind === "choseong") byAliasChoseong.add(tag.n);
      }
    }
  }

  const scored: (SearchHit & { score: number })[] = [];
  for (const entry of index) {
    const title = findMatch(normalize(entry.t), qn);
    if (title) {
      scored.push({
        entry,
        heading: null,
        score: SCORE.titleBase - Math.min(title.at, 99),
      });
      continue;
    }
    const fields = [entry.desc, ...entry.tags, ...entry.c];
    if (
      fields.some((field) => matches(field, qn)) ||
      entry.tags.some((tag) => byAlias.has(tag))
    ) {
      scored.push({ entry, heading: null, score: SCORE.rest });
      continue;
    }
    const heading = entry.h.find((text) => matches(text, qn));
    if (heading) {
      scored.push({ entry, heading, score: SCORE.heading });
      continue;
    }
    if (
      isChoseongQuery(qn) &&
      ((entry.tc && normalize(entry.tc).includes(qn)) ||
        entry.tags.some((tag) => byAliasChoseong.has(tag)))
    ) {
      scored.push({ entry, heading: null, score: SCORE.choseong });
    }
  }
  return scored
    .sort((a, b) => b.score - a.score || newestFirst(a.entry, b.entry))
    .map(({ entry, heading }) => ({ entry, heading }));
};

// ---------- 태그 검색(디자인 39번 D-18) ----------

const TAG_SCORE = { exact: 400, prefix: 300, inside: 250, alias: 200 } as const;

const rankTag = (tag: SearchTag, qn: string): TagHit & { score: number } | null => {
  const name = normalize(tag.n);
  const found = findMatch(name, qn);
  if (found?.at === 0) {
    return {
      tag,
      alias: null,
      score: name === qn ? TAG_SCORE.exact : TAG_SCORE.prefix,
    };
  }
  if (found) return { tag, alias: null, score: TAG_SCORE.inside };
  for (const alias of tag.a) {
    if (aliasMatches(alias, qn)) return { tag, alias, score: TAG_SCORE.alias };
  }
  return null;
};

/** 이름 완전 일치 > 이름 앞부분 > 이름 중간 > 별칭. 같으면 글 수가 많은 태그 먼저. hits는 TAG_LIMIT개까지, total은 맞은 전체 수. */
export const searchTags = (
  tags: SearchTag[],
  query: string,
): { hits: TagHit[]; total: number } => {
  const qn = normalize(query);
  if (!qn) return { hits: [], total: 0 };
  const matched = tags
    .map((tag) => rankTag(tag, qn))
    .filter((hit): hit is TagHit & { score: number } => hit !== null)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.tag.c - a.tag.c ||
        (a.tag.n < b.tag.n ? -1 : a.tag.n > b.tag.n ? 1 : 0),
    );
  return {
    hits: matched.slice(0, TAG_LIMIT).map(({ tag, alias }) => ({ tag, alias })),
    total: matched.length,
  };
};

// ---------- 맞은 글자 표시 ----------

/** 맞은 글자를 앞·맞은 부분·뒤로 나눈다(<mark>에 쓴다). 정규화한 검색어로 찾아 원문의 범위를 돌려준다. */
export const splitMatch = (
  input: string,
  query: string,
): [string, string, string] => {
  const { text, norm, map } = normalizeMapped(input);
  const qn = normalize(query);
  const found = findMatch(norm, qn);
  if (!found) return [text, "", ""];
  const start = map[found.at];
  const lastStart = map[found.at + found.len - 1];
  const end = lastStart + String.fromCodePoint(text.codePointAt(lastStart) ?? 0).length;
  return [text.slice(0, start), text.slice(start, end), text.slice(end)];
};
