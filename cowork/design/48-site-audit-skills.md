# 48. 사이트 전체 점검 2차 (2026-12-30)

_디자인 → 개발·작성자. [46번](./46-site-design-review.md)이 보지 않은 조건을 점검했다. **46·47번에 있는 항목은 다시 적지 않고** 새로 찾은 것과 판정이 바뀌는 것만 적는다._

**결론:** 색·배치·토큰에는 새 문제가 거의 없다. 새 문제는 **보통 화면에서는 안 보이는 조건**(Windows 대비 테마, 키보드, 화면 읽기 도구, 인쇄, 외부 요청 실패)에 있다. 가장 먼저 고칠 것은 V20이다.

**쓴 skill**

| skill | 방식 | 쓴 곳 |
| --- | --- | --- |
| `tailwind-design-system` | Skill 도구로 호출(참고 문서 `details.md` 일부) | 4장 토큰·CSS 구조 |
| `impeccable` | **문서만 읽음**(PR #221 브랜치의 `SKILL.md`, `reference/`의 `audit`·`critique-rubric`·`craft-floor`·`mode-read`·`polish`, `harden`·`adapt` 일부). 실행 파일은 받지도 실행하지도 않았다 | 점검 조건과 우선순위(P1~P3), 3·5장 |

`web-design-guidelines`·`ui-ux-pro-max`·`frontend-design`은 46번에서 이미 적용해 이번에 다시 부르지 않았다. `impeccable`의 검출기(`detect`)는 실행 파일이라 **기계 검출은 빠졌다.**

## 0. 상위 항목

| 순위 | 번호 | 등급 | 문제 | 권장 | 크기 | 담당 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | V20 | P1 | Windows 대비 테마에서 검색 결과의 일치한 낱말이 **안 보인다**. 선택 표시 3곳과 외부 링크 화살표도 사라진다 | `forced-colors` 규칙 몇 줄 | S | 개발 |
| 2 | V21 | P2 | 글 이미지 대체 텍스트 74개 중 65개가 파일 이름이다 | 문장으로 고친다(D6) | M | 작성자·post-editor |
| 3 | V22 | P2 | 좌우로 밀리는 표에 키보드로 닿지 않는다(코드 블록은 닿는다) | 표 감싼 영역에 `tabindex="0"`과 이름 | S | 개발 |
| 4 | V23 | P3 | 코드 블록이 모두 랜드마크라 한 글에 14개가 생긴다 | `role="region"` → `role="group"` | S | 개발 |
| 5 | V24 | P3 | 인쇄하면 코드가 연해 읽기 어렵고 접힌 목차 상자가 찍힌다 | 인쇄 규칙 보강(D7) | S | 개발 |
| 6 | V25 | P3 | 댓글을 못 불러오면 `// comments` 제목만 남는다 | 아래에 GitHub Discussions 링크 한 줄 | S | 개발 |

V20·V22·V23은 한 PR로 묶을 수 있다.

## 1. 새로 찾은 것

### V20. 대비 테마(강제 색상)에서 내용과 상태가 사라진다 (P1, S)
- **갱신(12-30):** 49번 X4가 확정돼 아래 CSS의 `.link-ext::after` 규칙은 넣지 않는다.
- **재현:** Chromium `forcedColors: active`(어두운 배색), 1280·360.
- **근거:**
  - 검색 팔레트에서 `istio`를 치면 결과 제목이 `EKS에 ▢ Ambient 설치하기`처럼 **일치한 낱말이 비어 보이고**, 태그 행은 `#`만 남는다(`globals.css`의 `.palette__item mark { background: none; color: var(--accent) }`).
  - 팔레트의 선택 행(`aria-selected`, 배경색), 홈 필터의 선택 칩(`aria-pressed`, 배경 반전), 헤더의 현재 메뉴(밑줄)가 다른 항목과 같아진다. 키보드로 어디를 고르는지 알 수 없다.
  - About의 `github ↗`·`linkedin ↗` 화살표가 없다(`about.css` `.link-ext::after`, mask + 배경색).
- **권장(빌드에 주입해 다섯 곳 모두 되살아나는 것 확인):**

```css
@media (forced-colors: active) {
  .palette__item mark { background: Mark; color: MarkText; }
  .palette__item[aria-selected="true"] { outline: 2px solid Highlight; outline-offset: -2px; }
  [aria-pressed="true"] { forced-color-adjust: none; background: Highlight; color: HighlightText; border-color: Highlight; }
  header nav a[aria-current] { text-decoration: underline; text-underline-offset: 6px; }
  .link-ext::after { forced-color-adjust: none; background: LinkText; }
}
```

- 시스템 색 키워드라 hex가 아니다(`check:tokens`에 걸리지 않는다). 평소 화면은 바뀌지 않는다. 시안도 같은 빈틈이 있다(내 `components.css`에 `forced-colors` 규칙이 하나도 없다).
- **확인 못 한 것:** 실제 Windows 대비 테마. Chromium 흉내만 했다.

### V21. 대체 텍스트가 파일 이름이다 (P2)
- **근거:** 저장소 글 원본의 마크다운 이미지 74개 중 65개의 `alt`가 `terraform-cloud-login` 같은 영문 슬러그다(글 13편). 화면 읽기 도구는 그 문자열을 읽고, 확대 버튼 이름은 `terraform-cloud-login 확대`가 된다. 이미지가 안 뜨면 화면에도 그 문자열만 남는다. WCAG 1.1.1.
- **권장:** 화면에 무엇이 보이는지 한 문장으로(`Terraform Cloud 로그인 화면`). 글 파일은 작성자 것이라 D6 확인 뒤 post-editor가 고친다. 새 글 기준에도 한 줄 넣는다.

### V22. 밀리는 표에 키보드로 닿지 않는다 (P2, S)
- **근거:** 360px `install-istio-ambient`의 `.table-scroll`에 `tabindex`가 없고 안에 초점 대상도 없다. 동봉된 접근성 검사기(axe-core)가 `scrollable-region-focusable`(serious)로 잡는 유일한 항목이다. 코드 `pre`는 `tabindex="0"`이 있다(`rehype-code-meta.ts`). Chrome·Firefox는 스크롤 영역을 자동으로 초점 대상으로 만들지만 Safari는 아니다(Safari 확인은 못 했다).
- **권장:** `rehype-article-blocks.ts`의 감싸는 `div`에 `tabindex="0"`, `role="group"`, `aria-label="표"`. 46번 V2(칸 최소 폭)를 반영하면 밀리는 표가 생기므로 **V2와 같이** 고치는 편이 좋다.

### V23. 코드 블록이 랜드마크 14개가 된다 (P3, S)
- **근거:** `pre[role="region"][aria-label]`은 랜드마크 목록에 올라간다. `install-istio-ambient` 한 글에 14개다. 파일 이름이 없는 블록이 둘 이상인 글에서는 이름까지 겹친다(axe `landmark-unique`, 글 3편 이상).
- **권장:** `role="group"`. 이름과 초점은 그대로다. 디자인 21번 P1의 목적(키보드 스크롤)은 `tabindex`가 맡는다.

### V24. 인쇄 (P3, S)
- **확정(12-30):** 고친다. 확인한 CSS는 [6.1](#61-d7-인쇄-명세-v24).
- **재현:** `install-istio-ambient`를 A4 PDF로(배경 인쇄 끔 = 브라우저 기본).
- **근거:** 코드의 구문 색이 흰 종이에 연하게 찍히고 파일 이름 줄은 거의 안 보인다. 접힌 `on this page`·시리즈 상자가 내용 없이 찍힌다. 코드 14개 중 1개는 긴 줄이 잘린다. `globals.css` 인쇄 규칙에는 코드 색·줄바꿈이 없다(인쇄 대상이 About이었다).
- **권장:** 인쇄에서 `.prose pre`와 그 안의 색을 `--fg`로, `white-space: pre-wrap`, `.post-tools`는 숨김. 고친 모습은 확인하지 않았다.

### V25. 댓글 자리의 실패 상태 (P3, S)
- **근거:** `giscus.app`을 막거나 JS를 끄면 `// comments` 제목 아래가 비어 있다(높이 0). 검색은 실패 문구가 있는데 댓글은 없다.
- **권장:** 컨테이너 아래에 `GitHub Discussions에서 댓글 보기` 링크를 늘 둔다(실패를 감지하지 않아도 된다).

## 2. 46번 판정이 바뀌는 것

- **V8(시리즈 바 두 줄):** 320px에서는 `series / istio / 2/3` **세 줄**이다. 두 권장 중 앞의 것(`series ` 낱말을 화면에서 빼기)으로 정한다.
- 그 밖에는 없다. 46번에서 아직 구현 전인 V1·V5~V19는 판정 그대로다.

## 3. audit 점수 (`impeccable` 기준)

| 영역 | 점수(0~4) | 근거 |
| --- | --- | --- |
| 접근성 | 3 | 글자 대비 위반 0(axe, 12화면 × 360·1280 × 라이트·다크). V20~V23 |
| 성능 | 안 잼 | 로컬 Lighthouse는 돌리지 않는다. CI가 잰다 |
| 테마 | 4 | 색 토큰이 시안 `tokens.css`와 값 차이 0, hex는 토큰·인쇄 규칙에만 |
| 반응형 | 3 | 320·740×360(가로)·768·1024에서 문서 넘침 0. 46번 V1·V2가 남아 있다 |
| 구현 일관성 | 3 | 눈으로만 판단(검출기 미실행) |

합계는 성능을 빼서 내지 않는다. 사용성 점수(Nielsen 10항목)는 `impeccable`이 분리된 하위 에이전트 평가를 요구해 매기지 않았다.

## 4. 토큰·CSS 구조 (`tailwind-design-system`)

| 권고 | 지금 | 판단 |
| --- | --- | --- |
| 시맨틱 토큰을 CSS `@theme`에 | `@theme inline` + 라이트·다크 변수 | 따르고 있다 |
| 기본 팔레트를 `--color-*: initial`로 끈다 | 끄지 않아 `gray-*` 등이 여전히 생성된다 | **보류.** `check:tokens`가 `src/`에서 막고 있고, `typography` 플러그인에 주는 영향을 확인하지 않았다 |
| 타입 스케일 토큰만 쓴다 | 목록 제목이 `text-xl sm:text-[1.375rem]`(`--text-item`과 사실상 같은 값) | 개발 참고. `DESIGN.md` 4장 표와 함께 바꿀 일이라 급하지 않다 |
| 안 쓰는 컴포넌트를 두지 않는다 | `components/ui/Input.tsx`를 쓰는 곳이 없다 | 개발 참고 |
| `cva`·`tailwind-merge` | 문자열 잇기(`lib/cn.ts`) | **채택 안 함**(새 의존성, 지금 충돌 사례 없음) |

## 5. `impeccable`과 충돌해 채택하지 않은 것

_2026-12-30: 이 표는 [49번](./49-skill-advice-decisions.md)의 판단이 대체한다. 글 상세의 제목 위 메타는 옮기기로 했고, V20의 `.link-ext` 규칙은 아이콘 교체(49번 X4)로 대신한다._

46번 6.4(12px 미만 글자, `→`·가운뎃점·mono 라벨 등)와 같은 것은 빼고 적는다.

| `impeccable` 권고 | 충돌하는 결정 |
| --- | --- |
| 제목 위 eyebrow 금지(`craft-floor`) | 글 상세의 `infra · 날짜` 메타(`DESIGN.md` 목록 문법 meta → title) |
| 아이콘 대신 유니코드 글자 금지 | `$`·`//`·`~`·`_`(시그니처) |
| 제목에 mono 금지(`mode-read`) | 홈 `$ history`(시그니처 1번) |

## 6. 작성자 결정 필요

**확정(작성자 2026-12-30): 둘 다 권장대로 진행한다.**

- **D6. 글 이미지의 대체 텍스트를 문장으로 고친다.** post-editor가 글 13편의 초안을 만들고 작성자가 확인한다.
- **D7. 글 인쇄(PDF 저장)를 고친다.** 값은 아래 6.1.

### 6.1 D7 인쇄 명세 (V24)

`src/app/globals.css`의 `@media print` 안, 지금 규칙 뒤에 넣는다. 선택자 대신 해당 컴포넌트에 `no-print`를 붙여도 된다.

```css
/* 지금 있는 :root, .dark 토큰 덮어쓰기에 더하고, 거기의 color-scheme: light에 !important를 붙인다(54번) */
:root,
.dark { color-scheme: light !important; --code-bg: #fff; --code-bar: #f3f3f3; --code-line: #cfcfcf; }

.post-tools,
.code__copy,
nav[aria-label="이전/다음 글"],
section[aria-labelledby="related-title"],
section[aria-labelledby="comments-title"],
section[aria-label="광고"] { display: none !important; }
.prose pre,
.prose pre * { color: var(--fg) !important; }
.prose .code__bar,
.prose .code__bar * { color: var(--mute) !important; }
.prose pre .hljs-comment,
.prose pre .hljs-comment * { color: var(--mute) !important; }
.prose .code pre code { min-width: 0; }
.prose pre,
.prose pre code,
.prose .code .ln { white-space: pre-wrap; overflow-wrap: anywhere; }
.prose .table-scroll { overflow: visible; }
.prose :is(h2, h3, h4),
.prose .code__bar { break-after: avoid; }
```

- **남기는 것:** 경로, 제목, 설명, 메타, 본문(그림·표·콜아웃·다이어그램), 태그, 글쓴이. **빼는 것:** 접힌 목차·시리즈 상자, `copy` 버튼, 이전/다음, 관련 글, 댓글, 광고 자리.
- **확인(Chromium PDF, A4, 배경 인쇄 끔, `install-istio-ambient`, 광고 없는 빌드):** 코드가 본문 색으로 읽히고, 가로로 잘리는 블록 2개 → 0. 쪽수는 12쪽 그대로. 긴 줄은 다음 줄로 넘어간다.
- **확인 기준:** 인쇄 미디어에서 `.prose pre`의 `scrollWidth <= clientWidth`, `.post-tools`가 안 보임, `resume.pdf` 쪽수·링크 주소 변화 없음.
- **배경 그래픽을 켠 인쇄([54번](./54-print-tokens-page-margin.md)):** 처음 명세는 이 상태를 확인하지 않아 코드 토큰이 빠졌고, 쪽 여백이 검은 기존 문제도 놓쳤다. 위 CSS 첫 묶음이 그 고침이다.
- **못 한 것:** 실제 Chrome 인쇄 대화상자, Safari·Firefox, 광고 라이브 빌드의 인쇄.

## 7. 확인한 것과 못 한 것

- **대상:** `origin/main` `3ab2ee4`를 `yarn build`(광고 라이브 아님) → `yarn serve`(4200). Playwright Chromium.
- **문제가 없었던 것:** 320px·가로 화면·태블릿 넘침 0, 글자 간격 덮어쓰기(WCAG 1.4.12) 넘침 0(두 줄 말줄임만 의도대로), 검색·이미지 확대를 닫으면 초점이 제자리로, 확대는 Enter로 열림, 제목 단계 건너뜀 0·중복 id 0, 검색 목록 실패 문구, JS를 꺼도 글·목록·About이 읽힘(검색 버튼은 반응 없고 라이트 테마가 된다).
- **못 한 것:** 실제 Chrome(이번에는 열지 않았다), Safari·Firefox, 실기기, 스크린 리더 낭독, 실제 Windows 대비 테마, 성능·CLS, `impeccable` 검출기, 라이브와 광고 상태.
