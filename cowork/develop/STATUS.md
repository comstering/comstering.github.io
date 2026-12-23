# 개발 진행 현황

_최종 갱신: 2026-12-21 · 기준 커밋 `2fd2a8b`(main, #98 머지) · Phase 3 개발 완료, 다음 PRD-006(AdSense)_

이 문서는 **지금 진행 중인 Phase의 상태와 다음 작업**만 담는다. 끝난 Phase는 [archive](./archive/README.md)에 요약돼 있다(Phase 0 안정화, Phase 1 읽기 경험, Phase 2 포트폴리오, Phase 3 탐색·확장).

## 한눈에 보기

| 단계 | 상태 |
| --- | --- |
| Phase 0 안정화 (PRD-002) | 완료. [요약](./archive/phase0-summary.md) |
| Phase 1 읽기 경험 (PRD-003) | 완료. [요약](./archive/phase1-summary.md) |
| Phase 2 포트폴리오 (PRD-004) | **개발 완료(PR-18~25, #60~#76).** [요약](./archive/phase2-summary.md). 게이트 G2-2~G2-8 통과, **G2-1(5초 테스트)은 작성자 몫으로 대기** |
| Phase 3 탐색·확장 (PRD-005) | **개발 완료(PR-26~30, #85~#98).** [요약](./archive/phase3-summary.md). PR-29(시리즈) ✅ #85, PR-26(태그 목록·상세) ✅ #86, PR-27(태그 링크 연결) ✅ #88. PR-28(한글·초성 검색, 팔레트 태그 그룹) ✅ #94(리뷰 2라운드·QA 조건부 통과). PR-30(SEO·게이트·문서) ✅ #98(리뷰 2라운드·QA 조건부 통과). 게이트 G3-1~G3-6 기록은 루트 `CONTEXT.md`(G3-6은 배포 후 작성자 확인). 다음은 PRD-006(AdSense, 권장 PR-AD1 → AD2 → AD3, 작성자 확인 대기) |
| PRD-006 AdSense (`approved`) | **PR-AD1(`/privacy`) #108**(작성자 머지 대기). **PR-AD2(`AdSlot`) 검수 중**(브랜치 `feat/pr-ad2-adslot`): 광고 자리·지연 로드·unfilled·`ads` 스위치·dev 점선 자리·라이브 빌드 E2E. **작성자 결정(12-23): 한 PR로 합침** — `AdSlot` + `/privacy` 유럽 동의 문장·시행일 + `deploy.yaml` `NEXT_PUBLIC_ADS_LIVE: "1"`(머지·배포 = 광고 노출, REQUESTS Q27 closed). 다음 PR-AD3(라이브 측정·문서) |
| 지금 막힌 것 | 없음. 작성자가 확인할 것: `content/tags.yaml` 한글 별칭 초안(#94 본문 목록, 머지는 됐고 확인 기록은 아직 없다), 광고 라벨·`/privacy` 문안(PRD README "작성자 확인 대기"), 아래 "사용자(작성자) 작업" |

## 다음 작업 (새 세션은 여기서 시작)

1. `git fetch` 후 `origin/main` 기준으로 새 브랜치를 만들고(`git checkout -b <브랜치> origin/main`), `gh pr list`로 열린 PR을 본다. `git stash -u` 금지.
   - **로컬 미커밋 파일을 구분한다.** 커밋하지 않는다: 기획·디자인 세션 파일(`cowork/prd/*`, `cowork/design/*`, 그 세션이 넘기는 시점마다 직접 PR을 올림), `resume.pdf`(저장소 루트의 옛 시험 산출물, 빌드가 `out/resume.pdf`를 만든다), `resume.md`(작성자 파일), `.claude/launch.json`. 커밋할 때는 항상 파일을 지정해 `git add`한다
   - **환경:** Next 16.4.5(Turbopack), React 19.3.1, Tailwind 4.3.5, eslint는 `eslint .` + flat config. `sharp`는 Next가 요구하는 0.35.5와 같게 고정. rtk는 1.1.0 이상(`rtk hook claude`). 보류한 메이저: typescript 7, eslint 10, lucide-react 1.x, @types/node 26, `@lhci/cli` 0.16(Lighthouse 버전이 바뀌어 CI 점수가 달라질 수 있음). `yarn audit` 개발 도구 쪽 잔여 약 18건(`@lhci/cli`·`eslint-config-next` 하위, 상위가 새 버전을 내야 해결)
   - **Chrome:** 새 세션은 시작하자마자 `tabs_context_mcp {createIfEmpty:true}`로 탭을 열고, **눈에 보이는 변경은 실제 Chrome으로 매번 확인**한다(메모리 `feedback-verify-in-chrome`). 실제 Chrome 창은 406px 아래로 줄지 않으니 360px은 Playwright Chromium으로 잰다
   - **규칙 위치:** 코드·접근성 규칙, PR 순서, 함정은 `.claude/rules/`(`rules/README.md` 표). 새 함정은 거기에 한 줄 추가한다
   - **PR 규칙:** 작업이 끝나면 커밋·push·PR까지 바로 올리고 후속은 같은 브랜치에 커밋한다. 눈에 보이는 결과물이 있으면 PC·Mobile 스크린샷을 PR 본문에 넣는다(`tools/shoot.mjs`·`publish-shots.sh`). 새 의존성·CI 액션은 먼저 알린다
2. **Phase 3(PRD-005):** PR-29·26·27·28은 머지됐다. **PR-30(SEO·게이트·문서)도 #98로 머지돼 Phase 3 개발이 끝났다.** 다음은 PRD-006(AdSense, 디자인 40번 확정 후 PR-AD1). **PR 전 검수 게이트가 새로 적용된다**(`code-reviewer`·`qa`가 같은 SHA에 approve해야 push·PR, [agent-team.md](../../.claude/rules/agent-team.md), PR #101). Phase 3 요약은 [archive/phase3-summary.md](./archive/phase3-summary.md)에 있다. 이월·확인 대기: **G3-6**(태그·시리즈 조회수 GoatCounter 확인, 배포 후 작성자), **G3-5는 빌드 검사 통과, 링크 체커는 이월**(`Links` 워크플로, 주 1회로 사이트 안 태그·시리즈 링크 확인), 리뷰어 B-4(E2E 기대값을 콘텐츠 수치에 묶지 않는 규칙 한 줄, 작성자 결정 대기), **글꼴 폴백 스택 토큰 분리**(리뷰어 R1-1: `--font-sans`의 폴백 부분을 `--font-sans-fallback`으로 빼 `.doc`과 공유, 급하지 않음)
3. **작성자 확인 대기:** ① G2-1 5초 테스트 3명(루트 `CONTEXT.md` "G2-1 5초 테스트 방법과 결과" 표에 기록, 보여 줄 화면은 PR #76 본문 스크린샷) ② PR-24 라이브 Rich Results Test(`/`, `/about`, 오류 0) ③ 이월: 카카오·LinkedIn OG 미리보기(LinkedIn Post Inspector는 로그인 필요), Search Console·네이버 sitemap 재제출, 사이트 1차 완성 후 branch protection
4. 열린 질문: 없음(REQUESTS Q24·Q25는 기획이 답해 닫힘). 다음 번호 Q26

## 사용자에게 보이는 현재 상태 (라이브 사이트, #98 머지 기준)

- 디자인 시스템 v1.4(Terminal Graphite), 자동 배포 가동(`main` push + 매일 03:00 KST). 홈은 히어로 `$ history`·연도별 세로 리스트·카테고리 필터·사이드바(인기글·시리즈·태그), 헤더 검색 팔레트(`⌘K`), 글 상세는 목차·시리즈·관련 글·읽기 진행률·OG 자동 생성
- About은 `content/*.yaml`에서 그려지고 `resume.pdf`(A4 5쪽)가 빌드마다 생성된다. JSON-LD(글 `BlogPosting`, 홈 `WebSite`, About `ProfilePage > Person`)
- Phase 3: 태그 목록·상세(`/tags`, `/tags/[tag]`)와 시리즈 목록·상세(`/series`, `/series/[slug]`), 홈 사이드바·글 상세의 태그·시리즈 링크, 한글·초성 검색과 팔레트 `tags` 그룹, 태그·시리즈 `CollectionPage`/`BreadcrumbList` 구조화 데이터, 모든 태그·시리즈 페이지 sitemap 포함(`noindex` 없음)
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
| 2026-12-23 | **PRD-006 PR-AD2(`AdSlot`) 구현, 검수 요청.** `src/lib/ads.ts`(모드: `NEXT_PUBLIC_ADS_LIVE` `1` live·`0` off·없음 dev, `shouldRenderAd`), `AdSlot`(서버: dev 점선 자리·off 렌더 없음)·`AdSlotLive`(클라이언트: 자리가 화면 아래 1 화면 안일 때만 스크립트 1회 삽입·`push({})`, unfilled는 화면 아래면 `hidden`·아니면 `ad-slot--empty`), `ad-slot.css`(280px 예약·모바일 화면 끝까지·인쇄 숨김), 글 상세 `footer` 첫 항목, `site.yaml` `ads`(zod, `ads.client` = `public/ads.txt` 검증), 글 frontmatter `ads`. **노출 스위치는 작성자 결정(12-23)으로 같은 PR에 합쳐 `deploy.yaml`이 `"1"`**(끄는 법은 README "광고 끄는 방법"), `/privacy`에 유럽 동의 문장(W4 게시 확인)·시행일 2026-12-23(머지일에 맞춰 확인), deploy에 `check:output` 단계 추가, `check:output`이 `site.yaml` `ads.enabled`도 읽음. `check:output`: 광고 자리·`ins` 개수를 모드별로 검사(JS 청크의 로더 코드는 허용, HTML의 `adsbygoogle.js` 스크립트 태그 0건), `ads.txt` 일치. 라이브 빌드: `yarn build:live`(`next.config.ts` `NEXT_DIST_DIR` → `out-live/`), `check:output:live`, `test:e2e:live`(`playwright.live.config.ts`, 포트 4180, `ads-live.spec.ts`, 스크립트는 route 모의), CI에 라이브 빌드 3단계 추가. E2E: `ads.spec.ts`(AD-1·AD-5·인쇄·모바일), `ads-live.spec.ts`(AD-1 라이브·AD-2·unfilled·CLS), 스키마 테스트. 검증: lint·tokens·content·build·output(dev·live·off 3모드)·build:resume·E2E 405 + live 10 통과. **못 한 것:** 실제 광고 로드(정책상 안 함), 실제 Chrome, **라이브 광고의 CLS·성능은 배포 뒤 PR-AD3에서**, CI 리눅스(Lighthouse는 dev 점선 자리 기준) | 검수 통과 후 PR. 작성자: Q27(노출 분리) 결정, #108 머지 후 W4(동의 메시지) |
| 2026-12-21 | **PRD-006 PR-AD1(`/privacy`) 구현, 검수 요청(검수 게이트 첫 적용).** `/privacy`(읽기 폭, `~ / privacy`, h1 `개인정보처리방침`, 시행일 `time`, h2 6개, 외부 링크 4개 `noopener noreferrer`+sr-only), 푸터 링크 줄 끝 `privacy`와 nav 이름 `외부 링크`→`사이트 링크`(옛 이름은 `e2e/`·`src/`에서 aria 이름으로 쓰이지 않음 확인), sitemap `/privacy`(`PRIVACY_EFFECTIVE_DATE`), `check:output`(sitemap 항목 수·`noindex` 없음), `lighthouserc.json`에 `/privacy.html`, E2E `privacy.spec.ts`. 문안은 PRD-006 9.2 최종본(2026-12-21): **1번 끝의 유럽 동의 메시지 문장은 W4(콘솔 동의 메시지 켜기) 미확인이라 뺐다**(켠 뒤 한 줄 PR), 기획 메모·`(PR-AD1 배포일)`은 화면에 없다(E2E가 막음). 시행일은 `2026-12-21`로 넣었고 **머지일이 다르면 `src/lib/site.ts`의 `PRIVACY_EFFECTIVE_DATE`를 맞춘다**. 외부 링크 4개 HTTP 200 확인(`adssettings.google.com`은 쿠키 없는 curl이라 Google 안내 페이지로 이동, 브라우저 화면은 못 봄). **못 한 것:** 실제 Chrome(도구 없음), CI Lighthouse(AD-4 접근성·SEO 100 근거는 PR 뒤 CI 댓글로 "CI 확인 대기"), W4 | 검수 통과 후 PR(#108). **PR 뒤 리눅스 CI Lighthouse에서 `/privacy` CLS 0.1123(차단선 0.1 초과)로 실패**: 원인은 글꼴 교체(`Web font loaded`)로 `.doc` 문단 줄 수가 달라지는 것(아티팩트 `layout-shifts`·썸네일). 맥 로컬 0이라 검수·로컬에서 안 잡힘. 수정: 문서 본문만 `font-display: optional`인 `@font-face`("Pretendard Doc", `privacy.css`), E2E·`css.md` 기록. **작성자가 예외를 허용했다(2026-12-22, REQUESTS Q26 closed)**: `/privacy` 본문만 `optional`, `/privacy`에만 preload는 하지 않음. 수정 뒤 CI(`daaca93`, 리눅스) `/privacy` **CLS 0.000**·성능 98·접근성 100·SEO 100·LCP 1.7s·TBT 93ms, 7→8페이지 모두 차단선 통과(About TBT 200ms는 목표선 ⚠️ 경계). 5d8a150(CSS)은 `qa` 승인 전에 push됐고 사후 확인(조건부 통과)을 받음. DESIGN.md 7장 "글꼴 폴백"에 예외 문구 반영(디자이너 최종 문구, 디자인 40번 부록 A). **후속(승인 뒤 정리):** 리뷰어 R1-1 폴백 스택을 `--font-sans-fallback` 토큰으로 `.doc`과 공유, qa QA-5(`/privacy` preload, 작성자가 안 하기로 함). 디자이너 제안(급하지 않음): CI에서 `CSS.getPlatformFontsForNode`로 폴백 글꼴을 확인해 전역 `size-adjust` 보정이 맞는지 검증. 작성자: 콘솔 동의 메시지 켜기(W4) 뒤 동의 문장 한 줄 PR |
| 2026-12-21 | **Phase 3 개발 요약 보관.** `archive/phase3-summary.md` 작성(결과·게이트, PR 순서, 핵심 결정, 함정, 일하는 방식, 못 한 것, 다음으로 넘기는 것, 원본 위치), `archive/README.md` 표에 Phase 3 행(2026-12-06 ~ 12-21, #85 ~ #98), "다음 작업"의 요약 할 일 정리. **못 한 것:** G3-6, G3-5 링크 체커, 라이브 Rich Results Test, 한글 별칭 확인(요약 6장에 그대로) | 다음 PRD-006 PR-AD1(디자인 40번 확정 후) |
| 2026-12-21 | **Phase 3 PR-30(SEO·게이트·문서) 구현·PR 오픈.** ① 구조화 데이터(PRD-005 6장): `/tags`·`/series`·`/tags/[tag]`·`/series/[slug]`에 `CollectionPage` + `BreadcrumbList`(`@graph`), 상세는 글 `ItemList`(시리즈는 시리즈 순서, 태그는 최신순) ② E2E J4(`e2e/j4.spec.ts`, G3-1 ①~④), 구조화 데이터 E2E(`seo.spec.ts`) ③ 문서: `README.md`에 "태그 별칭 추가 방법"(한글 별칭·정규화·초성)과 "새 글은 기존 태그부터", `DESIGN.md`(팔레트 태그 그룹·한글·초성, 태그·시리즈 SEO, Phase 3 행), 루트 `CONTEXT.md`(Phase 3 게이트 기록) ④ QA·디자인 41번 후속: 경로 링크 44px(QA-1, `PostPath`), Lighthouse 요약 범례를 error/warn 수준으로 읽음(QA-2, `scripts/lighthouse-summary.mjs`), `/series`를 Lighthouse 대상에 추가(QA-3), `1편부터 읽기` accent(V3), `/tags` 묶음 `ul > li > a`(V7), 팔레트 자음 한 글자 빈 결과 문구(②), 360px 팔레트 태그 행 `N편` 오른쪽(③) ⑤ 리뷰어 B-2(시리즈 slug 문자 검사, `schema.ts`)·B-3(소개 줄 E2E가 항상 통과하던 것)·B-5(사이드바 태그 이름 추출)·B-6(홈 사이드바 태그를 `getTagList`로 합침). B-1은 디자인이 닫음, B-4(E2E 규칙)는 작성자 결정 대기라 넣지 않음. 검증: lint·tokens·content·build·output·build:resume·E2E 365 통과(3 건너뜀), 리뷰 2라운드 머지 가능·QA 조건부 통과(`cowork/qa/05-pr30.md`), 리눅스 CI Quality 통과(최종 `9da2841`: Lighthouse 7페이지 성능 98~99, 새 페이지 4개 성능 99·LCP 1.6s·TBT ≤ 48ms, 요약 댓글 범례가 차단선·목표선을 설정대로 읽음 확인). **못 한 것:** 실제 Chrome 확인(도구 없음, Playwright Chromium으로 PC·Mobile 확인), 라이브 Rich Results Test(배포 후 작성자), G3-5 링크 체커(이월), G3-6 | 작성자: PR 머지 후 라이브에서 `/tags/kubernetes`·`/series/eks-from-scratch` Rich Results Test, GoatCounter 조회 확인(G3-6). 다음 PRD-006 PR-AD1(디자인 40번 확정 후) |
| 2026-12-14 | **Phase 3 PR-28(한글·초성 검색, 팔레트 태그 그룹) 구현·PR 오픈.** 기준: PRD-005 5.5·PR-28·G3-2·G3-4, 디자인 39번 D-18. ① 검색 규칙(`src/lib/search.ts`): 정규화(NFC·대소문자·띄어쓰기·하이픈·밑줄 무시, 맞은 곳은 원문 위치로 표시), 별칭 → 정규 태그(그 태그가 달린 글도 가중 200으로 찾음), 초성(검색어가 자음만 2자 이상일 때 제목 초성 `tc`와 한글 별칭 초성, 가중 50 = 가장 낮음, 소제목 제외), `searchTags`(이름 완전 > 앞 > 중간 > 별칭, 같으면 글 수 순, 최대 3개, 전체 수) ② `/search-index.json`이 배열에서 `{ posts, tags }`로 바뀜(`tags`는 `{n,c,a}`, 이름과 같은 별칭은 뺌, `tc`는 제목에 한글이 있을 때만) ③ 팔레트: `tags N` 그룹이 `posts N` 위, 태그 행 `#name`·`N편`·별칭 보조 줄 `k8s → kubernetes`, 선택·`aria-activedescendant`는 전체 행 기준, Enter는 `/tags/<태그>`, 상태 `태그 N개, 글 M개`, 빈 결과 안내 문구, CSS `.palette__item--tag` ④ `tags.yaml` 한글 별칭 초안 24개 태그(작성자 확인), `checkTagRegistry`가 정규화 기준으로 같음을 봄(`new year`=`new-year`) ⑤ `check:output`: 인덱스 모양·태그 수 = 태그 페이지 수·100편 환산 gzip ≤ 50KB. 인덱스 9KB·gzip 3.5KB(15편), 100편 환산 약 23KB. E2E: 검색 규칙 단위 7개, G3-2 4개 시나리오, 태그 그룹 3개, 인덱스 모양·G3-4. **시안과 다른 점:** (a) 초성 검색은 PRD대로 2자 이상(시안은 1자도) (b) 별칭이 이름과 같은 경우(`custom networking`)는 정규화로 이름 일치가 돼 보조 줄이 없음 (c) 제목 초성을 빌드 때 인덱스에 넣음(PRD 5.5, 시안은 브라우저에서 계산). 검증: lint·tokens·content·build·output·build:resume·리뷰 R1 반영(조합 중인 끝 자음 `카펜ㅌ`·`캎`도 맞춤, 구분 문자만 치면 최근 글, 별칭의 글 확장은 2자 이상, `tags.yaml` 주석). E2E 339 통과. 리뷰 R1→R2 머지 가능, QA 조건부 통과(리눅스 CI·Lighthouse 6페이지 통과, 막는 버그 없음, 보고서 `cowork/qa/04-pr28.md`). **못 한 것:** 실제 Chrome 확인(`mcp__claude-in-chrome__*` 도구가 이 세션에 없음, Playwright Chromium으로 PC·Mobile·라이트 확인), 리눅스 CI·Lighthouse, Safari·실기기, 실제 IME 입력(Playwright는 `fill`로 조합 중 값만 흉내냄) | 작성자: 한글 별칭 초안 확인. PR-28 머지 후 PR-30 |
| 2026-12-15 | **첫 agent team 실행 결과(5명: planner·web-designer·developer·qa·code-reviewer 역할).** #92~#96 머지, PR-28(#94)은 리뷰 루프 **2라운드**(R1 중요 1건 = 한글 조합 중 `카펜ㅌ` 결과 없음 → 수정, R2 머지 가능)·QA 조건부 통과·리눅스 CI Lighthouse 98~99/100/100. 위 "다음 작업"에 PR-30 같이 고칠 것을 반영. **못 한 것:** 실제 Chrome·실제 한글 IME·Safari·실기기 확인(세션에 Chrome 도구 없음, Playwright Chromium으로 대신) | PR-30 착수. 한글 별칭·광고 라벨·`/privacy` 문안은 작성자 확인 |
