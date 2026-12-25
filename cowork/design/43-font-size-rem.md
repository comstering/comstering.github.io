# 43. QA-18: px 고정 글자 크기를 rem으로 (범위와 기준)

- 대상: 개발(구현), 리드
- 날짜: 2026-12-25
- 원 지적: QA-18(qa 보고서 `cowork/qa/15-404-preload-series-zoom.md`, PR #150)
- 조사 기준: `origin/main` `80bbc5e`의 `src/`, `DESIGN.md`
- 작성자 결정이 필요한 것: **없다.** 아래는 기본 글자 크기(16px) 화면이 그대로인 변경이다

## 1. 기준

1. 화면에 쓰는 글자 크기는 **rem 또는 rem 토큰**으로 쓴다. px로 쓰면 브라우저의 글자 크기 설정을 따르지 않는다.
2. 값은 **16px 기준으로 똑같이** 환산한다(`px ÷ 16`). 크기를 새로 맞추거나 반올림하지 않는다.
3. 글자를 담는 상자의 높이는 `height: Npx`가 아니라 `min-height: Npx`로 쓴다. 16px에서는 같고, 글자가 커지면 상자도 큰다.
4. 여백, 아이콘, 테두리, 터치 영역(`--tap` 44px), 폭 토큰, 미디어 쿼리의 px는 **그대로 둔다.** 이번 범위가 아니다.

## 2. 고칠 것: 글자 크기 (13곳)

| # | 파일 | 지금 | 바꿀 값 |
| --- | --- | --- | --- |
| F1 | `components/PostListItem.tsx` 제목(compact 아님) | `text-xl sm:text-[22px]` | `text-xl sm:text-[1.375rem]` |
| F2 | `components/series/EpisodeItem.tsx` 제목 | 같음 | 같음 |
| F3 | `app/series/page.tsx` 제목 | 같음 | 같음 |
| F4 | 위 세 파일의 요약 | `text-[15px]` | `text-small` (0.9375rem, 있는 토큰) |
| F5 | `app/globals.css` `.side-tags small` | `11px` | `var(--text-micro)` |
| F6 | `app/globals.css` `.kbd` | `11px` | `var(--text-micro)` |
| F7 | `app/globals.css` `.palette__group` | `11px` | `var(--text-micro)` |
| F8 | `app/globals.css` `.palette__item-sub` | `11px` | `var(--text-micro)` |
| F9 | `app/globals.css` `.palette__item-meta` | `11px` | `var(--text-micro)` |
| F10 | `app/globals.css` `.palette__foot` | `11px` | `var(--text-micro)` |
| F11 | `app/about/about.css` `.badge-now` | `11px` | `var(--text-micro)` |

(F4는 세 곳이라 모두 13곳이다.)

- 새 토큰: `globals.css`의 `@theme`에 `--text-micro: 0.6875rem;`을 `--text-cap` 아래에 더한다.
- **`text-item`으로 바꾸지 않는다.** `text-item`은 `clamp()`라서 640~1039px에서 제목이 지금(22px)보다 작아진다(640px에서 20.8px). 기본 화면이 바뀐다.

## 3. 고칠 것: 글자를 담는 고정 높이 상자 (`height` → `min-height`)

| # | 선택자 | 값 | 200%에서 지금 |
| --- | --- | --- | --- |
| B1 | `globals.css` `.kbd` | 20px | F6을 고치면 22px 글자가 20px 상자에 들어간다. **F6과 같이 고쳐야 한다** |
| B2 | `about.css` `.badge-now` | 20px | 같음. **F11과 같이** |
| B3 | `about.css` `.stack-token` | 24px | **지금도 넘친다**(글자 24px, 내용 29px / 상자 22px) |
| B4 | `globals.css` `.search-trigger` | 36px | 지금도 넘친다(39 / 34px) |
| B5 | `globals.css` `.code__bar`, `.code__copy` | 40px, 32px | 코드로만 봤다. `text-cap` 24px의 줄 높이가 버튼 32px보다 클 수 있다 |

- `.palette__input-wrap`(56px)은 1280·360의 200% 화면에서 잘림이 없어 그대로 둔다.
- `min-height`로 바꾼 상자에 세로 가운데 정렬(`align-items: center`)이 있는지 확인한다. 위 다섯 곳은 flex 또는 inline-flex다.

## 4. 예외 (px·pt를 그대로 둔다)

| 대상 | 이유 |
| --- | --- |
| `globals.css`·`about.css`의 `@media print`(`9.5pt` 등 `pt` 값) | 종이 크기 기준이다. `resume.pdf`는 빌드에서 만들며 독자의 글자 설정과 무관하다. `.badge-now`는 인쇄에서 숨겨져 F11의 영향이 없다 |
| `lib/og.tsx`의 `fontSize: 26`, `64` | 1200×630 PNG 이미지다 |
| giscus 댓글(`giscus/*.css`) | iframe 안이라 사이트의 루트 글자 크기를 따르지 않는다. 이번 범위에서 재지 않았다 |
| `.prose code`·`pre`의 `em` | 부모 크기를 따라 이미 커진다 |
| `clamp(…rem, …rem + …vw, …rem)` 토큰과 h1들 | 최소·최대가 rem이라 커진다 |

## 5. `DESIGN.md` 반영 (개발)

- 4장 타이포그래피 표에 한 줄: `micro(키 표시·팔레트 보조·배지) | JetBrains Mono | 11 | text-micro`.
- 4장 `list title` 행의 유틸리티: `640px 이상 text-[1.375rem], 미만 text-xl`(지금 구현 그대로, `text-item` 아님).
- 4장 아래 목록에 규칙: `글자 크기는 rem 또는 rem 토큰으로 쓴다(px 금지, 인쇄 pt와 OG 이미지는 예외). 글자를 담는 상자는 height 대신 min-height.`

## 6. 확인 방법

**브라우저 설정으로 확인한다.** Chrome `설정 → 모양 → 글꼴 크기`를 키우거나, Playwright에서 CDP를 쓴다.

```js
const s = await page.context().newCDPSession(page);
await s.send("Page.enable");
await s.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
```

`html { font-size: 200% }`를 넣는 방법은 **다른 결과**를 낸다. Tailwind의 `sm:`·`xl:`은 rem 기준이라 브라우저 설정 32px에서는 `sm:`이 1280px에서 걸리는데, `html`만 바꾸면 640px에 그대로 걸린다.

### 200%(32px)에서 볼 화면: 360px와 1280px

| 화면 | 볼 것 |
| --- | --- |
| `/` | 목록 제목 40px(1280에서 44px)·요약 30px. 사이드바 `#태그` 뒤 숫자 22px. 헤더 `⌘K`가 상자 안 |
| `/posts/<시리즈 글>` | 관련 글(compact) 요약 30px, 코드 블록 머리줄과 복사 버튼이 안 잘림 |
| `/series`, `/series/eks-from-scratch` | 제목·요약이 커지고 번호 열이 한 줄(QA-17 유지) |
| `/tags/eks` | 목록 제목·요약 |
| `/about` | `now`·`merged` 배지와 기술 칩이 상자 안(긴 칩은 두 줄) |
| 팔레트(`k8s`), `/404` | 그룹 제목·별칭 줄·`7편`·하단 키 안내·`esc`/`닫기`가 커지고 안 잘림 |

- 가로 넘침은 모두 0이어야 한다.
- 16px에서는 모든 글자의 계산된 `font-size`가 바꾸기 전과 같아야 한다.
- E2E는 `/`와 팔레트에서 32px 설정 시 제목 40/44px, 요약 30px, `.kbd` 22px이면 충분하다.

## 7. 조사에서 확인한 것

Playwright Chromium, `80bbc5e`와 같은 화면 코드인 로컬 정적 빌드(#147 작업 폴더의 `out/`, 기본 빌드라 광고 없음)에서 위 변경을 CSS 덮어쓰기로 흉내 냈다.

- 9개 화면과 팔레트 × 360·1280px: 32px에서 커지지 않은 글자는 2장의 항목뿐이었다. 덮어쓴 뒤 16px의 글자 크기는 모두 같았고(B3~B5의 `min-height` 전, 2장만 덮어쓴 상태), 32px의 문서 가로 넘침은 0이었다.
- 3장까지 덮어쓴 화면은 눈으로만 봤다(홈, 팔레트, `/about`, 글 상세 360px). `/series`·`/tags`·`/404`의 32px 화면은 눈으로 보지 않았다.
- **못 한 것:** 실제 Chrome 설정, Safari·Firefox·실기기, 광고 자리, giscus, 실제 코드 수정 뒤의 빌드.

## 8. 범위 밖 관찰

- 360px·32px에서 고정 헤더가 세 줄(약 213px)이 되어 화면 세로의 4분의 1을 가린다. 글자 크기 단위와는 별개이고 지금 `main`의 모양이다. 고치려면 큰 글자에서 헤더를 고정하지 않는 등의 선택이 필요하다. 이번 PR에는 넣지 않는다.
