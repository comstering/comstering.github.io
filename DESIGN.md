# DESIGN.md

comstering.github.io 디자인 시스템 (v1.4, Phase 2·3 반영). UI를 만들거나 고칠 때 이 문서의 토큰과 규칙만 사용한다.

- 원본 명세: `cowork/design/04-design-system.md` (+ `cowork/design/archive/phase0-summary.md`의 사용자 결정 D1~D6), 시안은 `cowork/design/site/`
- 구현 위치: 토큰 `src/app/globals.css`, 폰트 `src/app/layout.tsx`
- 작업 계획: 진행 중인 Phase의 PRD(`cowork/prd/`), 끝난 Phase는 `cowork/prd/archive/phase-0-1_summary.md`

## 1. 브랜드

| 항목 | 정의 |
|---|---|
| 이름 | comstering |
| 컨셉 | **Terminal Graphite**. 어두운 그래파이트 위에 형광 그린 커서 하나. "정확하고 조용한" 인상 |
| 워드마크 | `~/comstering_` (JetBrains Mono 700). 커서 `_`만 accent. 480px 미만에서는 `~/_` |
| 파비콘 | `c_`(둥근 C + accent 커서). 앱 폴더의 파일 규약 이름 그대로: `src/app/favicon.ico`(16·32px), `icon.svg`, `apple-icon.png`(180px, RGBA). `layout.tsx`에 `icons` 설정을 두지 않는다 |
| 보이스 | 짧은 존댓말 + 다음 행동. UI 라벨은 영어 소문자 모노(`copy`, `next →`). 대문자 라벨, 느낌표, 사과문체를 쓰지 않는다 |

### 시그니처 5가지

1. **cursor** `_`: 로고에 항상 둔다. 깜빡임은 홈 히어로 한 곳에서만(히어로 명령 줄 `$ history_`. 로고 커서는 정지).
2. **path** `~/posts/slug`: 모든 페이지 상단. breadcrumb 역할을 겸한다. 링크(`~`·구간 이름)의 높이는 44px 이상.
3. **comment label** `// popular ────`: 섹션 제목 형식.
4. **mono meta** `2025-07-10 · infra`: 날짜, 분류, 수치는 모노 소문자.
5. **arrow**: 내부 이동은 오른쪽 화살표, 외부 링크는 대각선 화살표. 글리프가 아닌 라이브러리 SVG 아이콘(lucide)으로 그린다. 배경색 mask는 쓰지 않는다(대비 테마에서 사라진다). 외부 링크(`target="_blank"`)에는 스크린리더용 `(새 창에서 열림)`을 붙인다.

## 2. 원칙

1. 글이 주인공이다.
2. 포인트 색은 하나만, 아껴서 쓴다. (`warn`은 경고·오류에만 쓰는 예외)
3. 토큰만 쓴다. hex, `gray-*`/`sky-*`/`zinc-*`/`blue-*`, `dark:` 색 클래스는 금지. 라이트/다크는 CSS 변수가 처리한다.
4. **홈은 블로그, About은 경력이다.** 두 쪽은 서로 링크하지 않는다(헤더 `about`과 글 하단 저자 박스의 일반 `about` 링크만 예외). 경력·성과·기술은 About에서 끝나고, 홈에는 이름·직함·기술 태그·성과를 두지 않는다. 성과 수치를 합쳐 하나의 숫자로 만들지 않는다. 밖에서 확인할 수 있는 근거(오픈소스 PR, 자격증 `verify ↗`, 사이드 프로젝트 저장소)에는 링크를 둔다.
5. 한 화면에는 한 목적만 둔다. primary 버튼은 화면당 하나.
6. 리스트 문법은 하나로 통일한다: meta → title → support.

## 3. 색상 토큰

유틸리티 이름은 `bg-canvas`, `text-fg`, `border-line`, `text-accent`처럼 토큰 이름을 그대로 쓴다.

| 토큰 | 라이트 | 다크 | 용도 |
|---|---|---|---|
| `canvas` | `#F3F6F4` | `#0C0F0E` | 페이지 배경 |
| `surface` | `#FFFFFF` | `#111715` | 패널, 입력창 |
| `surface-2` | `#E9EEEB` | `#161D1A` | hover, 인라인 코드 |
| `fg` | `#0E1512` | `#E6EDE9` | 본문 (17.0 / 16.2:1) |
| `mute` | `#5A6B63` | `#8A9A92` | 메타 (5.19 / 6.53:1) |
| `line` | `#D5DED9` | `#1F2A26` | 구분선 (장식 전용) |
| `line-strong` | `#7D8E86` | `#5A6D65` | 조작 요소 테두리 (3:1 이상) |
| `accent` | `#087A41` | `#5BF29B` | 링크, 활성, 포커스, 주 CTA (4.99 / 13.4:1) |
| `accent-on` | `#FFFFFF` | `#06210F` | accent 위 글자 |
| `accent-soft` | `rgb(8 122 65 / .08)` | `rgb(91 242 155 / .08)` | accent 틴트 배경 |
| `warn` | `#8A5A00` | `#F2C14E` | 경고 콜아웃, 오류 상태 |
| `overlay` | `rgb(12 15 14 / .6)` | `rgb(0 0 0 / .72)` | 모달 딤 |

코드 블록은 라이트에서도 어둡게 유지한다.

| 토큰 | 값 (라이트 / 다크) | 용도 |
|---|---|---|
| `code-bg` | `#0E1512` / `#070908` | 코드 배경 |
| `code-bar` | `#141C18` / `#0D1210` | 코드 상단 바 (파일명, Phase 1) |
| `code-fg` | `#CFE8DA` | 코드 글자 |
| `code-line` | `#1F2A26` | 코드 안 구분선 |
| `code-hl` | `rgb(91 242 155 / .09)` | 줄 하이라이트 |
| `--syntax-comment` | `#7F9A8C` | 주석 (하이라이트 줄 위 5.05:1) |
| `--syntax-keyword` / `string` / `number` / `title` / `meta` | `#5BF29B` / `#F2C14E` / `#7DD3FC` / `#E6EDE9` / `#C4A7F5` | 구문 색 |

사용 비율: canvas 약 68% · surface 약 14% · fg/mute 약 15% · accent **3% 이하**.

## 4. 타이포그래피

| 역할 | 서체 | 크기 (데스크톱 → 모바일) | 유틸리티 |
|---|---|---|---|
| display | Pretendard 700, -0.04em | 48 → 32 | `text-display` |
| title (h1) | Pretendard 700, -0.03em | 40 → 30 | `text-title` |
| h2 / h3 | Pretendard 700 / 600 | 26 / 20 → 22 / 18 | `text-h2` / `text-h3` |
| list title | Pretendard 600 | 22 → 20 | 640px 이상 `text-[1.375rem]`, 미만 `text-xl` |
| lead | Pretendard 400 | 18 | `text-lead` |
| body | Pretendard 400, 행간 1.8 | 17 → 16 | `text-body` |
| small | Pretendard 400 | 15 | `text-small` |
| meta, nav | JetBrains Mono 400 | 13 | `text-meta` |
| caption, tag | JetBrains Mono 400 | 12 | `text-cap` |
| micro(키 표시·팔레트 보조·배지) | JetBrains Mono | 12 | `text-micro` |
| metric | JetBrains Mono 600, tabular-nums | 32 | |

- 글자 크기는 rem 또는 rem 토큰으로 쓴다(px 금지, 인쇄 pt와 OG 이미지는 예외). 글자를 담는 상자는 `height` 대신 `min-height`.
- `font-sans`는 Pretendard Variable, `font-mono`는 JetBrains Mono(`next/font`).
- 한글 폴백 글꼴의 폭을 보정한다. Pretendard 바로 뒤에 `Pretendard Fallback`을 둔다(7장 "글꼴 폴백").
- 시안의 `--text-sm`, `--leading-tight`는 Tailwind 기본 `text-sm`, `leading-tight`와 이름이 겹쳐 기존 화면이 바뀌므로 `--text-small`, `--leading-heading`으로 바꿔 구현했다. 그 외 `--leading-body`, `--tracking-title`, `--tracking-display`도 제공한다.
- `word-break: keep-all`을 한글 텍스트에 적용한다(`break-keep`).
- 코드 블록 글자는 640px 미만에서 13px(`text-meta`). 주석에 기울임을 쓰지 않는다(한글이 합성 기울임이 된다).
- 글·페이지 h1, 본문 h2·h3, About 소개 문장은 `text-wrap: balance`. 말줄임이 걸린 목록 제목에는 넣지 않는다.

## 5. 간격, 모양, 레이아웃

- 간격은 Tailwind 기본 4px 스케일을 그대로 쓴다. 목록 항목 사이는 24 + 구분선, 섹션 사이는 80-96.
- 모서리: `rounded-sm` 6(인라인 코드, 토큰), `rounded-md` 10(버튼, 칩, 코드), `rounded-lg` 16(패널, 모달), `rounded-full`은 아바타만. 떠 있는 버튼(확대 닫기·맨 위로)도 `rounded-md`.
- 폭 변수(`:root`): `--w-container` 1120, `--w-read` 720, `--w-toc` 200, `--header-h` 64(고정 헤더의 실제 높이를 스크립트가 넣는다. 큰 글자, 곧 폭 20em 미만 또는 높이 14em 이하에서는 헤더를 고정하지 않고 0), `--gutter` 20(640px 이상 24), `--tap` 44. 사용 예: `max-w-(--w-read)`.
- 브레이크포인트: 480(로고 축약) · 640(모바일) · 768(2단) · 1024(홈 사이드) · 1280(TOC).
- 그림자는 쓰지 않는다. 층은 `line-strong` 테두리와 `overlay` 딤으로 구분한다.
- z-index는 40 header · 41 progress · 50 overlay · 60 modal · 70 toast.
- 터치 영역은 44px 이상.

## 6. 모션

- 기본 `var(--dur)` 160ms, `var(--ease)` cubic-bezier(0.2, 0, 0, 1). 색 전환 위주.
- 장식 애니메이션 금지. 스크롤 연동은 CSS scroll-driven animation이나 IntersectionObserver로만 하고 scroll 리스너는 쓰지 않는다.
- `prefers-reduced-motion`이면 모두 끈다.

## 7. 규칙

### 구조와 표기
- 섹션 번호와 eyebrow를 쓰지 않는다. 섹션 제목이 직접 말한다.
- 색이 들어간 굵은 측면선(1px 초과)을 쓰지 않는다. 콜아웃은 1px 틴트 테두리 + 아이콘 라벨, TOC 활성 표시는 1px.
- 장식용 점과 em dash를 쓰지 않는다. 기간은 `2025.12 ~ 2026.02`.
- 행 링크는 앵커 자체가 44px 이상. 링크인 행에는 끝에 `→`(`mute`, hover `accent`)를 붙인다.
- 포커스 링은 전역 `:focus-visible`(accent)을 쓴다. 제거하지 않는다.
- `forced-colors`(Windows 대비 테마)에서 선택·현재 상태와 일치 표시가 남아야 한다. 배경색·글자색만으로 알리면 사라진다(값은 `globals.css` 끝, 디자인 48번 V20).
- 아이콘은 `lucide-react`로 통일한다.

### 글 상세
- 머리: 경로 → 제목 → 설명 → 메타 한 줄(분류·날짜·읽는 시간·조회). 글 목록 항목은 meta → title.
- 본문 강조에 accent를 쓰지 않는다. 강조는 굵기로만 한다. accent는 링크, 활성, 포커스, 주 CTA 전용.
- 관련 글은 같은 시리즈 글과 이전/다음 글을 제외한다. 점수 0인 글로 채우지 않고, 0편이면 섹션을 숨긴다.
- 시리즈 표기: 글 목록 메타는 레지스트리의 `label`(`series eks 5/5`), 시리즈 박스와 홈 사이드는 `slug`.
- 이미지 확대(`dialog.lightbox`, 디자인 47번 B): 640px 미만은 폭 `min(원본, 900px)`로 크게 열어 밀어 보고, `fit`·`zoom` 버튼이나 그림 누르기로 화면 맞춤과 바꾼다. 640px 이상은 `min(원본, 100vw − 48px, max(720px, (100vh − 120px) × 가로세로비))`이고 버튼이 없다. 열면 초점은 `dialog`에 둔다(화살표 키).
- 넓은 표는 가로 스크롤이 남으면 오른쪽 가장자리를 배경 그라데이션으로 흐리게 한다(그림자 아님).

### 리스트
- 글 목록은 카드 그리드가 아니라 세로 리스트다. 항목 구조는 meta → title → support, 행 전체가 클릭 영역.

### 시안 표시
- `.ph`, `.ph-block`, `.ph-note`는 `cowork/design`에만 둔다. `src/`에는 0건이어야 한다.

### 홈
- **순서:** 히어로 → 카테고리 칩(글 수) → 연도별 글 목록. 글 목록 위에 검색창을 두지 않는다(검색은 헤더 팔레트 하나).
- **히어로:** 터미널 명령 줄 + 아래 문구 한 줄. 값은 `content/site.yaml`(`title`, `command`, `tagline`). 확정값은 `$ history` / `실행해 본 것만 기록합니다`.
  - 명령 줄: JetBrains Mono 700, `clamp(1.5rem, 0.9rem + 2.6vw, 2.5rem)`, 자간 -0.02em, 행간 1.3, `$`는 `mute`. 커서는 `accent`(너비 0.55em, 높이 0.12em, 1.1s `steps(1)` 깜빡임, `prefers-reduced-motion`이면 정지). **사이트에서 깜빡이는 곳은 여기 하나뿐이다.**
  - 문구: `text-lead`(18px), `mute`, 행간 1.6, 최대 34rem, 명령 줄과 간격 16px.
  - 접근성: `<h1>` 안에 `sr-only`로 사이트 이름(`Comstering's Dev Notes`), 보이는 명령 줄은 `aria-hidden`. 문구는 h1 다음 `<p>`라 낭독된다.
  - 위쪽 여백 32px(640px 이상 56px), 칩과 간격 40px.
  - 넣지 않는 것: 실명, 직함, 기술 태그, 성과 수치, `about me`·`resume` 버튼, 대표 프로젝트.
- **첫 화면:** 첫 글 제목 하단 1280×720에서 458px, 360×640에서 437px(둘 다 화면 안).
- **사이드바:** `popular · series · tags` 3블록. 카테고리·최근글·About 링크는 없다.
  - `popular`: 최근 30일 조회수 상위 5편, 순위 번호(mono, `mute`) + 제목, 한 행 44px 이상. **데이터가 없으면 블록을 숨기고** 시리즈가 맨 위로 올라온다.
  - `series`: `N편 · slug · 시리즈 제목`(`content/series.yaml` 전체).
  - `tags`: 글 수 상위 10개, `#tag` + 글 수(`text-micro`).
  - 배치: **1024px 이상** 오른쪽 열(`sticky`, 헤더 아래 32px, 블록 사이 48px, 열 위쪽 여백 56px). **1024px 미만**은 **글 목록 아래**에 위쪽 `line` 구분선과 함께 두고 블록 사이 40px. 모바일 첫 화면을 글로 채우려는 의도된 결정이다.
  - **2열 그리드 함정(구현):** 1024px 이상에서 사이드바가 hero·list 두 행에 걸치므로 `grid-template-rows: auto 1fr`로 남는 높이를 list 행이 받게 한다(필터로 글이 적어져도 칩 줄이 내려가지 않게). 없으면 사이드바가 더 클 때 걸친 높이가 두 auto 행에 나뉘어 hero 행이 늘어난다(디자인 시안 `components.css`에도 같은 한 줄이 들어갔다).

### 시리즈 (PRD-005, 디자인 38번)
- **시리즈 페이지 `/series/[slug]`:** 읽기 폭(사이드바 없음). 경로 `~ / series / <slug>` → h1 시리즈 제목 → 소개(`series.yaml`의 `description`, 없으면 줄을 그리지 않는다) → 메타 줄(`N편 · 첫 글 날짜 → 마지막 글 날짜 · 1편부터 읽기 →`) → 편 목록(`ol.ep-list`) → `// other series`.
- **편 목록:** 시리즈 순서(1편 → N편, 날짜 내림차순 아님). 왼쪽 번호 `01`~(mono, 장식 `aria-hidden`, 행 hover에서 accent), 행 전체가 제목 링크의 `::before`로 눌린다. 제목 링크 안에 `N편.` 접두를 `sr-only`로 둔다. 태그는 뺀다.
- **`/series` 목록:** 마지막 글이 최신인 시리즈가 위. 행은 slug · 편수 · 기간 → 제목 → 소개.
- **들어가는 길:** 글 목록 메타 `series eks 3/5`(`.meta-link`), 홈 사이드바 시리즈 이름과 `all series →`(`.side-all`), 글 상세 시리즈 박스 `시리즈 전체 보기`.
- **`.meta-link`:** 행 전체를 덮는 제목 링크 오버레이보다 위(`position: relative; z-index: 1`), 터치 영역 44px(`padding-block: 14px; margin-block: -14px`), 평소 mute, hover accent + 밑줄, 포커스 링.
- **SEO:** 모든 시리즈 페이지를 색인한다(`noindex`·sitemap 제외 없음, 작성자 결정 D2). JSON-LD는 `CollectionPage` + `BreadcrumbList`(홈 → series → 시리즈), 시리즈 페이지는 편 목록을 시리즈 순서 `ItemList`로 단다.
- **`1편부터 읽기`** 는 사이트의 다른 "다음 단계" 링크처럼 accent 색이다.

### 태그 (PRD-005, 디자인 39번)
- **`/tags`:** 읽기 폭(사이드바 없음). h1 `tags`, 리드 `글 N편 · 태그 M개. 글이 많은 태그부터 보여 줍니다.` 글 수 묶음(`8편` … `1편`, 많은 순)을 `<section>`+`h2`로 나누고, 묶음 제목 오른쪽에 그 묶음의 태그 수(`10 tags`). 묶음 안은 이름순, 링크 `#태그`(mono, 행 높이 44px)는 `ul.tag-links > li > a` 목록이다. **1편 태그도 다른 태그와 같게 보인다**(흐리게 하면 대비가 AA 아래).
- **`/tags/[tag]`:** 경로 `~ / tags / <태그>`, h1 `#<태그>`(`#`만 mute), 리드 `N개의 글`, 글 목록은 홈과 같은 항목(사이드바 없음, **태그는 줄이지 않고 모두 보인다**). 6편 이상이고 연도가 둘 이상이면 연도 머리, 목록 `h2`는 `sr-only`. 아래 `related tags`(같은 글에 함께 쓰인 횟수 순 최대 5개, `#eks 6`처럼 그 태그의 전체 글 수, 없으면 블록 생략)와 `← all tags`.
- **글 수는 draft를 뺀 공개 글 기준.** 모든 태그 페이지를 색인한다(`noindex`·sitemap 제외 없음, D2). JSON-LD는 `CollectionPage` + `BreadcrumbList`(홈 → tags → `#태그`), 태그 상세는 글 목록을 최신순 `ItemList`로 단다. OG는 `renderOg`: 제목 `#태그`, 위 오른쪽 `tags`, 아래 줄 `tag · N posts · 함께 쓰인 태그 3개`. `/tags`는 `N tags · M posts`.
- **태그로 들어가는 길(D-17):** 홈 사이드바 태그(글 수 상위 10개)는 버튼이 아니라 `/tags/<태그>` 링크(`#eks 8`)이고 블록 끝에 `all tags →`(`.side-all`, `all series →`와 같은 모양). 글 상세 끝 `#tag`도 링크(글자 크기 그대로, 높이 44px, hover accent). **글 목록 항목의 `#tag`는 글자 그대로**다(행 전체가 글 링크라 링크 안에 링크를 넣지 않는다).
- **`tags.yaml` 검증(빌드 실패):** 태그 이름은 소문자 영문·숫자·하이픈만(URL), 같은 별칭을 두 태그에, 별칭이 다른 정규 태그 이름과 같은 경우.

### 광고 자리 (PRD-006, 디자인 40번)
- **위치:** 글 상세 `footer`의 **첫 항목**(본문 끝 → 광고 → 태그 → 저자 박스 → …), 공개 글 상세에만 1개. 홈·About·`resume.pdf`·태그·시리즈·404·`/privacy`, draft, 글 `ads: false`, `content/site.yaml` `ads.enabled: false`에서는 **렌더하지 않는다**(자리 표시도 없음).
- **마크업:** `section.ad-slot[aria-label="광고"]`(`aside`가 아니다: 글 `main` 안의 aside는 axe `landmark-complementary-is-top-level`에 걸리고, 사이트도 같은 이유로 PC 목차를 aside로 두지 않는다). 안에 라벨 `광고`(프레임 **바깥 위**, mono 12px `mute`, 프레임과 8px, `aria-hidden`. 이름은 section이 맡는다)와 프레임 `.ad-slot__box`(`line` 1px 테두리, `surface` 배경, `radius-md`) 안에 `ins`와 안내 문구. 프레임 안에는 사이트 링크·버튼을 두지 않는다. 라벨 문구는 AdSense 정책(`광고`·`스폰서 링크`만 허용)을 따른다.
- **높이 예약(CLS):** 프레임 안쪽 `--ad-h: 280px` + 테두리 2px(`min-height: 282px`, 값은 `ad-slot.css` 한 곳). **`section`·프레임·높이는 서버 렌더 HTML에 이미 있고** 스크립트만 지연 로드한다. 광고가 더 크면 자란다(세로를 자르지 않고 `overflow-x`만 `clip`). 뒤따르는 `#tag` 행과 48px.
- **모바일(<640px):** 프레임이 코드 블록처럼 **화면 끝까지**(`margin-inline: calc(var(--gutter) * -1)`, 좌우 테두리·모서리 없음). 360px에서 가로 넘침 0.
- **상태:** ① 광고 있음(라이브 빌드, `ins`) ② 개발 환경: 같은 크기 점선 프레임(`ad-slot--dev`)과 `광고 자리 · 개발 환경에서는 광고를 불러오지 않습니다`, `ins`·스크립트 없음 ③ unfilled(또는 스크립트 실패): 자리가 화면 **아래**면 `hidden`으로 접고, 보고 있거나 지나쳤으면 접지 않고 `ad-slot--empty` 프레임에 `표시할 광고가 없습니다`(접으면 아래가 끌려 올라와 CLS) ④ 끔 = 렌더 없음. 인쇄(`@media print`)에서는 숨긴다.
- **로드:** 광고 스크립트(`adsbygoogle.js`)는 첫 화면에서 요청하지 않고 자리가 화면 아래 한 화면 안으로 들어올 때 한 번만 불러 `push({})` 한다. 빌드 모드(`NEXT_PUBLIC_ADS_LIVE` 1·0·없음)와 끄는 방법은 `README.md` "광고 끄는 방법".
- **접근성·정책:** 라벨·안내는 `mute` 토큰(4.5:1 이상)이고 `opacity`로 낮추지 않는다. 광고 근처에 클릭을 유도하는 문구를 두지 않는다.

### 문서 페이지와 푸터 (`/privacy`)
- **`/privacy`:** 읽기 폭, 경로 `~ / privacy`, h1 `개인정보처리방침`, 아래 `.doc-meta`(시행일 `<time>`, mono 13px `mute`), 본문 `div.doc.prose.prose--doc`(본문은 글과 같은 prose, **h2만** `--text-h3`·위 간격 40px로 글보다 작고 좁게). 사이드바·목차·광고·댓글·진행률 바가 없다. 외부 링크는 `target="_blank"` + `rel="noopener noreferrer"` + sr-only ` (새 창에서 열림)`. 헤더 메뉴·검색 팔레트에는 없다. 본문 글꼴 로딩 예외는 7장 "글꼴 폴백".
- **푸터:** 링크 줄 `github linkedin email rss privacy`(`privacy`는 내부 링크로 맨 끝, 높이 44px), `<nav>` 이름은 `사이트 링크`(`rss`·`privacy`는 외부가 아니다). 모든 페이지에 같은 줄.

### 헤더 검색 팔레트
- **버튼:** 헤더 `search ⌘K`(높이 36px, `line-strong` 테두리, hover `accent`). 768px 미만은 아이콘만(36px, 터치 영역은 `::after`로 46px). 접근 가능한 이름 `검색 (search)`(보이는 글자 `search`를 이름에 포함), `aria-keyshortcuts="Meta+K Control+K"`.
- **여는 법:** `⌘K`/`Ctrl+K`, `/`(입력란 밖에서). 열면 입력란 포커스와 포커스 트랩, 닫으면 열기 전 위치로 복귀(단축키로 열었으면 본문).
- **모양:** 폭 `min(640px, 100% - 32px)`, 위에서 14vh, `surface` + `line-strong` 테두리, 입력란 높이 56px, 결과 영역 최대 `min(56vh, 440px)`. 640px 미만은 **전체 화면**(`100dvh`, 모서리·테두리 없음).
- **내용:** 글(draft 제외)과 태그. 글은 제목·설명·태그·카테고리·소제목(h2·h3). 입력란 문구 `제목, 태그, 소제목으로 글 검색`. 결과 한 줄 = 제목 · 날짜 · 카테고리(모바일은 날짜·카테고리가 제목 아래 줄). 소제목에서만 맞은 글은 제목 아래에 `# 소제목`을 작게 보인다. 빈 입력은 최근 글 5편(`recent`), 결과 없음은 안내 문구.
- **태그 그룹(디자인 39번 D-18):** 입력이 있으면 `tags N`이 `posts N` **위**에 나온다. 태그는 **최대 3개**만 보이고 N은 맞은 전체 수. 행은 `#kubernetes`(mono, 맞은 글자 accent) + 오른쪽 `7편`(`.palette__item--tag`, 360px에서도 `N편`은 이름 줄 오른쪽), 높이·선택 표시는 글 행과 같다. 맞는 순서: 이름 완전 일치 > 앞부분 > 중간 > 별칭, 같으면 글 수 많은 태그 먼저. **별칭으로 맞으면 보조 줄** `k8s → kubernetes`(mono 11px). 이름으로 맞으면 보조 줄 없음. 선택하면 `/tags/<태그>`로 간다.
- **한글·초성(PRD-005 5.5):** 대소문자·띄어쓰기·하이픈·밑줄 무시, 한글은 NFC. 별칭이 맞은 태그가 달린 글도 `posts`에 넣는다(검색어 2자 이상). 검색어가 **자음만 2자 이상**이면 제목과 한글 별칭의 초성과 비교한다(`ㅎㄱ` → "후기", `ㅋㅍㅌ` → 카펜터, 소제목은 제외, 가중 최하). 한글 조합 중인 끝 글자(`카펜ㅌ`)도 맞춘다. 자음 한 글자(`ㅎ`)로 결과가 없으면 `초성은 두 글자 이상 입력해 주세요(예: ㅋㅍㅌ).`, 그 밖의 빈 결과는 `제목, 태그, 소제목으로 찾습니다. 한글 이름(카펜터)이나 초성(ㅋㅍㅌ)으로도 찾을 수 있습니다.`
- **낭독:** 결과 수를 `role="status"`로 알린다(`태그 N개, 글 M개`). 선택과 `aria-activedescendant`는 태그·글 전체 행 기준이다. `role="combobox"` + `listbox`, 선택 행 `aria-selected`(배경 `surface-2`, 제목 `accent`), 맞은 글자는 `<mark>`(`accent`, 배경 없음).
- **성능:** 팔레트 코드와 인덱스(`/search-index.json`, `{ posts, tags }`)는 처음 열 때 불러온다(초기 JS·TBT에 영향 없음). 인덱스는 gzip 50KB(글 100편 기준) 이하로 유지한다(`check:output`이 지금 크기를 100편으로 환산해 검사).
- 검색은 이것 하나만 둔다.

### About
- **첫 화면:** 사진 · 이름(한·영) · `직함 · 경력 N년+` · 버튼. 직함 줄은 body 500 `fg`. **현재 회사는 첫 화면에 두지 않는다**(회사는 experience에서만). 버튼은 `email`(primary) · `resume.pdf`(다운로드) · `github ↗` · `linkedin ↗`. 360×640에서 버튼이 스크롤 없이 모두 보인다.
- **순서:** 첫 화면 → 소개 → experience → open source · side → skills → certifications → education · activity. `what i do`는 없다.
- **experience:**
  - 위에 회사 바로가기(`CJ 올리브영 · 클래스101 · 오픈소스`): 높이 44px, `line-strong` 외곽선, hover `accent`, 줄이 모자라면 줄바꿈. **도착 강조(배경색)는 없다.**
  - 회사 → 프로젝트 **전부 펼침**(접이식·`expand all` 없음). 기간은 회사 이름 **위** 한 줄(mono 12px `mute`), 왼쪽 기간 열은 없다. 제목 단계: 섹션 `h2`, 회사 `h3`, 프로젝트 `h4`.
  - 회사 `h3`는 `text-h3` 700, 직함은 `text-small` `mute`. 프로젝트: 제목 `text-small` 600(오른쪽에 기간 mono 12px), 설명 `mute` 행간 1.6, 성과 불릿 `fg`(5px 짧은 선 마커, `line-strong`).
  - **밀도(V3):** 행간 1.6, 불릿 간격 4px, 프로젝트 간격 12px, 불릿 들여쓰기 12px. 본문을 14px로 줄이지 않는다(`text-small` 15px 유지). 기술 태그는 두지 않는다.
  - 앵커 위치는 전역 `html { scroll-padding-top }`(헤더 + 24px) 하나로 맞춘다. 항목에 `scroll-margin-top`을 또 주지 않는다(두 번 더해진다).
- **링크:** About 안에 `/posts/` 링크를 두지 않는다. 경력 항목에 근거 링크를 달지 않는다. 오픈소스는 `merged` + `pull request ↗`, 자격증은 `verify ↗`만 링크.
- **skills:** 7그룹(platform / cloud · iac / ci/cd · workflow / data · messaging / auth · security / backend / observability). 그룹과 항목은 `content/profile.yaml`이 원본이다.

### 인쇄 (`resume.pdf`)
`/resume` 페이지는 없다. `/about`을 Playwright로 **print 미디어 A4**에 인쇄해 `resume.pdf`를 만든다. 인쇄 레이아웃 규칙은 `about.css` 끝의 `@media print`에 두고, 라이트 토큰 덮어쓰기·숨김(hex 필요)만 `globals.css`에 둔다(`globals.css`에 레이아웃을 두면 나중에 로드되는 `about.css`의 화면 규칙에 덮인다).

| 규칙 | 값 |
|---|---|
| 용지 | `@page` A4, 여백 13mm(위) · 14mm(좌우·아래), 본문 9.5pt(프로젝트 9pt) |
| 색 | 라이트 고정. `:root`/`.dark` 토큰을 덮어쓴다(`canvas`·`surface` `#fff`, `fg` `#111`, `mute` `#4a4a4a`, `line` `#cfcfcf`, `accent` `#111`). 다크 테마로 열어도 흰 배경 |
| 숨김 | 헤더, 푸터, skip 링크, 사진, 첫 화면 버튼, 회사 바로가기, `now` 배지, 검색 팔레트 |
| 연락처 | 화면에서는 숨기고 인쇄 때만 보이는 한 줄(이메일 · github · linkedin) |
| 링크 | 외부 링크 뒤에 `(URL)`. 화살표 아이콘(mask)은 URL 문구로 바뀐다 |
| 쪽 경계 | 프로젝트 하나, 오픈소스·자격증 행은 쪽을 넘어 갈라지지 않게(`break-inside: avoid`), 섹션 제목은 다음 내용과 붙게(`break-after: avoid`) |
| 기술 스택 | 칩 모양을 쉼표로 이은 글자로(테두리가 종이에서는 잡음) |
| 글자 크기 | 이름 20pt, 직함 줄 10.5pt, 소개 문구 12pt, 섹션 제목 8.5pt |

**글 인쇄**(디자인 48번 6.1, `globals.css`의 `@media print`): 코드 글자는 `fg`(파일명 줄·주석은 `mute`), 긴 줄은 줄바꿈. 접힌 목차·시리즈 상자, `copy` 버튼, 이전/다음, 관련 글, 댓글, 광고 자리는 빼고 경로·제목·설명·메타·본문·태그·글쓴이는 남긴다.

### 글꼴 폴백
풀폭 CJK 폴백(한글 1.0em)이 Pretendard(0.864em)보다 넓어 About 소개 문단의 줄 수가 글꼴 도착 뒤 바뀌는 것이 CLS 원인이다. 폴백 폭을 보정한다.

```css
@font-face {
  font-family: "Pretendard Fallback";
  src: local("Noto Sans CJK KR"), local("NotoSansCJKkr-Regular"), local("Noto Sans KR");
  size-adjust: 86.4%;
}
/* --font-sans: "Pretendard Variable", var(--font-sans-fallback) — Pretendard, "Pretendard Fallback", system-ui, ... */
```

**문서형 페이지의 글꼴 로딩 예외.** 글꼴은 기본적으로 `swap`이고 `optional`은 쓰지 않는다. 예외는 `/privacy`의 본문(`.doc`) 하나다. 이 본문만 같은 파일을 가리키는 별도 `@font-face`("Pretendard Doc")에 `font-display: optional`을 쓴다. 첫 화면이 문단으로 가득 차 폴백→Pretendard 교체 때 줄 수가 달라져 CLS가 차단선을 넘었기 때문이다(리눅스 CI 0.112, 예외 적용 뒤 0.000). 글꼴이 약 100ms 안에 오지 않은 방문(직접 진입 등 캐시 없는 첫 방문)에서는 본문이 시스템 글꼴로 보이고 제목·헤더는 Pretendard라 한 화면에 두 글꼴이 섞이는데, 정책 문서 한 페이지라 감수한다. 제목·헤더·`.doc-meta`와 다른 모든 페이지는 `swap`이고 `/privacy`에 글꼴 preload는 두지 않는다. 새 예외는 CLS를 측정으로 확인한 페이지에만, 디자인 승인 뒤에 추가한다.

- Apple SD Gothic Neo는 이미 0.865em라 `local()`에 넣지 않는다. `min-height` 예약은 쓰지 않는다.

## 8. 금지 패턴

- 컴포넌트 안의 hex 값, `dark:` 색상 클래스, `gray-*`/`sky-*`/`zinc-*`/`blue-*` 팔레트
- 카드 그리드형 글 목록, 큰 그림자, 글래스모피즘, 그라디언트 텍스트
- 보라/파랑 AI 그라디언트, 떠다니는 블롭 장식
- 포인트 색을 여러 개 쓰는 것, **본문 강조에 accent 쓰기**
- **관련 글을 시리즈나 이전/다음 글과 중복해서 보여주는 것**
- 섹션 번호, eyebrow, 장식용 점, em dash
- 홈에 실명·직함·기술 태그·성과 수치·About 링크·대표 프로젝트
- About 안의 블로그 글 링크(`/posts/…`), `personal`/`work` 표기
- About 경력의 접이식·`expand all`
- 검색이 두 곳(홈 글 검색창 + 헤더 팔레트)이 되는 것
- 히어로 말고 다른 곳의 커서 깜빡임
- 인쇄 때 다크 배경(`resume.pdf`는 항상 라이트)

## 9. 컴포넌트

공통 UI는 `src/components/ui/`에 두고, variant는 boolean prop 대신 명시적 variant(`variant="primary" | "ghost"`)로 만든다.

- 만든 것: `Container`, `IconButton`, `Chip`, `SectionHead`, `Button`(`buttonClass`) (+ `components/PostListItem`, `Header`, `Footer`, `ThemeToggle`, `PostToc`, `PostContent`, `post/PostPath`, `post/PostHeader`, `post/AuthorBox`, `post/PostPager`, `post/PostToolbar`(목차·시리즈 한 줄 바), `post/SeriesBox`, `post/RelatedPosts`, `post/PostProgress`(읽기 진행률), `about/AboutIntro`(첫 화면)·`about/ExperienceSection`(회사 바로가기 + 전부 펼친 경력), 이미지 확대 `<dialog>`·코드 블록·콜아웃·표 래퍼는 `rehype-*`가 만든다)
- 처음 쓰는 PR에서 추가할 것: `Tag`, `Badge`, `Field`
- 전체 목록과 상태 표현(`aria-pressed`, `aria-current`, `aria-selected`, `[hidden]`, `data-copied`)은 `cowork/design/04-design-system.md` 4장 참고.

## 10. 진행 상황

PR 단위로 진행한다. 이 문서는 PR-0에서 v1.3, PR-19에서 v1.4(Phase 2 반영)로 갱신했고, Phase 3·PRD-006(광고 자리·문서 페이지)까지 규칙을 이어 붙였다.

| PR | 내용 | 상태 |
|---|---|---|
| PR-0 ~ PR-5 | 토큰 v1.3, 죽은 코드 정리, frontmatter v2, SEO·RSS·푸터, 서드파티·Giscus, 글 상세 v1.3 | 완료 |
| PR-6 ~ PR-8 | About·404 토큰 정리, PR CI, 자동 배포 재개 | 완료 |
| Phase 1 (PR-9 ~ PR-17) | categories 다중화, 본문(코드·콜아웃·표), 글 상단 바(목차·시리즈), 관련 글, 이미지 파이프라인·확대, 글꼴 서브셋, OG 자동 생성, 읽기 진행률, 성능 게이트 | 완료. 측정은 `cowork/develop/CONTEXT.md` 6장 |
| Phase 2 (PR-18 ~ PR-25) | 데이터 분리, About 다시 그리기, 헤더 검색, 홈 히어로·사이드바, resume.pdf, 인기글, SEO, 게이트 | 완료(검색·히어로·사이드바·resume.pdf·인기글·SEO·파비콘 반영) |
| Phase 3 (PR-26 ~ PR-30) | 태그 목록·상세, 태그 링크, 시리즈 페이지·목록, 한글·초성 검색과 팔레트 태그 그룹, 구조화 데이터·게이트 | 완료(시리즈 38번, 태그·검색 39번, 검토 41번 반영) |
| PRD-006 AdSense (PR-AD1 ~ AD3) | `/privacy`·푸터 링크(AD1), 글 상세 광고 자리(AD2), 광고 자리·문서 페이지 규칙 반영(AD3) | AD1·AD2 완료, 라이브 측정(AD-3)은 별도(디자인 40번 반영) |
