# QA STATUS

최종 갱신: 2026-12-25 (사이트 전체 실제 Chrome 검수)

## 검증 현황

| PR / 주제 | PRD 항목 | 판정 | 보고서 | 날짜 |
| --- | --- | --- | --- | --- |
| PR-26·27·29 머지분 (`main` `26aa60f`) | PRD-005 G3-1 ①~④, G3-3(일부), G3-5, D2, 5.1~5.4 | 조건부 통과 | [01](./01-phase3-tags-series.md) | 2026-12-14 |
| PR-28 한글 검색·팔레트 태그 그룹 | PRD-005 G3-2, G3-4 | 계획(수행은 아래 #94 행) | [02](./02-plan-pr28.md) | 2026-12-14 |
| PR #94 (PR-28, `24d8842`, 머지됨 2026-12-15) | PRD-005 G3-2, G3-4, 39번 D-18 | 조건부 통과 | [04](./04-pr28.md) | 2026-12-14 |
| PR #98 (PR-30, `9da2841`) | PRD-005 6장, G3-1~G3-6 기록, QA-1~3, 디자인 41번 후속 | 조건부 통과 | [05](./05-pr30.md) | 2026-12-21 |
| PRD-006 AdSense | AD-1~AD-5 | 계획(AD-4 2026-12-21, AD-1·AD-2·AD-5와 S-1~S-5 2026-12-23, 선택자 `[aria-label="광고"]`) | [03](./03-plan-adsense.md) | 2026-12-23 |
| PR-AD1 `/privacy` (`5131c42`, 검수 게이트) | PRD-006 AD-4 | approve. 뒤에 리눅스 CI CLS 0.112로 수정분이 생김(07) | [06](./06-ad1-privacy.md) | 2026-12-21 |
| PR-AD1 수정분 `/privacy` 글꼴 optional (`daaca93`, 사후 확인) | AD-4 CLS, 디자인 Q26 | 조건부 통과. 리눅스 CI CLS 0.000, 작성자가 예외 허용(2026-12-22) | [07](./07-ad1-font-optional.md) | 2026-12-22 |
| PR-AD2 `AdSlot` + 노출 스위치 + `/privacy` 유럽 문장 (`54611eb` → `aced35d`, 검수 게이트) | PRD-006 AD-1·AD-2·AD-5, S-1~S-5 | `54611eb` 수정 필요 → `aced35d` approve → `3e9ca41`(section) 제품 통과·QA-9 → `d7a8183`(테스트) approve → **`2c4ee93` 최종 approve**(리눅스 CI run 51230794554 통과, 라이브 E2E 16·Lighthouse 8페이지). 라이브 CLS는 QA 모의가 유일한 사전 근거 | [08](./08-ad2-adslot.md) | 2026-12-23 |
| 홈 카테고리 필터 레이아웃 이동 수정 (`210d576` → `84fa26e`, 검수 게이트) | 버그 수정, 디자인 25·28·32번 홈 | approve(최종 `84fa26e`, 문서 `2bb0a5b` 포함) | [10](./10-home-filter-grid.md) | 2026-12-24 |
| PR-AD3 라이브 측정(PSI, 작성자 측정 6건) | PRD-006 AD-3 | 초기 로드 기준 통과(6건 모두 차단선 통과, 성능 100), **광고 충원 뒤 CLS 미확인**(1회 측정, 스크롤 없음, 광고 요청 미확인). 충원 여부 작성자 확인 대기 | [09](./09-ad3-live.md) | 2026-12-25 |
| 사이트 전체 실제 Chrome 검수 (`main` `431cd63`) | PRD-005 G3-6, 과거 Chrome 미확인 항목 | **수정 필요**(QA-10·QA-12 주요, QA-11·QA-13 사소). G3-6 실패, 그 밖의 기능은 Chrome 통과 | [11](./11-chrome-sweep.md) | 2026-12-25 |
| 시리즈 박스 200% 넘침 수정 (`1510eb5` → `81014bc`, 검수 게이트) | QA-12·14·15 | `1510eb5` 수정 필요(approve 뒤 철회, 회귀 QA-15) → **approve @81014bc** | [11](./11-chrome-sweep.md) 6장 | 2026-12-25 |
| GoatCounter 사이트 안 이동 집계 (`e396d4f` → `d46fc93`, 검수 게이트) | QA-10·16, PRD-005 G3-6 | **approve @d46fc93**(`e396d4f`도 approve, QA-16을 고쳐 재검수). G3-6은 배포 뒤 재확인 | [11](./11-chrome-sweep.md) 7장 | 2026-12-25 |

## 열린 버그

| # | 심각도 | 요약 | 발견한 곳 | 담당 | 상태 |
| --- | --- | --- | --- | --- | --- |
| QA-10 | 주요 | 사이트 안에서 링크로 이동하면 GoatCounter에 집계되지 않음(G3-6, 글 조회수, popular에 영향) | [11](./11-chrome-sweep.md) | developer·planner | 수정 확인(`d46fc93` approve), 배포 뒤 G3-6까지 보고 닫음 |
| QA-12 | 주요 | 글자 200%에서 시리즈 글 7편이 가로로 넘침(360px 117~119, 406px 71~87) | [11](./11-chrome-sweep.md) | developer | 수정 확인(`81014bc` approve), 머지되면 닫음 |
| QA-11 | 사소 | 검색 팔레트 첫 열기에 약 310ms가 걸려 바로 친 글자가 사라짐 | [11](./11-chrome-sweep.md) | developer | 열림 |
| QA-16 | 사소 | 느린 연결에서 이동 집계의 제목이 가끔 빔(경로·건수는 맞음) | [11](./11-chrome-sweep.md) 7장 | developer | 수정 확인(`d46fc93` approve), 머지되면 닫음 |
| QA-15 | 주요 | `1510eb5` 회귀: 1280px 이상에서 시리즈 없는 글 7편의 본문이 32px 아래로 밀림(`main`에는 없음) | [11](./11-chrome-sweep.md) 6장 | developer | 수정 확인(`81014bc` approve), 머지되면 닫음 |
| QA-14 | 사소 | 640px 이상에서 글자를 키우고 목차를 펼치면 시리즈 박스가 가로로 넘침(200%·640px 최대 403px) | [11](./11-chrome-sweep.md) 6장 | developer | 수정 확인(`81014bc` approve), 머지되면 닫음 |
| QA-13 | 사소(제안) | 터치 영역 44px 미달: 작성자 상자 `about` 43.5, 칩·복사 버튼 약 42, 글 머리 카테고리 링크 17 | [11](./11-chrome-sweep.md) | developer·web-designer | 열림 |
| QA-1 | 사소 | 경로(breadcrumb) 링크 높이 43.5px(44px 미달), Phase 1부터 | [01](./01-phase3-tags-series.md) | developer | 닫음: PR #98에서 44px 확인([05](./05-pr30.md)) |
| QA-2 | 사소 | Lighthouse CI 댓글 범례가 `lighthouserc.json` 차단선과 다름 | [01](./01-phase3-tags-series.md) | developer | 닫음: PR #98([05](./05-pr30.md)) |
| QA-3 | 사소 | G3-3의 `/series`가 Lighthouse CI 대상에 없음 | [01](./01-phase3-tags-series.md) | developer | 닫음: PR #98([05](./05-pr30.md)) |
| QA-8 | 사소(제안) | 광고 자리가 `aside`, 디자인 40번·PRD-006 정정(PR #114·#113)은 `section[aria-label="광고"]` | [08](./08-ad2-adslot.md) | developer | 닫음: `3e9ca41` |
| QA-9 | 주요(테스트) | `ads-live.spec` CLS 테스트가 로드 때 이동까지 세서 리눅스 CI 실패(0.0197) | [08](./08-ad2-adslot.md) | developer | 보고함 |
| QA-7 | 중요 | `ads.enabled: false`면 `check:output`이 실패하던 되돌리기 경로 | [08](./08-ad2-adslot.md) | developer | 닫음: `9d3269c`·`3f01938`, QA 재빌드 확인 |
| QA-6 | 중요 | `54611eb` 범위가 작성자 결정(한 PR, 머지 = 노출)과 다름 | [08](./08-ad2-adslot.md) | developer | 닫음: `9d3269c` |
| QA-5 | 사소(제안) | `/privacy` 본문 optional 글꼴이 첫 방문에 자주 폴백(localhost 3/5). `/privacy`만 preload 검토 | [07](./07-ad1-font-optional.md) | developer·web-designer(Q26) | 닫음: 작성자가 preload 시도 없음으로 결정(2026-12-22) |
| QA-4 | 사소 | 받침 없는 중간 글자(`카페`)에서 결과가 한 번 빔 | [04](./04-pr28.md) | developer | 알려진 한계(의도, 열지 않음) |

## 시안 차이

| 위치 | 내용 | 보고서 | 판단 |
| --- | --- | --- | --- |
| 글 상세 시리즈 박스 | `시리즈 전체 보기`가 시안은 접힌 상태에서도 보이고, 구현은 펼쳐야 보임 | [01](./01-phase3-tags-series.md) 5장 | 닫힘: 디자인 41번 V1 "구현이 맞다, 시안을 고쳤다"(PR #95) |
| 팔레트 태그 행 360px | `N편`이 아래 줄로 내려감(시안 누락) | [04](./04-pr28.md) 6장 | 디자인 41번: 시안을 이름 줄 오른쪽(2열)으로 고침. 구현 반영 확인: PR #98(360px 행 57px, [05](./05-pr30.md)). 같은 절: 초성 1자 빈 결과 문구 "초성은 두 글자 이상 입력해 주세요(예: ㅋㅍㅌ)." 권장, 1자 별칭 중간 일치는 허용. 문구도 PR #98에서 반영 확인 |
| `/tags` 태그 묶음 | `div.tag-links`(PRD-005 6장 "목록은 ul/ol"과 다름) | [01](./01-phase3-tags-series.md) 5장 | 디자인 41번 V7: 시안을 `ul.tag-links > li > a`로 고침. 구현 반영 확인: PR #98([05](./05-pr30.md)) |

## 못 한 확인 (환경 한계)

- 실제 Chrome: 2026-12-25에 확인함([11](./11-chrome-sweep.md)). 실제 Chrome 창의 360px은 못 한다(iframe·Playwright로 대신).
- Safari·Firefox·실기기, 스크린 리더 낭독.
- 리눅스 CI 측정은 머지된 PR의 CI 댓글을 인용(QA가 직접 돌리지 않음). `/series` 목록은 맥 로컬 Lighthouse만.
- G3-6 GoatCounter: 2026-12-25 조회 결과 `/tags`만 집계됨. QA-10을 고친 뒤 다시 확인한다.
- 라이브 Rich Results Test: `/`·`/about`·`/tags/eks`는 확인함([11](./11-chrome-sweep.md)). 글 상세와 시리즈는 정적 JSON-LD만 검사. OG 미리보기 도구는 못 함.
- PR-AD1: 리눅스 CI Lighthouse는 `daaca93`에서 확인됨(07). 리눅스 폴백 글꼴은 로컬에서 재현 못 함. 외부 링크는 QA가 직접 열지 않음(dev curl 인용).
- PR-AD3: QA 직접 측정 못 함(PSI API 키 없는 호출 429, 로컬 라이브 측정은 실제 광고 요청이 생겨 하지 않음). 작성자 PSI 6건은 1회·스크롤 전이라 광고 충원 뒤 CLS는 미확인(보완: Timespan 측정, CrUX, 며칠 뒤 재측정).
- PR-AD2: 실제 광고 로드·라이브 광고 CLS(AD-3, 배포 뒤 PSI). 리눅스 CI는 통과, 채우기 전 이동(desktop 0.0197)의 글꼴 원인은 추정.
- PR-28: 실제 IME 조합 입력(macOS·iOS 한글 입력기). `fill`로만 넣어 봤다.

## 변경 이력

| 날짜 | 내용 |
| --- | --- |
| 2026-12-25 | 11 7장(`d46fc93` approve: QA-16 수정 확인). |
| 2026-12-25 | 11 6장(`81014bc` approve: QA-12·14·15 수정 확인). |
| 2026-12-25 | 11 7장(QA-10 수정 approve @e396d4f, QA-16 추가). |
| 2026-12-25 | 11 6장(QA-12 수정 `1510eb5`: approve 뒤 철회, 수정 필요. QA-14·QA-15 추가). |
| 2026-12-25 | 11(사이트 전체 실제 Chrome 검수 @431cd63: 수정 필요, QA-10~13, G3-6 실패). |
| 2026-12-25 | 09(PR-AD3: 작성자 pagespeed.web.dev 6건 기록. 초기 로드 기준 통과, 광고 충원 뒤 CLS 미확인, 보완 방법). |
| 2026-12-24 | 10(홈 필터 그리드 수정 approve @210d576). PR-AD3 PSI는 쿼터 429로 측정 0건(09는 결과가 오면 씀). |
| 2026-12-23 | 08 최종 `2c4ee93` approve(CI 통과), R5-2 annotation(채우기 전 이동 0.019694, 글 머리 요소, desktop만) 기록. |
| 2026-12-23 | 08 라운드 4(`d7a8183`, 테스트만): approve, QA-9 닫음. |
| 2026-12-23 | 08 라운드 3(`3e9ca41`, aside→section): 랜드마크·선택자 재확인, QA-8 닫음, QA-9(테스트) 보고. |
| 2026-12-23 | 08(PR-AD2 검수 게이트: `54611eb` 수정 필요 QA-6·QA-7, `aced35d` approve, 제안 QA-8). 03에 AD-1·AD-2·AD-5와 범위 변경 S-1~S-5, 선택자 변경 반영. |
| 2026-12-22 | 07(PR-AD1 수정분 `daaca93` 사후 확인, 조건부 통과). 리눅스 CI `/privacy` CLS 0.112 → 0.000, 작성자가 글꼴 optional 예외 허용·preload 없음 결정으로 QA-5 닫음. CSS 커밋이 QA 승인 전에 push된 건은 dev가 밝힘. |
| 2026-12-21 | 06(PR-AD1 `/privacy` 검수 게이트, approve @5131c42, 제안 2건). 03 AD-4를 PRD-006 9.2 최종 문안(PR #107)·문의처 GitHub 결정·유럽 동의 메시지 문장 제외 기준으로 고침. |
| 2026-12-21 | 05(PR #98 PR-30 최종 검증, 조건부 통과). QA-1~3 닫음, 디자인 41번 후속 반영 확인. 관찰 O-1(G3-3 기록 값이 덮어쓴 CI 댓글과 다름). |
| 2026-12-14 | 04(PR #94 PR-28 최종 검증, 조건부 통과, QA-4 알려진 한계). 시안 차이 1건 닫힘(41번). AdSense 기준은 planner 답(PRD-006 4.1) 반영. |
| 2026-12-14 | 01(Phase 3 머지분 검증, 조건부 통과, 사소 3건·시안 차이 1건), 02(PR-28 계획), 03(AdSense 계획) 추가. |
| 2026-12-14 | `qa` agent와 이 폴더 추가. |
