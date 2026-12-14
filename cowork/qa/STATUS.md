# QA STATUS

최종 갱신: 2026-12-14 (PR-28 최종 검증 추가)

## 검증 현황

| PR / 주제 | PRD 항목 | 판정 | 보고서 | 날짜 |
| --- | --- | --- | --- | --- |
| PR-26·27·29 머지분 (`main` `26aa60f`) | PRD-005 G3-1 ①~④, G3-3(일부), G3-5, D2, 5.1~5.4 | 조건부 통과 | [01](./01-phase3-tags-series.md) | 2026-12-14 |
| PR-28 한글 검색·팔레트 태그 그룹 | PRD-005 G3-2, G3-4 | 계획 | [02](./02-plan-pr28.md) | 2026-12-14 |
| PR #94 (PR-28, `24d8842`) | PRD-005 G3-2, G3-4, 39번 D-18 | 조건부 통과 | [04](./04-pr28.md) | 2026-12-14 |
| PRD-006 AdSense | AD-1~AD-5 | 계획(구현 전, planner 답 반영: PRD-006 4.1, PR #93) | [03](./03-plan-adsense.md) | 2026-12-14 |

## 열린 버그

| # | 심각도 | 요약 | 발견한 곳 | 담당 | 상태 |
| --- | --- | --- | --- | --- | --- |
| QA-1 | 사소 | 경로(breadcrumb) 링크 높이 43.5px(44px 미달), Phase 1부터 | [01](./01-phase3-tags-series.md) | developer | 보고함(PR-30에서 처리 예정) |
| QA-2 | 사소 | Lighthouse CI 댓글 범례가 `lighthouserc.json` 차단선과 다름 | [01](./01-phase3-tags-series.md) | developer | 보고함(PR-30 후보) |
| QA-3 | 사소 | G3-3의 `/series`가 Lighthouse CI 대상에 없음 | [01](./01-phase3-tags-series.md) | developer | 보고함(PR-30 후보) |
| QA-4 | 사소 | 받침 없는 중간 글자(`카페`)에서 결과가 한 번 빔 | [04](./04-pr28.md) | developer | 알려진 한계(의도, 열지 않음) |

## 시안 차이

| 위치 | 내용 | 보고서 | 판단 |
| --- | --- | --- | --- |
| 글 상세 시리즈 박스 | `시리즈 전체 보기`가 시안은 접힌 상태에서도 보이고, 구현은 펼쳐야 보임 | [01](./01-phase3-tags-series.md) 5장 | 닫힘: 디자인 41번 V1 "구현이 맞다, 시안을 고쳤다"(PR #95) |
| `/tags` 태그 묶음 | `div.tag-links`(PRD-005 6장 "목록은 ul/ol"과 다름) | [01](./01-phase3-tags-series.md) 5장 | 디자인 41번 V7: 시안을 `ul.tag-links > li > a`로 고침. 구현 변경을 dev에게 전달(비차단, PR-30 후보) |

## 못 한 확인 (환경 한계)

- 실제 Chrome(Claude in Chrome): 이 세션에 도구가 없어 못 했다. Playwright Chromium으로만 확인.
- Safari·Firefox·실기기, 스크린 리더 낭독.
- 리눅스 CI 측정은 머지된 PR의 CI 댓글을 인용(QA가 직접 돌리지 않음). `/series` 목록은 맥 로컬 Lighthouse만.
- G3-6 GoatCounter 조회(배포 후 작성자).
- PR-28: 실제 IME 조합 입력(macOS·iOS 한글 입력기). `fill`로만 넣어 봤다.

## 변경 이력

| 날짜 | 내용 |
| --- | --- |
| 2026-12-14 | 04(PR #94 PR-28 최종 검증, 조건부 통과, QA-4 알려진 한계). 시안 차이 1건 닫힘(41번). AdSense 기준은 planner 답(PRD-006 4.1) 반영. |
| 2026-12-14 | 01(Phase 3 머지분 검증, 조건부 통과, 사소 3건·시안 차이 1건), 02(PR-28 계획), 03(AdSense 계획) 추가. |
| 2026-12-14 | `qa` agent와 이 폴더 추가. |
