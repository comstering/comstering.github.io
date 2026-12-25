# PRD (기획서) 모음

comstering.github.io를 발전시키기 위한 기획서를 모아 두는 곳이다. 새 기획서는 아래 규칙대로 이 디렉토리에 추가하고, 맨 아래 목록도 같이 갱신한다.

## 작성 규칙

파일명(`<번호>_<영역>_<주제>.md`), 영역 코드, 머리말 frontmatter, 작성 순서는 [`.claude/rules/prd-docs.md`](../../.claude/rules/prd-docs.md)에 있다. 이 폴더의 파일을 다룰 때 Claude Code가 자동으로 읽는다. 커밋·PR 시점은 [commit-and-pr.md](../../.claude/rules/commit-and-pr.md).

## 목록

| ID | 파일 | 영역 | 제목 | 상태 |
| --- | --- | --- | --- | --- |
| PRD-001 | [001_site_master-plan.md](./001_site_master-plan.md) | site | 전체 기획서 (마스터 PRD) v2.3 | active |
| PRD-005 | [005_discovery_search-and-tags.md](./005_discovery_search-and-tags.md) | discovery | Phase 3 탐색 (태그·시리즈 페이지, 한글 검색) | in-progress (approved 2026-12-06, 개발 완료 12-21, G3-6 작성자 확인 뒤 done·원문 삭제) |
| PRD-006 | [006_platform_adsense.md](./006_platform_adsense.md) | platform | Google AdSense 재도입 (글 상세 하단 광고) | approved (2026-12-06) |

### 진행 요약 (2026-12-23)

| 영역 | 상태 |
| --- | --- |
| PRD-005 Phase 3 | **개발 완료**(PR-29 #85, PR-26 #86, PR-27 #88, PR-28 #94, PR-30 #98). 요약은 [archive/phase-3_summary.md](./archive/phase-3_summary.md). 한글 별칭은 12-21 확정(W6 ✅). 작성자 대기 W15(G3-6)가 끝나면 `done`·원문 삭제 |
| PRD-006 AdSense | approved. **PR-AD1 `/privacy` 머지(#108).** 콘솔 자동 광고 끄기·유럽 규정 메시지 완료(12-23). **다음 PR-AD2 한 개**(AdSlot + 노출 스위치 + `/privacy` 유럽 문장·시행일, 작성자 결정 12-23, 머지 = 광고 노출) → PR-AD3(라이브 측정). PRD-006 5.1

### 작성자 확인 대기 (2026-12-25 갱신)

흩어져 있던 작성자 몫을 한곳에 모았다. 끝난 줄은 ✅로 바꾸거나 지운다(기획이 갱신). 개발 STATUS의 "사용자(작성자) 작업"과 같은 항목은 출처를 적었다.

| # | 항목 | 막는 것·시점 | 출처 |
| --- | --- | --- | --- |
| W1 | ✅ 2026-12-21 **PRD-006 광고 계속 진행(S1).** 순서 AD1 → AD2 → AD3, 디자인 40번(P1~P5) 확정 | AD1 착수 | PRD-006 5.1 |
| W2 | ✅ 2026-12-21 **`/privacy` 문의처는 GitHub 링크만(S2).** 문안은 9.2 최종본. 작성자는 PR-AD1 리뷰 때 읽고 머지. 5번 호스팅 문장(GitHub Pages 접속 기록)은 GitHub 정책 원문 대조를 못 했다 | PR-AD1 머지 | PRD-006 9.2 |
| W3 | ✅ 2026-12-23 **AdSense 콘솔: 자동 광고 끄기** → 사이트에 적용(작성자, 12-23 전 완료) | 닫음 | PRD-006 3.5 |
| W4 | ✅ 2026-12-23 **AdSense 콘솔: 유럽 규정(Google 동의) 메시지 켜기** — "게시됨" 확인. `/privacy` 유럽 동의 문장은 PR-AD2에 함께 넣는다. Google 정책 최신 내용 확인은 PR-AD2 머지 전 권장 | 닫음(정책 확인만 권장) | PRD-006 3.3(A4) |
| W4b | ✅ 2026-12-21 **광고 라벨 `광고` 사용 가능(S3).** 한국어 정책 페이지(`support.google.com/adsense/answer/1346295?hl=ko`)에 "'광고' 또는 '스폰서 링크'만 표시"로 적혀 있다(AI 번역 안내가 있고 영문엔 다른 언어 명시 없음). PR-AD3에서 원문 재확인 | PR-AD3 | PRD-006 3.1 |
| W5 | GoatCounter 대시보드에서 평균 체류 시간·두 번째 페이지 조회율 지표가 있는지 확인(없으면 대체 지표를 AD3에서 정함). **2026-12-25부터 집계 방식이 바뀌었다**(아래 "조회 집계 변경"). 그 전 수치로 낸 두 번째 페이지 조회율은 실제보다 낮다 | PR-AD3 | PRD-006 3.4 |
| W6 | ✅ 2026-12-21 **한글 별칭 초안 확정**(`content/tags.yaml` 현재 내용 그대로) | 닫음 | PRD-005 4.1 |
| W7 | 시리즈 소개 한 줄 2개 작성(`content/series.yaml`의 `description`, 선택). 없어도 동작하지만 비어 있으면 시리즈 페이지에 소개 줄이 없다 | 선택(PR-30은 끝남) | PRD-005 4.2·7장 |
| W8 | 시리즈가 3개 이상이 될 때 `// other series` 처리 결정(디자인과 함께) | 시리즈 3번째가 생길 때 | 디자인 38번 |
| W9 | G2-1 5초 테스트 3명(결과는 저장소 루트 `CONTEXT.md`의 표) | Phase 2 게이트 잔여(미실시) | 개발 STATUS |
| W10 | PR-24 라이브 Rich Results Test(`/`, `/about`, 오류 0) | Phase 2 게이트 잔여. 작성자가 나중에 확인(2026-12-21) | 개발 STATUS |
| W11 | 카카오·LinkedIn OG 미리보기(LinkedIn Post Inspector는 로그인 필요) | 이월 | 개발 STATUS |
| W12 | Search Console·네이버 서치어드바이저 sitemap 재제출. 태그·시리즈·`/privacy`가 sitemap에 들어가므로 **PR-AD1 머지·배포 뒤 한 번에**(PR-30은 머지됨) 하는 것을 추천. **네이버 소유확인 파일**(`public/naver….html`)은 2025-09-06부터 배포돼 있다. 남은 것은 작성자가 콘솔에서 **소유확인과 sitemap 제출**을 하는 것(2026-12-25 기준 예정, 미완료) | 이월 | 개발 STATUS |
| W13 | branch protection(PR CI 통과 필수) 켤 시점 결정. 추천: **지금**(PR-30이 머지돼 Phase 3 기능이 끝났고 광고는 아직 안 나감) | 개발 STATUS는 "사이트 1차 완성 후" | 개발 STATUS |
| W14 | SAA 후기 글(#81, 머지됨) 확인 3건: Terraform 발급처 표기(`IBM Professional Certification`)가 의도인지, Credly 배지 이미지의 이름 노출 허용, 준비 과정의 "IAM, VPC, EKS 등" 표현. **답이 기록돼 있지 않아 아직 열린 것으로 둔다** | 라이브 About·글 | 개발 STATUS 세션 기록(2026-12-06) |
| W15 | **G3-6**: 배포 후 GoatCounter에서 `/tags/…`·`/series/…` 경로 조회수가 보이는지 확인(이벤트 추가 없음, 다음 분기 KPI 기준치). **2026-12-25 qa가 라이브 확인 중.** 확인 전까지 PRD-005를 `done`으로 올리지 않는다. #131 배포 전에는 사이트 안 링크로 연 태그·시리즈 페이지가 집계되지 않았으므로 **2026-12-25 16:10 KST 이후 조회로 확인**하고, 다음 분기 KPI 기준치도 그때부터 센다 | **PRD-005 `done`·원문 삭제 조건**(작성자가 나중에 확인, 2026-12-21) | PRD-005 G3-6, 루트 `CONTEXT.md` |
| W16 | ✅ 2026-12-23 **PRD-006 노출 순서(S4).** 작성자: PR-AD2·노출 스위치·`/privacy` 유럽 문장을 한 PR로 합쳐 바로 내보냄. **PR-AD2 머지 = 광고 노출 시작.** 되돌리기는 `content/site.yaml` `ads.enabled: false` 한 줄 PR. 라이브 CLS는 노출 뒤 AD-3으로만 확인 | 닫음 | PRD-006 3.2·5.1 |
| W17 | **광고 부작용을 무엇으로 볼지**: #131 때문에 PRD-006 3.4의 GoatCounter 전후 비교를 할 수 없다. 추천은 Search Console 실사용 CWV + AD-3(아래 "조회 집계 변경") | PRD-006 3.4 | 리드 요청 2026-12-25 |

### 조회 집계 변경 (2026-12-25, #131)

GoatCounter가 `next/link`로 이동한 페이지를 세지 않던 것을 고쳤다. **2026-12-25 16:09 KST 머지, 16:10 배포 완료**(Actions `Deploy` 기록). 이때부터 경로가 바뀌는 이동을 모두 센다(`?category=`·해시 이동은 제외). **조회수가 늘어 이전 수치와 그대로 비교할 수 없다.** 늘어나는 폭은 재지 않았고, 방문자 수에 미치는 영향은 확인하지 못했다.

| 영향 받는 것 | 내용 |
| --- | --- |
| PRD-006 3.4 광고 전후 4주 비교 | 광고 노출(2026-12-23) 전 기간은 옛 집계, 노출 뒤 기간은 12-25부터 새 집계라 GoatCounter 조회 지표로는 전후를 비교할 수 없다. **대체 방법은 결정 대기 W17** |
| 인기글(최근 30일 상위 5편) | 2027-01-24 무렵까지 30일 창에 옛 집계와 새 집계가 섞인다. 사이트 안에서 많이 눌러 여는 글의 순위가 오를 수 있다. 기능은 바꾸지 않는다 |
| PRD-005 G3-6 | 12-25 16:10 이후 조회로 확인한다(W15) |
| PRD-001 5.3 KPI | GoatCounter 기반 기준치(월 순방문자, 글 → About 이동률, RSS 등)는 12-25 이후 데이터로 잡는다 |

**W17 (작성자 결정 대기): 광고 부작용을 무엇으로 볼까?** 기획 추천: GoatCounter의 전후 비교는 하지 않고 Search Console 실사용 CWV(전후)와 AD-3 측정으로 판단한다. GoatCounter는 12-25 이후 수치를 앞으로의 기준치로만 쓴다. 이유: 두 집계를 보정할 근거가 없다.

### 보관 (archive)

끝난 Phase의 기획서는 요약본만 archive에 남기고 원문은 삭제한다(원문은 git 기록).

| 파일 | 내용 |
| --- | --- |
| [archive/phase-0-1_summary.md](./archive/phase-0-1_summary.md) | Phase 0~1 요약: 유효한 결정, 콘텐츠 규칙, 품질 기준, 게이트 결과, 철회한 결정, 협업 방식, Phase 2로 넘어간 것 |
| [archive/phase-2_summary.md](./archive/phase-2_summary.md) | Phase 2(포트폴리오) 요약: 유효한 방향(홈=블로그, About=경력), 데이터 규칙, 화면 결정, 게이트 결과, 철회한 결정, 협업 방식 변화, Phase 3로 넘어간 것. 원문 PRD-004는 2026-11-08 삭제 |
| [archive/phase-3_summary.md](./archive/phase-3_summary.md) | Phase 3(탐색: 태그·시리즈 페이지, 한글 검색) 요약: 유효한 방향, 데이터·검색 규칙, 화면 결정, 게이트 G3-1~G3-6 결과, 철회한 결정, agent team·검수 게이트 도입, 다음으로 넘어간 것. **원문 PRD-005는 W15(G3-6)가 끝난 뒤 삭제** |

### 작성 예정

없음. Phase 3 이후는 PRD-001 7장 백로그와 분기 KPI 점검으로 정한다.
