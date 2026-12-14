#!/usr/bin/env python3
"""태그 시안(D-16·D-17·D-18, 디자인 39번) 생성기.

실제 글(posts/*.md)과 content/tags.yaml에서 태그·글 수·별칭을 읽어
- site/tags.html        태그 목록(글 수별 묶음)
- site/tag.html         태그 상세(kubernetes, 8편, 관련 태그)
- site/tag-single.html  글이 1편뿐인 태그 상세(unmanaged-pod-watcher)
- system/search-index.js  글 인덱스 + 태그 인덱스(팔레트 태그 그룹용)
를 만들고, site/index.html 사이드바 태그 블록(상위 10 + all tags)과 site/og.html 태그 카드를 고친다.
시안용 한글 별칭(KO_ALIASES)은 예시이며 실제 별칭은 작성자가 tags.yaml에 쓴다(PRD-005 PR-28).
실행: python3 cowork/design/tools/build-tags-mockup.py
"""
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SITE = ROOT / "cowork/design/site"
SYSTEM = ROOT / "cowork/design/system"

KO_ALIASES = {  # 시안용 예시
    "kubernetes": ["쿠버네티스"],
    "karpenter": ["카펜터"],
    "terraform": ["테라폼"],
    "cilium": ["실리움"],
}
SERIES_LABEL = {"eks-from-scratch": ("eks", 5, "series.html"), "cilium-on-eks": ("cilium", 3, "series-cilium.html")}


def parse_post(path):
    raw = path.read_text(encoding="utf-8")
    m = re.match(r"---\n(.*?)\n---\n(.*)", raw, re.S)
    fm, body = m.group(1), m.group(2)

    def val(key):
        mm = re.search(rf"^{key}:\s*(.+)$", fm, re.M)
        return mm.group(1).strip().strip('"') if mm else None

    def arr(key):
        mm = re.search(rf"^{key}:\s*\[(.*)\]", fm, re.M)
        return [x.strip().strip('"') for x in mm.group(1).split(",") if x.strip()] if mm else []

    if val("draft") == "true":
        return None
    heads, fence = [], False
    for line in body.split("\n"):
        if line.startswith("```"):
            fence = not fence
        elif not fence and re.match(r"^#{2,3} ", line):
            heads.append(re.sub(r"^#+\s*", "", line).strip())
    return {
        "t": val("title"), "desc": val("description") or "", "d": val("date"),
        "c": arr("categories"), "tags": arr("tags"), "h": heads,
        "series": val("series"), "order": int(val("seriesOrder") or 0), "u": "post.html",
    }


posts = [p for p in (parse_post(f) for f in sorted((ROOT / "posts").glob("*.md"))) if p]
posts.sort(key=lambda p: p["d"], reverse=True)

# tags.yaml: `이름: [별칭, ...]`
aliases = {}
for line in (ROOT / "content/tags.yaml").read_text(encoding="utf-8").split("\n"):
    m = re.match(r"^([a-z0-9-]+):\s*\[(.*)\]\s*$", line)
    if m:
        aliases[m.group(1)] = [a.strip() for a in m.group(2).split(",") if a.strip()]

count = Counter(t for p in posts for t in p["tags"])
co = {t: Counter() for t in count}
for p in posts:
    for a in p["tags"]:
        for b in p["tags"]:
            if a != b:
                co[a][b] += 1
N_POSTS, N_TAGS = len(posts), len(count)

# ---------- 공통 껍데기: 기존 시안 tag.html에서 head·header·footer·팔레트를 가져온다 ----------
shell_src = (SITE / "tag.html").read_text(encoding="utf-8")


def shell(main, title, desc):
    h = re.sub(r"<main id=\"main\">.*?</main>", lambda m: main, shell_src, flags=re.S)
    h = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", h, count=1)
    return re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', h, count=1)


def post_item(p):
    meta = f'<time datetime="{p["d"]}">{p["d"]}</time><span class="cat">{p["c"][0] if p["c"] else ""}</span>'
    if p["series"] in SERIES_LABEL:
        lab, n, href = SERIES_LABEL[p["series"]]
        meta += f'<span><a class="meta-link" href="{href}">series {lab} {p["order"]}/{n}</a></span>'
    tags = "".join(f'<a class="tag" href="tag.html">{t}</a>' for t in p["tags"])
    return (
        '<article class="post-item">\n  <div>\n'
        f'    <p class="post-item__meta">{meta}</p>\n'
        f'    <h3 class="post-item__title"><a href="post.html">{p["t"]}</a></h3>\n'
        f'    <p class="post-item__desc">{p["desc"]}</p>\n'
        f'    <div class="tags">{tags}</div>\n  </div>\n</article>'
    )


# ---------- D-16: /tags ----------
groups = {}
for t, n in count.items():
    groups.setdefault(n, []).append(t)
blocks = []
for n in sorted(groups, reverse=True):
    names = sorted(groups[n])
    links = "".join(f'<li><a href="tag.html">#{t}</a></li>' for t in names)
    blocks.append(
        f'<section class="tag-group" aria-labelledby="g{n}"><h2 class="tag-group__head" id="g{n}"><span>{n}편</span><span class="tag-group__n">{len(names)} tags</span></h2>'
        f'<ul class="tag-links">{links}</ul></section>'
    )
tags_main = f"""<main id="main">
<div class="read">
  <header class="page-head">
    <nav class="path" aria-label="현재 위치"><a href="index.html">~</a><span class="path__sep">/</span><span aria-current="page">tags</span></nav>
    <h1 class="page-head__title">tags</h1>
    <p class="page-head__lead">글 {N_POSTS}편 · 태그 {N_TAGS}개. 글이 많은 태그부터 보여 줍니다.</p>
  </header>
  <div class="tag-groups">
{chr(10).join(blocks)}
  </div>
</div>
</main>"""
(SITE / "tags.html").write_text(shell(tags_main, "tags · Comstering", f"주제별로 글 찾기. 태그 {N_TAGS}개"), encoding="utf-8")


# ---------- D-16: /tags/[tag] ----------
def tag_page(tag, fname):
    ps = [p for p in posts if tag in p["tags"]]
    n = len(ps)
    items, last_year = [], None
    years = len({p["d"][:4] for p in ps})
    for p in ps:
        if n >= 6 and years > 1 and p["d"][:4] != last_year:
            last_year = p["d"][:4]
            yc = len([q for q in ps if q["d"][:4] == last_year])
            items.append(f'<div class="year-head"><b>{last_year}</b><span>{yc} posts</span></div>')
        items.append(post_item(p))
    rel = [t for t, _ in sorted(co[tag].items(), key=lambda kv: (-kv[1], -count[kv[0]], kv[0]))][:5]
    rel_html = ""
    if rel:
        links = "".join(f'<a href="tag.html">#{t}<small>{count[t]}</small></a>' for t in rel)
        rel_html = (
            '\n  <section class="related-tags" aria-labelledby="rel-h">'
            '<h2 class="sec-head" id="rel-h"><span class="sec-head__label">related tags</span></h2>'
            f'<div class="side-tags">{links}</div></section>'
        )
    main = f"""<main id="main">
<div class="read">
  <header class="page-head">
    <nav class="path" aria-label="현재 위치"><a href="index.html">~</a><span class="path__sep">/</span><a href="tags.html">tags</a><span class="path__sep">/</span><span aria-current="page">{tag}</span></nav>
    <h1 class="page-head__title"><span class="mute" style="font-weight:500">#</span>{tag}</h1>
    <p class="page-head__lead">{n}개의 글</p>
  </header>
  <h2 class="sr-only">{tag} 태그 글 목록</h2>
  <div class="tag-posts">
{chr(10).join(items)}
  </div>{rel_html}
  <p class="tag-back"><a class="link-arrow link-arrow--mute link-arrow--back" href="tags.html">all tags</a></p>
</div>
</main>"""
    titles = ", ".join(p["t"] for p in ps[:2])
    desc = f"{tag} 태그 글 {n}편: {titles}"
    (SITE / fname).write_text(shell(main, f"#{tag} · Comstering", desc.replace('"', "&quot;")), encoding="utf-8")


tag_page("kubernetes", "tag.html")
tag_page("unmanaged-pod-watcher", "tag-single.html")

# ---------- 팔레트: 글 + 태그 인덱스 ----------
tag_index = [
    {"n": t, "c": count[t], "a": aliases.get(t, []) + KO_ALIASES.get(t, [])}
    for t in sorted(count, key=lambda x: (-count[x], x))
]
(SYSTEM / "search-index.js").write_text(
    "/* 시안용 검색 인덱스(생성물: tools/build-tags-mockup.py). 글은 draft 제외, 태그는 공개 글이 1편 이상인 것. 한글 별칭은 시안 예시. 실제 구현은 빌드 때 /search-index.json */\n"
    f"window.SEARCH_INDEX = {json.dumps([{k: p[k] for k in ('t', 'desc', 'd', 'c', 'tags', 'h', 'u')} for p in posts], ensure_ascii=False, separators=(',', ':'))};\n"
    f"window.SEARCH_TAGS = {json.dumps(tag_index, ensure_ascii=False, separators=(',', ':'))};\n",
    encoding="utf-8",
)

# ---------- D-17: 홈 사이드바 태그(상위 10 + all tags) ----------
top = sorted(count, key=lambda x: (-count[x], x))[:10]
side = "".join(f'<a href="tag.html">#{t}<small>{count[t]}</small></a>' for t in top)
idx_p = SITE / "index.html"
idx = idx_p.read_text(encoding="utf-8")
idx = re.sub(
    r'<div class="side-tags">.*?</div>(\s*<p class="side-all"><a class="link-arrow link-arrow--mute" href="tags\.html">all tags</a></p>)?',
    lambda m: f'<div class="side-tags">{side}</div>\n        <p class="side-all"><a class="link-arrow link-arrow--mute" href="tags.html">all tags</a></p>',
    idx, count=1, flags=re.S,
)
idx_p.write_text(idx, encoding="utf-8")

# ---------- D-16: 태그 OG 카드 ----------
og_p = SITE / "og.html"
og = og_p.read_text(encoding="utf-8")
card = (
    '  <section class="section" style="margin-top:var(--s-10)"><h2 class="sec-head"><span class="sec-head__label">site / tag (D-16, 39번)</span></h2>\n'
    '    <div class="og-frame" data-og><div class="og"><div class="og__top"><span><b>~/</b>comstering<i>_</i></span><span>tags</span></div>'
    '<div class="og__title">#kubernetes</div><div class="og__meta"><span class="cat">tag</span><span>8 posts</span><span>eks · aws · karpenter</span></div></div></div>\n'
    '    <p class="og-note">태그 상세 OG. 템플릿은 그대로(제목 = <code>#태그</code>, 하단 mono 줄 = <code>tag</code> · 글 수 · 같이 쓰인 태그 3개). 목록 페이지 <code>/tags</code>는 제목 <code>tags</code>, 하단 줄 <code>N tags · M posts</code>. 시리즈 페이지는 PRD에 OG가 없어 홈 OG를 쓴다.</p>\n'
    '  </section>\n'
)
if "site / tag (D-16" in og:
    og = re.sub(r'  <section class="section" style="margin-top:var\(--s-10\)"><h2 class="sec-head"><span class="sec-head__label">site / tag \(D-16.*?</section>\n', lambda m: card, og, flags=re.S)
else:
    og = og.replace('  <section class="section" style="margin-top:var(--s-10)"><h2 class="sec-head"><span class="sec-head__label">site / about</span></h2>', card + '  <section class="section" style="margin-top:var(--s-10)"><h2 class="sec-head"><span class="sec-head__label">site / about</span></h2>', 1)
og_p.write_text(og, encoding="utf-8")

print(f"posts {N_POSTS}, tags {N_TAGS}, 1편 태그 {sum(1 for t in count if count[t] == 1)}")
print("wrote tags.html, tag.html, tag-single.html, search-index.js; patched index.html, og.html")
