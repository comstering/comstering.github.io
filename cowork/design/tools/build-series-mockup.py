#!/usr/bin/env python3
"""시리즈 페이지 시안(D-19, 디자인 38번) 생성기.

site/tag.html의 껍데기(head·header·footer·팔레트)를 그대로 쓰고 main만 바꿔
site/series.html(eks-from-scratch, 소개 있음)과 site/series-cilium.html(cilium-on-eks, 소개 없음)을 만든다.
홈 사이드바 시리즈 링크(index.html)와 글 상세 시리즈 박스(post.html)의 링크 대상도 같이 고친다.
실행: python3 cowork/design/tools/build-series-mockup.py  (저장소 어디서든)
"""
import re
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"
tag = (SITE / "tag.html").read_text(encoding="utf-8")

SERIES = {
    "series.html": {
        "slug": "eks-from-scratch",
        "title": "EKS를 처음부터 구축하고 운영하기",
        # 소개는 작성자가 series.yaml `description`에 쓴다. 아래는 시안용 예시 문구.
        "lead": "클러스터를 만들고 Karpenter로 노드를 늘리고, 운영 중에 만난 IP 부족 문제까지. 순서대로 따라 하면 되도록 묶었습니다.",
        "other": ("cilium-on-eks", "EKS에 Cilium CNI 적용하기", 3, "series-cilium.html"),
        "eps": [
            ("2025-07-03", "EKS로 Kubernetes Cluster 구축하기", "AWS에게 Kubernetes 관리를 맡기자"),
            ("2025-07-06", "Karpenter로 유연한 Node Autoscaling 하기", "Node Group의 Autoscaling보다 빠르고 유연하게 Node를 늘리고 줄이자."),
            ("2025-07-07", "EKS에 Karpenter 설치", "EKS에 Karpenter 설치해서 유연한 Node Autoscaling 적용하기"),
            ("2025-07-08", "EKS Custom Networking", "Subnet에 Pod가 할당받을 IP가 부족한 문제를 해결하는 방법"),
            ("2025-07-10", "Custom network Karpenter ENI troubleshooting", "Karpenter Node가 할당 가능한 IP 개수보다 더 많은 Pod를 Scheduling 하는 문제 해결"),
        ],
    },
    "series-cilium.html": {
        "slug": "cilium-on-eks",
        "title": "EKS에 Cilium CNI 적용하기",
        "lead": None,  # 소개가 없는 경우
        "other": ("eks-from-scratch", "EKS를 처음부터 구축하고 운영하기", 5, "series.html"),
        "eps": [
            ("2025-08-31", "Cilium CNI 알아보기", "VPC CNI와 다른 Cilium CNI에 대해서 알아보자"),
            ("2025-09-01", "EKS에 Cilium CNI 설치하기 (with CNI Chaining AWS VPC CNI Plugin)", "Cilium CNI Chaining을 통해서 VPC CNI와 Cilium CNI를 함께 사용해보자"),
            ("2025-09-02", "Cilium CNI 설치 후 일부 Pod들이 정상동작하지 않는 문제 해결", "Cilium Operator의 unmanagedPodWatcher를 사용해서 cilium이 관리하지 않는 Pod가 없도록 하자"),
        ],
    },
}


def ep_html(i, ep):
    date, title, desc = ep
    return (
        '<li class="post-item ep">\n'
        f'  <span class="ep__no" aria-hidden="true">{i:02d}</span>\n'
        "  <div>\n"
        f'    <p class="post-item__meta"><time datetime="{date}">{date}</time><span class="cat">infra</span></p>\n'
        f'    <h3 class="post-item__title"><a href="post.html"><span class="sr-only">{i}편. </span>{title}</a></h3>\n'
        f'    <p class="post-item__desc">{desc}</p>\n'
        "  </div>\n"
        "</li>"
    )


def main_html(cfg):
    eps = cfg["eps"]
    n = len(eps)
    first, last = eps[0][0], eps[-1][0]
    lead = f'\n    <p class="page-head__lead">{cfg["lead"]}</p>' if cfg["lead"] else ""
    o_slug, o_title, o_n, o_href = cfg["other"]
    items = "\n".join(ep_html(i + 1, e) for i, e in enumerate(eps))
    return f"""<main id="main">
<div class="read">
  <header class="page-head">
    <nav class="path" aria-label="현재 위치"><a href="index.html">~</a><span class="path__sep">/</span><a href="series-index.html">series</a><span class="path__sep">/</span><span aria-current="page">{cfg["slug"]}</span></nav>
    <h1 class="page-head__title">{cfg["title"]}</h1>{lead}
    <p class="series-meta"><span>{n}편</span><span><time datetime="{first}">{first}</time> → <time datetime="{last}">{last}</time></span><a class="link-arrow" href="post.html">1편부터 읽기</a></p>
  </header>
  <h2 class="sr-only">{cfg["title"]} 글 목록</h2>
  <ol class="ep-list">
{items}
  </ol>
  <section class="other-series" aria-labelledby="other-series-h">
    <h2 class="sec-head" id="other-series-h"><span class="sec-head__label">other series</span></h2>
    <div class="feat-list feat-list--stack"><div class="feat-row"><span class="feat-row__year">{o_n}편</span><span class="feat-row__title"><a href="{o_href}">{o_slug}</a></span><span class="feat-row__metric">{o_title}</span></div></div>
  </section>
</div>
</main>"""


for fname, cfg in SERIES.items():
    html = re.sub(r"<main id=\"main\">.*?</main>", lambda m: main_html(cfg), tag, flags=re.S)
    html = re.sub(r"<title>.*?</title>", f"<title>{cfg['title']} · Comstering</title>", html, count=1)
    html = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{cfg["title"]} 시리즈 글 목록">', html, count=1)
    (SITE / fname).write_text(html, encoding="utf-8")
    print("wrote", fname)

# 홈 사이드바: 시리즈 이름 링크가 시리즈 페이지로 간다
idx_p = SITE / "index.html"
idx = idx_p.read_text(encoding="utf-8")
for slug, href in (("eks-from-scratch", "series.html"), ("cilium-on-eks", "series-cilium.html")):
    idx = idx.replace(f'<a href="post.html">{slug}</a>', f'<a href="{href}">{slug}</a>')
idx_p.write_text(idx, encoding="utf-8")

# 글 상세 시리즈 박스: 목록 아래에 시리즈 페이지 링크
post_p = SITE / "post.html"
post = post_p.read_text(encoding="utf-8")
if "series__all" not in post:
    post = post.replace(
        "</ol>\n    </section>",
        '</ol>\n      <p class="series__all"><a class="link-arrow link-arrow--mute" href="series.html">시리즈 전체 보기</a></p>\n    </section>',
        1,
    )
post_p.write_text(post, encoding="utf-8")


# 시리즈 목록 페이지(/series): 마지막 글이 최신인 시리즈가 위
def list_html():
    rows = []
    for fname, cfg in sorted(SERIES.items(), key=lambda kv: kv[1]["eps"][-1][0], reverse=True):
        eps = cfg["eps"]
        desc = f'\n    <p class="post-item__desc">{cfg["lead"]}</p>' if cfg["lead"] else ""
        rows.append(
            '<li class="post-item">\n  <div>\n'
            f'    <p class="post-item__meta"><span class="cat">{cfg["slug"]}</span><span>{len(eps)}편</span><span><time datetime="{eps[0][0]}">{eps[0][0]}</time> → <time datetime="{eps[-1][0]}">{eps[-1][0]}</time></span></p>\n'
            f'    <h2 class="post-item__title"><a href="{fname}">{cfg["title"]}</a></h2>{desc}\n'
            "  </div>\n</li>"
        )
    total = sum(len(c["eps"]) for c in SERIES.values())
    body = "\n".join(rows)
    return f"""<main id="main">
<div class="read">
  <header class="page-head">
    <nav class="path" aria-label="현재 위치"><a href="index.html">~</a><span class="path__sep">/</span><span aria-current="page">series</span></nav>
    <h1 class="page-head__title">series</h1>
    <p class="page-head__lead">{len(SERIES)}개의 시리즈 · 글 {total}편. 순서대로 읽도록 묶은 글입니다.</p>
  </header>
  <ul class="series-index">
{body}
  </ul>
</div>
</main>"""


html = re.sub(r"<main id=\"main\">.*?</main>", lambda m: list_html(), tag, flags=re.S)
html = re.sub(r"<title>.*?</title>", "<title>series · Comstering</title>", html, count=1)
html = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="시리즈 목록">', html, count=1)
(SITE / "series-index.html").write_text(html, encoding="utf-8")
print("wrote series-index.html")

# 홈 사이드바: 시리즈 블록 아래에 전체 보기 링크
idx = idx_p.read_text(encoding="utf-8")
if "all series" not in idx:
    marker = '</div>\n      </section>\n      <section class="section-block">\n        <h2 class="sec-head"><span class="sec-head__label">tags</span>'
    link = '</div>\n        <p class="side-all"><a class="link-arrow link-arrow--mute" href="series-index.html">all series</a></p>\n      </section>\n      <section class="section-block">\n        <h2 class="sec-head"><span class="sec-head__label">tags</span>'
    idx = idx.replace(marker, link, 1)
    idx_p.write_text(idx, encoding="utf-8")

# 글 메타의 `series eks 3/5`를 시리즈 페이지 링크로(홈·태그·글 상세·404)
HREF = {"eks": "series.html", "cilium": "series-cilium.html"}
for name in ("index.html", "tag.html", "post.html", "404.html"):
    fp = SITE / name
    t = fp.read_text(encoding="utf-8")
    t = re.sub(
        r"<span>(series (eks|cilium) \d+/\d+)</span>",
        lambda m: f'<span><a class="meta-link" href="{HREF[m.group(2)]}">{m.group(1)}</a></span>',
        t,
    )
    fp.write_text(t, encoding="utf-8")
print("patched index.html, post.html, tag.html, 404.html")
