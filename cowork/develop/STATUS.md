# 개발 진행 현황

_최종 갱신: 2026-12-30 · 기준 커밋 `c0b92da`(main, #238까지 머지) · 개발이 연 PR: PR-UX4(이 문서가 든 PR)_

이 문서는 **지금 진행 중인 Phase의 상태와 다음 작업**만 담는다. 끝난 Phase는 [archive](./archive/README.md)에 요약돼 있다(Phase 0 안정화, Phase 1 읽기 경험, Phase 2 포트폴리오, Phase 3 탐색·확장).

## 한눈에 보기

| 단계 | 상태 |
| --- | --- |
| Phase 0 안정화 (PRD-002) | 완료. [요약](./archive/phase0-summary.md) |
| Phase 1 읽기 경험 (PRD-003) | 완료. [요약](./archive/phase1-summary.md) |
| Phase 2 포트폴리오 (PRD-004) | **개발 완료(PR-18~25, #60~#76).** [요약](./archive/phase2-summary.md). 게이트 G2-2~G2-8 통과, **G2-1(5초 테스트)은 작성자 몫으로 대기** |
| Phase 3 탐색·확장 (PRD-005) | **`done`(2026-12-25).** 개발 PR-26~30(#85~#98), G3-6 라이브 통과(QA 12번, #134). 기획 원문 PRD-005는 삭제, 요약은 [기획 archive](../prd/archive/phase-3_summary.md)와 [개발 요약](./archive/phase3-summary.md). G3-5 링크 검사는 #170 머지, 통과(#174) |
| PRD-006 AdSense (`approved`) | **PR-AD1(`/privacy`) ✅ #108, PR-AD2(`AdSlot`+노출 스위치+`/privacy` 동의 문장) ✅ #116 머지·배포(광고 노출 중).** 리뷰 4라운드(핵심 교훈: 끄기 스위치 경로, CI에서만 보이는 값)·QA 통과·CI 통과. **PR-AD3:** 문서(DESIGN.md 광고 자리 규칙, 이 PR) 완료, **라이브 측정(#126, [QA 09번](../qa/09-ad3-live.md)):** 작성자가 잰 PageSpeed Insights 6건(글 3편 × 모바일·데스크톱, 각 1회) 차단선 모두 통과. **초기 로드(스크롤 전)만이라 광고가 충원된 뒤의 CLS는 미확인** |
| PRD-008 Mermaid (`approved`) | **PR-M1(빌드 타임 SVG) ✅ #195 머지·배포.** 첫 다이어그램 글은 #202·#204로 발행(라이브 모양·Lighthouse는 미확인). 아래 3-0-6·3-0-8 |
| PRD-010 전체 검토 (`approved`) | **PR-UX1 ✅ #215, PR-AUD1 ✅ #227** 머지·배포. **PR-UX2 ✅ #230**(모바일 이미지 확대) 머지·배포. **PR-UX3 ✅ #236**(404 경로·현재 위치 등) 머지·배포. **PR-UX4**(글 머리 순서·모바일 코드·About 버튼·인쇄 등)는 이 PR. 남음: UX5~UX7(PRD-010 6장 순서) |
| 지금 막힌 것 | 없음. 작성자가 확인할 것: PRD-006 AD-3의 광고 충원 뒤 CLS 확인([QA 09번](../qa/09-ad3-live.md)의 보완 방법), 아래 "사용자(작성자) 작업" |

## 다음 작업 (새 세션은 여기서 시작)

- **PRD-010 6장 순서로 하나씩**(앞 PR 머지 뒤 다음): UX3 ✅(V5·V6·V7·V17·V18·V19, 디자인 51번) → **UX4(이 PR:** V10, V12~V16, X1·X2, V24 인쇄, 디자인 52번 404 밀림) → UX5 → UX6 → UX7(D1, 모서리 X3). 시안 47번 A~G와 49번 X1~X4는 확정, `DESIGN.md`는 구현과 같은 PR에서 고친다(49번 3장의 `micro` 12px·글 머리 순서는 UX4에 반영)
- **검수자는 developer가 sub agent로 부른다**(2026-12-30, [agent-team.md](../../.claude/rules/agent-team.md) "검수 게이트"). 팀원이 띄우는 것은 UX2에서 확인(백그라운드 실행, 결과는 완료 알림). qa sub agent는 기록 파일을 쓰지 못한다(규칙 변경은 작성자 답 대기)
- **코드 점검(#223, [AUDIT-2026-12-30](./AUDIT-2026-12-30.md))에서 배정되지 않은 것:** A2(E2E `trace`), A3(`pageerror` 검사), A5(giscus 지연), A6(목차 관찰자 2벌), A7(`networkidle`), A10(중복 마크업). 착수는 리드·작성자 결정
1. `git fetch` 후 `origin/main` 기준으로 새 브랜치를 만들고(`git checkout -b <브랜치> origin/main`), `gh pr list`로 열린 PR을 본다. `git stash -u` 금지.
   - **로컬 미커밋 파일을 구분한다.** 커밋하지 않는다: 기획·디자인 세션 파일(`cowork/prd/*`, `cowork/design/*`, 그 세션이 넘기는 시점마다 직접 PR을 올림), `resume.pdf`(저장소 루트의 옛 시험 산출물, 빌드가 `out/resume.pdf`를 만든다), `resume.md`(작성자 파일), `.claude/launch.json`. 커밋할 때는 항상 파일을 지정해 `git add`한다
   - **환경:** Next 16.4.5(Turbopack), React 19.3.1, Tailwind 4.3.5, eslint는 `eslint .` + flat config. `sharp`는 Next가 요구하는 0.35.5와 같게 고정. rtk는 1.1.0 이상(`rtk hook claude`). 보류한 메이저: typescript 7, eslint 10, lucide-react 1.x, @types/node 26, `@lhci/cli` 0.16(Lighthouse 버전이 바뀌어 CI 점수가 달라질 수 있음). `yarn audit` 개발 도구 쪽 잔여 약 18건(`@lhci/cli`·`eslint-config-next` 하위, 상위가 새 버전을 내야 해결)
   - **Chrome:** 새 세션은 시작하자마자 `tabs_context_mcp {createIfEmpty:true}`로 탭을 열고, **눈에 보이는 변경은 실제 Chrome으로 매번 확인**한다(메모리 `feedback-verify-in-chrome`). 실제 Chrome 창은 406px 아래로 줄지 않으니 360px은 Playwright Chromium으로 잰다
   - **규칙 위치:** 코드·접근성 규칙, PR 순서, 함정은 `.claude/rules/`(`rules/README.md` 표). 새 함정은 거기에 한 줄 추가한다
   - **PR 규칙:** 작업이 끝나면 커밋·push·PR까지 바로 올리고 후속은 같은 브랜치에 커밋한다. 눈에 보이는 결과물이 있으면 PC·Mobile 스크린샷을 PR 본문에 넣는다(`tools/shoot.mjs`·`publish-shots.sh`). 새 의존성·CI 액션은 먼저 알린다
2. **PRD-006(AdSense):** PR-AD1(#108)·PR-AD2(#116)가 머지·배포돼 **광고가 노출 중이다.** PR 전 검수 게이트(`code-reviewer`·`qa` 같은 SHA approve 후 push·PR, [agent-team.md](../../.claude/rules/agent-team.md))가 적용된다. **남은 일:** ① AD-3 남은 확인: 초기 로드는 통과(#126), 광고 충원 뒤 CLS는 미확인([QA 09번](../qa/09-ad3-live.md), 작성자 확인 대기). 차단선(성능 ≥ 90·CLS ≤ 0.1)을 넘으면 광고를 끈다(`content/site.yaml` `ads.enabled: false` 한 줄 PR, README "광고 끄는 방법") ② 작은 후속(광고 `slot` 변수명, `--font-sans-fallback`)은 #168(머지) ③ 끄기 스위치 증명 규칙은 `e2e.md`에 있다 ④ G3-6은 2026-12-25 통과, G3-5는 #170 머지·#174 통과 기록
3-0. **2026-12-25 머지(완료·배포):** 코드 #130(시리즈 박스 200% 넘침, QA-12·14·15), #131(GoatCounter가 `next/link` 이동도 집계, QA-10·16), **#138(디자인 42번 R1~R5:** 본문 글자 크기 토큰, mono 화살표, 헤더 현재 위치 밑줄, 404 검색 버튼, 칩 테두리), **#139(QA-11:** 검색 팔레트 첫 열기 입력 유실). 문서·콘텐츠 #135(PRD-006에 광고 부작용 판단 기준 W17), #136(시안 글 상세 본문 열을 구현에 맞춤), #137(로컬 `yarn lhci` 금지), #140·#141(리뷰·QA 13번 기록), #142(글 이미지 교체·시험 후기 스크린샷). 그 뒤 #147(404 팔레트 선로딩, QA-17). **남은 것:** 디자인의 42번 구현 재대조(디자인 몫), 아래 3-1
3-0-1. **그 뒤 머지(완료·배포, #154까지):** **#149**(Lighthouse 요약 댓글에 `러너 속도` 열, 판정·차단선은 그대로. 기존 E2E 두 건이 홈 칩의 하이드레이션 교체를 안 기다려 흔들리던 것도 고침), **#153(QA-18:** px 글자 크기를 rem·토큰으로, 글자를 담는 상자 `height` → `min-height`, 디자인 43번(#151). 기본 16px 화면은 그대로). 리뷰·QA 기록 #150·#152·#154. **남은 관찰(범위 밖):** 360px·글꼴 설정 32px에서 고정 헤더가 세 줄(약 213px, 43번 8장)
3-0-2. **#158 QA-13(완료·배포):** 홈 카테고리 칩, 코드 복사 버튼, 글 머리 카테고리 링크, 작성자 상자 `about`의 터치 영역을 44px로 넓혔다(보이는 모양은 그대로, `e2e/touch-target.spec.ts`). 시안의 복사 버튼은 #157이 맞췄다. 글자 2개 이하 카테고리가 나란히 생기면 44px 폭이 겹칠 수 있다(지금 글에는 없음)
3-0-3. **2026-12-26:** ① Search Console sitemap 진단(PR 없음): 라이브 `sitemap.xml`·`robots.txt`·`rss.xml`은 200·XML, sitemap의 URL 52개 모두 200으로 사이트 쪽 결함은 찾지 못했다. 작성자 확인: URL 검사 실시간 테스트, 직접 조치·보안 문제, 다시 제출, 페이지 색인 보고서 ② **#166(머지):** 안 쓰는 글 이미지를 배포에서 뺀다(원본은 그대로) ③ #167(열림): 검색창 코드가 오기 전에 친 글자를 모아 둔다(선로딩 없음) ④ #168(열림): 위 작은 정리 ⑤ #170(열림): 사이트 안 링크·앵커 검사(G3-5) ⑥ #169(열림): 홈 하이드레이션 교체를 안 기다리던 E2E 정리(`gotoHome`) ⑦ #172(열림): 큰 글자에서 헤더 고정 해제(디자인 44번, #164). **남은 것:** `large-text-header.spec.ts`의 목록 대기를 #169 머지 뒤 `gotoHome`으로(R1-1), **QA-20**(큰 글자인데 헤더가 고정인 창에서 앵커 제목이 가림, 디자인 판단 대기)
3-0-4. **2026-12-26 뒤이어:** 3-0-3의 #167~#170·#172는 모두 머지됐다. 그때 연 PR(지금은 모두 머지): **#178** E2E 서버 포트를 worktree마다 다르게 하고 서버 재사용을 끔(CI는 4173·4180 그대로, `code-reviewer` approve). **#179** `ui-ux-pro-max` skill 추가, Tailwind가 `src/`만 훑게 함(배포 CSS 96,325 → 76,294바이트, macOS 빌드, `code-reviewer`·`qa` approve). #178이 머지돼도 다른 worktree는 `main`을 받기 전까지 4173을 같이 쓴다
3-0-5. **2026-12-26~27 머지(#176~#183):** #176 디자인 44번 정정, #177 고정 헤더 실제 높이를 `--header-h`에(QA-20, #181에서 라이브 확인 후 닫음), #178·#179(3-0-4), #180 서버는 포트로 끄고 `pkill`·`killall` 금지.
   - **#182 광고 CSS 누락 수정.** 증상: 문서만 바꾼 PR의 CI에서 라이브 광고 E2E 5건 실패(280px 예약·모바일 전폭이 없음). 원인: #179의 `@import "tailwindcss" source("..")`. `.next`가 남은 채 `yarn build:live`를 하면 글 페이지가 광고 CSS 대신 다른 CSS 청크를 링크할 때가 있었다(로컬 macOS `d4fdaaa`: 6번 중 3번. `source()`만 빼면 8번 중 0번, `.next`를 지우면 6번 중 0번). Turbopack 안의 원인은 못 밝혔다. 수정: `source()`를 빼고 `@source not "../../.claude"`(10번 중 0번). 검사 추가: `check:output`이 광고 자리가 있는 글의 링크된 CSS에 `.ad-slot__box`가 없으면 실패한다(Deploy에서도 돈다). `code-reviewer`·`qa` approve, 리눅스 CI 라이브 광고 E2E 16 passed. #179의 CI가 통과한 것은 확률이었다
   - **라이브:** 배포 아티팩트의 글 HTML을 봤다(라이브 페이지는 열지 않음). `d4fdaaa` 배포와 `c20e652` 배포(광고 자리 글 15편) 모두 광고 CSS를 링크한다. Deploy는 `.next` 캐시 없이 한 번만 빌드한다
   - **#183** `css.md`에 `source("..")`를 쓰지 않는 이유. #182 머지 전의 첫 CI는 같은 증상으로 실패했고, 머지 뒤에는 #181·#183 모두 통과
   - **다음 작업:** 개발이 지금 맡은 구현은 없다. 아래 3(작성자 확인 대기), 광고 충원 뒤 CLS(2의 ①)가 남았다
3-0-6. **PRD-008 PR-M1 Mermaid(#195, 2026-12-27 머지, Deploy `d958f88` 성공, 디자인 45번 #194):** `mermaid` 펜스를 빌드 때 SVG로 바꾼다(`src/lib/content/rehype-mermaid-svg.ts`, 새 devDependency `mermaid-isomorphic` 3.1.0). `flowchart`·`sequenceDiagram`은 Mermaid `<style>`을 빼고 `mermaid.css`가 토큰으로 칠한다. 다이어그램이 있는 글을 빌드하려면 Chromium이 필요해 CI·Deploy의 설치를 빌드 앞에 둔다. `code-reviewer`·`qa` approve `ff96f95`(3라운드), 리눅스 CI E2E 496·광고 라이브 16 통과
   - **남음:** 첫 다이어그램 글은 #202(`introduce-istio`)·#204(`install-istio-ambient`)로 발행됐다(3-0-8). 라이브의 모양·Lighthouse, 실기기·Safari·스크린 리더는 확인하지 못했다
   - **남긴 관찰:** QA-26(`autonumber` 자기 호출 라벨이 번호 원과 2~3px 겹침, 디자이너 유지 결정), `control` 참여자의 같은 화살촉 정의 중복, `mermaid.spec.ts` "토큰 밖 색" 테스트가 검수 첫 실행에서 한 번 11.9초(원인 미확인, CI에서 느리거나 흔들리면 원인을 본다)
3-0-7. **#196(2026-12-27 머지):** `large-text-header.spec.ts`의 새로고침 테스트가 #194 CI에서 한 번 실패(668 기대, 637). `scrollY` 대신 제목의 화면 위치를 비교하게 고쳤다. 원인은 첫 로드의 폴백 글꼴(`font-display: optional`)로 본문이 한 줄 달랐던 것으로 **추정**(로컬에서 자간으로 재현, 리눅스 재현은 못 함). 다시 실패하면 제목 위치 값으로 본다
3-0-8. **글 발행 #202·#204(머지·배포, Deploy `b3011d8` 성공, 두 PR 모두 CI 통과):** 새 시리즈 `istio-on-eks`. #203(머지)은 1편 다이어그램을 가로 배치로 바꿨고, PR 기록상 360px에서는 네 도표 모두 상자 안 가로 스크롤이 있다. #202(2026-12-28) 1편 `introduce-istio`와 E2E 시리즈 기대값을 글 frontmatter 계산(`e2e/support/series.ts`)으로 변경. #204(2026-12-29) 2편 `install-istio-ambient` 발행과 1편의 공식 문서 링크. R1-1(`post-toolbar.spec.ts`의 시리즈 위치·편수 고정값)은 이 문서가 든 PR에서 계산값으로 바꿨다
   - **남음:** ① 본문에 SVG를 쓰면 배포에서 404: `optimize-images.mjs`는 png·jpg만 변환하고 `prune-output.mjs`는 `out/images/posts/contents`를 지운다. 본문 `<img>`라면 `check:output`이 "변환본이 아니라 원본"으로 실패시킨다(2026-12-28 `out/` 복사본에 넣어 확인). 그 밖의 참조 방식은 확인 안 함 ② 로컬 `yarn lint`가 `.claude/worktrees/**`까지 읽어 실패한다(그 폴더를 빼면 통과, CI에는 없음)
3-0-9. **2026-12-29~30 머지(#205~#228, 모두 배포, `main` `9a53120`):**
   - **글:** #206 Istio ambient 트러블슈팅 글 발행, #211 시리즈 "다음 글" 링크·ENI 글 제목, #225 글 이미지 대체 텍스트를 문장으로(파일명 → 설명)
   - **CI(#218):** Lighthouse를 작업 4개로 나눠 E2E와 동시에 돌리고, `cowork/`·`.claude/`·루트 `*.md`만 바뀐 PR은 E2E·Lighthouse를 건너뛴다. 필수 체크는 `Quality` 그대로
   - **E2E(#219):** `/privacy`(`font-display: optional`) 새로고침 검사는 글꼴을 폴백으로 고정, 초성 검색 검사도 안정화
   - **점검·기획:** #207·#212 PRD-010(승인), #208·#213·#224 디자인 46~49번, #222 SEO 점검(PRD-011), #223 코드 점검
   - **UX:** #215 PR-UX1(3열 표 칸, 목차 현재 위치, 검색 결과 제목 두 줄). #227 PR-AUD1(홈 번들에서 `zod` 제거: 홈 JS gzip 175.2 → 144.6KB, 로컬 macOS 빌드. 대비 테마의 선택·일치 표시, 표·코드 블록 접근성, About 화살표 lucide 아이콘). CI Lighthouse 8페이지 성능 97~99, 접근성·SEO 100, CLS 최대 0.030
   - **규칙·skill(#209·#210·#221):** 쓰지 않는 skill 삭제, `impeccable`은 지침 문서만(실행 파일은 내려받지 않음), 역할별 의무 skill, `design-taste-frontend`·`frontend-design`과 `DESIGN.md`가 다르면 web-designer가 판단, 검수자는 sub agent
3-1. **급하지 않은 후속(2026-12-27 처리):** ① 팔레트 청크 실패 → 재시도 E2E를 `search.spec.ts`에 넣었다 ② `chrome-review.spec.ts` R1은 `/posts/karpenter` 대신 h2가 있는 공개 글을 골라 잰다. 남은 항목 없음
3-2. **`/about` CI TBT 조사(2026-12-25, #147에서 289ms, 판정에 쓴 값 291ms, 차단선 300ms):** 값의 높낮이는 CI 러너 속도(`benchmarkIndex` 2370 → 289ms, 3510 → 86ms, 아티팩트 6개 비교), `/about`이 높은 것은 FCP 뒤 긴 작업 3개(React 청크 평가, 직후의 배치·스타일 계산, Pretendard 도착 뒤 재배치) 때문이다. 흔들림은 실행 사이에 있어 3회를 늘려도 효과가 작다. **작성자 결정, 완료(#149):** PR 댓글에 러너 속도를 표시한다. **차단선을 넘을 때는 권장안, 작성자 미결정(제안: 재실행 1회까지, 그래도 넘으면 원인 확인).** **반복되면:** `/about` 경력 구간 `content-visibility: auto`(인쇄·앵커·CLS 확인), 그다음 `/about` 글꼴 `font-display: optional`(디자인·작성자 결정). 둘 다 효과는 미검증이고 차단선은 바꾸지 않는다
3. **작성자 확인 대기:** ① G2-1 5초 테스트 3명(루트 `CONTEXT.md` "G2-1 5초 테스트 방법과 결과" 표에 기록, 보여 줄 화면은 PR #76 본문 스크린샷) ② 카카오 공유 디버거(로그인 필요, LinkedIn OG 미리보기는 확인 완료, [QA 18번](../qa/18-manual-checks.md) 1장) ③ Search Console sitemap: 작성자가 등록했으나 `가져올 수 없음`이 남아 있다. 사이트 쪽 결함은 찾지 못했다(3-0-3 ①). 한글 별칭 초안은 2026-12-21 확정, PR-24 Rich Results Test는 2026-12-25 완료, 네이버 sitemap 재제출은 작성자 완료, `main`의 branch ruleset은 Active
4. 열린 질문: 없음(REQUESTS Q26 디자인 글꼴 예외·Q27 노출 분리는 작성자 답으로 closed). 다음 번호 Q28

## 사용자에게 보이는 현재 상태 (라이브 사이트, #230 머지 기준)

- 디자인 시스템 v1.4(Terminal Graphite), 자동 배포 가동(`main` push + 매일 03:00 KST). 홈은 히어로 `$ history`·연도별 세로 리스트·카테고리 필터·사이드바(인기글·시리즈·태그), 헤더 검색 팔레트(`⌘K`), 글 상세는 목차·시리즈·관련 글·읽기 진행률·OG 자동 생성
- About은 `content/*.yaml`에서 그려지고 `resume.pdf`(A4 5쪽)가 빌드마다 생성된다. JSON-LD(글 `BlogPosting`, 홈 `WebSite`, About `ProfilePage > Person`)
- Phase 3: 태그 목록·상세(`/tags`, `/tags/[tag]`)와 시리즈 목록·상세(`/series`, `/series/[slug]`), 홈 사이드바·글 상세의 태그·시리즈 링크, 한글·초성 검색과 팔레트 `tags` 그룹, 태그·시리즈 `CollectionPage`/`BreadcrumbList` 구조화 데이터, 모든 태그·시리즈 페이지 sitemap 포함(`noindex` 없음)
- 광고: 글 상세 하단에 AdSense 광고 1개(자리 `section[aria-label="광고"]`, 280px 예약, 지연 로드, `ads: false`·`ads.enabled: false`로 끔), `/privacy`(개인정보처리방침)와 푸터 `privacy` 링크, 푸터 nav 이름 `사이트 링크`
- 조회 집계(QA-10): `next/link` 이동도 GoatCounter가 경로마다 한 번 센다(`?category=`·해시 이동은 제외, 뒤로가기는 셈). 2026-12-25 머지(#131)부터 수치가 늘어 전후 비교가 끊긴다. 다음 분기 KPI 기준치는 2026-12-25 16:10 KST 이후부터 센다(W15)
- 2026-12-25(#138·#139): 본문 글자는 DESIGN.md 크기(PC 17·모바일 약 16px), 헤더 현재 위치에 밑줄, 404에 `검색 ⌘K` 버튼, 검색 팔레트는 처음 열 때도 바로 입력된다
- 2026-12-25(#153): 브라우저 글자 크기를 키우면 목록 제목·요약·키 표시·배지·기술 칩도 함께 커진다
- 2026-12-26(#158): 홈 칩·코드 복사 버튼·글 머리 카테고리·작성자 상자 `about`을 손가락으로 누르기 쉬워졌다(보이는 모양은 같음)
- 2026-12-27~29(#195·#215): `mermaid` 다이어그램이 빌드 때 그림으로 그려진다. 긴 글을 건너뛰거나 새로고침해도 목차에 현재 위치가 남고, 모바일에서 3열 표와 검색 결과 제목이 읽힌다
- 2026-12-30(#227): Windows 대비 테마에서 검색 선택·일치 표시가 보이고, 본문 표를 키보드로 밀 수 있다
- 2026-12-30(#230): 모바일에서 그림을 확대하면 크게 열려 밀어 볼 수 있고(`fit`·`zoom`), PC에서 세로로 긴 그림이 본문보다 작아지지 않는다
- 접근성 100·SEO 100(CI `error`), 본문 이미지 WebP(≤ 200KB), 글꼴 서브셋, 주간 링크 체커(`Links` 워크플로)

## 현재 성능 기준값 (Lighthouse, 리눅스 CI, 실제 Chrome 관측, 3회 중앙값, PR #74)

| 페이지 | 성능 | LCP | CLS | TBT | 비고 |
| --- | --- | --- | --- | --- | --- |
| 홈 | 99 | 1.7s | 0.028 | 59ms | 차단선·목표선 통과 |
| 글 상세 | 99 | 1.8s | 0.030 | 41ms | 차단선·목표선 통과 |
| About | 99 | 1.7s | 0.029 | 74ms | 예외 해제(PR-19), 차단선·목표선 통과 |

차단선: 성능 ≥ 90·LCP ≤ 2.5s·CLS ≤ 0.1·TBT ≤ 300ms. 목표선(warn): 성능 ≥ 95·LCP ≤ 2.0s·CLS ≤ 0.05·TBT ≤ 200ms. 맥 로컬 Lighthouse의 CLS는 리눅스 CI와 달라 판단 근거가 아니다.

## 사용자(작성자) 작업

- G2-1 5초 테스트(지인 3명)
- Search Console sitemap: 등록은 했고 `가져올 수 없음` 상태 확인(네이버는 완료)
- 카카오 공유 디버거로 OG 확인 (로그인 필요)

## 세션 기록

| 날짜 | 한 일 | 남은 일 / 다음 첫 명령 |
| --- | --- | --- |
| 2026-12-30 | **PR-UX3: 404 요청 경로(V5)·시리즈/태그 현재 위치(V6)·단수형과 조회수 실패 시 숨김(V7)·`~` 누르는 폭(V17)·`theme-color`(V18)·검색창 마감(V19), 확대 창 3건(디자인 51번), `toc.spec` R1-2.** **교훈:** `toHaveCSS`처럼 다시 시도하는 단정은 "남아 있으면 안 되는" 값을 잠깐 뒤에 풀린 값으로 통과시킨다(터치 hover 색). 그 자리의 값을 한 번만 읽고, 새 검사는 기존 빌드에서 실패하는지 본다 | 머지 뒤 UX4 |
| 2026-12-30 | **PR-UX2: V1 모바일 이미지 확대(47번 B)·X3 확대 창 버튼 모서리.** 640px 미만은 크게(최대 900px) 열고 `fit`·`zoom`으로 바꾼다. 시안에 없던 동작 하나: `zoom`으로 되돌리면 초점을 `dialog`로 옮긴다(버튼에 남으면 화살표 키가 안 듣는다). **교훈:** "화면보다 긴 그림" 검사는 첫 그림이 아니라 가장 세로로 긴 그림을 골라야 한다 | 머지 뒤 UX3 |
| 2026-12-30 | **PR-AUD1(#227)·PR-UX1 뒤의 CI·skill 정리(3-0-9).** **교훈:** 클라이언트 컴포넌트가 상수 하나를 가져오려고 zod 스키마 파일을 import하면 zod 전체가 번들에 실린다(`check:output`이 `ZodError` 문자열로 막는다) | 끝남 |
| 2026-12-30 | **흔들리던 E2E 수정: 새로고침(#214를 막음)·초성 검색. CI 병렬화(#218)·PR-UX1(#215) 머지.** 새로고침 테스트 원인: `/privacy` 본문(`font-display: optional`)은 로드마다 웹·폴백 글꼴이 갈리고, 새로고침은 `scrollY`를 복원해 줄 수가 다르면 한 줄(30.6px) 밀린다. 테스트는 글꼴을 폴백으로 고정. **교훈:** 로드 사이의 위치를 비교하는 E2E는 글꼴을 고정한다 | 첫 문서 PR에서 E2E·Lighthouse를 건너뛰어도 `Quality`가 통과하는지 확인 |
| 2026-12-30 | **디자인 46번 V2(3열 표 칸 `6em`)·V3(목차 현재 위치)·V4(검색 결과 제목 두 줄), 브랜치 `fix/mobile-table-search-toc`.** V3 규칙은 web-designer 승인(Q28). V2는 640px 미만에만. **교훈:** 관찰자 규칙을 바꾸면 건너뛰기뿐 아니라 목차 클릭도 전부 눌러 재 본다. Firefox·Safari의 표 칸 `min-width`는 확인 못 함 | 검수 게이트 → PR, CI 속도 개선 PR(미착수) |
| 2026-12-30 | **agent team 규칙 수정(작성자 결정): 팀원 탭 그룹**(`.claude/rules/agent-team.md` "실제 브라우저 검사", 문서 PR이라 검수 게이트 생략). #209 머지 확인. | 머지 확인 |
| 2026-12-29 | **agent team 규칙 수정(작성자 결정): 검수자는 매번, `post-editor`는 글마다 새로 띄운다**(`.claude/rules/agent-team.md`, #209, 문서 PR이라 검수 게이트 생략). | 머지 확인. `.claude/agents/`·`cowork/TEAM.md`의 옛 흐름 문장은 이 PR에서 고치지 않음 |
| 2026-12-29 | **#202·#204 머지·배포 기록, `post-toolbar.spec.ts` 시리즈 고정값 제거(3-0-8).** | 이 PR 머지 확인, SVG·lint 후속 |
| 2026-12-28 | **글 발행 PR #202와 e2e 시리즈 기대값 수정(3-0-8).** **교훈:** 새 시리즈 하나로도 개수·편수 고정 기대값이 깨진다 | 끝남(2026-12-29 행) |
| 2026-12-28 | **PRD-008 PR-M1 Mermaid(#195)와 reload 테스트 수정(#196) 머지·배포 확인 기록.** **교훈:** Mermaid의 `<style>`을 빼면 흔치 않은 문법(`~~~`, `box`, 참여자 `type`)이 검정·기본색으로 남으니 토큰 밖 색을 훑는 E2E를 둔다. `scrollY` 비교는 글꼴 줄 수에 흔들린다 | PR-M2(작성자 글) 뒤 화면 확인, 작성자 확인 대기(3) |
| 2026-12-27 | **E2E 포트 분리(#178), skill PR(#179) 열기, 광고 CSS 수정(#182), 문서 #180·#183(3-0-5).** **교훈:** 빌드 설정을 바꾸면 화면이 같아도 `build` 뒤 `build:live`를 여러 번 돌려 링크되는 CSS를 본다. 한 번 통과한 CI로는 비결정적 실패를 못 거른다 | 작성자 확인 대기(3) |
| 2026-12-26 | **후속 작업 ①~⑦(3-0-3).** **교훈:** `backdrop-filter`가 있는 헤더 안의 `position: fixed` 자식은 헤더 기준이 된다. 헤더 버튼에 `focus()`를 주면 문서가 맨 위로 스크롤한다(`preventScroll`). 홈은 `gotoHome`으로 연다(#169) | #167~#170·#172 머지 확인, R1-1, QA-20 디자인 판단 |
| 2026-12-25 | **러너 속도 표시(#149)와 QA-18(#153) 구현·검수·머지.** **교훈:** 홈의 칩·목록은 하이드레이션 때 교체되므로 먼저 잡은 요소의 계산값이 빈 문자열이 될 수 있다(E2E는 재시도하는 단언을 쓰고, 단축키는 열릴 때까지 다시 누른다). 브라우저 글자 크기 설정은 CDP `Page.setFontSizes`로 확인한다(`html { font-size }`는 rem 미디어 쿼리가 따라오지 않는다) |
| 2026-12-25 | **디자인 42번 R1~R5(#138)와 QA-11(#139) 구현·검수·머지.** 둘 다 `code-reviewer`·`qa` 같은 SHA approve, CI 통과(CLS 차단선·목표선 통과, #138의 `/about` TBT 230ms만 목표선 초과, #139에서는 119ms). **교훈:** Turbopack은 next/font `adjustFontFallback: false`를 따르지 않아 `--font-mono`가 글꼴 이름을 직접 가리키게 했다(E2E가 지킴). `next/dynamic`은 청크가 바로 와도 표시가 약 300ms 늦었다(`import()`로 직접 렌더). 로컬 `yarn lhci`는 돌리지 않는다(#137) | 디자인 42번 재대조(디자인), 위 3-1 |
| 2026-12-25 | **시리즈 글 상세 200% 글자 넘침 수정**(브랜치 `fix/post-series-box-zoom`). 406px 이하에서 도구 줄의 시리즈 칸이 2~48px로 줄어 71~119px 넘쳤다(시리즈 글 7편). `.post-tools`를 size container로 두고 14rem 이하에서 두 버튼을 한 줄씩, 펼친 목록은 "← 지금 글"을 제목 아래로. 좁은 폭 200% E2E 추가(수정 전 실패 확인). 목차를 펼친 640~1024px의 넘침(QA-14, 기존 문제)도 함께 고침. 첫 시도(`1510eb5`)는 `container-type`을 모든 폭에 걸어 1280px 이상 시리즈 없는 글 본문이 32px 밀렸다(R1-1·QA-15, 검수에서 발견, 1279px 이하로 한정). 기본 글자 크기는 글 15편 × 12개 폭의 416개 상태가 main과 같음. **남음:** 200%·530~640px 접힘 상태에서 시리즈 버튼이 도구 줄 밖으로 3~13px 나감(R1-3, 페이지 가로 스크롤 없음, 기존과 같음). 320px도 8편 모두 0(giscus iframe은 로딩 중에 잠깐 20px 넘칠 수 있어 E2E는 차단하고 잰다) | #130 머지 |
| 2026-12-23 | **PRD-006 PR-AD3 문서 부분.** `DESIGN.md`에 광고 자리 규칙(위치·`section` 마크업·280px 예약·모바일 끝까지·상태 4종·지연 로드·인쇄 숨김·접근성·정책)과 문서 페이지(`/privacy`)·푸터 규칙 반영(디자인 40번 반영 목록 1~5, 6번 글꼴 예외는 이미 반영). `README.md` "광고 끄는 방법"은 현재 `deploy.yaml` build job env 구조와 맞아 그대로. STATUS 정리(PR-AD2 행·다음 작업, 오래된 세션 행 4개를 `archive/session-log-2026-11-to-12.md`로 이동). 코드 변경 없음 | 라이브 측정은 `qa` |
| 2026-12-23 | **PRD-006 PR-AD2(`AdSlot`) 구현·검수·머지(#116), 광고 노출 시작.** 작성자 결정으로 `AdSlot`·`/privacy` 유럽 동의 문장(시행일 2026-12-23)·노출 스위치(`deploy.yaml` build job env `NEXT_PUBLIC_ADS_LIVE: "1"`)를 한 PR로 냈다. 구현: `src/lib/ads.ts`(모드 1 live·0 off·없음 dev), `AdSlot`(서버)·`AdSlotLive`(클라이언트 지연 로드·push 1회·unfilled·스크립트 실패 정리), `ad-slot.css`, `site.yaml` `ads`+`ads.txt` 검증, 글 `ads`, `check:output` 모드별 개수 검사, `yarn build:live`·`check:output:live`·`test:e2e:live`와 CI 3단계. 마크업은 디자인 40번 부록 B로 `aside` → `section[aria-label="광고"]`. **리뷰 4라운드:** ① 범위(노출 분리 안 → 작성자가 한 PR로) ② **끄기 스위치 경로를 두 번 놓침**(`ads.enabled: false`에서 `check:output`·광고 E2E가 실패, README의 deploy 끄기가 Build·check 값이 달라 배포 실패) → job env 한 곳 + 광고 E2E가 설정을 읽음 + 세 경로를 CI·deploy 순서대로 증명(48단계) ③ **CI에서만 보이는 값:** 첫 CI에서 라이브 E2E가 전체 CLS 0.0197로 실패(맥 통과) → 광고와 무관한 기존 이동(글 상세 헤더, annotation으로 확인, 글꼴 교체 추정)이라 측정을 "채운 뒤 이동"으로 좁힘, 실패 시 리포트·trace 보존. QA 통과(`qa` 로컬 모의: 600px 광고 CLS 0.026/0.069). 리눅스 CI 통과(Quality 14분 16초, Lighthouse 8페이지 ✅, `/privacy` CLS 0.000). **못 한 것:** 실제 광고 로드·라이브 CLS·성능(AD-3), 실제 Chrome | PR-AD3 라이브 측정(`qa`), 후속 작은 PR(`slot` 변수명, 폴백 토큰), 규칙 제안 두 건(작성자 결정) |
| 2026-12-21 | **PRD-006 PR-AD1(`/privacy`) 구현·검수·머지(#108, 검수 게이트 첫 적용).** `/privacy`(읽기 폭, h1, 시행일, 6개 절), 푸터 `privacy` 링크·nav `사이트 링크`, sitemap·`check:output`·Lighthouse 대상 추가. 첫 CI에서 `/privacy` Lighthouse CLS 0.1123(맥 로컬 0)로 실패 → 글꼴 교체가 원인이라 본문(`.doc`)만 `font-display: optional` 예외(작성자 허용 2026-12-22, DESIGN.md 7장, `css.md`), 수정 뒤 CLS 0.000. **교훈:** CLS는 리눅스 CI에서만 보일 수 있고(폴백 글꼴 차이), 코드 변경은 `qa` 승인 뒤 push | 이월 없음 |
