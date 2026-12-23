# 40. 디자인 답변: 광고 자리와 `/privacy` (PRD-006 A-D1·A-D2)

- 대상: 개발(PR-AD1·AD2·AD3), 기획(PRD-006)
- 날짜: 2026-12-14 (확정 2026-12-21)
- **상태: 확정(작성자 2026-12-21).** P1~P5 전부와 문의처(S2)를 작성자가 정했다. 개발은 이 문서를 구현 기준으로 쓴다. 아래 "결정 대기" 절은 결정 기록으로 남긴다. `DESIGN.md` 반영은 PRD-006 PR-AD3 범위이고 반영 목록은 맨 아래 "DESIGN.md 반영 목록".
- **작성자 확정 내용(2026-12-21):** 라벨 `광고`, 시행일 문서 상단, unfilled 문구 `표시할 광고가 없습니다`, 예약 높이 280px, `/privacy` 문안은 PRD-006 9.2, **문의처는 GitHub 링크만(이메일 없음)**.
- **2026-12-14 기획 답(PR #93, PRD-006 9.2):** P2 시행일 상단 채택, P4 unfilled 문구 채택, P5 높이 280px 채택(PR-AD3 라이브 측정 뒤 조정), 푸터 nav 이름 `사이트 링크` 8.4 반영, P3 문안은 사실 점검 반영본(9.2, 6섹션)으로 교체됨. 시안 `privacy.html`을 9.2에 맞췄다. P1(라벨)만 작성자 확인 대기
- 시안: `site/post.html`(글 끝 광고 자리, `?ad=` 상태 전환), `site/privacy.html`, 푸터 `privacy` 링크(모든 시안 푸터에 반영)
- CSS: `system/components.css` 끝 "Phase 3 AD" 블록(`.ad-slot*`, `.doc-meta`, `.doc`, `.prose--doc`). 토큰만 쓰고 hex·`dark:`·기본 팔레트·`.ph`는 없다
- 근거 문서: [PRD-006](../prd/006_platform_adsense.md) 3장·6장·8장·9장

## 결정 요약

| 항목 | 확정 내용 |
| --- | --- |
| 광고 위치 | 글 본문 끝 → **광고** → 태그 → 저자 박스. `footer.post-foot`의 **첫 항목**(8.3과 같다). 본문 안·목차 옆·헤더 아래에는 두지 않는다 |
| 라벨 | 프레임 **바깥 위**에 mono 12px `광고`(mute). 장식이라 `aria-hidden`, 이름은 `<section aria-label="광고">`(region)가 맡는다(`aside`가 아니다, 부록 B). 라벨 문구 `광고`는 작성자 확정(P1) |
| 구분 | 위 64px(`post-foot` 기본 간격) · 아래 48px, `--line` 테두리 + `--surface` 배경의 프레임. 프레임 안에 사이트 링크·버튼이 없고 `#tag` 행과 48px 떨어져 헷갈리지 않는다. 광고 근처에 "눌러 달라" 문구 없음 |
| 예약 높이 | 모바일·데스크톱 **같은 값 `280px`**(프레임 안쪽). 반응형 디스플레이의 가장 큰 흔한 크기가 336×280이고 300×250·320×100은 그 안에 들어간다. 값은 `.ad-slot { --ad-h }` 한 곳. 광고가 더 크면 아래로 자라고(`min-height`), 가로만 자른다 |
| 프레임 모양 | 데스크톱: 읽기 폭 720px, `--r-md` 둥근 테두리, 광고는 가로 가운데. **모바일(<640px)은 코드 블록처럼 화면 끝까지**(테두리는 위아래만, 둥근 모서리 없음). `data-full-width-responsive="true"`가 광고 폭을 화면 폭에 맞추기 때문이다 |
| 채워지지 않음(unfilled) | **화면 아래에 있으면 접는다**(`hidden`). 보고 있거나 지나쳤으면 접지 않고 프레임에 `표시할 광고가 없습니다`(mono 12px mute)만 둔다 → CLS를 만들지 않는다 |
| 개발 환경 | 같은 크기의 **점선(`--line-strong`) 프레임** + 문구 `광고 자리 · 개발 환경에서는 광고를 불러오지 않습니다`. 스크립트·`<ins>` 없음. 배경 투명 |
| `ads: false`·`ads.enabled: false`·draft | 라벨·프레임을 **렌더하지 않는다**(자리 표시도 없음). 태그가 바로 본문 뒤 64px에서 시작 |
| 인쇄 | `@media print`에서 숨김(`display: none !important`) |
| 테마 | 프레임·라벨·문구는 토큰이라 다크·라이트 모두 같은 규칙. 광고 내용 색은 통제하지 않는다(다크에서 흰 광고가 와도 프레임이 감싼다) |
| `/privacy` | 읽기 폭 문서 페이지. `~ / privacy` 경로, h1 `개인정보처리방침`, 아래 mono `시행일 YYYY-MM-DD`, 본문은 `.prose`(제목만 글보다 작고 간격 좁게). 헤더 메뉴·검색 팔레트에는 없음 |
| 푸터 링크 | 기존 링크 줄 **맨 끝에 `privacy`**(`github linkedin email rss privacy`). 같은 `<nav>`에 두되 이름을 `외부 링크` → **`사이트 링크`**로 고친다(`rss`·`privacy`는 외부가 아니다. 코드·E2E가 이 이름을 쓰지 않음을 확인했다). 모든 페이지 푸터에 같은 줄 |

## A-D1 광고 자리

### 마크업 (구현 기준안)

```html
<footer class="post-foot">
  <section class="ad-slot" aria-label="광고">
    <p class="ad-slot__label" aria-hidden="true">광고</p>
    <div class="ad-slot__box">
      <ins class="adsbygoogle" style="display:block" data-ad-client="…" data-ad-slot="…"
           data-ad-format="auto" data-full-width-responsive="true"></ins>
      <p class="ad-slot__note"></p>   <!-- 개발·empty 상태에서만 보임 -->
    </div>
  </section>
  <div class="tags">…</div>
  …
</footer>
```

- 정적 export라 **`section`·프레임·높이 예약은 서버 렌더 HTML에 이미 있어야 한다**(JS가 늦게 만들면 예약이 소용없다). 스크립트와 `push({})`만 지연 로드 대상이다.
- `section`은 `aria-label="광고"`로 이름을 갖고(region landmark), 눈에 보이는 `광고` 라벨은 `aria-hidden`이라 낭독이 두 번 되지 않는다. 처음에는 `aside`였으나 부록 B로 바꿨다.
- `ins`는 UA 기본이 밑줄이라 `text-decoration: none`을 CSS에서 준다.

### 상태 4가지 (시안: `post.html`, `post.html?ad=dev`, `?ad=empty`, `?ad=none`)

| 상태 | 클래스·조건 | 보이는 것 |
| --- | --- | --- |
| 광고 있음(기본) | `.ad-slot` | 라벨 + 프레임 안에 광고(높이 ≥ 280). 시안은 336×280 모형 상자 |
| 개발 환경 | `.ad-slot--dev` | 점선 프레임 + 안내 문구. 같은 높이(280)라 레이아웃이 운영과 같다 |
| unfilled, 화면 안·위 | `.ad-slot--empty` | 실선 프레임 + `표시할 광고가 없습니다`. 접지 않는다 |
| unfilled, 화면 아래 | `hidden` 속성 | 라벨·프레임 모두 사라지고 **태그 위 간격이 64px로 복귀**(`.post-foot > .ad-slot[hidden] + * { margin-top: 0 }`) |
| 끔(`ads: false` 등) | 렌더 안 함 | 해당 글은 광고 이전 레이아웃 그대로 |

**unfilled 처리 규칙(개발):** `ins[data-ad-status="unfilled"]`가 되면 `slot.getBoundingClientRect().top > innerHeight`일 때만 `slot.hidden = true`, 아니면 `classList.add("ad-slot--empty")`. 접을 때 화면 안에 있으면 그 아래 내용이 끌려 올라와 CLS로 잡힌다. `--empty`의 안내 문구는 CSS가 `.ad-slot--empty .ad-slot__note`로 보이게 하므로 문구 `<p>`는 기본 마크업에 비워 두고 개발이 채운다(시안 `post.html` 하단 스크립트 참고).

### 높이 280px을 고른 이유와 한계

- 데스크톱 읽기 폭(720)에서는 728×90이 안 들어가 336×280·300×250·468×60 중에서 서빙될 가능성이 크다. 모바일(360, 화면 끝까지 360px)에서는 336×280·300×250·320×100·320×50이다. 그래서 **둘 다 280이면 어느 쪽에서도 작아서 줄어드는 일(후속 이동)이 없다.**
- 대신 작은 광고(320×50)가 오면 프레임 안에 여백이 많다. 프레임을 줄이지 않는 것이 CLS 쪽 선택이다.
- **한계(못 한 것):** 실제 Google 광고는 이 환경에서 불러오지 않았다(정책상 개발·미리보기에서 로드 금지). 서빙 크기 분포와 `data-full-width-responsive`가 `ins`에 붙이는 인라인 폭·여백이 프레임(모바일 화면 끝까지) 안에서 어긋나지 않는지는 **PR-AD3 라이브 측정(AD-3)에서 확인**해야 한다. 어긋나면 `--ad-h` 값 하나와 `overflow-x: clip` 처리를 먼저 본다. 광고가 280보다 크게 와도 프레임이 자라므로 잘리지는 않지만 그때는 CLS가 생길 수 있다.

### 접근성

- 라벨·안내 문구는 `mute`(다크 6.15:1, 라이트 5.65:1, 프레임 `--surface` 위). `opacity`로 낮춘 글자 없음(계산값 확인).
- 광고 안의 터치 대상은 Google 소관이라 통제하지 않는다. 우리가 둔 대상(푸터 `privacy` 링크)은 높이 44px.
- 광고 위 라벨 `광고`는 AdSense 한국어 정책이 허용하는 문구다(P1 근거 참고).

## A-D2 `/privacy`

- 경로 `~ / privacy`(`.path`), `<header class="page-head">` 안에 breadcrumb·h1·시행일. 본문은 `div.doc.prose.prose--doc`.
- h1 `개인정보처리방침`, 그 아래 mono 13px mute `시행일 <time datetime>`. PRD 9장 초안은 시행일이 끝에 있으나 **위로 올렸다**(정책 문서는 시행일을 먼저 보는 것이 관례, 방문자가 스크롤 없이 확인). 기획이 끝에 두기를 원하면 `.doc-meta`를 본문 끝으로 옮기면 된다(스타일 그대로).
- 제목 단계: h1 → h2(`1. 광고 (Google AdSense)` … `6. 문의`, 6개)로 건너뜀 없음. h2에 `id`(`ads`·`stats`·`comments`·`storage`·`hosting`·`contact`)는 두되 `#` 앵커 링크는 두지 않는다(짧은 문서).
- 외부 링크 4개(Google 광고 설정, Google 파트너 사이트 데이터 사용, GoatCounter 개인정보 안내, GitHub)는 `target="_blank" rel="noopener noreferrer"` + sr-only ` (새 창에서 열림)`. 링크 색은 `.prose a`(accent + 밑줄)로 글 본문과 같다.
- 문안은 PRD-006 9.2(최종본, 2026-12-21)를 그대로 썼다. 문안·표현 확정은 작성자(S2·2번 GoatCounter·5번 호스팅 확인). 시안의 시행일 `2026-12-15`는 자리 표시일 뿐이고 실제 값은 배포일을 개발이 넣는다. 4번 문단의 `localStorage`는 인라인 코드(`.prose code`)로 보인다. 360px에서 본문 약 1580px(스크롤 6화면 안팎), 가로 넘침 0.
- 이 페이지에는 사이드바·목차·진행률 바·광고·댓글이 없다. 푸터는 다른 페이지와 같다.
- 360px 확인: 본문 폭 320px, 한 줄 약 18자, 줄간격 1.8. 가로 넘침 0.

## 푸터 링크

```html
<nav class="site-footer__links" aria-label="사이트 링크">
  <a href="https://github.com/comstering" target="_blank" rel="noopener noreferrer">github<span class="sr-only"> (새 창에서 열림)</span></a>
  <a href="…linkedin…">linkedin<span class="sr-only"> (새 창에서 열림)</span></a>
  <a href="mailto:…">email</a>
  <a href="/rss.xml">rss</a>
  <a href="/privacy">privacy</a>
</nav>
```

- 새 CSS 없음(기존 `.site-footer__links a`: 높이 44px, 좌우 8px). 360px에서 링크 5개 합 약 281px로 한 줄에 들어가고, © 문구는 윗줄로 올라간다(기존에도 줄바꿈됨).
- 왼쪽 © 옆에 두는 안도 봤으나, PRD 8.4(링크 줄 끝)와 달라지고 코드 변경이 늘어 쓰지 않았다.
- 푸터 문구는 소문자 영문(`github`·`rss`)이라 `privacy`도 영문으로 맞췄다. 한글(`개인정보처리방침`)은 페이지 h1에 있다.

## 결정 기록 (P1~P5, 작성자 확정 2026-12-21)

| # | 항목 | 내용 | 담당 |
| --- | --- | --- | --- |
| P1 | 광고 라벨 문구 | **`광고` 확정.** 근거: AdSense 한국어 정책 페이지(`support.google.com/adsense/answer/1346295?hl=ko`)가 라벨로 "'광고' 또는 '스폰서 링크'라는 문구만" 허용한다(리드가 확인해 전달, 디자인이 직접 열어 보지는 못했다). **그 페이지에 AI 번역 안내가 붙어 있어** 한국어 문구가 영문 원문(Advertisements·Sponsored Links 허용)과 다를 수 있다는 점을 남긴다. 문구를 바꿀 일이 생기면 라벨 문자열 한 곳만 교체하면 된다(마크업·CSS 변경 없음, 프레임 위 한 줄이라 360px에서 줄바꿈 없음) | ✅ 확정 |
| P2 | 시행일 위치 | 상단(제안) vs 말미(PRD 9장). **상단** | ✅ 확정 |
| P3 | `/privacy` 문안·문의처 | 문안은 PRD-006 9.2(최종본). **문의처는 GitHub 링크만, 이메일 없음**(S2). 시안 `privacy.html`은 9.2 최종본(PRD-006, 기획 PR #107 커밋 `6f43d7f`)에 맞췄다(2번 GoatCounter·4번 문장 변경) | ✅ 확정 |
| P4 | unfilled 안내 문구 | `표시할 광고가 없습니다` | ✅ 확정 |
| P5 | 예약 높이 280px | **280px 확정**, PR-AD3 라이브 측정 뒤 `--ad-h` 한 곳을 조정할 수 있다 | ✅ 확정(조정 여지 있음) |

## 개발 인계 체크리스트

PR-AD1 (`/privacy`)
- [ ] `src/app/privacy/page.tsx`: `.read` 폭, `path`(`~ / privacy`), h1 `개인정보처리방침`, 시행일(mono, `<time>`), 본문 `prose prose--doc` 상당(구현 클래스는 Tailwind/`globals.css`로 옮긴다). `site/privacy.html` 마크업과 대조
- [ ] 푸터에 `privacy` 링크 추가, `<nav>` 이름 `사이트 링크`로 변경
- [ ] sitemap 포함, 헤더 메뉴·검색 팔레트 제외, `<title>` `개인정보처리방침 · Comstering`
- [ ] 외부 링크 3개 실제로 열리는지 확인(PRD 9장 지시)
- [ ] 이 페이지에 광고 없음, Lighthouse 접근성·SEO 100

PR-AD2 (광고 자리)
- [ ] `AdSlot`을 `footer.post-foot` 첫 항목으로(`PostContent` 다음, 태그 앞). `ads === false`·`site.ads.enabled === false`·draft면 **통째로 렌더하지 않는다**
- [ ] 마크업은 위 구현 기준안. **프레임·높이(`min-height: calc(var(--ad-h) + 2px)`)가 SSR HTML에 있고** 스크립트·`push({})`만 지연 로드
- [ ] 개발·CI·미리보기: `.ad-slot--dev`(점선, 안내 문구, `ins` 없음, 스크립트 없음)
- [ ] unfilled 규칙(화면 아래면 `hidden`, 아니면 `.ad-slot--empty`)
- [ ] 모바일(<640px) 화면 끝까지 확대: `margin-inline: -gutter`, 위아래 테두리만. 360px에서 가로 넘침 0 확인
- [ ] `@media print` 숨김(AD-1 인쇄 조건)
- [ ] E2E: 광고 자리 요소 수(공개 글 1, `ads: false`·홈·About·태그·시리즈·404·인쇄 0), 광고 스크립트 요청 0(로컬·CI), 첫 로드에 `adsbygoogle.js` 없음
- [ ] 360·1280 스크린샷 + **실제 Chrome 확인**을 PR 본문에(개발 규칙). `ads: false` 글도 확인

PR-AD3 (라이브 측정)
- [ ] 라이브에서 실제 서빙 크기·`ins` 인라인 폭을 확인하고 `--ad-h`·모바일 화면 끝까지 처리를 조정
- [ ] `DESIGN.md`에 광고 자리 규칙(이 문서 "결정 요약")을 반영 — 디자인은 쓰지 않는다

## 검증 (2026-12-14)

방법(재현 가능): 저장소 루트(worktree)에서 `python3 -m http.server 4200`을 띄우고, 저장소 `node_modules`의 Playwright Chromium(읽기 전용 참조)으로 시안을 연다.

- `post.html`(기본·`?ad=dev`·`?ad=empty`·`?ad=none`), `privacy.html`, `tags.html`, `404.html`을 1280×800·360×640, 다크·라이트로 측정: 가로 넘침 0, h1 1개, 푸터 링크 5개 높이 44px. 프레임 높이는 광고 있음·dev·empty 세 상태 모두 282px(안쪽 280 + 테두리 2)이고 뒤따르는 `#tag` 행의 위치도 세 상태에서 같다(데스크톱 top 3886, 모바일 4159) → 상태가 바뀌어도 아래 내용이 밀리지 않는다. 광고를 끄면(`?ad=none`) 태그가 3529로 올라간다. 모바일 프레임 x=0·폭 360(화면 끝까지), 데스크톱 x=208·폭 720.
- `tools/check-site.mjs`: 경로가 옛 체크아웃(`/Users/comstering/Programming/…`)에 고정돼 이 worktree에서 돌지 않았다. **스크립트를 고쳤다**(시안 경로는 스크립트 위치 기준, Playwright는 `PLAYWRIGHT=<경로>/node_modules/playwright/index.mjs` 환경 변수, 없으면 `playwright`). 대상 화면에 `privacy`·`series`·`series-index`·`tag-single`을 더해 12화면 × PC·모바일을 `file://`로 돌렸다: 가로 넘침 0, 이미지 alt 누락·깨짐 0. `.ph`는 기존 `post` 4·`projects` 5·`project` 1뿐이고 새 화면 0. 모바일 `post`의 24px 미만 대상 4개는 기존 `#` 앵커(열린 항목 O-2)이며 새 요소는 없다.
- 라벨 색 `opacity` 1, 대비는 위 접근성 절.

**못 한 것:** 실제 Chrome(Claude in Chrome) 확인, 실제 AdSense 광고 로드(정책상 안 함)와 그 크기·`full-width-responsive` 동작, 모바일 실기기, Safari·Firefox(`overflow-x: clip`은 Safari 16+), 스크린 리더 낭독, 라이트 테마 눈 확인은 스크린샷으로만 했다.

## DESIGN.md 반영 목록 (PR-AD3에서 개발이 옮긴다. 디자인은 쓰지 않는다)

1. **광고 자리 규칙:** 글 상세 `post-foot` 첫 항목, 프레임 바깥 위 라벨 `광고`(mono 12px mute, `aria-hidden`, `section aria-label="광고"`), 예약 높이 `--ad-h: 280px`(테두리 2px 별도), 모바일(<640px) 화면 끝까지, 상태 4종(광고 있음·개발 환경 점선·unfilled 빈 프레임/화면 아래면 `hidden`·끔=렌더 없음), 인쇄 숨김, 광고 근처에 클릭 유도 문구 금지, 프레임·높이는 SSR HTML에 둠.
2. **문서 페이지 패턴:** `/privacy`의 `.doc-meta`(시행일 mono 13px mute)와 `.prose--doc`(제목을 글보다 작고 간격 좁게).
3. **푸터:** 링크 줄 `github linkedin email rss privacy`, nav 이름 `사이트 링크`.
4. **접근성 메모:** 라벨은 mute 토큰(4.5:1 이상), `opacity`로 낮추지 않음.
5. 라벨 문구는 AdSense 정책(`광고`·`스폰서 링크`만 허용)을 따른다는 한 줄.
6. **글꼴 로딩 예외(작성자 확정 2026-12-22, 부록 A):** 7장 "글꼴 폴백" 아래에 부록 A의 최종 문구를 넣는다.

## 부록 A. `/privacy` 본문의 `font-display: optional` 예외 (개발 Q26, 2026-12-22)

**상태: 확정(작성자 2026-12-22).** 범위는 `/privacy` 본문(`.doc`)만 `font-display: optional`이고 첫 방문의 두 글꼴 혼합은 감수한다. 근거 값: CI(run 50971401053, `daaca93`)에서 `/privacy` CLS 0.112 → **0.000**, 성능 98·접근성 100·SEO 100, 다른 페이지 모두 통과(작성자 전달, 디자인이 CI 로그를 직접 열어 보지는 못함). `/privacy`에만 preload를 더하는 시도는 **하지 않는다**(작성자). `CONTEXT.md` 4장 글꼴 로딩 행에 예외를 추가했다. 아래 "추천과 근거"는 결정 과정의 기록이다.

**상황.** PR #108(`/privacy`)의 리눅스 CI Lighthouse에서 CLS가 0.1123(차단선 0.1 초과)이었다(맥 로컬 0). 개발은 본문 `.doc`만 `font-display: optional`인 별도 `@font-face`("Pretendard Doc", 같은 파일)로 바꿨다(`5d8a150`). CI에서 FCP 1.6s, 글꼴 2.97s라 폴백 → Pretendard 교체 때 문단 줄 수가 달라진 것이 원인이다.

**왜 로컬은 0이고 CI는 아닌가(추정).** 맥의 한글 폴백 Apple SD Gothic Neo는 0.865em로 Pretendard(0.864em)와 거의 같아 교체해도 줄 수가 안 변한다. 리눅스 CI의 폴백은 풀폭 CJK(1.0em) 계열이거나 알 수 없다. 19번 측정도 맥에서 해 CLS가 모두 0이었다. **CI의 실제 폴백 글꼴은 아직 확인하지 못했다**(개발도 확인 못 해 보류).

### QA 측정 (2026-12-22, 맥 로컬 정적 빌드 + Playwright Chromium, PR #108 `daaca93`)

- 첫 방문(캐시 없음, localhost) 5회 중 **3회는 본문이 폴백**(`.SF NS` + Apple SD Gothic Neo)이었다. 같은 탭에서 다시 열면(캐시) 3회 모두 Pretendard였다. 로컬 서버에서도 60%가 폴백이니 실제 네트워크의 첫 방문은 거의 늘 폴백일 것이다.
- 폴백일 때 h1·헤더·푸터·시행일은 Pretendard·mono(`swap`)이고 본문 문단만 시스템 글꼴이라 **한 페이지에 두 글꼴이 섞인다**(스크린샷은 qa 폴더 `shots-ad1-font/slow-fallback-*.png`). 느린 연결에서 맥 CLS는 0. 리눅스 CI CLS는 측정 중.
- 이 값으로 아래 "첫 방문 모습"은 추정이 아니라 **확인됐다.** 반면 "대부분 캐시돼 Pretendard"는 푸터 링크로 오는 경로에서만 맞고(캐시 후 3/3), 직접 진입·검색 유입은 폴백이다.

### 선택지 비교

| 안 | 첫 방문 모습 | CLS 위험 | 평가 |
|---|---|---|---|
| **A. `/privacy` 본문만 `optional`(개발 수정)** | 글꼴이 약 100ms 안에 오면 Pretendard, 아니면 **그 방문에서는 본문이 시스템 글꼴**. 제목·헤더는 `swap`이라 느린 첫 방문에서는 제목만 Pretendard로 바뀌어 한 화면에 두 글꼴이 섞일 수 있다 | 본문 교체가 없어 **0**(제목은 한 줄이라 세로 이동 없음) | **추천(조건부)** |
| B. 전역 `size-adjust` 폴백 보정 확인·보강 | 폴백으로 보이다가 Pretendard로 바뀜(모든 첫 방문이 같음) | 폴백이 `local()` 이름과 맞을 때만 줄어든다. 영문·숫자·URL이 섞인 문서에서는 한글만 맞춰도 줄 수가 달라질 수 있다. **CI 폴백을 모르면 통과를 보장 못 한다** | 근본 해결이지만 지금 검증 불가. 후속 |
| C. 첫 문단·시행일 높이 예약 | 폴백 → Pretendard 교체가 보임 | 줄 수는 폭(360~1280)과 글꼴에 따라 달라 고정 `min-height`가 맞지 않는다. 틀리면 오히려 빈 공간 | 비추천 |
| D. `/privacy`만 preload + `optional`(QA 제안, **작성자가 하지 않기로 함**) | A보다 Pretendard를 볼 확률이 높고, 첫 방문의 두 글꼴 혼합이 줄어든다(요청이 HTML 파싱과 함께 시작) | A와 같음(`optional`이면 교체 없음) | **A와 함께 시도할 만하다.** 처음에 "CI에서 효과 없음"이라 쓴 것은 늦게 발견돼 2.97s에 온 글꼴 기준의 추정이었고, preload는 도착 시점을 앞당기므로 **측정 전에는 모른다.** 이 페이지에는 LCP 이미지가 없어 경쟁 비용이 작다. 단 19번 "preload 없음"에 예외가 하나 더 생긴다 |
| E. 전역 `optional` | 모든 느린 첫 방문이 시스템 글꼴 | 0 | **19번이 거부**(주 독자 J2가 첫 방문) |
| F. `font-display: fallback` | 폴백 후 3초 안에 오면 교체 | CI 2.97s가 경계라 **교체가 일어나 CLS가 남을 수 있다** | 비추천 |

### 추천과 근거

1. **A를 `/privacy` 한 페이지(본문 `.doc`)에 한정한 예외로 허용한다.**
   - 19번이 `optional`을 거부한 이유는 "주 독자(J2, 모바일 검색 유입)의 첫 방문이 시스템 글꼴로 보이는 것"이었다. `/privacy`는 주로 푸터 링크로 오는 페이지라 그 경로에서는 글꼴이 이미 캐시돼 있고 Pretendard로 보인다(QA 캐시 후 3/3). 검색 유입의 첫 화면이 아니라 결정이 막은 경우와 다르다. 직접 진입은 폴백이고 두 글꼴이 섞이는 것은 감수한다(정책 문서 한 페이지).
   - CLS 차단선(0.1)은 PRD-001 5.1의 게이트라 넘기면 배포가 막히고, 지금 원인(CI 폴백)을 검증할 수 없다.
   - 시스템 글꼴로 보이는 비용은 읽기에는 지장이 없는 정책 문서 한 페이지다(본문 17/1.8과 줄 길이는 시스템 글꼴에서 조금 달라진다).
2. **예외는 범위를 못 박는다.** 본문 `.doc`만, 제목·헤더·`.doc-meta`는 `swap` 그대로, 다른 페이지는 건드리지 않는다. 다른 문단형 페이지에 같은 문제가 생기면 CLS를 **측정으로 확인한 뒤** 디자인이 승인해 하나씩 추가한다(자동으로 번지지 않게).
3. **후속(다음 작업, B 검증).** CI에서 폴백을 확인한다: Lighthouse 실행 때 `CSS.getPlatformFontsForNode`(또는 Playwright CDP)로 본문 문단이 실제로 쓴 글꼴 이름을 로그에 남기고, `Pretendard Fallback`이 매칭되는지 본다. 매칭돼 줄 수 차이가 설명되면 전역 보정을 고쳐 A를 되돌린다. 안 맞으면 A를 유지한다. 이 확인은 홈·글 상세의 CI CLS(0.03 안팎)와 Android 실사용에도 의미가 있다(`local()` 이름이 안 맞으면 보정이 없는 것과 같다).

### `DESIGN.md` 반영 문구 (최종, 7장 "글꼴 폴백" 아래에 그대로 붙여 넣는다. 반영은 개발)

> **문서형 페이지의 글꼴 로딩 예외.** 글꼴은 기본적으로 `swap`이고 `optional`은 쓰지 않는다. 예외는 `/privacy`의 본문(`.doc`) 하나다. 이 본문만 같은 파일을 가리키는 별도 `@font-face`("Pretendard Doc")에 `font-display: optional`을 쓴다. 첫 화면이 문단으로 가득 차 폴백→Pretendard 교체 때 줄 수가 달라져 CLS가 차단선을 넘었기 때문이다(리눅스 CI 0.112, 예외 적용 뒤 0.000). 글꼴이 약 100ms 안에 오지 않은 방문(직접 진입 등 캐시 없는 첫 방문)에서는 본문이 시스템 글꼴로 보이고 제목·헤더는 Pretendard라 한 화면에 두 글꼴이 섞이는데, 정책 문서 한 페이지라 감수한다. 제목·헤더·`.doc-meta`와 다른 모든 페이지는 `swap`이고 `/privacy`에 글꼴 preload는 두지 않는다. 새 예외는 CLS를 측정으로 확인한 페이지에만, 디자인 승인 뒤에 추가한다.

### 못 한 것

- 실제 리눅스 CI 환경의 폴백 글꼴 확인(다음 작업), 실제 네트워크·실기기에서의 첫 방문 모습. CI 값(0.112 → 0.000)은 작성자가 전달한 것이고 디자인이 다시 재지 않았다. 위 측정값은 QA 것이고 디자인이 다시 재지 않았다. 문서만 썼고 개발의 `5d8a150`은 읽기만 했다.

## 부록 B. 광고 자리 요소는 `aside`가 아니라 `section` (개발 질문, 2026-12-23)

- **결정(디자인 판단): `<section class="ad-slot" aria-label="광고">`로 한다.** 개발이 `aside`로 구현하다 axe 규칙 `landmark-complementary-is-top-level`(best-practice: `aside`(complementary landmark)는 `main` 같은 다른 landmark 안에 두지 않는다)에 걸릴 수 있다고 알려 왔다. 광고 자리는 `main` 안의 글 `article`에 있어 해당한다. 이 사이트는 같은 이유로 PC 목차도 `aside`가 아니다(E2E "PC 목차는 aside가 아니다")라 같은 규칙을 따르는 것이다.
- **접근성 차이는 없다.** `section` + `aria-label`은 region landmark라 이름 "광고"가 그대로 읽히고, 보이는 라벨은 `aria-hidden`이다. 광고를 상위 landmark(complementary)로 올릴 필요는 없다(글의 부록이 아니라 본문 사이의 끼워 넣기).
- **바뀌는 곳:** 마크업 한 곳(`aside` → `section`), 시안 `site/post.html`, E2E 선택자(광고 자리는 `section.ad-slot`). CSS는 `.ad-slot` 클래스라 바뀌지 않는다. PRD-006 4.1·8.2, qa 기준의 `aside` 표기는 기획·QA가 `section`으로 고친다.
- 확인한 것: 시안 변경 후 360·1280 렌더 동일. 못 한 것: 실제 axe 실행, 스크린 리더 낭독.
