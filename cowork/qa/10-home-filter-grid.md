# 10. 홈 카테고리 필터 레이아웃 이동 수정 검수 게이트 (`fix/home-filter-grid-rows`)

- 대상: `210d576`(wt/dev3, push·PR 전). 변경: `src/app/home.css` ≥1024px `.home`에 `grid-template-rows: auto 1fr`, `e2e/home-filter.spec.ts` 회귀 테스트
- 기준: 버그 수정(리드 전달), 디자인 25번 6장·28번 8장·32번 "홈"(히어로 + 글 목록 + 오른쪽 sticky 사이드바)
- 날짜: 2026-12-24 · 환경: macOS 로컬 정적 빌드, `yarn serve` 포트 4100, Playwright Chromium. 비교용으로 QA scratchpad에서 ① `origin/main`(수정 전) ② `210d576` + 인기글 5편(`.cache/popular.json`)을 따로 빌드했다. 외부(GoatCounter·Giscus·광고)는 `route`로 막았다
- 번호 09는 PR-AD3 라이브 측정 보고서(`09-ad3-live.md`, PSI 쿼터로 대기 중)에 남겨 둔다
- 산출물(커밋 안 함): scratchpad `qa/home.mjs`, `qa/home-*.json`, `qa/shots-home/`

## 1. 판정

**`approve @210d576`** → 최종 **`approve @84fa26e`**(테스트 3줄: 기준값 측정 전 `fonts.ready` 대기, `src` 변경 없음). 그 위 `2bb0a5b`(DESIGN.md 1줄)도 문서라 같은 판정. 중요·제안 0건.

## 2. 결과

필터 순서: all → infra → frontend → oss → note → all → note → all. 값은 페이지 기준 top(px).

| 폭 | 수정 전(main) 칩 줄 | 수정 전 hero 높이 | 수정 후 칩 줄 | 수정 후 hero 높이 |
| --- | --- | --- | --- | --- |
| 1024 | 256 → 340 → 426 | 97 → 181 → 267 | 256 고정 | 97 고정 |
| 1280 | 256 → 265 → 351 | 97 → 106 → 192 | 256 고정 | 97 고정 |
| 1440 | (측정 안 함) | | 256 고정 | 97 고정 |
| 390 / 360 | 236 / 235 고정 | 77 / 76 | 같음 | 같음 |

| # | 확인 | 결과 |
| --- | --- | --- |
| ① | 1024·1280·1440 × 라이트·다크: 칩 줄·hero·목록(210)·사이드바(113) 고정. 360·390 전후 같음. 가로 넘침 0, 콘솔 오류 0 | 통과 |
| ② | all·infra의 칩·hero·목록·사이드바·푸터(1280 all 3144, infra 2629)·문서 높이가 main과 같다. 글이 적은 카테고리의 푸터 위치(1280 862, 1024 1013)도 같다. 사이드바 내용 끝과 푸터 사이 144px(겹침 없음) | 통과 |
| ③ | 인기글 데이터로 사이드바 내용이 1077(1280)·1363(1024)까지 커져도 칩 256·hero 97 고정, 겹침 없음 | 통과 |
| ④ | Tab으로 칩 이동 + Enter 4회: `:focus-visible` 유지, 포커스된 칩 top 256 그대로(main은 265·351), URL `?category=` 갱신. `/?category=note` 직접 열기 → 복원·칩 256(main 351). 뒤로가기 → 이전 칩 복원 | 통과 |
| ⑤ | `/tags`·`/series`·`/privacy`·글 상세·`/about` 1280·360: 넘침 0, h1 1. 같은 그리드 구조 없음(dev grep 결과와 같음) | 통과 |

## 3. 시안

dev 요청서에 따르면 시안 `system/components.css`의 `.home`도 같은 `"hero aside" "list aside"` 구조라 시안에도 같은 잠복 버그가 있다. designer에게 알렸다. designer가 PR #121로 시안에 `grid-template-rows: auto 1fr`을 반영했고, 시안 필터로 note를 눌러 칩 줄 이동이 1280 +132·1100 +142·1024 +244px에서 모두 0이 된 것을 쟀다고 한다(인용).

## 4. 못 한 것

- 실제 Chrome·Safari·실기기, 라이브 글 수·인기글로의 재현(로컬 모의 인기글로 대신함), 리눅스 CI(PR 뒤).
