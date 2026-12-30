// `yarn build` 산출물(out/) 검사. 하나라도 어긋나면 비정상 종료한다.
//   1) 모든 글 HTML의 og:image 경로가 out/ 안에 실제로 존재
//   2) rss.xml / sitemap.xml 이 올바른 XML이고, 항목 수가 발행된 글 수(+시리즈·태그 페이지)와 일치(search-index.json도 글 수·모양·크기)
//   3) 광고 자리·`<ins class="adsbygoogle">` 개수가 빌드 모드(NEXT_PUBLIC_ADS_LIVE)와 맞고 HTML에 광고 스크립트 태그가 없음, ads.txt 일치(PRD-006 4.1)
//   4) 빌드 CSS에 무효가 된 font 단축 속성이 없음 (`font:400 var(--x),var(--y)`)
//   5) 글 본문 이미지가 모두 변환본(/_img)이고 파일이 있으며 200KB 이하, width·height 지정 (G1-5)
//   6) 홈 WebSite·About Person JSON-LD(worksFor 없음)와 홈 description 길이 80~160자 (PRD-004 5.6)
//   7) 사이트 안 링크·앵커가 깨지지 않음 (G3-5, check-links.mjs)
//   8) 클라이언트 JS에 zod가 없음 (검증은 빌드에서만 한다)
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import matter from "gray-matter";
import { parse } from "yaml";
import { XMLValidator } from "fast-xml-parser";
import { findUnusedImages } from "./unused-images.mjs";
import { findBrokenLinks } from "./check-links.mjs";

const OUT = path.resolve(process.env.OUT_DIR ?? "out");
const SITE_URL = "https://comstering.github.io";
const errors = [];

const fail = (message) => errors.push(message);
const read = (...parts) => fs.readFileSync(path.join(OUT, ...parts), "utf8");

if (!fs.existsSync(OUT)) {
  console.error(`산출물 디렉터리가 없습니다: ${OUT} (yarn build를 먼저 실행하세요)`);
  process.exit(1);
}

// 1) og:image
const postsDir = path.join(OUT, "posts");
const postFiles = fs.readdirSync(postsDir).filter((file) => file.endsWith(".html"));
if (postFiles.length === 0) fail("out/posts 에 글 HTML이 없습니다");

// og:image는 글마다 고유한 PNG(1200×630)여야 한다 (G1-6)
const ogHashes = new Map();
const checkPng = (where, target) => {
  const bytes = fs.readFileSync(target);
  const isPng = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (!isPng) return fail(`${where}: og:image가 PNG가 아닙니다`);
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== 1200 || height !== 630) fail(`${where}: og:image가 ${width}×${height}입니다 (1200×630)`);
  const hash = crypto.createHash("sha256").update(bytes).digest("hex");
  if (ogHashes.has(hash)) fail(`${where}: og:image가 ${ogHashes.get(hash)}와 같습니다 (글마다 고유해야 함)`);
  else ogHashes.set(hash, where);
};

for (const file of postFiles) {
  const html = read("posts", file);
  const match = html.match(/<meta property="og:image" content="([^"]+)"/);
  if (!match) {
    fail(`posts/${file}: og:image 메타가 없습니다`);
    continue;
  }
  const url = match[1];
  if (!url.startsWith(SITE_URL)) {
    fail(`posts/${file}: og:image가 ${SITE_URL}로 시작하지 않습니다 (${url})`);
    continue;
  }
  const target = path.join(OUT, decodeURIComponent(url.slice(SITE_URL.length)));
  if (!fs.existsSync(target)) {
    fail(`posts/${file}: og:image 파일이 없습니다 (${url})`);
    continue;
  }
  checkPng(`posts/${file}`, target);
}
for (const [file, expected] of [["index.html", "/og.png"], ["about.html", "/about/og.png"]]) {
  const html = fs.existsSync(path.join(OUT, file)) ? read(file) : "";
  const url = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  if (url !== `${SITE_URL}${expected}`) fail(`${file}: og:image가 ${SITE_URL}${expected}여야 합니다 (${url ?? "없음"})`);
  else if (fs.existsSync(path.join(OUT, expected))) checkPng(file, path.join(OUT, expected));
  else fail(`${file}: og:image 파일이 없습니다 (${url})`);
}

// 광고 자리 CSS: 글 HTML이 링크한 CSS에 `.ad-slot__box` 규칙이 있어야 한다. 없으면 280px 예약이 사라져
// 광고가 채워질 때 본문이 밀린다(#179 뒤 Turbopack이 다른 CSS 청크를 링크한 적이 있다).
for (const file of postFiles) {
  const html = read("posts", file);
  if (!html.includes("ad-slot__box")) continue;
  const styled = [...html.matchAll(/href="(\/_next\/static\/[^"]+\.css)"/g)].some(([, href]) =>
    read(href.slice(1)).includes(".ad-slot__box"),
  );
  if (!styled) fail(`posts/${file}: 광고 자리가 있는데 링크한 CSS에 .ad-slot__box 규칙이 없습니다`);
}

// 2) XML
const countMatches = (text, regex) => (text.match(regex) ?? []).length;

const checkXml = (name, expected) => {
  if (!fs.existsSync(path.join(OUT, name))) {
    fail(`${name}: 파일이 없습니다`);
    return;
  }
  const xml = read(name);
  const result = XMLValidator.validate(xml);
  if (result !== true) {
    fail(`${name}: XML 파싱 실패 (${result.err.msg}, line ${result.err.line})`);
    return;
  }
  expected(xml);
};

checkXml("rss.xml", (xml) => {
  const items = countMatches(xml, /<item>/g);
  if (items !== postFiles.length) {
    fail(`rss.xml: 항목 ${items}개, 발행된 글 ${postFiles.length}개로 일치해야 합니다`);
  }
});

// 시리즈 페이지(PRD-005 D1·D2): /series 목록과 /series/<slug> 모두 색인한다(sitemap 포함)
const seriesDir = path.join(OUT, "series");
const seriesFiles = fs.existsSync(seriesDir)
  ? fs.readdirSync(seriesDir).filter((file) => file.endsWith(".html"))
  : [];
const seriesUrls = seriesFiles.length > 0 ? seriesFiles.length + 1 : 0;

// 태그 페이지(PRD-005 D2): /tags 목록과 /tags/<태그> 모두 색인한다. 1편뿐인 태그도 `noindex` 없이 sitemap에 넣는다
const tagsDir = path.join(OUT, "tags");
const tagFiles = fs.existsSync(tagsDir)
  ? fs.readdirSync(tagsDir).filter((file) => file.endsWith(".html"))
  : [];
const tagUrls = tagFiles.length > 0 ? tagFiles.length + 1 : 0;

checkXml("sitemap.xml", (xml) => {
  const urls = countMatches(xml, /<url>/g);
  // 홈 + About + privacy + 글 + (시리즈 목록 + 시리즈 페이지) + (태그 목록 + 태그 페이지)
  if (urls !== postFiles.length + 3 + seriesUrls + tagUrls) {
    fail(
      `sitemap.xml: URL ${urls}개, 글 ${postFiles.length}개 + 홈·About·privacy 3개 + 시리즈 ${seriesUrls}개 + 태그 ${tagUrls}개로 일치해야 합니다`,
    );
  }
  // 개인정보처리방침(PRD-006 AD-4): 색인한다(sitemap 포함, noindex 없음), 광고 스크립트 없음(3번 검사가 전체를 본다)
  if (!xml.includes(`${SITE_URL}/privacy<`)) fail("sitemap.xml: /privacy가 없습니다");
  if (!fs.existsSync(path.join(OUT, "privacy.html"))) fail("privacy.html: 파일이 없습니다");
  else if (/<meta name="robots" content="[^"]*noindex/.test(read("privacy.html"))) {
    fail("privacy.html: noindex가 있습니다(sitemap에 넣은 페이지입니다)");
  }
  for (const file of tagFiles) {
    const tag = file.replace(/\.html$/, "");
    if (!xml.includes(`${SITE_URL}/tags/${tag}<`)) fail(`sitemap.xml: /tags/${tag}가 없습니다`);
    if (!fs.existsSync(path.join(OUT, "tags", tag, "og.png"))) fail(`tags/${tag}: og.png가 없습니다`);
    if (/<meta name="robots" content="[^"]*noindex/.test(read("tags", file))) {
      fail(`tags/${file}: noindex가 있습니다(모든 태그 페이지를 색인합니다, PRD-005 D2)`);
    }
  }
  for (const file of seriesFiles) {
    const slug = file.replace(/\.html$/, "");
    if (!xml.includes(`${SITE_URL}/series/${slug}<`)) fail(`sitemap.xml: /series/${slug}가 없습니다`);
    if (!fs.existsSync(path.join(OUT, "series", slug, "og.png"))) {
      fail(`series/${slug}: og.png가 없습니다`);
    }
  }
});

// 검색 인덱스(PRD-004 5.7, PRD-005 G3-4): { posts, tags }. 글 수·태그 수가 산출물과 같고, 항목 모양이 맞고,
// gzip 50KB(글 100편 기준 목표)를 넘지 않는다. 100편 기준은 지금 크기를 글 수로 나눠 100편으로 늘려 본 값이다.
{
  const indexPath = path.join(OUT, "search-index.json");
  if (!fs.existsSync(indexPath)) {
    fail("search-index.json: 파일이 없습니다");
  } else {
    const index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    const { posts, tags } = index ?? {};
    if (!Array.isArray(posts) || !Array.isArray(tags)) {
      fail("search-index.json: { posts, tags } 모양이어야 합니다");
    } else {
      if (posts.length !== postFiles.length) {
        fail(`search-index.json: 글 ${posts.length}개, 발행된 글 ${postFiles.length}개로 일치해야 합니다`);
      } else if (
        posts.some(
          (item) =>
            typeof item.t !== "string" ||
            typeof item.d !== "string" ||
            !Array.isArray(item.h) ||
            !String(item.u).startsWith("/posts/"),
        )
      ) {
        fail("search-index.json: 글 항목 모양(t, d, h, u)이 맞지 않습니다");
      }
      // 태그: 공개 글이 1편 이상인 정규 태그 = 태그 페이지가 있는 태그
      const tagPages = fs.existsSync(path.join(OUT, "tags"))
        ? fs
            .readdirSync(path.join(OUT, "tags"))
            .filter((file) => file.endsWith(".html"))
            .map((file) => file.replace(/\.html$/, ""))
            .sort()
        : [];
      if (
        tags.some(
          (tag) =>
            typeof tag.n !== "string" ||
            typeof tag.c !== "number" ||
            !Array.isArray(tag.a) ||
            tag.a.some((alias) => typeof alias !== "string"),
        )
      ) {
        fail("search-index.json: 태그 항목 모양(n, c, a)이 맞지 않습니다");
      } else if (JSON.stringify(tags.map((tag) => tag.n).sort()) !== JSON.stringify(tagPages)) {
        fail(`search-index.json: 태그 ${tags.length}개가 태그 페이지 ${tagPages.length}개와 일치해야 합니다`);
      }
      if (posts.length > 0) {
        const gzipped = zlib.gzipSync(fs.readFileSync(indexPath)).length;
        const at100 = (gzipped / posts.length) * 100;
        if (gzipped > 50 * 1024) fail(`search-index.json: gzip ${Math.round(gzipped / 1024)}KB로 50KB를 넘습니다`);
        else if (at100 > 50 * 1024) {
          fail(`search-index.json: 글 100편이면 gzip 약 ${Math.round(at100 / 1024)}KB로 50KB를 넘습니다(지금 ${Math.round(gzipped / 1024)}KB, 글 ${posts.length}편)`);
        }
      }
    }
  }
}

// 3) 광고(PRD-006 4.1). 모드는 빌드와 같은 환경 변수 NEXT_PUBLIC_ADS_LIVE로 정한다(`1` live, `0` off, 없음 dev).
//    컴포넌트 JS 청크에는 광고 로더 코드(adsbygoogle 문자열)가 들어 있어도 되므로 "문자열 0건"이 아니라 HTML을 본다:
//    - 광고 자리(`section[aria-label="광고"]`)는 off 모드에 0개, 그 밖에는 `ads: false`가 아닌 공개 글 상세에만 1개
//    - `<ins class="adsbygoogle">`는 live 모드의 그 글에만 1개, dev·off에는 0개(dev 자리는 `ad-slot--dev` 점선 자리)
//    - 어느 HTML에도 `adsbygoogle.js` <script> 태그가 직접 들어 있지 않다(첫 로드 요청 0, 스크립트는 지연 로드)
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });

const adsEnv = process.env.NEXT_PUBLIC_ADS_LIVE;
const adsMode = adsEnv === "1" ? "live" : adsEnv === "0" ? "off" : "dev";
// content/site.yaml의 ads.enabled가 false면 모든 페이지에서 광고 자리가 없어야 한다
const adsEnabled = parse(fs.readFileSync(path.resolve("content", "site.yaml"), "utf8"))?.ads?.enabled !== false;
const adsOffPosts = new Set(
  fs
    .readdirSync(path.resolve("posts"))
    .filter((file) => file.endsWith(".md"))
    .filter((file) => matter(fs.readFileSync(path.resolve("posts", file), "utf8")).data.ads === false)
    .map((file) => file.replace(/\.md$/, "")),
);
const countIn = (html, regex) => (html.match(regex) ?? []).length;
for (const file of walk(OUT)) {
  if (!file.endsWith(".html")) continue;
  const rel = path.relative(OUT, file).split(path.sep).join("/");
  const html = fs.readFileSync(file, "utf8");
  const postId = /^posts\/([^/]+)\.html$/.exec(rel)?.[1];
  const wantAside = adsMode !== "off" && adsEnabled && postId !== undefined && !adsOffPosts.has(postId) ? 1 : 0;
  const wantIns = adsMode === "live" ? wantAside : 0;
  const slots = countIn(html, /<section class="ad-slot[^"]*" aria-label="광고"/g);
  const inses = countIn(html, /<ins class="adsbygoogle"/g);
  if (slots !== wantAside) fail(`${rel}: 광고 자리 ${slots}개(${adsMode} 빌드는 ${wantAside}개여야 합니다)`);
  if (inses !== wantIns) fail(`${rel}: <ins class="adsbygoogle"> ${inses}개(${adsMode} 빌드는 ${wantIns}개여야 합니다)`);
  if (adsMode === "dev" && wantAside === 1 && !html.includes("ad-slot--dev")) {
    fail(`${rel}: dev 빌드의 광고 자리는 점선 자리(ad-slot--dev)여야 합니다`);
  }
  if (/<script[^>]+adsbygoogle\.js/.test(html)) {
    fail(`${rel}: adsbygoogle.js <script> 태그가 HTML에 직접 들어 있습니다(지연 로드여야 합니다)`);
  }
}
{
  const adsTxt = path.join(OUT, "ads.txt");
  if (!fs.existsSync(adsTxt)) fail("ads.txt: 파일이 없습니다");
  else if (fs.readFileSync(adsTxt, "utf8") !== fs.readFileSync(path.resolve("public", "ads.txt"), "utf8")) {
    fail("ads.txt: public/ads.txt와 다릅니다");
  }
}

// 4) CSS 압축이 `font: 400 var(--size) var(--family)`의 var 사이에 쉼표를 끼워 넣으면
//    선언이 통째로 무효가 된다(PR-12에서 발생). font 단축 대신 font-family/size/weight를 쓴다.
const BROKEN_FONT = /font:[^;}]*\),\s*var\(/;
for (const file of walk(OUT)) {
  if (!file.endsWith(".css")) continue;
  const match = fs.readFileSync(file, "utf8").match(BROKEN_FONT);
  if (match) {
    fail(
      `${path.relative(OUT, file)}: 무효가 된 font 단축 속성이 있습니다 (${match[0]}). font-family·font-size·font-weight로 나눠 쓰세요`,
    );
  }
}

// 5) 본문 이미지(G1-5): 원본(/images/posts/contents) 대신 변환본, 용량·크기 속성 확인
const MAX_IMAGE_BYTES = 200 * 1024;
let imageCount = 0;
for (const file of postFiles) {
  const html = read("posts", file);
  const start = html.indexOf('class="prose');
  const article = html.slice(start, html.indexOf("<footer", start));
  for (const [tag] of article.matchAll(/<img\b[^>]*>/g)) {
    const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
    if (!src || !src.startsWith("/")) continue;
    imageCount += 1;
    const where = `posts/${file}: ${src}`;
    if (src.startsWith("/images/posts/contents/")) {
      fail(`${where}: 변환본(/_img)이 아니라 원본을 쓰고 있습니다`);
      continue;
    }
    const imagePath = path.join(OUT, decodeURIComponent(src));
    if (!fs.existsSync(imagePath)) {
      fail(`${where}: 이미지 파일이 없습니다`);
      continue;
    }
    if (src.startsWith("/_img/") && fs.statSync(imagePath).size > MAX_IMAGE_BYTES) {
      fail(`${where}: ${Math.round(fs.statSync(imagePath).size / 1024)}KB로 200KB를 넘습니다`);
    }
    if (!/\swidth="\d+"/.test(tag) || !/\sheight="\d+"/.test(tag)) {
      fail(`${where}: width·height 속성이 없습니다 (레이아웃 이동 방지)`);
    }
  }
}
// 안 쓰는 이미지(원본만 있거나 draft 글 전용)는 배포하지 않는다
for (const file of findUnusedImages(OUT)) {
  fail(`${path.relative(OUT, file)}: 어느 페이지도 쓰지 않는 파일입니다 (scripts/prune-output.mjs)`);
}

// 글꼴 서브셋: 단일 woff2가 있고 150KB 이하, 빌드 CSS가 그것을 가리킨다(조각 CSS로 되돌아가지 않았는지)
const FONT_PATH = path.join(OUT, "_font", "pretendard-subset.woff2");
if (!fs.existsSync(FONT_PATH)) {
  fail("_font/pretendard-subset.woff2 가 없습니다 (scripts/subset-font.mjs)");
} else if (fs.statSync(FONT_PATH).size > 150 * 1024) {
  fail(`글꼴 서브셋이 ${Math.round(fs.statSync(FONT_PATH).size / 1024)}KB로 150KB를 넘습니다`);
}
const cssDir = path.join(OUT, "_next", "static", "chunks");
const cssText = fs
  .readdirSync(cssDir)
  .filter((f) => f.endsWith(".css"))
  .map((f) => fs.readFileSync(path.join(cssDir, f), "utf8"))
  .join("\n");
if (!cssText.includes("/_font/pretendard-subset.woff2")) {
  fail("빌드 CSS가 글꼴 서브셋(/_font/pretendard-subset.woff2)을 참조하지 않습니다");
}

// 6) JSON-LD와 홈 description
const jsonLdOf = (html, where) => {
  const found = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  return found.flatMap(([, raw]) => {
    try {
      return [JSON.parse(raw)];
    } catch {
      fail(`${where}: JSON-LD가 올바른 JSON이 아닙니다`);
      return [];
    }
  });
};

const homeHtml = read("index.html");
const webSite = jsonLdOf(homeHtml, "index.html").find((data) => data["@type"] === "WebSite");
if (!webSite) fail("index.html: WebSite JSON-LD가 없습니다");
else if (!webSite.name || !String(webSite.url).startsWith(SITE_URL)) {
  fail("index.html: WebSite JSON-LD의 name 또는 url이 올바르지 않습니다");
}

const description = homeHtml.match(/<meta name="description" content="([^"]*)"/)?.[1];
const descriptionLength = description ? [...description].length : 0;
if (descriptionLength < 80 || descriptionLength > 160) {
  fail(`index.html: description이 ${descriptionLength}자입니다 (80~160자)`);
}

const aboutHtml = read("about.html");
const profilePage = jsonLdOf(aboutHtml, "about.html").find((data) => data["@type"] === "ProfilePage");
const person = profilePage?.mainEntity;
if (person?.["@type"] !== "Person") {
  fail("about.html: ProfilePage > Person JSON-LD가 없습니다");
} else {
  for (const key of ["name", "jobTitle", "sameAs", "alumniOf", "hasCredential"]) {
    if (!person[key] || person[key].length === 0) fail(`about.html: Person.${key}가 비어 있습니다`);
  }
  if ("worksFor" in person) fail("about.html: Person.worksFor는 넣지 않습니다 (PRD-004 5.6)");
}

// 7) 사이트 안 링크(G3-5)
const links = findBrokenLinks(OUT, SITE_URL);
for (const message of links.broken) fail(message);

// 8) 클라이언트 번들. 클라이언트 컴포넌트가 스키마 파일의 상수를 import하면 zod가 통째로 따라온다(홈 gzip 약 30KB)
const staticDir = path.join(OUT, "_next/static");
for (const file of fs.readdirSync(staticDir, { recursive: true })) {
  if (file.endsWith(".js") && fs.readFileSync(path.join(staticDir, file), "utf8").includes("ZodError")) {
    fail(`_next/static/${file}: 클라이언트 번들에 zod가 들어 있습니다`);
  }
}

if (errors.length > 0) {
  console.error(`산출물 검사 실패 (${errors.length}건):`);
  for (const message of errors) console.error(`  - ${message}`);
  if (process.env.GITHUB_ACTIONS) {
    for (const message of errors) console.log(`::error::${message}`);
  }
  process.exit(1);
}
console.log(
  `산출물 검사 통과: 글 ${postFiles.length}편, og:image 고유 PNG 1200×630, rss·sitemap 유효, 광고 자리 ${adsMode} 모드 일치, CSS font 단축 속성 정상, 본문 이미지 ${imageCount}개 변환본·200KB 이하, 글꼴 서브셋 단일 woff2, 홈 WebSite·About Person JSON-LD, 홈 description ${descriptionLength}자, 사이트 안 링크 ${links.checked}개`,
);
