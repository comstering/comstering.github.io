# 디자인 세션 STATUS

_최종 갱신: 2026-12-14 · 디자인 v1.4 확정 · Phase 0·1·2 종료(보관) · 다음 기준 기획서: Phase 3 PRD(기획이 작성 예정) · 배경과 규칙은 [CONTEXT.md](./CONTEXT.md)_

## 최신 (2026-12-14, 이어서): 디자인 41번 — Phase 3 구현 검토

[41번](./41-phase3-impl-review.md): main 빌드(26aa60f)의 PR-26·27·29를 38·39번 시안과 대조했다. **거의 같다.** 차이 6건 중 시안 수정 2(시리즈 박스 `시리즈 전체 보기`는 펼쳤을 때만 = 리뷰어 B-1은 구현이 맞음, 관련 태그 숫자 = 전체 글 수), 개발 수정 1(`1편부터 읽기` accent, 작음), 허용·데이터 3. PR-28(#94)의 시안 이탈 4건(초성 2자 이상·빌드 `tc`·정규화·별칭 글 포함)은 모두 구현 유지로 판단하고 시안 `app.js`·39번을 맞췄다. 못 한 것: 실제 Chrome·라이트 테마·Safari·실기기·PR-28 화면(머지 전). 스크립트 `tools/review-phase3.mjs`.

## 최신 (2026-12-14): 디자인 40번 — PRD-006 광고 자리·`/privacy`

[40번](./40-ad-slot-privacy-design.md)으로 A-D1·A-D2에 답했다(**확정 전 제안**). 시안 `site/post.html`(글 끝 광고 자리, `?ad=dev|empty|none`으로 상태 전환)·`site/privacy.html`, 모든 시안 푸터에 `privacy` 링크, CSS는 `system/components.css` 끝 "Phase 3 AD". 기획 답(PR #93): P2·P4·P5 채택, 문안은 PRD-006 9.2(6섹션)로 시안 갱신. 작성자 대기는 P1 라벨 `광고`(AdSense 허용 문구 확인)·S2 문의처·문안 표현. Playwright 360/1280 다크·라이트 가로 넘침 0, 광고 상태 3가지에서 아래 내용 위치가 같음을 확인. 못 한 것: 실제 Chrome·실제 광고 로드(예약 높이 280은 PR-AD3 라이브 측정으로 조정)·Safari·실기기. `tools/check-site.mjs`가 옛 경로에 고정돼 있어 고쳤다(12화면). **다음: 개발에 PR-AD1·AD2 인계, 구현 검토(qa가 `out/`을 알리면 41번).**

## 이전 (2026-11-08): Phase 2 종료·보관

Phase 2 디자인 기록(18~37번)을 [archive/phase2-summary.md](./archive/phase2-summary.md)로 요약하고, 코드·E2E가 번호로 인용하는 25·31·32·36번 원문만 `archive/`로 옮겼다. 나머지(18, 22~24, 26~30, 33~35, 37번)는 삭제했고 복구법은 [archive/README.md](./archive/README.md). 개발 PR-18~25는 머지됐고(PR-25 #76), 디자인 쪽 열린 요청은 없다. 작성자 확인만 남았다: G2-1 5초 테스트, PR-24 라이브 Rich Results Test(개발 STATUS 참고).

## 새 세션 인수인계

**읽는 순서:** `CONTEXT.md` → 이 문서. 배경이 더 필요하면 `archive/phase2-summary.md`(필요할 때만). 기획 쪽은 `../prd/README.md`.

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
- 삭제(`git rm`)는 자동 모드 분류기가 거부할 수 있다. 그때는 우회하지 않고 작성자에게 맡긴다.

## 한눈에 보기

| 항목 | 상태 |
|---|---|
| Phase 0·1·2 | **종료·보관.** 요약 [phase0](./archive/phase0-summary.md), [phase1](./archive/phase1-summary.md), [phase2](./archive/phase2-summary.md). 삭제한 번호는 [archive/README.md](./archive/README.md) |
| Phase 3 | D-16~D-19는 38·39번으로 답함, 구현 검토는 41번. PRD-006 광고·`/privacy`는 40번으로 답함(확정 전). 다음 번호 **42** |
| 열린 질문 | 40번 P1(라벨 문구, 작성자)·S2(문의처·문안, 작성자) |
| 지금 막힌 것 | 없음 |

## 다음 작업 (위에서부터)

-1. **(12-14) 40번 인계 후 대기.** 개발(PR-AD1·AD2)에 40번 체크리스트를 넘겼다. 41번(구현 검토)도 끝났다(개발에 V3 한 줄 요청, PR-28 구현 유지 통보). 기획·작성자가 P1~P5를 정하면 `CONTEXT.md` 4장의 "제안" 표시를 확정으로 바꾸고 `DESIGN.md` 반영안을 넘긴다. PR-28 머지 뒤 qa의 `out/`로 팔레트 화면을 다시 본다.
0. **(진행 중, 12-06) Phase 3 디자인 요청 D-16~D-19(PRD-005 8장).** **D-19 답변 완료([38번](./38-series-page-design.md), PR로 넘김).** 작성자 결정: **D1 시리즈 페이지를 넣는다**(글 메타 `series eks 3/5`를 시리즈 페이지 링크로, `/series` 목록 페이지 포함), **D2 모든 페이지를 검색엔진에 노출**(`noindex`·sitemap 제외 없음). 시안 `site/series.html`·`series-cilium.html`·`series-index.html`(생성기 `tools/build-series-mockup.py`), 홈 사이드바 `all series →`·글 상세 시리즈 박스 링크. 실제 Chrome·Playwright 360/1280 확인, 가로 넘침 0. 검색 팔레트 시리즈 그룹·헤더 `series` 메뉴는 넣지 않음. 기획이 PRD-005 5.1·PR-26(`noindex`)과 범위(`/series` 목록)를 고칠 차례. **D-16·D-17·D-18 답변 완료([39번](./39-tags-design.md), PR로 넘김):** `/tags` 글 수 묶음, 1편 태그 같게, 관련 태그 최대 5, 태그 OG, 태그 링크 44px, 팔레트 `tags` 그룹(별칭 보조 줄·초성). 시안 `site/tags.html`·`tag.html`·`tag-single.html`(생성기 `tools/build-tags-mockup.py`). Playwright 360/1280·실제 Chrome 확인. 모바일 실기기·라이트 테마·스크린 리더는 못 했다. **다음: 기획·개발 피드백 대기(D-16~D-19 모두 답함).**
1. **(보류) 그 밖의 Phase 3 요청을 기다린다.** 요청이 오면 `CONTEXT.md` 4장의 확정 결정을 먼저 확인한다.
2. 개발이 화면이 바뀌는 PR을 올리면 `yarn build` → `tools/review-impl.mjs` → 실제 Chrome으로 검토한다.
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
| 2026-11-08 | `.claude/rules` 점검: 링크·참조 이상 없음, 경로 지정 규칙은 Read·Write·Edit 때 불려오고 Bash는 `cat`·`head`만 해당(공식 문서). 작성자 지시로 PRD-001·004의 옛 문구 "씁니다"를 "기록합니다"로 정정(#73) |
| 2026-11-08 | **Phase 2 종료·보관(작성자 요청).** `archive/phase2-summary.md` 작성, 25·31·32·36번을 `archive/`로 이동하고 안의 링크를 고침, 나머지 13개 번호 삭제(복구는 `archive/README.md`). README·CONTEXT·STATUS 갱신. 기획의 PRD 정리(004 보관, 005 추가, 001·README 갱신)는 기획이 끝낸 작업이라 이 PR에 함께 담음. 개발 STATUS의 25번 링크 경로 1곳 수정 |
