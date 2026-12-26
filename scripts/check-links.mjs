// 빌드 산출물의 사이트 안 링크(a·link·img·script·source의 href·src·srcset, og 이미지, sitemap·RSS·검색 인덱스)가
// 실제 파일을 가리키고, #앵커가 대상 문서에 있는지 본다(G3-5). 외부 링크는 Links 워크플로(lychee)가 본다.
import fs from "node:fs";
import path from "node:path";

// check:output은 build:resume 전에 돈다
const BUILT_LATER = new Set(["/resume.pdf"]);

const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)],
    );

const unescapeText = (text) =>
  text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

const decode = (text) => {
  try {
    return decodeURIComponent(text).normalize("NFC");
  } catch {
    return text.normalize("NFC");
  }
};

// 태그만 남긴다: 스크립트 본문·주석 안의 글자는 링크가 아니다
const markup = (html) =>
  html.replace(/<!--[\s\S]*?-->/g, "").replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, "$1");

export const findBrokenLinks = (outDir, siteUrl) => {
  const files = new Map(
    walk(outDir).map((file) => [
      `/${path.relative(outDir, file).split(path.sep).join("/")}`.normalize("NFC"),
      file,
    ]),
  );
  // 정적 호스팅(GitHub Pages)처럼 /about → about.html, / → index.html
  const resolve = (pathname) =>
    [pathname, `${pathname}.html`, `${pathname.replace(/\/$/, "")}/index.html`].find((candidate) =>
      files.has(candidate),
    );

  const ids = new Map();
  const idsOf = (key) => {
    if (!ids.has(key)) {
      const html = markup(fs.readFileSync(files.get(key), "utf8"));
      // name은 <a>에서만 앵커다(<meta name="viewport">는 아니다)
      const anchors = [...html.matchAll(/\sid="([^"]*)"/g), ...html.matchAll(/<a\b[^>]*?\sname="([^"]*)"/g)];
      ids.set(key, new Set(anchors.map((m) => unescapeText(m[1]).normalize("NFC"))));
    }
    return ids.get(key);
  };

  const broken = [];
  let checked = 0;
  const check = (from, raw, base) => {
    let url;
    try {
      url = new URL(raw, base);
    } catch {
      broken.push(`${from}: 주소를 읽을 수 없습니다 (${raw})`);
      return;
    }
    if (url.origin !== siteUrl) return;
    checked += 1;
    const pathname = decode(url.pathname);
    if (BUILT_LATER.has(pathname)) return;
    const target = resolve(pathname);
    if (!target) {
      broken.push(`${from}: 없는 주소로 링크합니다 (${raw})`);
      return;
    }
    const hash = decode(url.hash.slice(1));
    // #top과 빈 #은 브라우저가 문서 맨 위로 보낸다
    if (hash && hash !== "top" && target.endsWith(".html") && !idsOf(target).has(hash)) {
      broken.push(`${from}: 없는 앵커로 링크합니다 (${raw})`);
    }
  };

  for (const [key, file] of files) {
    const from = key.slice(1);
    if (key.endsWith(".html")) {
      const html = markup(fs.readFileSync(file, "utf8"));
      const base = `${siteUrl}${key.replace(/(?:\/index)?\.html$/, "") || "/"}`;
      // 태그마다 모든 속성을 본다(img의 src와 srcset)
      for (const [tag] of html.matchAll(/<(?:a|area|link|img|script|source|iframe)\b(?:[^>"]|"[^"]*")*>/g)) {
        for (const [, attr, value] of tag.matchAll(/\s(href|src|srcset)="([^"]*)"/gi)) {
          const values = attr.toLowerCase() === "srcset" ? value.split(",").map((part) => part.trim().split(/\s+/)[0]) : [value];
          for (const item of values) check(from, unescapeText(item), base);
        }
      }
      for (const [, value] of html.matchAll(/<meta (?:property="og:(?:image|url)"|name="twitter:image") content="([^"]*)"/g)) check(from, unescapeText(value), base);
    } else if (key === "/sitemap.xml" || key === "/rss.xml") {
      for (const [, value] of fs.readFileSync(file, "utf8").matchAll(/<(?:loc|link|guid)[^>]*>([^<]+)</g)) check(from, unescapeText(value), siteUrl);
    } else if (key === "/search-index.json") {
      const index = JSON.parse(fs.readFileSync(file, "utf8"));
      for (const post of index.posts) check(from, post.u, siteUrl);
      for (const tag of index.tags) check(from, `/tags/${tag.n}`, siteUrl);
    }
  }
  return { broken: [...new Set(broken)], checked };
};
