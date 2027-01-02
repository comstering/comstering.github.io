# cowork/design

디자인 담당(Claude Code)의 작업 공간. 기획서(PRD)를 사용자가 보기 편한 화면으로 옮기기 위한 분석, 제안, 시안을 여기서 관리한다.

## 문서 관계

| 문서 | 역할 | 권한 |
|---|---|---|
| `/DESIGN.md` (저장소 최상단) | 확정된 디자인 시스템. 코드가 따르는 **단일 기준** | 합의된 내용만 반영 |
| [PRD](https://claude.ai/artifact/XdKSaRVCspv3yckqG8TKAT) | 무엇을, 왜 만드는지 (기획) | 기획 세션 |
| `cowork/design/*` | DESIGN.md를 어떻게 바꾸고 넓힐지에 대한 **제안**과 시안 | 디자인 세션 |

흐름: PRD 요구사항 → `cowork/design`에서 제안·시안 → 리뷰·합의 → `DESIGN.md`에 반영 → 구현.
`cowork/design`의 내용은 합의 전까지 구현 기준이 아니다.

## 파일 목록

| 파일 | 내용 |
|---|---|
| [CONTEXT.md](./CONTEXT.md) | **새 세션이 가장 먼저 읽는 문서.** 역할, 문서 지도, 확정된 디자인 결정, 코드 규칙, 검증 방법, 작업 규칙 |
| [STATUS.md](./STATUS.md) | **지금 상태와 다음 작업.** 열린 항목, 확인된 것, 변경 이력. 작업이 끝날 때마다 갱신 |
| [archive/phase0-summary.md](./archive/phase0-summary.md) | **Phase 0 디자인 요약 보관본.** 01~11번(진단·방향·명세·시안·기획 검토·v1.3·사용자 결정)의 핵심 |
| [archive/phase1-summary.md](./archive/phase1-summary.md) | **Phase 1 디자인 요약 보관본.** 결과, 확정 결정, 구현 검토 결과, 함정, 못 한 것, Phase 2로 넘기는 것. |
| [archive/phase2-summary.md](./archive/phase2-summary.md) | **Phase 2 디자인 요약 보관본.** 18~37번(홈=블로그·About=경력, 히어로·검색·인쇄·OG·파비콘 결정, PR-19~22 검토, 함정, 못 한 것, Phase 3로 넘기는 것) |
| [archive/phase3-summary.md](./archive/phase3-summary.md) | **Phase 3 디자인 요약 보관본.** 38~41번(시리즈·태그·팔레트 결정, 광고 자리·`/privacy` 제안, 구현 검토 7건, 함정, 못 한 것, 넘기는 것). **38~41번 원문은 이 폴더에 그대로 둔다** |
| [archive/README.md](./archive/README.md) | **보관 폴더 안내.** 요약본 3개, 원문이 남은 12·19·21·25·31·32·36번, 삭제한 번호의 위치와 복구 방법 |
| `tools/check-site.mjs` | 시안 12개 화면(index·post·tag·about·projects·project·tags·404·privacy·series·series-index·tag-single) × PC·모바일 검사 스크립트. 시안 경로는 스크립트 위치 기준, Playwright는 `PLAYWRIGHT` 환경 변수(40번) |
| `tools/build-series-mockup.py` | 시리즈 페이지 시안(`site/series*.html`) 생성기와 홈·글 상세·태그 시안의 시리즈 링크 패치(38번) |
| `tools/build-tags-mockup.py` | 태그 목록·상세·1편 태그 시안, 홈 사이드바 태그, 팔레트 인덱스(글+태그), 태그 OG 카드 생성기(39번) |
| `tools/review-impl.mjs` | 구현(`out/`)과 시안 대조 측정(36번, Phase 2) |
| `tools/review-phase3.mjs` | Phase 3 구현(`out/`)과 시안 8쌍 대조: 넘침·제목·터치 대상·스크린샷(41번). `PLAYWRIGHT`·`IMPL`·`MOCK` 환경 변수 |
| `tools/build-favicon-final.mjs` | 확정 파비콘(`favicon/final/`)의 `favicon.ico`(16·32·48)·`apple-icon.png`(180)를 소스 SVG에서 생성(35번) |
| `tools/measure-about-first.mjs` | About 첫 화면 요소 위치(360×640, 1280×720)와 인쇄(A4) 쪽수 측정(31번) |
| `tools/build-phase2-mockups.py` | `site/about.html`·`site/index.html`·`system/search-index.js` 생성기. 데이터 원본은 `src/app/about/page.tsx`, `posts/`, `content/series.yaml`. 생성물이라 고칠 때는 스크립트를 고친다(홈 글 목록은 index.html에서 읽어 재사용) |
| `tools/measure-fallback-cls.mjs` | D-5 About·홈 CLS 재현·검증(폴백 글꼴 폭 보정 전후) |
| [design-system.html](./design-system.html) | **디자인 시스템 문서**: 브랜드, 색, 타이포, 간격, 컴포넌트, 패턴, 화면 목록. 브라우저로 열어서 본다 |
| `site/*.html` | **최종 화면 시안**: home, post, projects, project, about, tags, tag, series, privacy, 404, og. 그 밖에 `phase1-compare.html`(Phase 1 비교), `og-render.html`(OG 렌더용 단독 페이지)과 생성 결과 `og/*.png` |
| `system/` | 시안이 공유하는 `tokens.css` · `base.css` · `components.css` · `app.js` · `giscus-{dark,light}.css` |
| [38-series-page-design.md](./38-series-page-design.md) | **디자인 답변(PRD-005 D-19, D1·D2): 시리즈 페이지·`/series` 목록 시안.** 작성자 결정: 시리즈 페이지 넣음(글 메타 시리즈 링크·목록 페이지 포함), **모든 페이지 검색엔진 노출**. 구성·컴포넌트 규칙·개발 인수. D-16~D-18은 후속 |
| [39-tags-design.md](./39-tags-design.md) | **디자인 답변(PRD-005 D-16·D-17·D-18): 태그 목록·상세, 태그 링크, 팔레트 태그 그룹 시안.** `/tags` 글 수 묶음, 1편 태그 같게, 관련 태그 최대 5, 태그 OG, 사이드바·글 끝 태그 링크 44px, 팔레트 `tags` 그룹(별칭 보조 줄·초성). 시안 `site/tags.html`·`tag.html`·`tag-single.html` |
| [40-ad-slot-privacy-design.md](./40-ad-slot-privacy-design.md) | **디자인 답변(PRD-006 A-D1·A-D2, 작성자 확정 2026-12-21): 글 끝 광고 자리와 `/privacy` 시안.** 본문 끝→광고→태그, `광고` 라벨, 예약 높이 280px(모바일은 화면 끝까지), unfilled·개발 환경 상태, 푸터 `privacy` 링크. 시안 `site/post.html`(`?ad=dev\|empty\|none`)·`site/privacy.html`. 결정 기록 P1~P5·S2 확정, `DESIGN.md` 반영 목록 포함. **부록 A: `/privacy` 본문 `optional` 예외(Q26, 작성자 확정 2026-12-22)** |
| [41-phase3-impl-review.md](./41-phase3-impl-review.md) | **디자인 검토(Phase 3 구현 PR-26·27·29 + 리뷰어 B-1 + PR-28 이탈 4건).** 시안과 거의 같음. 시안 수정 2(시리즈 박스 링크는 펼쳤을 때만·관련 태그 숫자=전체 글 수), 개발 수정 1(`1편부터 읽기` accent), PR-28 이탈 4건 모두 구현 유지(시안·39번을 구현에 맞춤) |
| [42-chrome-impl-review.md](./42-chrome-impl-review.md) | **디자인 검토(2026-12-25, main `431cd63`, 실제 Chrome).** 고칠 것 5건(본문 글자 크기, mono 화살표 글리프, 헤더 현재 위치 밑줄, 404 검색 버튼, 칩 테두리)과 41번 범위 밖 관찰 3건 판단 |
| [43-font-size-rem.md](./43-font-size-rem.md) | QA-18: px 고정 글자 크기를 rem으로 바꾸는 범위, 예외, 32px 확인 화면(개발에 넘김) |
| [44-large-text-header.md](./44-large-text-header.md) | 큰 글자에서 고정 헤더가 화면을 가리는 문제. 좁거나 낮은 화면에서 고정 해제(A안, 작성자 확정 12-26). 구현 대조 완료, 차이 없음(7장) |
| [45-mermaid-diagrams.md](./45-mermaid-diagrams.md) | Mermaid 다이어그램 표시(PRD-008): 상자, 좁은 화면 스크롤, 라이트·다크 토큰 색, 글꼴 |
| [46-site-design-review.md](./46-site-design-review.md) | **사이트 전체 디자인 검토(2026-12-29, 12-30 skill 재검토).** 디자이너 의견, 상위 5개(3열 표·검색 결과 말줄임·목차 현재 위치·모바일 이미지 확대·헤더 현재 위치), 고칠 곳 V1~V19, 작성자 결정 D1~D5 |
| [56-font-swap-cls.md](./56-font-swap-cls.md) | PR #242의 CLS 증가: 코드 변경 없음, preload·balance 제거 안 함 |
| [55-heading-anchor-exception.md](./55-heading-anchor-exception.md) | 제목 `#`의 누르는 폭 35~40px 예외 수용 |
| [54-print-tokens-page-margin.md](./54-print-tokens-page-margin.md) | 인쇄 토큰 누락(R1-1), `resume.pdf`·글 인쇄의 검은 쪽 여백(V26) |
| [53-ux4-deviations.md](./53-ux4-deviations.md) | PR-UX4에서 시안과 다른 두 곳(About 버튼 flex, 분류 간격) 수용 |
| [52-404-path-shift.md](./52-404-path-shift.md) | 404 긴 경로의 화면 밀림: 첫 그리기 전에 경로를 넣는다 |
| [51-lightbox-review-answers.md](./51-lightbox-review-answers.md) | 이미지 확대 검수 질문 답: fit의 빈 곳 닫기, 터치 뒤 hover, 초점 표시 |
| [50-dev-question-text-cap-input.md](./50-dev-question-text-cap-input.md) | 개발 질문 답: `text-xs` → `text-cap`, 안 쓰는 `Input.tsx` 삭제 |
| [49-skill-advice-decisions.md](./49-skill-advice-decisions.md) | skill 조언과 `DESIGN.md`가 다를 때의 판단: 바꾸는 것 X1~X4(확정 12-30), 유지 K1~K12, `DESIGN.md` 반영안 |
| [48-site-audit-skills.md](./48-site-audit-skills.md) | 사이트 전체 점검 2차(tailwind-design-system·impeccable 문서): V20~V25, D6·D7, 토큰 구조, 충돌 목록 |
| [47-next-pr-screens.md](./47-next-pr-screens.md) | 다음 PR 시안·명세(**확정 12-30**, A~G 권장안): 시리즈 이전/다음, 모바일 이미지 확대, D1~D5, 404 경로. 구현 명세 |
| [04-design-system.md](./04-design-system.md) | 디자인 시스템 명세 (v1.3 + v1.4 D5) (DESIGN.md 반영 후보) |

### 보는 방법

`design-system.html`을 브라우저로 연다. 맨 아래 `09 screens`에서 각 화면으로 이동할 수 있다. 이미지는 `../../public`을 상대 경로로 참조하므로 저장소 안에서 열어야 보인다. 모든 화면에서 `⌘K`(또는 `/`)로 검색할 수 있고, 오른쪽 위 버튼으로 테마를 바꿀 수 있다.

## 작업 규칙

[`.claude/rules/design-docs.md`](../../.claude/rules/design-docs.md)에 있다(번호 문서, 시안, `✅ 반영됨` 표시, 인용 규칙). 커밋·PR 시점은 [commit-and-pr.md](../../.claude/rules/commit-and-pr.md).

_최종 갱신: 2026-12-30 (56~47번 추가, 46번 재검토. 40번 확정. Phase 3 요약은 `archive/phase3-summary.md`. 현재 상태는 STATUS.md)_
