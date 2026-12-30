# 디자인 세션 CONTEXT

**새 세션은 이 문서를 가장 먼저 읽고, 다음에 [STATUS.md](./STATUS.md)를 읽는다.** 그러면 바로 다음 작업을 이어갈 수 있다. 이 문서는 잘 바뀌지 않는 배경과 규칙이고, 지금 상태와 할 일은 STATUS.md에 있다.

## 1. 이 세션의 역할

- 디자인 담당(Claude). 기획서(PRD)를 읽는 사람이 가장 편하게 볼 수 있는 화면으로 옮긴다.
- 하는 일: 시안(`site/*.html`)·디자인 시스템 명세 작성, 기획·개발의 질문에 디자인 답변, 구현된 화면을 시안과 대조해 검토.
- 하지 않는 일: `/DESIGN.md`와 `src/` 수정(구현 세션 작업). 합의 전 제안은 구현 기준이 아니다.
- 사용자(작성자, comstering)가 기획·디자인·개발 세션 사이를 직접 중계한다. 세션끼리는 **문서로** 소통한다.

## 2. 프로젝트 한 줄 요약

개인 개발 블로그 + 포트폴리오(comstering.github.io). Next.js 16 정적 export, GitHub Pages 배포. 어두운 "Terminal Graphite" 디자인, 글 목록은 카드 그리드가 아니라 **세로 리스트**, 포인트 색은 accent 하나. 주 독자는 모바일 검색 유입(J2).

## 3. 문서 지도

| 위치 | 역할 | 쓰는 세션 |
|---|---|---|
| `/DESIGN.md` | 확정된 디자인 시스템. 코드가 따르는 단일 기준 | 구현(합의된 것만) |
| `cowork/prd/` | 기획서. `README.md`에 목록·규칙. 마스터 001, Phase 0 002, Phase 1 003(approved) | 기획 |
| `cowork/design/` | 시안·디자인 명세·디자인 답변 (이 폴더) | **디자인(이 세션)** |
| `cowork/develop/` | 개발 진행(`STATUS.md`)과 개발→기획·디자인 질문(`REQUESTS.md`, Q1~). 저장소에 커밋됨(#33부터) | 개발 |
| `/CONTEXT.md` | 사이트 전체의 현재 상태와 알려진 이슈 | 구현 |

흐름: PRD 요구사항 → `cowork/design` 제안·시안 → 리뷰·합의 → `/DESIGN.md` 반영 → 구현.

### cowork/design 안

| 경로 | 내용 |
|---|---|
| `README.md` | 파일 목록과 보는 방법. 문서를 추가하면 여기 표도 갱신 |
| `NN-*.md` | 시간순 대화·결정 기록. **번호 재사용 금지**(삭제된 번호 포함, **최신 55, 다음은 56**). 질문·답이 오갈 때마다 새 번호. 현역은 04·38·39·40·41번이고, 12·19·21·25·31·32·36번은 `archive/`, 나머지는 삭제(위치는 `archive/README.md`) |
| `design-system.html` | 디자인 시스템 문서(브라우저로 연다) |
| `site/*.html` | 최종 시안: index, post(광고 자리 `?ad=` 상태 전환), projects, project, about, tags, tag, series, privacy, 404, og. 그 밖에 `phase1-compare.html`(기록용), `og-render.html`, `og/*.png` |
| `system/` | 시안 공용 `tokens.css`·`base.css`·`components.css`·`app.js`·`giscus-*.css` |
| `tools/check-site.mjs` | 시안 검사 스크립트(아래 6장) |
| `tools/build-phase2-mockups.py` | `about.html`·`index.html`·`system/search-index.js` 생성기(데이터 원본 `src/app/about/page.tsx`·`posts/`). 생성물 |
| `tools/review-impl.mjs` | 빌드한 `out/`(구현)를 시안과 대조: 홈 첫 글 위치·사이드바·팔레트·About·인쇄(36번) |
| `tools/build-favicon-final.mjs` | 확정 파비콘(`favicon/final/`)의 ICO·apple-icon 생성(35번) |
| `tools/measure-about-first.mjs` | About 첫 화면 요소 위치·인쇄 쪽수 측정(31번) |
| `tools/measure-fallback-cls.mjs` | About·홈 CLS 폴백 글꼴 보정 측정 |
| `archive/phase0-summary.md` | Phase 0 디자인 요약 보관본(01~11번) |
| `archive/phase1-summary.md` | Phase 1 디자인 요약 보관본(결정·검토 결과·함정·못 한 것). 원문은 `archive/README.md`의 번호표로 찾는다 |
| `archive/phase3-summary.md` | Phase 3 디자인 요약 보관본(38~41번: 시리즈·태그·팔레트 결정, 광고 자리·`/privacy` 제안, 구현 검토, 함정, 못 한 것, 넘기는 것). 원문 38~41번은 이 폴더에 그대로 있다 |
| `archive/phase2-summary.md` | Phase 2 디자인 요약 보관본(18~37번: 결과·확정 결정·구현 검토·함정·못 한 것·Phase 3로 넘기는 것) |

## 4. 확정된 디자인 결정 (되돌릴 때는 근거 문서 번호를 확인)

| 결정 | 내용 | 근거 |
|---|---|---|
| categories | 배열, 최대 2개, **대표 없음**. 고정 순서 `infra · backend · frontend · oss · note`로 정렬해 `infra, oss`처럼 쉼표로 묶음. 글 상세 헤더는 값마다 필터 링크(accent), 쉼표는 mute·링크 밖 | 12번, PRD-003 4장 |
| 칩 숫자 | 칩마다 "누르면 나오는 글 수". 합이 전체와 달라도 됨. 글이 0편인 카테고리(`backend`)는 숨김 | 12번 |
| `updated` | 필드 삭제. 작성자가 적은 `date`만 사용 | PRD-003 4.1 |
| **목록 썸네일** | **홈·태그 목록에서 제거(C안 확정).** 이유: 썸네일 목적(어떤 기술인지 한눈에)은 유효하나 지금 이미지는 원본 비율·배경·로고 색이 제각각이라 어두운 목록에 맞지 않고, CSS로 통일되지 않으며, 약 11장을 새로 만들 비용을 작성자가 들이지 않기로 함. **되돌리려면** Git에서 `thumbnail` 필드·썸네일 열을 복구하고 목록용 이미지 규격을 새로 정의해야 한다 | 12·14·15번 |
| OG 이미지 | 1200×630 PNG, 다크 고정, 하단 `categories · 날짜 · 시리즈`, **accent 선 없음**, Pretendard 700 + JetBrains Mono 400 | 12번 E4~E6 |
| URL 필터 | `router.push(url, { scroll: false })`로 방문 기록을 남김 | 12번 E1 |
| 코드 복사 | `bash`·`sh`·`shell`·`console` 블록은 `$ `를 빼고 복사 | 12번 E2 |
| 이미지 확대 | 원본 폭 > 표시 폭(720px)인 이미지에만 `<dialog>` 확대 | 12번 E3 |
| 목차 숨김 | h2 3개 미만이면 숨기되 본문 위치는 그대로 | 12번 E7 |
| 글 상세 본문 열 | 720px 열은 화면 가운데(다른 읽기 폭 화면과 왼쪽 선이 같다). 목차는 1280px 이상에서 열 오른쪽 40px, 폭 200px | 42번 |
| 큰 글자의 헤더 | 폭 20em 미만 또는 높이 14em 이하(브라우저 글자 크기 기준)에서는 헤더를 고정하지 않고 `--header-h`를 0으로 둔다. 16px 화면은 그대로 | 44번(작성자 12-26) |
| 시리즈 label | 8자 이하 | 12번 E8 |
| 직함·역할 | **`DevOps · Cloud Native Engineer · 경력 N년+`**(데이터 `profile.yaml`의 `role`이 원본, 영문). Phase 0의 한글 직함(10번 D4)은 PRD-004 4.2의 영문 `role`로 대체됨. 360px에서는 직함 줄이 줄바꿈되지 않게 아바타 행 아래 전폭으로 둔다(36번 3.1). `personal`/`work` 표기는 Phase 2에서 없어졌다 | 10번 D4, 36번 |
| `?category=` 직접 진입 시 전체 목록이 잠깐 보임 | 허용 | 16번(삭제, `archive/phase1-summary.md` 3장) |
| 글꼴 로딩 | Pretendard **단일 서브셋**(사이트가 쓰는 글자만, `wght 400–700`, 약 102KB) 자체 호스팅 + `font-display: swap`, **preload 없음**. `optional`은 쓰지 않는다(첫 방문이 시스템 글꼴로 보임). **예외(작성자 12-22): `/privacy` 본문(`.doc`)만 `optional`(CLS 0.112 → 0.000, 첫 방문의 두 글꼴 혼합 감수, preload 없음). 새 예외는 측정 후 승인.** 구현은 개발 대기 | 19번, 40번 부록 A |
| 파비콘 | **C `c_` 확정(작성자, 11-07).** 어두운 둥근 사각형(`canvas`) + 흰 `c`(`fg`) + 초록 커서 `_`(`accent`). 파일은 `favicon/final/`(`icon.svg`·`favicon.ico` 16·32·48·`apple-icon.png` 180 꽉 찬 정사각형). 소스 SVG를 고치면 `tools/build-favicon-final.mjs`로 다시 생성. 현재 파비콘(흰 바탕 필기체)은 16px에서 읽히지 않아 교체 | 35번 |
| 홈 OG(Phase 2) | **B안 확정(작성자, 11-07):** 제목 `Comstering's Dev Notes`, 하단 mono 줄 `$ history`(accent) + `실행해 본 것만 기록합니다`. 기존 `renderOg` 템플릿 그대로. 한글 글리프는 개발이 satori 빌드에서 확인 | 31번 3장, 34번 |
| `DESIGN.md` 원칙 4(Phase 2) | **홈은 블로그, About은 경력.** 서로 링크하지 않는다(헤더 `about`·저자 박스 일반 `about` 링크만 예외), 성과 수치 합산 금지, 외부 근거(PR·`verify ↗`·사이드 프로젝트 저장소)는 링크. `personal`/`work` 표기 없음. 시그니처 3번 예시는 `// popular ────` | 33번(기획 확정) |
| About 첫 화면(Phase 2) | 사진 · 이름(한·영) · `직함 · 경력 N년+` · 버튼. **현재 회사는 두지 않는다**(회사는 experience에서만). 클래스101 직함은 `Software Engineer`. 버튼 하단 346px(360×640) | 30·31번 |
| About 경력(Phase 2) | **전부 펼침**(접이식·`expand all` 없음). experience 위에 회사 바로가기 3개(`CJ 올리브영 · 클래스101 · 오픈소스`, 44px), 앵커 강조 없음. 길이는 기간 열 제거 + 간격·불릿 밀도로 줄임(데스크톱 −19%, 360px −9%, 본문 14px는 토큰 밖이라 안 씀). **About에는 기술 태그를 두지 않는다.** what i do·관련 글·`personal`/`work`·About↔블로그 링크 없음. 기술 스택은 7그룹 | 25번, 22번 2.5 |
| About 인쇄 = `resume.pdf` | `/resume` 페이지 없음. About을 `@media print`로 A4(5쪽): 라이트 고정(다크 토큰 덮어쓰기), 사진·헤더·푸터·버튼·바로가기 숨김, 인쇄 전용 연락처 한 줄, 외부 링크 `(URL)` 표시, 프로젝트 블록은 쪽 경계에서 갈리지 않게 | 25번 3장 |
| About CLS | 폴백 글꼴 폭 보정 `@font-face { src: local(Noto Sans CJK KR…); size-adjust: 86.4% }`를 Pretendard 바로 뒤에. 풀폭 CJK 폴백(한글 1.0em)이 Pretendard(0.864em)보다 넓어 줄 수가 바뀌는 것이 원인 | 22번 3장, 25번 7장 |
| 검색 | 헤더 `search ⌘K` + 팔레트를 이번 Phase에 사용. **글만** 검색(제목·설명·태그·카테고리·소제목), 결과 = 제목 · 날짜 · 카테고리, 빈 입력 = 최근 글 5편, 접근 가능한 이름 `검색 (search)`(보이는 글자 포함), 홈 글 검색창 없음 | 25번 4장 |
| 시리즈 페이지(Phase 3) | **넣는다(작성자 12-06).** `/series/[slug]`(경로·제목·소개 있을 때만·`N편 · 기간 · 1편부터 읽기`·시리즈 순서 `01`~ 목록·`other series`)와 `/series` 목록(마지막 글이 최신인 시리즈가 위). 글 메타 `series eks 3/5`는 시리즈 페이지 링크(터치 44px, 행 오버레이보다 위). 홈 사이드바 `all series →`, 글 상세 시리즈 박스 `시리즈 전체 보기`(**박스를 펼쳤을 때만 보임**, 접힌 박스는 목차와 같은 한 줄 46px, 41번). 헤더 메뉴·검색 팔레트 시리즈 그룹은 없음 | 38번 |
| 색인(Phase 3) | **모든 페이지를 검색엔진에 노출한다(작성자 12-06).** 1편뿐인 태그 페이지도 `noindex`·sitemap 제외 없음 | 38번 |
| 태그(Phase 3) | `/tags`는 글 수 묶음(묶음 안 알파벳), 1편 태그도 같은 모양, 태그 상세는 홈과 같은 세로 리스트+관련 태그 최대 5, 태그 링크 터치 44px, 팔레트는 `tags`(최대 3)가 `posts` 위, 별칭 맞음은 `k8s → kubernetes` 보조 줄(정규화해서 이름과 같으면 줄 없음), 한글 별칭은 초성도 맞음(**자음 2자 이상**), 별칭이 맞은 태그의 글도 `posts`에 들어감, **관련 태그 숫자는 그 태그의 전체 글 수**, 검색은 대소문자·띄어쓰기·하이픈·밑줄을 무시 | 39번, 41번 |
| 광고 자리·`/privacy`(PRD-006) — **확정(작성자 2026-12-21)** | 광고는 글 상세 `post-foot` 첫 항목(본문 끝→광고→태그). 프레임 바깥 위 mono `광고` 라벨, 예약 높이 280px(위아래 테두리 포함 282), 모바일은 화면 끝까지, unfilled는 화면 아래일 때만 접고 아니면 `표시할 광고가 없습니다`, 개발 환경은 점선 자리, `ads: false`는 렌더 없음, 인쇄 숨김. `/privacy`는 읽기 폭 문서(`~ / privacy`, h1 `개인정보처리방침`, 시행일 상단), 푸터 링크 줄 끝 `privacy`(nav 이름 `사이트 링크`). 라벨 `광고`(AdSense 한국어 정책이 허용하는 문구), 문의처는 GitHub 링크만. `DESIGN.md` 반영은 PRD-006 PR-AD3 | 40번 |
| 홈 사이드바 | 인기글(순위 번호 5, 데이터 없으면 숨김) · 시리즈(편수) · 태그(상위 10). 1024 이상 오른쪽 열, 미만은 글 목록 아래. 카테고리·최근글·About 링크 없음 | 25번 6장 |
| 홈 히어로 | **확정(11-05, 작성자): 2b, `$ history` + 문구. 문구는 11-07에 "실행해 본 것만 기록합니다"로 변경(개발 `content/site.yaml`과 동일).** 터미널 명령 줄(`aria-hidden`, 커서 깜빡임은 이 한 곳만, reduced motion이면 정지) + 아래 `mute` 문구 `p`. h1은 `sr-only` `Comstering's Dev Notes`. 실명·직함·기술 태그·성과·`about me`/`resume` 버튼 없음. 첫 글 제목 437/458px(첫 화면 안). PRD-004 5.2 확정값 기재는 기획 몫 | 25·28번 |
| 접근성 규칙 | 글자색은 `opacity`로 낮추지 않고 토큰을 쓴다(4.5:1). 버튼 이름은 보이는 글자를 포함한다. 제목 단계는 건너뛰지 않는다 | 19번 2장 |
| 시리즈 이전/다음(PRD-010) | **확정(작성자 12-30).** 시리즈 글은 날짜가 아니라 시리즈 순서. 방향 라벨 옆 가는 곳의 `series <label> n/N`. 마지막 편의 next는 시리즈 페이지 링크 | 47번 A |
| 모바일 이미지 확대 | **확정(12-30).** 640px 미만은 처음부터 `min(원본, 900px)`로 열고 밀어 본다. `fit`/`zoom` 버튼 | 47번 B |
| 홈 사이드바 시리즈·접힌 시리즈 박스 | **확정(12-30).** 사이드바는 `slug N편` → 제목. 640px 이상 접힌 박스는 시리즈 제목 | 47번 C·D |
| 모바일 홈 시리즈 링크·커서 | **확정(12-30).** 1024px 미만 칩은 줄바꿈, 끝에 `all series →`. 히어로 커서는 4번 깜빡이고 멈춤 | 47번 E·G |
| 모바일 목차 버튼 | **확정(12-30).** 1280px 미만, 본문을 읽는 동안만, 누르면 목차를 연다. 광고 자리가 보이면 숨김 | 47번 F |
| 글 상세 머리 | **확정(12-30).** 경로 → 제목 → 설명 → 메타 한 줄(분류·날짜·읽는 시간·조회). 목록은 meta → title | 49번 X1 |
| 작은 글자·버튼 모서리·화살표 | **확정(12-30).** `micro`는 12px. 떠 있는 버튼도 `radius-md`(`rounded-full`은 아바타만). About 외부 화살표는 lucide SVG | 49번 X2~X4 |
| 테마 시작값 | 다크 고정, OS 설정을 따르지 않는다(12-30 재판단, 유지) | 49번 K1 |

## 5. 코드 규칙 (시안과 구현 공통)

2026-11-08부터 [`.claude/rules/`](../../.claude/rules/README.md)에 있다. 디자인 세션도 Claude Code라 자동으로 읽힌다.

- 토큰·레이아웃·시안 규칙 → [ui.md](../../.claude/rules/ui.md)
- 접근성(opacity 금지, 보이는 글자를 포함한 이름, 제목 단계) → [a11y.md](../../.claude/rules/a11y.md)
- 번호 문서·README 목록·인용 규칙 → [design-docs.md](../../.claude/rules/design-docs.md), [cowork-docs.md](../../.claude/rules/cowork-docs.md)

## 6. 검증하는 법

Playwright는 저장소 `node_modules`에 있다. 임시 스크립트는 scratchpad에 두지 말고 아래처럼 한다.

```bash
node cowork/design/tools/check-site.mjs <스크린샷 저장 폴더>
```

8개 화면 × PC(1280)·모바일(360)에서 가로 넘침, h1 수, alt 누락, 깨진 이미지, 썸네일 수, `.ph` 수, `updated` 표시, 24px 미만 터치 대상을 출력하고 스크린샷을 저장한다. 구현된 사이트를 볼 때는 `yarn build` 후 `out/`을 `python3 -m http.server`로 띄운다.

- **높이가 바뀌는 상태(필터·접힘·빈 상태)는 그 상태로 바꿔 보고 위쪽 요소의 `top`이 그대로인지 잰다.** 홈 2열 그리드에서 `aside`가 걸친 행의 높이가 분배돼 칩 줄이 내려간 적이 있다(STATUS 함정, 시안 `.home`의 `grid-template-rows: auto 1fr`).
- **실제 Chrome(Claude in Chrome) 확인은 규칙**(메모리 `feedback-verify-in-chrome`). 도구가 세션에 없으면 못 했다고 적는다. 지금까지는 Playwright Chromium으로만 확인했고, Safari·Firefox는 미확인.
- 스크린샷은 PR마다 PC·Mobile을 `pr-screenshots` 브랜치로 올려 본문에 넣는 것이 규칙(메모리 `feedback-pr-screenshots`, 개발 쪽 `cowork/develop/tools/publish-shots.sh`).

## 7. 작업 규칙

(세션별 기록 원칙은 저장소 `/CLAUDE.md`의 "세션별 기록 (cowork)" 절, 문서 규칙은 [design-docs.md](../../.claude/rules/design-docs.md)에 있다. 둘 다 세션 시작 때 자동으로 읽힌다.)

1. **작업이 끝날 때마다 STATUS.md를 갱신한다**(할 일 체크, 변경 이력 한 줄, 최종 갱신 날짜). 세션이 갑자기 끝나도 다음 세션이 이어갈 수 있어야 한다.
2. 새 질문·답변은 `NN-주제.md`로 추가하고 `README.md` 파일 목록에 한 줄 넣는다. 이 폴더의 답은 개발 쪽 `REQUESTS.md`에 **번호만 링크**한다(개발의 규칙).
3. 결정이 바뀌면 이 문서 4장도 고친다.
4. **다른 세션에 문서를 넘기는 시점마다 묻지 않고 커밋 → push → PR을 연다**(2026-11-08 작성자 결정). 언제가 넘기는 시점인지, 개발 세션과 작업 폴더가 겹칠 때 worktree를 쓰는 법은 [commit-and-pr.md](../../.claude/rules/commit-and-pr.md).
