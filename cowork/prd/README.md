# PRD (기획서) 모음

comstering.github.io를 발전시키기 위한 기획서를 모아 두는 곳이다. 새 기획서는 아래 규칙대로 이 디렉토리에 추가하고, 맨 아래 목록도 같이 갱신한다.

## 작성 규칙

파일명(`<번호>_<영역>_<주제>.md`), 영역 코드, 머리말 frontmatter, 작성 순서는 [`.claude/rules/prd-docs.md`](../../.claude/rules/prd-docs.md)에 있다. 이 폴더의 파일을 다룰 때 Claude Code가 자동으로 읽는다. 커밋·PR 시점은 [commit-and-pr.md](../../.claude/rules/commit-and-pr.md).

## 목록

| ID | 파일 | 영역 | 제목 | 상태 |
| --- | --- | --- | --- | --- |
| PRD-001 | [001_site_master-plan.md](./001_site_master-plan.md) | site | 전체 기획서 (마스터 PRD) v2.3 | active |
| PRD-006 | [006_platform_adsense.md](./006_platform_adsense.md) | platform | Google AdSense 재도입 (글 상세 하단 광고) | in-progress (approved 2026-12-06) |
| PRD-007 | [007_site_next-candidates.md](./007_site_next-candidates.md) | site | Phase 3 이후 다음 작업 후보(검토용) | draft |
| PRD-008 | [008_blog_mermaid-diagrams.md](./008_blog_mermaid-diagrams.md) | blog | 글 본문 Mermaid 다이어그램(빌드 타임 SVG) | approved (2026-12-27) |
| PRD-009 | [009_blog_tested-environment.md](./009_blog_tested-environment.md) | blog | 글의 "검증 환경" 표시 | dropped (2026-12-30) |
| PRD-010 | [010_site_review-2026-12.md](./010_site_review-2026-12.md) | site | 사이트 전체 검토와 후속 작업(PR-UX1~UX7, PR-AUD1, PR-POST1, PR-ALT) | in-progress (approved 2026-12-30, 5번 보류) |
| PRD-011 | [011_seo_site-audit-2026-12.md](./011_seo_site-audit-2026-12.md) | seo | SEO 점검(2026-12-30, 상위 5개) | approved (2026-12-30, 3번만. 3번 완료 #225) |

### 진행 요약 (2026-12-26)

| 영역 | 상태 |
| --- | --- |
| PRD-005 Phase 3 | **done(2026-12-25).** 개발 PR-29 #85, PR-26 #86, PR-27 #88, PR-28 #94, PR-30 #98, G3-6 라이브 확인(QA 12번, PR #134). 요약 [archive/phase-3_summary.md](./archive/phase-3_summary.md), 원문은 삭제 |
| PRD-006 AdSense | in-progress. PR-AD1(#108)·PR-AD2(#116) 머지·배포, **광고 노출 중.** PR-AD3은 문서와 라이브 초기 로드 측정(#126, [QA 09번](../qa/09-ad3-live.md))까지 했다. **남은 것:** 광고가 채워진 뒤의 CLS·충원 여부 확인, W18, 정책·안내 원문 재확인(PRD-006 5.1) |
| PRD-010 사이트 검토 후속 | in-progress(2026-12-30). 머지·배포: PR-UX1 #215, PR-UX2 #230, PR-UX3 #236, PR-AUD1 #227, PR-POST1 #211, PR-ALT #225. **남은 것:** PR-UX4~UX7([PRD-010](./010_site_review-2026-12.md) 6장) |

### 작성자 확인 대기 (2026-12-30 갱신)

흩어져 있던 작성자 몫을 한곳에 모았다. 끝난 줄은 ✅로 바꾸거나 지운다(기획이 갱신). 개발 STATUS의 "사용자(작성자) 작업"과 같은 항목은 출처를 적었다.

| # | 항목 | 막는 것·시점 | 출처 |
| --- | --- | --- | --- |
| W1 | ✅ 2026-12-21 **PRD-006 광고 계속 진행(S1).** 순서 AD1 → AD2 → AD3, 디자인 40번(P1~P5) 확정 | AD1 착수 | PRD-006 5.1 |
| W2 | ✅ 2026-12-21 **`/privacy` 문의처는 GitHub 링크만(S2).** 문안은 9.2 최종본. 작성자는 PR-AD1 리뷰 때 읽고 머지. 5번 호스팅 문장(GitHub Pages 접속 기록)은 GitHub 정책 원문 대조를 못 했다 | PR-AD1 머지 | PRD-006 9.2 |
| W3 | ✅ 2026-12-23 **AdSense 콘솔: 자동 광고 끄기** → 사이트에 적용(작성자, 12-23 전 완료) | 닫음 | PRD-006 3.5 |
| W4 | ✅ 2026-12-23 **AdSense 콘솔: 유럽 규정(Google 동의) 메시지 켜기** — "게시됨" 확인. `/privacy` 유럽 동의 문장은 PR-AD2(#116)로 배포. Google 정책 최신 내용 확인(권장)은 한 기록이 없다 | 닫음(정책 확인만 권장) | PRD-006 3.3(A4) |
| W4b | ✅ 2026-12-21 **광고 라벨 `광고` 사용 가능(S3).** 한국어 정책 페이지(`support.google.com/adsense/answer/1346295?hl=ko`)에 "'광고' 또는 '스폰서 링크'만 표시"로 적혀 있다(AI 번역 안내가 있고 영문엔 다른 언어 명시 없음). PR-AD3에서 원문 재확인 | PR-AD3 | PRD-006 3.1 |
| W5 | ✅ 2026-12-25 **필요 없음(W17 결정).** GoatCounter 체류·두 번째 페이지 지표는 광고 부작용 판단에 쓰지 않는다 | 닫음 | PRD-006 3.4 |
| W6 | ✅ 2026-12-21 **한글 별칭 초안 확정**(`content/tags.yaml` 현재 내용 그대로) | 닫음 | PRD-005 4.1 |
| W7 | ✅ 2026-12-27 **시리즈 소개 한 줄은 초안대로 넣기로 결정**(작성자). `content/series.yaml`의 `description`은 post-editor가 별도 PR로 넣는다(이 결정 기록 시점에 머지 전) | 닫음(반영은 별도 PR) | Phase 3 요약 3장 |
| W8 | 시리즈가 3개 이상이 될 때 `// other series` 처리 결정(디자인과 함께). 2026-12-28 `istio-on-eks`로 3개가 됐다. 지금 코드는 다른 시리즈를 모두 목록으로 보여 준다(화면은 확인 안 함). 그대로면 닫는다(권장) | 조건 충족 | 디자인 38번 |
| W9 | G2-1 5초 테스트 3명(결과는 저장소 루트 `CONTEXT.md`의 표) | Phase 2 게이트 잔여(미실시) | 개발 STATUS |
| W10 | ✅ 2026-12-25 **라이브 Rich Results Test**(qa, [QA 11번](../qa/11-chrome-sweep.md)): `/about` 프로필 페이지 유효 1개, `/tags/eks` 탐색경로 유효 1개. `/`는 크롤링 성공이지만 **감지된 항목 없음**(홈 JSON-LD는 `WebSite`뿐이고 이 테스트가 보여 주는 리치 결과 유형이 아니라 qa는 버그로 보지 않음) | 닫음 | 개발 STATUS |
| W11 | **카카오 공유 디버거만 남음**(로그인 필요). LinkedIn OG 미리보기는 2026-12-26 확인 완료([QA 18번](../qa/18-manual-checks.md) 1장) | 이월 | 개발 STATUS |
| W12 | **일부 완료(2026-12-26 작성자 알림).** 네이버 서치어드바이저 등록 완료. **Google Search Console sitemap은 "가져올 수 없음"으로 미해결**(원인 조사 중) | 검색 색인 | 개발 STATUS |
| W13 | ✅ 2026-12-26 **`main` 보호 적용.** 작성자가 branch ruleset을 Active로 바꿨다. 규칙 3개(삭제 금지, force push 금지, 필수 상태 검사 `Quality`)를 `gh api`의 `rules/branches/main`으로 확인. PR 머지 시 브랜치 자동 삭제도 켬 | 닫음 | 개발 STATUS |
| W14 | ✅ 2026-12-27 **SAA 후기 글(#81) 확인 3건 모두 현재 내용이 맞음**(작성자, 변경 없음): Terraform 발급처 표기(`IBM Professional Certification`), Credly 배지 이미지의 이름 노출, 준비 과정의 "IAM, VPC, EKS 등" 표현 | 닫음 | 개발 STATUS 세션 기록(2026-12-06) |
| W15 | ✅ 2026-12-25 **G3-6 통과**(qa, 작성자의 실제 Chrome·GoatCounter 대시보드): `/tags`·`/tags/eks`·`/series`·`/series/eks-from-scratch`가 보인다. 공개 counter API는 확인 시점에 일부 404였으니 앞으로는 대시보드로 확인한다. 다음 분기 KPI 기준치는 2026-12-25 16:10 KST 이후부터 센다 | 닫음(PRD-005 `done`) | QA 12번(PR #134) |
| W16 | ✅ 2026-12-23 **PRD-006 노출 순서(S4).** 작성자: PR-AD2·노출 스위치·`/privacy` 유럽 문장을 한 PR로 합쳐 바로 내보냄. **PR-AD2 머지 = 광고 노출 시작.** 되돌리기는 `content/site.yaml` `ads.enabled: false` 한 줄 PR. 라이브 CLS는 노출 뒤 AD-3으로만 확인 | 닫음 | PRD-006 3.2·5.1 |
| W17 | ✅ 2026-12-25 **광고 부작용 판단: Search Console 실사용 CWV + AD-3 측정**(작성자). GoatCounter 전후 4주 비교는 쓰지 않음. 방문이 적으면 실사용 데이터가 안 나올 수 있다 | 닫음 | PRD-006 3.4 |
| W18 | Search Console의 "코어 웹 바이탈" 보고서에 데이터가 있는지 확인. 있으면 노출(2026-12-23) 전 값을 날짜와 함께 남기고, 없으면 "데이터 없음"으로 남긴다. 참고: 2026-12-25 PageSpeed Insights의 실사용(CrUX) 칸은 데이터 없음이었다([QA 09번](../qa/09-ad3-live.md)) | PRD-006 3.4 판단 | PRD-006 3.4 |
| W19 | 앞으로 6개월 안에 지원·이직 계획이 있는가? 있으면 이력서 다운로드·About 이동 집계를 진행하고, 없으면 미룬다 | PRD-010 5번 | PRD-010 |
| W20 | **Google 검색에 글이 보이지 않는다**(2026-12-30 `site:` 검색). **보류(2026-12-30).** Search Console의 URL 검사·sitemap·페이지 색인 보고서를 확인한다(수치·화면 내용은 저장소에 쓰지 않는다) | 검색 유입(G2) | PRD-011 1·3장 |
| W21 | GitHub 프로필 website 칸과 예전 Naver Blog에 사이트 링크 | 검색 발견 | PRD-011 2번 |
| W22 | #225의 글·이미지 어긋남 5곳. **작성자 답(2026-12-30):** ① `terraform-associate-004-review` 시험 일정 화면은 스케줄 설정을 설명하는 용도라 유지 ② `bitnami-helm-chart-contribute`의 `chart-fix-notes`는 `NOTES.txt`에서 쓰는 helpers 부분이라 유지 ③ 같은 글의 `chart-bump`는 화면대로 patch 버전이 맞다 → #234로 본문 수정(머지·배포). **남은 것:** ④ `custom-networking-…`의 `ec2-network-spec` 값 순서 ⑤ `introduce-cilium-cni`의 `networking-structure` 그림 안 오타 | 글 정확성 | PR #225 |

### 조회 집계 변경 (2026-12-25, #131)

GoatCounter가 `next/link`로 이동한 페이지를 세지 않던 것을 고쳤다. **2026-12-25 16:09 KST 머지, 16:10 배포 완료**(Actions `Deploy` 기록). 이때부터 경로가 바뀌는 이동을 모두 센다(`?category=`·해시 이동은 제외). **조회수가 늘어 이전 수치와 그대로 비교할 수 없다.** 늘어나는 폭은 재지 않았고, 방문자 수에 미치는 영향은 확인하지 못했다.

| 영향 받는 것 | 내용 |
| --- | --- |
| PRD-006 3.4 광고 전후 4주 비교 | 광고 노출(2026-12-23) 전 기간은 옛 집계, 노출 뒤 기간은 12-25부터 새 집계라 GoatCounter 조회 지표로는 전후를 비교할 수 없다. **쓰지 않기로 결정(W17)** |
| 인기글(최근 30일 상위 5편) | 2027-01-24 무렵까지 30일 창에 옛 집계와 새 집계가 섞인다. 사이트 안에서 많이 눌러 여는 글의 순위가 오를 수 있다. 기능은 바꾸지 않는다 |
| PRD-005 G3-6 | 12-25 16:10 이후 조회로 확인해 통과했다(W15) |
| PRD-001 5.3 KPI | GoatCounter 기반 기준치(월 순방문자, 글 → About 이동률, RSS 등)는 12-25 이후 데이터로 잡는다 |

**W17 (작성자 결정 2026-12-25):** 광고 부작용은 Search Console 실사용 CWV(전후)와 AD-3 측정으로 판단한다. GoatCounter는 12-25 이후 수치를 앞으로의 기준치로만 쓴다. 이유: 두 집계를 보정할 근거가 없다. 한계: 실사용 데이터는 방문이 적으면 안 나올 수 있고, 그때는 AD-3만 남는다(PRD-006 3.4).

### 보관 (archive)

끝난 Phase의 기획서는 요약본만 archive에 남기고 원문은 삭제한다(원문은 git 기록).

| 파일 | 내용 |
| --- | --- |
| [archive/phase-0-1_summary.md](./archive/phase-0-1_summary.md) | Phase 0~1 요약: 유효한 결정, 콘텐츠 규칙, 품질 기준, 게이트 결과, 철회한 결정, 협업 방식, Phase 2로 넘어간 것 |
| [archive/phase-2_summary.md](./archive/phase-2_summary.md) | Phase 2(포트폴리오) 요약: 유효한 방향(홈=블로그, About=경력), 데이터 규칙, 화면 결정, 게이트 결과, 철회한 결정, 협업 방식 변화, Phase 3로 넘어간 것. 원문 PRD-004는 2026-11-08 삭제 |
| [archive/phase-3_summary.md](./archive/phase-3_summary.md) | Phase 3(탐색: 태그·시리즈 페이지, 한글 검색) 요약: 유효한 방향, 데이터·검색 규칙, 화면 결정, 게이트 G3-1~G3-6 결과, 철회한 결정, agent team·검수 게이트 도입, 다음으로 넘어간 것. 원문 PRD-005는 2026-12-25 삭제 |

### 작성 예정

없음. Phase 3 이후는 PRD-001 7장 백로그와 분기 KPI 점검으로 정한다.
