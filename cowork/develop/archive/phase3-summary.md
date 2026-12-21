# Phase 3 탐색·확장 (PRD-005) 개발 요약

_기간 2026-12-06 ~ 12-21 · PR #85 ~ #98 · 기획 PRD-005 · 최종 기준 커밋 `2fd2a8b`(PR-30 머지)_

이 문서는 Phase 3 개발 기록의 **핵심만** 모은 보관본이다. 세부는 각 PR 본문과 git 기록(8장)에 있다. 규칙·함정은 `../CONTEXT.md`와 `.claude/rules/`. 새 세션은 이 문서를 읽지 않아도 된다.

## 1. 결과

G3-1~G3-5는 통과했다(G3-5의 링크 체커는 이월). **G3-6은 배포 후 작성자 몫**이다. 근거는 루트 `CONTEXT.md` "Phase 3 게이트 기록".

| 게이트 | 결과 |
| --- | --- |
| G3-1 J4 (글 끝 태그·사이드바 태그 → 태그 페이지, 글 메타 `series …`·`all series →` → 시리즈 페이지) | 통과(`e2e/j4.spec.ts` ①~④) |
| G3-2 검색 (`카펜터`·`k8s`+Enter·`custom networking`·`ㅎㄱ`(후기 글 모두)·`ㅋㅍㅌ`) | 통과(`search.spec.ts`, 규칙 단위 테스트 포함) |
| G3-3 Lighthouse 4페이지 | 통과(리눅스 CI `9da2841`). 새 페이지 성능 99·접근성·SEO 100·LCP 1.6s·CLS ≤ 0.014·TBT ≤ 48ms |
| G3-4 인덱스 gzip 50KB(100편 환산)·첫 결과 100ms | 통과. 15편 9KB·gzip 3.5KB, 100편 환산 약 23KB(`check:output`·E2E), 검색 수 ms |
| G3-5 sitemap·링크 | **빌드 검사 통과, 링크 체커는 이월.** 태그 30·시리즈 2 페이지가 sitemap·og.png에 있고 `noindex` 없음, 없는 태그 404, QA 크롤 내부 링크 64개 깨짐 0. 사이트 안 링크는 `Links` 워크플로(주 1회) 몫 |
| G3-6 GoatCounter 조회 | **작성자 확인 대기** |

**검수:** PR-28(#94)·PR-30(#98) 모두 리뷰 2라운드에서 "머지 가능", QA는 조건부 통과(차단·주요 버그 없음). E2E 265 → 365건(3 skip). 리눅스 CI 최종 Lighthouse 7페이지: 성능 98~99, 접근성·SEO 100, LCP ≤ 1.8s, CLS ≤ 0.030, TBT ≤ 87ms.

## 2. 만든 것 (PR 순서)

| PR | 내용 |
| --- | --- |
| #85 PR-29 | 시리즈 페이지 `/series/[slug]`·목록 `/series`(편 목록은 시리즈 순서 `ol`), 시리즈 OG, `series.yaml`의 선택 필드 `description`, 글 메타 `series eks 3/5` 링크(`.meta-link`, 44px), 사이드바 `all series →`, 시리즈 박스 `시리즈 전체 보기` |
| #86 PR-26 | `/tags`(글 수 묶음)·`/tags/[tag]`(최신순, 관련 태그 최대 5개), 태그 OG, sitemap에 모든 태그, `tags.yaml` 검증(URL 문자·별칭 충돌, 빌드 실패) |
| #88 PR-27 | 사이드바 태그를 팔레트 버튼에서 `/tags/<태그>` 링크로(44px, `all tags →`), 글 상세 끝 `#tag` 링크. 글 목록 항목의 `#tag`는 글자 그대로(링크 안에 링크 금지) |
| #94 PR-28 | 검색 규칙(`src/lib/search.ts`): 정규화·별칭 → 정규 태그·초성. `/search-index.json`이 배열에서 `{ posts, tags }`로(제목 초성 `tc`). 팔레트 `tags N` 그룹(최대 3개)과 별칭 보조 줄 `k8s → kubernetes`. 한글 별칭 초안 24개 태그 |
| #98 PR-30 | `CollectionPage` + `BreadcrumbList` JSON-LD(상세는 글 `ItemList`), J4 E2E, README "태그 별칭 추가 방법"·DESIGN·CONTEXT 게이트 기록. QA·디자인 41번·리뷰어 후속(경로 링크 44px, Lighthouse 범례, `/series` Lighthouse 대상, `ul > li > a`, 시리즈 slug 검사 등) |
| #82·#81 | 곁가지: Next 16.4.5 보안 패치·의존성 점검(`yarn audit` 런타임 15 → 0), AWS SAA 후기 글 |
| #89·#91·#101 | agent team(`planner`·`web-designer`·`developer`·`post-editor`, `qa`·`code-reviewer`)과 리뷰 루프, push·PR 전 검수 게이트(`cowork/TEAM.md`) |

순서는 PRD와 달랐다. 디자인 38번이 먼저 나와 **PR-29를 PR-26보다 먼저** 했고, 39번 뒤 26 → 27 → 28 → 30.

## 3. 핵심 결정 (기획·디자인·작성자)

- **D1 시리즈 페이지를 넣는다**(`/series` 목록·글 메타 링크 포함, 작성자 2026-12-06). 헤더 메뉴·팔레트에는 시리즈를 넣지 않는다
- **D2 모든 태그·시리즈 페이지를 색인한다**(1편 태그도 `noindex` 없음). "크롤링됨 - 색인 안 됨"이 늘면 다시 검토
- **별칭은 검색에서만:** 글 frontmatter는 정규 태그만, 별칭 주소는 없다. "같다"는 대소문자·띄어쓰기·하이픈·밑줄을 무시하고 본다(`new year` = `new-year`)
- **초성 검색:** 자음만 2자 이상, 제목과 한글 별칭만, 소제목 제외, 가중 최하. 별칭이 맞은 태그의 글도 `posts`에 넣되 검색어 2자 이상일 때만
- **PR-28이 시안과 다른 4곳은 모두 구현 유지**(디자인 41번이 시안·39번을 고침): 초성 2자 이상, 빌드 때 `tc`, 이름과 정규화로 같은 별칭은 보조 줄 없음, 별칭 태그의 글도 `posts`에 포함
- **디자인 41번:** 글 상세 시리즈 박스는 접힌 상태가 한 줄이라 `시리즈 전체 보기`는 펼쳤을 때만 보인다(구현이 맞다). 관련 태그 숫자는 그 태그의 전체 글 수
- **받침 없는 끝 음절(`카페` → `카펜터`)은 맞추지 않는다**(R2-1 하지 않음): 열린 음절을 모두 맞추면 `가`가 간·갈·감에 다 맞아 너무 느슨하고 다음 글자에서 바로 복구된다. QA도 동의(QA-4)
- 태그 이름·시리즈 slug는 소문자 영문·숫자·하이픈(URL). 글 수는 draft를 뺀 공개 글 기준

## 4. 겪은 함정 (재발 방지, 상세는 `.claude/rules/`와 PR 본문)

- **한글 IME 조합 중 값:** 입력란 값이 `카펜ㅌ`·`캎`처럼 자모로 끝나 한 글자 걸러 "결과 없음"이 낭독됐다(리뷰 R1-1). 끝 자음을 다음 음절의 초성으로도 맞춘다(`findMatch`). E2E는 `keyboard.type`이 IME를 거치지 않으므로 `fill`로 값을 넣는다
- **Lighthouse 요약 범례:** `assertMatrix`를 `[0]`=차단선·`[1]`=목표선으로 읽어 성능·CLS·TBT가 "목표선"으로 적혔다(QA-2). 순서가 아니라 level(error·warn)로 모은다. 요약 댓글은 실행마다 덮어쓰므로 게이트 기록에는 측정 커밋을 적는다
- **시안 CSS와 구현 CSS 차이:** 시안 `.link-arrow`는 기본이 accent인데 구현에는 그 규칙이 없어 `color: var(--fg)`만 지우면 mute가 된다 → accent를 직접 지정
- **E2E가 콘텐츠 수치에 묶임:** `2개의 시리즈 · 글 8편`·특정 태그를 박으면 글만 써도 CI가 깨진다(B-4, 3 PR 반복). 새 E2E는 화면·`series.yaml`·인덱스에서 기대값을 읽었다. **규칙 한 줄(`e2e.md`)은 작성자 결정 대기**
- **같은 정의를 두 곳에서 계산:** 홈 사이드바 태그를 `getTagList`와 따로 센 탓에 dev에서 draft 전용 태그가 404 링크였다(B-6). **항상 통과하는 테스트**도 있었다(B-3: 소개 줄이 없으면 단정이 없음)
- **게이트 기록:** 자리표시자 `G3_3_RESULT`가 커밋됐고, 링크 체커를 안 돌린 G3-5를 "통과"로 적었다(R1-1·R1-2). CI 값을 채운 뒤 커밋하고 안 한 확인은 "이월"로 적는다
- **worktree의 `.git` 포인터·tracked 파일·`node_modules` 일부가 사라짐**(원인 불명, 리뷰어 worktree도 같음): `.git` 파일 재생성, `git restore .`, `yarn install --frozen-lockfile`로 복구

## 5. 일하는 방식에서 굳어진 것

- **리뷰 루프:** PR을 열면 `code-reviewer`가 지적(R1-1…)을 내고 `수정`/`반박`/`작성자 판단 필요`로 답해 재리뷰(최대 3라운드), "머지 가능" 뒤 `qa`가 최종 커밋을 검증한다. 안 하기로 한 제안도 이유를 남긴다. PR-30 머지 뒤 두 agent가 같은 SHA를 approve해야 push·PR 하는 게이트가 도입됐다(#101)
- **기준선 리뷰:** 머지된 #85·#86·#88을 사후 리뷰해 제안 6건(B-1~B-6)을 얻었고 B-2·B-3·B-5·B-6은 PR-30에 넣었다. B-1은 디자인이 닫았다
- 화면이 바뀌는 PR은 PC·Mobile 스크린샷. 실제 Chrome 도구가 없으면 PR 본문에 "못 했다"고 적는다(이번 단계 내내 해당)
- 후속은 한 PR에 묶되, 작성자 결정이 필요한 것(B-4)과 다른 PRD(AdSense)는 넣지 않는다

## 6. 못 한 것

- **G3-6**(GoatCounter 조회)과 **라이브 Rich Results Test**(`/tags/kubernetes`·`/series/eks-from-scratch`)는 배포 후 작성자가 한다
- **G3-5 링크 체커**는 `Links` 워크플로로 이월. 이번에는 `check:output`·E2E·QA 크롤로만 확인
- **한글 별칭 초안**(`content/tags.yaml`, #94 본문 목록)은 작성자 확인 기록이 아직 없다. 시리즈 소개 `description` 2개도 작성 전(선택)
- **실제 Chrome·실제 IME:** Playwright Chromium으로만 확인했고 한글 조합은 `fill`로 흉내 냈다. Safari·Firefox·실기기, 스크린 리더 낭독도 못 했다
- 시리즈 3개 이상일 때 `other series` 처리는 디자인 미정(지금 2개)

## 7. 다음으로 넘기는 것

- **PRD-006 AdSense:** 디자인 40번(광고 자리·`/privacy`, #95)이 확정되고 PRD가 `approved`일 때 PR-AD1 → AD2 → AD3. 광고 라벨·`/privacy` 문안은 작성자 확인 대기
- **작성자:** G3-6·Rich Results Test, 한글 별칭 확인, B-4 규칙 결정, **branch protection 시점**(기획 추천은 PR-30 머지 직후), 이월(G2-1 5초 테스트, PR-24 Rich Results Test, OG 미리보기, sitemap 재제출)
- **보류:** About TBT 210ms(목표선 ⚠️, 차단선 통과, 한 번 관측), 메이저 의존성(typescript 7, eslint 10, lucide-react 1.x, @types/node 26, `@lhci/cli` 0.16)

## 8. 원본 위치

| 무엇 | 어디 |
| --- | --- |
| 일하는 방식·함정 | `../CONTEXT.md`, `.claude/rules/`, `cowork/TEAM.md` |
| PR별 동작·세션 기록 | 각 PR 본문(#85, #86, #88, #94, #98), `archive/session-log-2026-11-to-12.md`(12-14까지의 Phase 3 행), `git log -p -- cowork/develop/STATUS.md` |
| 게이트 근거 | 저장소 루트 `CONTEXT.md` "Phase 3 게이트 기록" |
| 리뷰·QA | `cowork/code-reviewer/STATUS.md`, `cowork/qa/`(01 머지분, 04 PR-28, 05 PR-30) |
| 기획 | `cowork/prd/005_discovery_search-and-tags.md` |
| 디자인 | `cowork/design/`(38 시리즈, 39 태그·검색, 40 광고·privacy, 41 구현 검토) |
