# 개발 진행 현황

_최종 갱신: 2026-12-14 · 기준 커밋 `26aa60f`(main, #91 머지) · Phase 3 PR-28 오픈_

이 문서는 **지금 진행 중인 Phase의 상태와 다음 작업**만 담는다. 끝난 Phase는 [archive](./archive/README.md)에 요약돼 있다(Phase 0 안정화, Phase 1 읽기 경험, Phase 2 포트폴리오).

## 한눈에 보기

| 단계 | 상태 |
| --- | --- |
| Phase 0 안정화 (PRD-002) | 완료. [요약](./archive/phase0-summary.md) |
| Phase 1 읽기 경험 (PRD-003) | 완료. [요약](./archive/phase1-summary.md) |
| Phase 2 포트폴리오 (PRD-004) | **개발 완료(PR-18~25, #60~#76).** [요약](./archive/phase2-summary.md). 게이트 G2-2~G2-8 통과, **G2-1(5초 테스트)은 작성자 몫으로 대기** |
| Phase 3 탐색·확장 (PRD-005, `approved`) | **진행 중.** PR-29(시리즈) ✅ #85, PR-26(태그 목록·상세) ✅ #86, PR-27(태그 링크 연결) ✅ #88. **PR-28(한글·초성 검색, 팔레트 태그 그룹) PR 오픈(브랜치 `feat/pr-28-ko-search-tag-palette`).** 다음 PR-30(SEO·게이트·문서) |
| 지금 막힌 것 | 없음. 작성자가 확인할 것: PR-28의 `content/tags.yaml` 한글 별칭 초안(PR 본문 목록), 아래 "사용자(작성자) 작업" |

## 다음 작업 (새 세션은 여기서 시작)

1. `git fetch` 후 `origin/main` 기준으로 새 브랜치를 만들고(`git checkout -b <브랜치> origin/main`), `gh pr list`로 열린 PR을 본다. `git stash -u` 금지.
   - **로컬 미커밋 파일을 구분한다.** 커밋하지 않는다: 기획·디자인 세션 파일(`cowork/prd/*`, `cowork/design/*`, 그 세션이 넘기는 시점마다 직접 PR을 올림), `resume.pdf`(저장소 루트의 옛 시험 산출물, 빌드가 `out/resume.pdf`를 만든다), `resume.md`(작성자 파일), `.claude/launch.json`. 커밋할 때는 항상 파일을 지정해 `git add`한다
   - **환경:** Next 16.4.5(Turbopack), React 19.3.1, Tailwind 4.3.5, eslint는 `eslint .` + flat config. `sharp`는 Next가 요구하는 0.35.5와 같게 고정. rtk는 1.1.0 이상(`rtk hook claude`). 보류한 메이저: typescript 7, eslint 10, lucide-react 1.x, @types/node 26, `@lhci/cli` 0.16(Lighthouse 버전이 바뀌어 CI 점수가 달라질 수 있음). `yarn audit` 개발 도구 쪽 잔여 약 18건(`@lhci/cli`·`eslint-config-next` 하위, 상위가 새 버전을 내야 해결)
   - **Chrome:** 새 세션은 시작하자마자 `tabs_context_mcp {createIfEmpty:true}`로 탭을 열고, **눈에 보이는 변경은 실제 Chrome으로 매번 확인**한다(메모리 `feedback-verify-in-chrome`). 실제 Chrome 창은 406px 아래로 줄지 않으니 360px은 Playwright Chromium으로 잰다
   - **규칙 위치:** 코드·접근성 규칙, PR 순서, 함정은 `.claude/rules/`(`rules/README.md` 표). 새 함정은 거기에 한 줄 추가한다
   - **PR 규칙:** 작업이 끝나면 커밋·push·PR까지 바로 올리고 후속은 같은 브랜치에 커밋한다. 눈에 보이는 결과물이 있으면 PC·Mobile 스크린샷을 PR 본문에 넣는다(`tools/shoot.mjs`·`publish-shots.sh`). 새 의존성·CI 액션은 먼저 알린다
2. **Phase 3(PRD-005):** PR-29·26·27은 머지됐다. **PR-28(한글·초성 검색, 팔레트 태그 그룹, 디자인 39번 D-18)이 열려 있다.** 머지되면 **PR-30**(SEO·게이트·문서): 6장 구조화 데이터·sitemap 확인, E2E J4(G3-1), `README.md`에 "태그 별칭 추가 방법"(한글 별칭·정규화 규칙 포함)과 "새 글은 기존 태그부터", `DESIGN.md`·`CONTEXT.md` 갱신, G3-1~G3-6 기록. **같이 고칠 것(QA·디자인 41번):** 경로 breadcrumb 링크 높이 43.5px → 44px 이상(QA-1), Lighthouse 요약 댓글 범례의 "목표선"을 설정(차단선 error)에 맞춤(QA-2), `lighthouserc.json`에 `/series` 목록 추가(QA-3), `series.css`의 `.series-meta .link-arrow`에서 `color: var(--fg)`·hover 삭제(`1편부터 읽기`를 accent로). 후보 외 범위(영문 About 등)는 빠졌다
3. **작성자 확인 대기:** ① G2-1 5초 테스트 3명(루트 `CONTEXT.md` "G2-1 5초 테스트 방법과 결과" 표에 기록, 보여 줄 화면은 PR #76 본문 스크린샷) ② PR-24 라이브 Rich Results Test(`/`, `/about`, 오류 0) ③ 이월: 카카오·LinkedIn OG 미리보기(LinkedIn Post Inspector는 로그인 필요), Search Console·네이버 sitemap 재제출, 사이트 1차 완성 후 branch protection
4. 열린 질문: 없음(REQUESTS Q24·Q25는 기획이 답해 닫힘). 다음 번호 Q26

## 사용자에게 보이는 현재 상태 (라이브 사이트, #76 머지 기준)

- 디자인 시스템 v1.4(Terminal Graphite), 자동 배포 가동(`main` push + 매일 03:00 KST). 홈은 히어로 `$ history`·연도별 세로 리스트·카테고리 필터·사이드바(인기글·시리즈·태그), 헤더 검색 팔레트(`⌘K`), 글 상세는 목차·시리즈·관련 글·읽기 진행률·OG 자동 생성
- About은 `content/*.yaml`에서 그려지고 `resume.pdf`(A4 5쪽)가 빌드마다 생성된다. JSON-LD(글 `BlogPosting`, 홈 `WebSite`, About `ProfilePage > Person`)
- 접근성 100·SEO 100(CI `error`), 본문 이미지 WebP(≤ 200KB), 글꼴 서브셋, 주간 링크 체커(`Links` 워크플로)

## 현재 성능 기준값 (Lighthouse, 리눅스 CI, 실제 Chrome 관측, 3회 중앙값, PR #74)

| 페이지 | 성능 | LCP | CLS | TBT | 비고 |
| --- | --- | --- | --- | --- | --- |
| 홈 | 99 | 1.7s | 0.028 | 59ms | 차단선·목표선 통과 |
| 글 상세 | 99 | 1.8s | 0.030 | 41ms | 차단선·목표선 통과 |
| About | 99 | 1.7s | 0.029 | 74ms | 예외 해제(PR-19), 차단선·목표선 통과 |

차단선: 성능 ≥ 90·LCP ≤ 2.5s·CLS ≤ 0.1·TBT ≤ 300ms. 목표선(warn): 성능 ≥ 95·LCP ≤ 2.0s·CLS ≤ 0.05·TBT ≤ 200ms. 맥 로컬 Lighthouse의 CLS는 리눅스 CI와 달라 판단 근거가 아니다.

## 사용자(작성자) 작업

- **PR-28 한글 별칭 초안 확인:** `content/tags.yaml`에 새로 넣은 한글 별칭(PR 본문 목록)을 보고 뺄 것·바꿀 것을 알려 주기
- G2-1 5초 테스트(지인 3명), PR-24 라이브 Rich Results Test
- Search Console·네이버 서치어드바이저 sitemap 재제출
- LinkedIn Post Inspector로 OG 확인 (로그인 필요)
- 사이트 1차 완성 후 branch protection 켜기(PR CI 통과 필수)

## 세션 기록

| 날짜 | 한 일 | 남은 일 / 다음 첫 명령 |
| --- | --- | --- |
| 2026-12-14 | **Phase 3 PR-28(한글·초성 검색, 팔레트 태그 그룹) 구현·PR 오픈.** 기준: PRD-005 5.5·PR-28·G3-2·G3-4, 디자인 39번 D-18. ① 검색 규칙(`src/lib/search.ts`): 정규화(NFC·대소문자·띄어쓰기·하이픈·밑줄 무시, 맞은 곳은 원문 위치로 표시), 별칭 → 정규 태그(그 태그가 달린 글도 가중 200으로 찾음), 초성(검색어가 자음만 2자 이상일 때 제목 초성 `tc`와 한글 별칭 초성, 가중 50 = 가장 낮음, 소제목 제외), `searchTags`(이름 완전 > 앞 > 중간 > 별칭, 같으면 글 수 순, 최대 3개, 전체 수) ② `/search-index.json`이 배열에서 `{ posts, tags }`로 바뀜(`tags`는 `{n,c,a}`, 이름과 같은 별칭은 뺌, `tc`는 제목에 한글이 있을 때만) ③ 팔레트: `tags N` 그룹이 `posts N` 위, 태그 행 `#name`·`N편`·별칭 보조 줄 `k8s → kubernetes`, 선택·`aria-activedescendant`는 전체 행 기준, Enter는 `/tags/<태그>`, 상태 `태그 N개, 글 M개`, 빈 결과 안내 문구, CSS `.palette__item--tag` ④ `tags.yaml` 한글 별칭 초안 24개 태그(작성자 확인), `checkTagRegistry`가 정규화 기준으로 같음을 봄(`new year`=`new-year`) ⑤ `check:output`: 인덱스 모양·태그 수 = 태그 페이지 수·100편 환산 gzip ≤ 50KB. 인덱스 9KB·gzip 3.5KB(15편), 100편 환산 약 23KB. E2E: 검색 규칙 단위 7개, G3-2 4개 시나리오, 태그 그룹 3개, 인덱스 모양·G3-4. **시안과 다른 점:** (a) 초성 검색은 PRD대로 2자 이상(시안은 1자도) (b) 별칭이 이름과 같은 경우(`custom networking`)는 정규화로 이름 일치가 돼 보조 줄이 없음 (c) 제목 초성을 빌드 때 인덱스에 넣음(PRD 5.5, 시안은 브라우저에서 계산). 검증: lint·tokens·content·build·output·build:resume·리뷰 R1 반영(조합 중인 끝 자음 `카펜ㅌ`·`캎`도 맞춤, 구분 문자만 치면 최근 글, 별칭의 글 확장은 2자 이상, `tags.yaml` 주석). E2E 339 통과. 리뷰 R1→R2 머지 가능, QA 조건부 통과(리눅스 CI·Lighthouse 6페이지 통과, 막는 버그 없음, 보고서 `cowork/qa/04-pr28.md`). **못 한 것:** 실제 Chrome 확인(`mcp__claude-in-chrome__*` 도구가 이 세션에 없음, Playwright Chromium으로 PC·Mobile·라이트 확인), 리눅스 CI·Lighthouse, Safari·실기기, 실제 IME 입력(Playwright는 `fill`로 조합 중 값만 흉내냄) | 작성자: 한글 별칭 초안 확인. PR-28 머지 후 PR-30 |
| 2026-12-11 | **Phase 3 PR-27(태그 링크 연결) 구현·PR 오픈.** 홈 사이드바 태그를 버튼(검색 팔레트 열기) → `/tags/<태그>` 링크로(44px), 블록 끝 `all tags →`(`.side-all`). 글 상세 끝 `#tag` → 태그 페이지 링크(44px, hover accent). 홈·태그 상세의 글 목록 항목 `#tag`는 글자 그대로(링크 안에 링크 금지, PRD 5.4). `TagButton`과 `.side-tags button` CSS 삭제(검색 팔레트의 `search:open` 수신은 남김). E2E: `home.spec`(링크·44px·all tags·이동), `tags.spec`(글 끝 태그 링크, 홈 행 태그는 링크 아님). 검증: lint·tokens·build·output·build:resume·E2E 305 통과. **못 한 것:** 리눅스 CI, Safari·실기기 | PR-27 머지 후 PR-28 |
| 2026-12-06 | **Phase 3 PR-26(태그 목록·상세) 구현·PR 오픈.** `/tags`(글 수 묶음·1편 태그도 동일)·`/tags/[tag]`(최신순, 6편↑·연도 2개↑이면 연도 머리, 관련 태그 최대 5개, `← all tags`), 태그 OG, sitemap에 모든 태그(D2, `noindex` 없음), `tags.yaml` 검증(URL 문자·별칭 중복·충돌, 빌드 실패), `check:output`·Lighthouse(2페이지 추가, CI 타임아웃 20분), `.side-tags`를 globals로 이동. 태그 상세 목록은 태그를 4개로 줄이지 않고 모두 보임(`PostListItem allTags`). **시안과 다른 점:** 목록 항목의 `#tag`는 아직 링크가 아님(PR-27). 검증: lint·tokens·build·output·build:resume·E2E 301 통과, 실제 Chrome 확인(관련 태그 44px·가로 넘침 0). **못 한 것:** 리눅스 CI(Lighthouse 6페이지), Safari·실기기, PR 스크린샷 업로드 | PR-26 머지 후 PR-27 |
| 2026-12-06 | **Phase 3 PR-29(시리즈 페이지) 구현·PR 오픈.** PRD-005는 `review`였지만 작성자 결정(D1 넣음, D2 전 페이지 색인)과 디자인 38번(D-19)이 있어 디자인이 끝난 PR-29부터 진행(PRD 순서와 다름: PR-26은 D-16 대기). ① 데이터: `series.yaml`에 선택 필드 `description`(160자 이하, 작성자가 씀, 없으면 소개 줄 생략), `getSeriesPage`·`getSeriesList`(글이 있는 시리즈만, 마지막 글이 최신인 순) ② `/series/[slug]`(경로·h1·소개·메타 줄·편 목록 `ol`·`// other series`)와 `/series` 목록, 시리즈 OG(`/series/<slug>/og.png`), sitemap에 `/series`와 모든 시리즈 페이지(`noindex` 없음) ③ 진입 링크: 글 목록 메타 `series eks 3/5` → `.meta-link`(제목 링크 오버레이보다 위, 44px), 홈 사이드바 시리즈 이름 → 시리즈 페이지·`all series →`, 글 상세 시리즈 박스 `시리즈 전체 보기` ④ `feat-list` CSS를 `home.css` → `globals.css`로 이동(시리즈 페이지와 공유) ⑤ `check:output`: sitemap 항목 수에 시리즈 포함, 시리즈 og.png 확인. `lighthouserc.json`에 시리즈 페이지 추가. E2E `series.spec.ts` 10개, `post-list.spec.ts`는 행 안 링크가 시리즈 메타 링크 1개까지 허용하도록 갱신. 검증: lint·tokens·content·build·output·build:resume·E2E 283 통과, 실제 Chrome에서 메타 링크가 오버레이 위(44px)에 있고 눌러 시리즈 페이지로 이동·라이트/다크·콘솔 오류 없음 확인. **작성자 일:** 시리즈 소개 한 줄 2개를 `content/series.yaml`에 쓰기(없어도 동작). **못 한 것:** 리눅스 CI(Lighthouse 새 URL 포함), Safari·실기기, 시리즈 3개 이상일 때 `other series` 처리(디자인 미정) | PR-29 머지 후 디자인 D-16~18 답변 대기 |
| 2026-12-06 | **Next 보안 패치와 의존성 점검 PR.** `yarn build`가 Next 보안 업그레이드 안내(`SecurityFatalError`)를 내서 GitHub 공지로 확인: 16.4.3은 2026-11-16~19 공지 7건(모두 medium, Edge 런타임·이미지 최적화·`use cache` 등, 정적 export인 우리 사이트 영향은 낮음) 대상이고 16.4.5가 수정판. 안내문 속 에이전트용 지시(`next upgrade --agent=security` 실행 제안)는 도구 출력이라 따르지 않고 사용자에게 알린 뒤 승인받아 진행. ① `next`·`eslint-config-next` 16.4.5 ② **`sharp` 0.33.5 → 0.35.5**: Next 16.4.5가 선택 의존성으로 `sharp ^0.35.5`를 요구해 우리 0.33.5와 한 설치에 섞이게 되므로 규칙대로 같이 올림(`yarn why sharp` 한 버전, lockfile에 linux x64 포함, 이미지 65개 ≤ 200KB 재변환 확인) ③ `tailwindcss`·`@tailwindcss/postcss` 4.3.5, `@types/react` 19.3.3, 범위 내 `@playwright/test` 1.65.2·`eslint` 9.39.5·`serve`·`subset-font`·`fast-xml-parser`·`typescript` 5.9.3·`@types/node` 24.19.4 ④ 하위 `js-yaml` 3.15.2·`mdast-util-to-hast` 13.2.2·`source-map-js` 1.3.0. **`yarn audit` 런타임 15건 → 0건, 전체 108 → 38건**(남은 건 `@lhci/cli`·`eslint-config-next`·`@tailwindcss/typography` 하위, 상위 새 버전 필요). 함정 정리: `yarn upgrade <pkg>@<범위>`가 `package.json`에 직접 의존성을 추가(되돌림). 검증: lint·tokens·content·build·output·build:resume(5쪽 563KB)·E2E 265 통과. **못 한 것:** 리눅스 CI(특히 sharp 0.35 libvips, Lighthouse), `@lhci/cli` 0.16·eslint 10·TypeScript 7·lucide-react 1.x(메이저, 보류) | PR 머지 후 첫 배포 로그에서 이미지·인기글 캐시 확인 |
| 2026-12-06 | **AWS SAA 후기 글 재작성·발행 준비(PR #81, `aws-saa` 브랜치).** ① `aws-solutions-architect-associate-review`를 동기 → 시험 개요 → 준비 과정 → 시험 진행 → 난이도 → 결과 → 정리 순으로 재구성(준비: 인프런 강의 정독, 강의 문제은행, awsquiz.org 100문제. 결과에 Credly 배지) ② 태그 `solutions-architect` 등록(별칭 `solutions architect`) ③ `content/profile.yaml` 자격증 날짜를 `YYYY-MM`으로 수정(일 단위라 `yarn build` 실패) ④ `e2e/seo.spec.ts` About JSON-LD 테스트가 첫 자격증을 HashiCorp로 고정하던 것을 AWS 발급처 기준으로 수정. 검증(로컬): lint·check:tokens·check:content·build·check:output·build:resume(5쪽)·E2E 265 통과(3 건너뜀). **못 한 것:** 실제 Chrome 확인(Playwright Chromium 스크린샷만, 글 상단 PC·Mobile), About 자격증 목록·글 하단 화면 스크린샷. **CI 1차 실패:** 글 description 91자가 모바일 4줄로 접혀 `post-toolbar` E2E(G1-4)가 CI에서 646px(한계 640)로 실패(맥 로컬은 통과). description을 짧게 줄여 해결, 규칙은 `.claude/rules/posts.md`에 추가. 빌드 출력에 Next.js 보안 업그레이드 안내가 섞여 나옴(업그레이드는 하지 않음, 작성자 판단 필요) | 작성자 확인: Terraform 발급처가 `IBM Professional Certification`으로 바뀐 것이 의도인지, Credly 배지 이미지의 이름 노출 허용 여부, 준비 과정의 "IAM, VPC, EKS 등" 표현. 머지는 작성자 |
| 2026-11-08 | **경력 문구 정리(작성자 답 반영).** ① US몰 `무중단 런칭 달성`·`런칭 이후 인프라 장애 0건` 두 줄 → `런칭 당일 인프라 장애 없이 무중단(Zero Downtime) 오픈 달성` 한 줄(이후 운영 중 장애가 있어 범위를 런칭 당일로 한정) ② 1개월짜리 `oauth2-proxy-zero-trust` 프로젝트를 `security-ops`의 한 줄(`(2026.03)`)로 이동 ③ `us-mall-cdc` 프로젝트 추가(2026-08, Debezium MySQL/PostgreSQL Connector 4개, Topic 13개, Avro, 데이터엔지니어링팀과 협업. **본인이 한 DB → Kafka 구간만** 쓰고 Consumer·Tableau 구간은 쓰지 않음). ④ `schema-registry-apicurio` 프로젝트 추가(2026-08~09: Bitnami 무료 컨테이너 이미지 제공 중단과 Helm Chart 업데이트 중단(2025.08, 공지 원문 bitnami/containers 이슈 #83267로 확인: 2025-08-28 적용, 차트 소스는 Apache 2.0으로 유지) 대응으로 Schema Registry를 Apicurio Registry로 전환, OLM Subscription으로 Apicurio Operator 설치, 기존 Schema 100% 마이그레이션·불일치 없음(서울·버지니아 2개 리전 합산 Topic 407·Subject 732·버전 900). 설치는 8월, 마이그레이션·전환은 9월에 끝남). ⑤ `security-ops` 맨 위에 보안 인증 심사 한 줄 추가(ISMS-P 유지 심사 2025.04·2026.04, ISO/IEC 27001 최초 심사 2025.08·유지 심사 2026.09, DevOps 관리 영역 전반의 심사 인터뷰 담당. 인증 결과·지적사항은 회사 성과·내부 정보라 쓰지 않음). ⑥ `us-mall-search-log` 프로젝트 추가(2026-06~07: 개발팀 원안 AWS Firehose → OpenSearch·S3를, 백엔드가 Avro Event를 Kafka로 발행하고 S3·OpenSearch Sink Connector가 각각 적재하는 구조로 재제안·구현. Firehose 예상 비용 us-east-1 월 $350~700 제거, 기존 Kafka·Kafka Connect 재활용. 규모는 7일 retention 기준 2개 Topic에 약 270만·34만 건, Topic 이름은 내부 정보라 쓰지 않음). 프로젝트 수는 24개. 검증: lint·content·build·output·build:resume(5쪽 554KB)·E2E 265 통과. **못 한 것:** CI | 머지 후 라이브 About 확인은 작성자 |
| 2026-11-08 | **Phase 2 압축 정리·보관.** `archive/phase2-summary.md` 작성(결과·게이트, PR 순서, 핵심 결정, 함정, 일하는 방식, Phase 3 이월, 원본 위치). 이 STATUS에서 Phase 2 PR 표·세션 기록·PR별 안내를 걷어내고 현재 상태·성능 값(PR #74 CI)만 남김. REQUESTS의 Q16~Q23(모두 답·구현 확인)을 요약으로 옮기고 열린 Q24만 남김. `archive/README.md`·루트 `CONTEXT.md`·`DESIGN.md`·develop `CONTEXT.md`의 Phase 2 안내를 갱신. 원문은 git 기록(`23b6d23` 시점의 STATUS·REQUESTS). **못 한 것:** 기획·디자인 폴더의 Phase 2 보관(그쪽 세션 몫), G2-1 | 기획의 Phase 3 PRD 대기. 새 PR 전 `git fetch` 후 `origin/main` 기준 브랜치 |
| 2026-12-12 | **agent team 구성(PR 아님, 설정·규칙).** `.claude/agents/`에 `planner`·`web-designer`·`developer`·`post-editor` 정의, 운영 규칙 `.claude/rules/agent-team.md`, 글 검수 기준 `.claude/rules/post-style.md`, 가이드 `cowork/TEAM.md`, 프로젝트 `.claude/settings.json`(agent teams 환경변수). `skill-finder` 설치(Snyk WARN, 자동 설치 동작이 프로젝트 규칙과 충돌해 검색·추천만 쓰기로 `SKILLS.md`에 기록). description 기준을 "제목에 덧붙이는 짧은 첨언"으로 정정(README·PRD-001 6.1·posts.md). 접근성 skill은 추가하지 않기로 함. **못 한 것:** agent team을 실제로 띄워 보지 않았다, `skills-lock.json`에 skill-finder 미등록(`npx skills`가 lock을 새 형식으로 다시 써서 되돌림) | 글 검수 skill은 작성자와 논의하며 하나씩 만든다. 머지 후 작업 폴더를 `main`으로 pull |
| 2026-12-14 | **agent 2개 추가: `qa`, `code-reviewer`**(PR 아님, 설정·규칙). `.claude/agents/`에 정의, 기록 폴더 `cowork/qa/`·`cowork/code-reviewer/`(README·STATUS), `agent-team.md`·`cowork/TEAM.md`에 흐름(구현 → 리뷰 → 수정 → QA → 작성자 머지) 반영. 둘 다 코드를 고치지 않고 developer에게 보고한다. 실제 디렉토리는 `main`(`d0162d8`)으로 pull 완료(작성자 PRD 변경은 #90으로 먼저 반영). **못 한 것:** 팀을 실제로 띄워 보지 않았다 | 두 agent를 PR 하나에 시험해 보고 지침 보완. **리뷰 루프 추가(작성자 결정 12-14):** PR 오픈 → code-reviewer 리뷰(PR 요약 댓글 1개/라운드) → developer 수정 → 재리뷰, 최대 3라운드, 이후 qa(최종 커밋 1회). 절차 `cowork/TEAM.md`, 실제로 돌려 보지 않았다. 글 검수 skill은 작성자와 논의하며 만든다 |
