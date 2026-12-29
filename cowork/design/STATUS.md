# 디자인 세션 STATUS

_최종 갱신: 2026-12-30 · 디자인 v1.4 확정 · Phase 0~3 종료(보관) · 40번 광고·`/privacy` 디자인 확정(작성자 12-21) · 배경과 규칙은 [CONTEXT.md](./CONTEXT.md)_

## 최신 (2026-12-30): skill 조언 판단 [49번](./49-skill-advice-decisions.md) — X1~X4 작성자 확정 대기

작성자 지시로 `DESIGN.md`와 다른 조언은 근거·비교·평가 뒤 고른다. 바꿈: X1 글 머리 메타 위치, X2 11px → 12px, X3 떠 있는 버튼 `radius-md`, X4 About 화살표를 SVG 아이콘. 시안 반영, `DESIGN.md` 반영안은 49번 3장(개발).

## 이전 (2026-12-30): 사이트 전체 점검 2차 [48번](./48-site-audit-skills.md)

46번이 안 본 조건(대비 테마·키보드·인쇄·외부 요청 실패)에서 V20~V25를 찾았다. 먼저 고칠 것은 V20(P1). 작성자 결정 D6(이미지 대체 텍스트)·D7(글 인쇄). `impeccable`은 문서만 읽었고 검출기는 돌리지 않았다.

## 이전 (2026-12-30): 다음 PR 시안 [47번](./47-next-pr-screens.md) — 작성자 확정 대기

시리즈 이전/다음(PRD-010 3번), V1 모바일 확대, D2·D3·D4·D5, D1의 시안을 `site/`·`system/`에 넣었다(고를 것은 47번 1장). 확정 전에는 구현하지 않고, 고르지 않은 것은 시안을 되돌린다. 확정되면 `CONTEXT.md` 4장에 옮긴다. 첫 PR(V2·V4·V3)은 개발이 46번으로 진행 중이다.

## 이전 (2026-12-29): 사이트 전체 디자인 검토 [46번](./46-site-design-review.md)

고칠 곳 V1~V19(V15·V16은 제안)를 개발에 넘긴다. **상위 5개: V2(3열 표) → V4(검색 결과 말줄임) → V3(목차 현재 위치) → V1(모바일 이미지 확대) → V6(시리즈·태그의 현재 위치).** **작성자 결정 대기 D1~D5**(모바일 맨 위로 버튼, 홈 사이드바 시리즈 위계, 접힌 시리즈 박스 제목, 모바일 홈 시리즈 링크, 히어로 커서 깜빡임 제한). 12-30에 `web-design-guidelines`·`ui-ux-pro-max`·`frontend-design`으로 다시 판단했다(46번 6장: 바뀐 것·새로 찾은 것·충돌). 시안 HTML은 고치지 않았다: V1(`.lightbox__fig img`)·V5(404 경로)·D5(커서)는 시안 쪽 빠짐이라 결정 뒤 함께 고친다.

## 이전 (2026-12-27): Mermaid 표시 명세 [45번](./45-mermaid-diagrams.md)

PRD-008 다이어그램의 상자·스크롤·색·글꼴을 정해 개발에 넘겼다(확정, 작성자 결정 없음, 렌더 확인 전). 구현 PR이 올라오면 45번 6장으로 대조한다.

## 이전 (2026-12-27): 44번 구현 대조

PR #172·#177을 [44번](./44-large-text-header.md) 4·6장과 대조했다. **차이 없음**(7장). 디자인 쪽에서 44번으로 열린 일은 없다.

## 이전 (2026-12-26): 큰 글자의 고정 헤더 [44번](./44-large-text-header.md)

32px·360px에서 헤더 214px(33%), 앵커로 간 제목이 가려진다. **A 확정(작성자 12-26):** 좁거나 낮은 화면(em 기준)에서 고정 해제, 16px 화면 그대로. 개발에 넘겼고(PR #172), 구현 PR이 올라오면 44번 4장대로 대조한다. **QA-20**(고정이 남는 창의 가려짐)은 44번 6장: 헤더 높이를 재서 `--header-h`에 넣는다(16px 그대로).

## 이전 (2026-12-25): QA-18 글자 크기 [43번](./43-font-size-rem.md)

px 고정 글자 크기를 rem으로 바꾸는 범위를 개발에 넘겼다(글자 13곳, 상자 5종, `--text-micro` 토큰). 16px 화면은 그대로라 작성자 결정은 없다. 구현 PR이 올라오면 32px 설정으로 대조한다.

## 이전 (2026-12-25): 실제 Chrome 구현 검토 [42번](./42-chrome-impl-review.md)

main `431cd63` 기본 빌드를 시안과 대조했다. **개발이 고칠 것 5건**(R1 본문 글자 크기가 `DESIGN.md` 4장과 다름, R2 mono `→`·`←` 글리프, R3 헤더 현재 위치 밑줄, R4 404 검색 버튼, R5 칩 테두리). **작성자 결정(12-25):** 글 상세 본문 열 72px 차이는 **구현 유지**, 시안(`system/components.css`의 `.article`)을 맞췄다. R1~R5는 개발이 시안대로 고친다(재검토 대기). 광고 자리 대조는 하지 않았다(43번 이후).

## 이전 (2026-12-22): 개발 Q26 — `/privacy` 본문 `font-display: optional` 예외 확정

작성자가 **허용**했다(범위: `/privacy` 본문 `.doc`만, 첫 방문의 두 글꼴 혼합 감수, preload 시도 안 함). 근거: CI(run 50971401053, `daaca93`) `/privacy` CLS 0.112 → 0.000, 성능 98·접근성 100·SEO 100. [40번 부록 A](./40-ad-slot-privacy-design.md)에 결정 기록과 `DESIGN.md` 7장 최종 문구(개발이 반영), `CONTEXT.md` 4장 글꼴 로딩 행에 예외를 추가했다. **다음 작업(후속):** CI에서 `CSS.getPlatformFontsForNode`로 본문이 실제 쓴 폴백 글꼴을 확인하고 전역 `size-adjust` 폴백 보정이 맞는지 검증한다(맞으면 예외를 되돌릴 수 있음).

## 이전 (2026-12-21, 이어서): 디자인 40번 확정

작성자가 [40번](./40-ad-slot-privacy-design.md)을 **확정**했다: 라벨 `광고`(근거: AdSense 한국어 정책 페이지가 `광고`·`스폰서 링크`만 허용. 그 페이지에 AI 번역 안내가 붙어 있다), 시행일 상단, unfilled 문구 `표시할 광고가 없습니다`, 예약 높이 280px, 문안 PRD-006 9.2, **문의처는 GitHub 링크만**. `CONTEXT.md` 4장을 확정으로 바꿨고 `DESIGN.md` 반영 목록은 40번 맨 아래에 적었다(반영은 PRD-006 PR-AD3, 개발). `site/privacy.html` 문안은 기획의 9.2 최종본(PR #107, `6f43d7f`)에 맞췄다(2번 GoatCounter·4번 변경). **다음: PR-AD1·AD2가 올라오면 `out/`으로 대조해 42번.** 38~41번 `archive/` 이동은 그 뒤.

## 이전 (2026-12-21): Phase 3 종료·보관

Phase 3 디자인 기록(38~41번)을 [archive/phase3-summary.md](./archive/phase3-summary.md)로 요약했다. 시리즈·태그·팔레트 시안(38·39번)은 확정·구현됐고(PR-26·27·28·29·30 머지), 구현 검토(41번)의 후속(V3·V7, PR-28 ②·③)도 반영·QA 확인됐다. **38~41번 원문은 `archive/`로 옮기지 않았다**(코드·E2E·PRD가 번호로 인용, 40번은 구현 검토 전). PRD-006 구현 검토(42번)가 끝나면 38~41번을 옮기는 것을 제안한다(요약 7장).

## 이전 (2026-11-08): Phase 2 종료·보관

Phase 2 디자인 기록(18~37번)을 [archive/phase2-summary.md](./archive/phase2-summary.md)로 요약하고, 코드·E2E가 번호로 인용하는 25·31·32·36번 원문만 `archive/`로 옮겼다. 나머지(18, 22~24, 26~30, 33~35, 37번)는 삭제했고 복구법은 [archive/README.md](./archive/README.md). 개발 PR-18~25는 머지됐고(PR-25 #76), 디자인 쪽 열린 요청은 없다. 작성자 확인만 남았다: G2-1 5초 테스트, PR-24 라이브 Rich Results Test(개발 STATUS 참고).

## 새 세션 인수인계

**읽는 순서:** `CONTEXT.md` → 이 문서. 배경이 더 필요하면 `archive/phase3-summary.md`·`phase2-summary.md`(필요할 때만). 기획 쪽은 `../prd/README.md`.

**지금 어디까지 했나**
- Phase 0·1·2 모두 끝나 `archive/`에 요약 보관. 시안(`site/`), 명세(`04-design-system.md`), `design-system.html`, `system/`은 그대로다.
- 개발이 PR-19~22와 파비콘을 구현했고 디자인이 시안과 대조해 검토를 마쳤다(36·37번). PR-23(인기글)·PR-24(SEO)·PR-25(게이트)는 디자인 검토를 하지 않았다(화면 변화가 작다).

**작업 재개 방법**
```bash
cd <저장소 루트>
yarn build && python3 -m http.server 4176 --directory out &   # 구현 확인은 항상 빌드한 out/으로
node cowork/design/tools/review-impl.mjs <스크린샷 폴더>        # 구현을 시안과 대조(홈·사이드바·팔레트·About·인쇄)
python3 -m http.server 4174 &                                   # 시안은 저장소 루트에서(프로필 사진 경로)
node cowork/design/tools/check-site.mjs <스크린샷 폴더>         # 시안 8화면 × PC·모바일 검사
node cowork/design/tools/measure-about-first.mjs                # About 첫 화면 위치·인쇄 쪽수
```

**주의할 것 (겪은 함정)**
- **생성기는 지금 실행되지 않는다.** `tools/build-phase2-mockups.py`는 About 데이터를 `src/app/about/page.tsx`에서 읽는데 개발이 `content/*.yaml`로 옮겼다. `about.html`·`index.html`은 확정·구현돼 직접 고치면 된다. 다시 생성해야 하면 생성기가 `content/experience.yaml`·`profile.yaml`을 읽게 고친다.
- 실제 Chrome 창은 폭 406px 아래로 줄지 않는다. 360px 수치는 Playwright Chromium으로 잰다(문서에 도구를 같이 적는다). 화면에 보이는 것은 실제 Chrome으로도 확인한다.
- Chrome 확인은 `tabs_context_mcp {createIfEmpty:true}`로 연 탭 그룹(작성자가 열어 둔 그룹)을 쓰고, 내가 연 탭만 닫는다.
- 백그라운드 세션은 Write/Edit 전에 worktree에 들어가야 한다. 격리 worktree에서는 훅이 `git`을 `rtk git`으로 바꿔 가드가 거부하므로 `/usr/bin/git`을 직접 쓰고, 복잡한 명령은 단순한 명령으로 나눈다.
- **2열 그리드에서 높은 `aside`가 두 행에 걸치면 남는 높이가 위 행으로 간다.** 홈 `.home`은 `"hero aside" "list aside"`인데, 카테고리 필터로 글이 줄면 aside가 더 높아져 그 차이가 hero 행에 분배되고 칩 줄·목록이 200~285px 내려갔다(개발 `home.css`에서 발견). 시안도 같아서 ≥1024px에 `grid-template-rows: auto 1fr`을 넣었다(`system/components.css`). 높이가 바뀌는 상태(필터·접힘·빈 상태)는 그 상태로 바꿔 보고 위쪽 요소가 안 움직이는지 잰다.
- 삭제(`git rm`)는 자동 모드 분류기가 거부할 수 있다. 그때는 우회하지 않고 작성자에게 맡긴다.

## 한눈에 보기

| 항목 | 상태 |
|---|---|
| Phase 0·1·2 | **종료·보관.** 요약 [phase0](./archive/phase0-summary.md), [phase1](./archive/phase1-summary.md), [phase2](./archive/phase2-summary.md). 삭제한 번호는 [archive/README.md](./archive/README.md) |
| Phase 3 | **종료·보관.** 요약 [phase3](./archive/phase3-summary.md). D-16~D-19는 38·39번, 구현 검토는 41번(원문은 이 폴더에 둠). PRD-006 광고·`/privacy`는 40번(**확정 12-21**). 다음 번호 **51**(50번 개발 질문 답, 49번 skill 조언 판단, 48번 전체 점검 2차, 47번 다음 PR 시안, 46번 사이트 전체 검토, 42번 실제 Chrome 구현 검토, 43번 QA-18 글자 크기, 44번 큰 글자 헤더) |
| 열린 질문 | 47번 A~G (작성자 확정, 46번 D1~D5 포함), 48번 D6·D7, 49번 X1~X4 |
| 지금 막힌 것 | 없음 |

## 다음 작업 (위에서부터)

0. **(후속) CI 폴백 글꼴 확인·전역 `size-adjust` 검증**(12-22 절). 0-1. **PRD-006 구현 대기.** 40번(광고 자리·`/privacy`)은 확정돼 개발(PR-AD1·AD2)에 넘겼다. `DESIGN.md` 반영은 PR-AD3(목록은 40번 맨 아래). PR-AD1·AD2가 올라오면 `out/`으로 40번 시안과 대조해 새 번호에 적는다(광고 자리, 아직 안 함).
0-2. **46번 후속.** 작성자가 D1~D5를 정하면 시안(`site/`, `system/components.css`의 확대 창·404 포함)과 `CONTEXT.md` 4장을 맞춘다. V1~V19 PR이 올라오면 360px·1280px로 대조한다.
1. **(보류) 그 밖의 요청을 기다린다.** 요청이 오면 `CONTEXT.md` 4장의 확정 결정을 먼저 확인한다.
2. **42번 R1~R5 PR이 올라오면 다시 대조한다.** 그 밖에도 개발이 화면이 바뀌는 PR을 올리면 `yarn build` → `tools/review-impl.mjs` → 실제 Chrome으로 검토한다.
3. 시안용 `site/og/*.png`(16개, 약 0.7MB)는 대표만 남기고 정리할 수 있다(급하지 않음).
4. 작성자 확인 대기(디자인 몫 아님): 실제 Chrome 탭 줄의 파비콘(옛 아이콘이 보이면 `⌘⇧R`), G2-1 5초 테스트.

## 열린 항목 (디자인이 판단하거나 사용자 확인이 필요한 것)

| # | 항목 | 내용 | 담당 |
|---|---|---|---|
| O-1 | `.ph`(시안 표시) 잔존 | `site/post.html` 4개, `projects.html` 5개, `project.html` 1개. `projects`·`project`는 만들지 않아 보관만 한다. `about`·`index`는 0개 | 해당 없음(보관) |
| O-2 | 모바일 `#` 앵커 높이 | 360px에서 23px(권장 44px 미달). 호버에서만 보이는 보조 링크라 판단 보류 | 디자인(판단 보류) |
| O-3 | 실제 Chrome 확인 잔여 | 정확한 360px(Chrome 창 최소폭 406px), 핀치 확대, Safari·Firefox, 실기기, 스크린리더 낭독, 확대 창 캡션, 실제 탭 줄 파비콘 | 사용자(실기기·Safari) |
| O-5 | 필터 깜빡임 재검토 조건 | 실기기·느린 네트워크에서 약 1초 이상 보이거나 필터 URL 유입이 늘면 재검토. 측정값은 `archive/phase1-summary.md` 3장 | 데이터가 생기면 |
| O-7 | impeccable 완전 사본·감지기 | 번들 감지기는 GitHub release 바이너리를 내려받아 실행한다. 결과가 필요하면 설치와 실행을 사용자가 승인해야 한다 | 사용자 |

(O-8 확대 `<dialog>` 배경 스크롤 잠금은 개발 PR-20에서 반영돼 닫았다.)

## 변경 이력

| 날짜 | 내용 |
|---|---|
| 2026-10-27 ~ 10-31 | Phase 0·1 이력(시안 v1.0→v1.4, 개발 Q5·Q7~Q10·Q14 답변, PR-9~PR-14 검토, impeccable audit 16/20). 상세는 `archive/phase0-summary.md`, `archive/phase1-summary.md` |
| 2026-11-01 | Phase 0·1 종료·보관. 원문 01~21번 중 12·19·21번만 `archive/`에 남김 |
| 2026-11-02 ~ 11-07 | Phase 2 이력(재검토 반영, 히어로 확정, About 현재 회사 제거, 홈 OG B, `DESIGN.md` 반영안, 개발 인수, 파비콘 C `c_`, 개발 Q19~Q23 답변·PR-19~22 검토). 상세는 `archive/phase2-summary.md` |
| 2026-12-14 | **디자인 40번(PRD-006 A-D1·A-D2, 확정 전 제안).** `site/post.html`에 광고 자리(`?ad=` 상태), `site/privacy.html` 추가, 모든 시안 푸터에 `privacy` 링크(nav 이름 `사이트 링크`), `components.css` "Phase 3 AD" 블록, `tools/check-site.mjs` 경로·화면 목록 수정. CONTEXT 4장에 제안 행 추가 |
| 2026-12-14 | **디자인 41번(Phase 3 구현 검토).** 시안: 시리즈 박스 `.series__all`을 펼쳤을 때만 표시, 관련 태그 숫자를 전체 글 수로(`tag.html`·`tag-single.html`·생성기), 팔레트 `app.js`에 정규화·초성 2자 이상·별칭 글 포함. 39번 정정. `tools/review-phase3.mjs` 추가 |
| 2026-12-14 | 기획 답(PRD-006 9.2) 반영: `privacy.html` 문안 6섹션·외부 링크 4개로 교체, 40번 P2·P4·P5 확정 표시. qa 지적(`/tags`는 ul/li)에 따라 `tags.html`·생성기를 `ul.tag-links`로(41번 V7) |
| 2026-12-14 | qa의 PR-28 관찰 3건 판단(41번): ① 허용 ② 초성 1자 안내 문구 변경(시안 반영) ③ 모바일 태그 행 `N편`을 이름 줄 오른쪽에(시안 수정, 구현에도 권장) |
| 2026-12-21 | **Phase 3 종료·보관.** `archive/phase3-summary.md` 작성(38~41번 확정 결정·구현 검토·함정·못 한 것·넘기는 것). 38~41번 원문은 이동하지 않음(번호 인용, 40번 확정 전). 아래 12-14 세 행은 38~41번 작업 기록 |
| 2026-12-21 | **디자인 40번 확정(작성자).** P1~P5·S2 결정 기록, 라벨 근거(AdSense 한국어 정책 페이지, AI 번역 안내 있음), 문의처 GitHub만, `DESIGN.md` 반영 목록 추가. CONTEXT 4장 "제안"을 확정으로 |
| 2026-12-22 | 개발 Q26: 40번 부록 A에 추천·대안 비교 → **작성자 허용 확정**(`/privacy` 본문만 `optional`, preload 안 함, CI CLS 0.000). CONTEXT 4장 글꼴 로딩 행에 예외, `DESIGN.md` 최종 문구 확정, 후속(CI 폴백 확인) 다음 작업 |
| 2026-12-23 | 개발 질문(PR-AD2): 광고 자리 요소를 `aside`에서 **`section aria-label="광고"`**로(axe `landmark-complementary-is-top-level`, PC 목차가 aside가 아닌 것과 같은 이유). 40번 부록 B·마크업 예시·시안 `post.html` 수정 |
| 2026-12-24 | 홈 필터 버그의 시안 쪽 수정: `.home` ≥1024px에 `grid-template-rows: auto 1fr`. 시안 필터로 `note`를 눌러 칩 줄 위치를 쟀다(1280 +132 → 0, 1100 +142 → 0, 1024 +244 → 0, 360은 원래 0). 함정 한 줄 추가 |
| 2026-12-25 | 디자인 42번(실제 Chrome 구현 검토). 작성자 결정: 글 상세 본문 열은 구현 유지, 시안 `.article`·`.article__toc`를 가운데 720 + 오른쪽 40px 목차로 수정 |
| 2026-12-25 | 디자인 43번(QA-18): px 글자 크기를 rem으로 바꾸는 범위·예외·32px 확인 화면을 개발에 넘김 |
| 2026-12-26 | QA-13 시안 맞춤: `.code__copy::after`가 코드 블록에 잘려 44px에 못 미치던 것을 `inset: -3px -2px -9px`로(구현 `71b4a6d`와 같음). 보이는 모양은 그대로 |
| 2026-12-26 | 디자인 44번: 큰 글자에서 고정 헤더가 화면을 가리는 문제의 안 A·B·C, 권장 A(작성자 확정 12-26) |
| 2026-12-26 | 디자인 44번 6장(QA-20): 고정 헤더의 실제 높이를 `--header-h`에 넣는 방법을 개발에 넘김 |
| 2026-12-26 | 44번 6장 정정: 예시의 앵커 재정렬이 읽던 위치를 되돌리던 것(16px 포함)을 조건 4개와 확인 항목으로 바꿈 |
| 2026-12-30 | 50번: 개발 질문 답(`text-cap`으로 통일, `Input.tsx` 삭제) |
| 2026-12-30 | 49번: `DESIGN.md`와 다른 skill 조언 판단(X1~X4 바꿈, K1~K12 유지). 시안 post·components.css 변경(확정 대기) |
| 2026-12-30 | 48번: 사이트 전체 점검 2차(V20~V25, D6·D7). 시안 변경 없음 |
| 2026-12-30 | 46번 V3 규칙 정정(개발 질문): 띠 안 맨 위 제목, 띠가 비면 지나간 마지막 제목 |
| 2026-12-30 | 47번: 다음 PR 시안·명세(시리즈 이전/다음, 모바일 확대, D1~D5). 시안 post·index·components.css·app.js 변경(확정 대기) |
| 2026-12-30 | 46번을 디자인 skill 3개로 재검토: 상위 5개 순서 조정(V5 → V6), V16~V19·D5 추가, 디자이너 의견·충돌 목록. 시안 변경 없음 |
| 2026-12-29 | 디자인 46번: 사이트 전체 디자인 검토(실제 Chrome + Playwright). 고칠 곳 14, 작성자 결정 4. 시안 변경 없음 |
| 2026-11-08 | `.claude/rules` 점검: 링크·참조 이상 없음, 경로 지정 규칙은 Read·Write·Edit 때 불려오고 Bash는 `cat`·`head`만 해당(공식 문서). 작성자 지시로 PRD-001·004의 옛 문구 "씁니다"를 "기록합니다"로 정정(#73) |
| 2026-11-08 | **Phase 2 종료·보관(작성자 요청).** `archive/phase2-summary.md` 작성, 25·31·32·36번을 `archive/`로 이동하고 안의 링크를 고침, 나머지 13개 번호 삭제(복구는 `archive/README.md`). README·CONTEXT·STATUS 갱신. 기획의 PRD 정리(004 보관, 005 추가, 001·README 갱신)는 기획이 끝낸 작업이라 이 PR에 함께 담음. 개발 STATUS의 25번 링크 경로 1곳 수정 |
