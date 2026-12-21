# 03. 검증 계획: PRD-006 AdSense (AD-1~AD-5)

- 기준: PRD-006 4장 완료 조건, 3.1~3.3, 8장 개발 인계, 9.2 문안. 디자인 40번(A-D1 광고 자리 `site/post.html`, A-D2 `/privacy` `site/privacy.html`)
- 작성: 2026-12-14, 구현 전 계획. 2026-12-21 AD-4를 PRD-006 9.2·디자인 40번·문의처 결정(GitHub 링크만)에 맞춰 고침
- 확인 시점(2026-12-21부터 검수 게이트, `.claude/rules/agent-team.md`): dev가 push·PR 전에 요청한 SHA를 dev worktree `out/`에서 확인하고 dev에게 `approve @<sha>` / `조건부 통과 @<sha>` / `수정 필요 @<sha>`로 답한다. 리눅스 CI·Lighthouse 값은 PR 뒤에 나오므로 "CI 확인 대기"로 적는다. PR-AD1(`/privacy`) → PR-AD2(광고 자리) → PR-AD3(라이브 측정)
- **planner 답(2026-12-14, PRD-006 4.1, PR #93)으로 아래 가정이 확정됐다:** ① 라이브는 `NEXT_PUBLIC_ADS_LIVE=1`로 빌드한 산출물만(배포 워크플로 빌드 단계에만 둔다, 이름은 개발이 바꿀 수 있음). 기본 `yarn build`·CI·로컬은 점선 자리 표시만. CI에 라이브 빌드가 없으면 QA가 PR마다 라이브 변수로 빌드해 확인하고 결과를 PR에 기록한다 ② 점선 자리 표시도 광고 자리 1개로 센다(`aside[aria-label="광고"]`). 라이브 빌드에서는 `ins.adsbygoogle` 1개도 센다 ③ "가까워질 때": 1화면보다 확실히 멀면 0, 반 화면 안이면 1(경계는 오차를 둔다) ④ `check:output`: 기본 빌드 `.html`에 `<ins class="adsbygoogle"`·`googlesyndication`·스크립트 태그 0(JS 청크 안 로더 코드는 허용). 라이브 빌드는 공개 글 상세 html만 `ins` 1개, 초기 HTML에 `adsbygoogle.js` script 태그 없음

## 1. 원칙

- **실제 광고 스크립트를 부르지 않는다.** 로컬·CI 확인에서 `pagead2.googlesyndication.com`으로 가는 요청은 Playwright `page.route`로 가로채 빈 JS(`window.adsbygoogle = window.adsbygoogle || []`)로 응답하고, 요청 횟수만 센다. 실제 광고를 띄우거나 누르지 않는다(무효 트래픽, PRD 3.3).
- 라이브 측정(AD-3)은 작성자·dev가 PageSpeed Insights로 한다. QA는 기록(날짜·URL·값)을 확인한다.

## 2. 항목별 확인 방법

### AD-1 광고는 공개 글 상세에만 1개

| # | 방법 | 기대 |
| --- | --- | --- |
| 1-1 | 기본 빌드 `out/`에서 sitemap의 모든 URL + 404를 열어 `aside[aria-label="광고"]`(가정: 자리 표시 포함) 개수를 센다 | 글 상세 = 1, 홈·About·`/tags`·`/tags/*`·`/series`·`/series/*`·`/privacy`·404 = 0 |
| 1-2 | `ads: false` 글 | scratchpad 복사본에서 글 하나에 `ads: false`를 넣어 빌드, 또는 PR의 E2E fixture로 확인 → 0 |
| 1-3 | draft 글 | 프로덕션 빌드에 draft가 없으므로 페이지 자체 없음 확인. dev 서버로는 보지 않는다 |
| 1-4 | 인쇄 | 글 상세 `page.emulateMedia({ media: "print" })` → 광고 자리 `display: none`. `out/resume.pdf` 텍스트에 `광고` 없음 |
| 1-5 | `site.yaml` `ads.enabled: false` | 복사본 빌드에서 모든 페이지 0, 스크립트 요청 0 |
| 1-6 | 위치 | 글 상세 DOM 순서: 본문 → 광고 → 태그 → 저자 → 이전/다음 → 관련 글 → 댓글(PRD 3.1) |

### AD-2 첫 로드 때 스크립트 요청 없음, 가까워질 때 1회

(가정: 라이브용 환경 변수를 켠 빌드에서만 스크립트를 넣는다.)

| # | 방법 | 기대 |
| --- | --- | --- |
| 2-1 | 라이브 설정 빌드 + route 모의. 긴 글(`troubleshoot-cilium`) 첫 화면 로드, `networkidle` 뒤 요청 수 | 0 |
| 2-2 | 광고 자리 위쪽이 뷰포트 아래 1 화면 높이 안에 들어오게 스크롤 | 요청 1, `crossorigin="anonymous"`, URL에 `client=ca-pub-…` |
| 2-3 | 끝까지 스크롤, 위로 다시 스크롤 | 총 1회 |
| 2-4 | 짧은 글(광고 자리가 처음부터 1 화면 안) | 로드 직후 1회 허용 여부 확인(PRD 3.2 "가까워지면"과 같음) → planner 답에 따름 |
| 2-5 | `push({})` 호출 1회 | `window.adsbygoogle.length`(모의 배열) = 1 |
| 2-6 | GoatCounter·Giscus 요청 순서·시점이 광고 전과 같다 | 네트워크 기록 비교(3.2 서드파티) |

### AD-3 라이브 글 3편 PageSpeed Insights 모바일 차단선

| # | 방법 | 기대 |
| --- | --- | --- |
| 3-1 | PR-AD3 기록에 날짜·URL·성능·LCP·CLS·TBT가 3편 모두 있는지 | 성능 ≥ 90, LCP ≤ 2.5s, CLS ≤ 0.1, TBT ≤ 300ms |
| 3-2 | 광고 전 값(develop STATUS 기준값)과 비교 | 크게 나빠졌으면 보고(차단선 안이어도) |
| 3-3 | 채워지지 않은 광고(`data-ad-status="unfilled"`) 접힘이 CLS를 만들지 않는지 | 로컬에서 모의 스크립트로 `data-ad-status="unfilled"`를 화면 밖일 때·안일 때 각각 붙이고 `layout-shift` 엔트리 확인 |

QA는 라이브 광고를 직접 띄워 측정하지 않는다. 값 확인만 한다.

### AD-4 `/privacy`

| # | 방법 | 기대 |
| --- | --- | --- |
기준: PRD-006 3.3·4장 AD-4·8.4·9.2(6절 문안, 시행일 상단), 디자인 40번 A-D2(`site/privacy.html`). **문의처는 GitHub 링크만**(작성자 결정 S2, 2026-12-21). 근거는 PRD-006 9.2 "문안 (최종, 2026-12-21)"·9.1 연락처 행·5.1 표(planner PR #107, 이 계획을 쓴 시점 머지 전). 대조는 그 최종 문안으로 한다(기울임 메모는 최종본에서 모두 없앴다).

| # | 방법 | 기대 |
| --- | --- | --- |
| 4-1 | `/privacy` 200, `<title>` `개인정보처리방침 · Comstering`, h1 1개 `개인정보처리방침`, 경로 `~ / privacy`(경로 링크 44px), 읽기 폭(`.read`, 사이드바 없음), 헤더 메뉴·검색 팔레트에는 없음 | 8.4, 40번 |
| 4-2 | **시행일이 h1 바로 아래**(mono, `<time datetime="YYYY-MM-DD">`), 값이 배포일. 비어 있거나 `(PR-AD1 배포일)` 문자열이 화면에 남으면 버그(중요) | 9.2, 40번 P2 |
| 4-3 | 본문 6절이 9.2 순서와 제목대로: 1 광고(Google AdSense) · 2 방문 통계(GoatCounter) · 3 댓글(Giscus) · 4 브라우저에 저장되는 값 · 5 호스팅 · 6 문의. 머리 문단(회원 가입·개인정보 입력 없음, 외부 서비스가 브라우저와 직접 통신). 9.2의 *기울임 메모*(`(링크가 열리는지는…)`, `(S2: …)`, `(마지막 문장은 …)`)가 화면에 **남아 있지 않다**(남아 있으면 중요). 본문 텍스트를 9.2 최종 문안과 공백·마크다운 기호를 빼고 문장 단위로 대조(빠진 문장·바뀐 낱말 보고, 4-5 문장 제외). 제목 단계 건너뜀 없음(h1 → h2) | 9.2 |
| 4-4 | **6 문의는 GitHub 링크만**: `github.com/comstering` 링크 1개, 이메일 주소·`mailto:` 없음(페이지 본문 기준. 푸터의 기존 `email` 링크는 대상 아님) | S2 결정 |
| 4-5 | 1절 마지막 문장("유럽 경제 지역… 동의 메시지가 표시됩니다")의 유무가 콘솔 동의 메시지 상태(W4)와 맞는가: 켜 둔 상태면 문장이 있고, 안 켰으면 이 문장만 빠짐(켠 뒤 한 줄 PR로 넣는다, AD2 머지 전까지). **PR-AD1 기준(리드 2026-12-21): W4를 켰다는 확인이 없으므로 이 문장은 없어야 정상이다. 있으면 사실과 다른 안내라 중요 지적(수정 필요).** 작성자가 켰다고 알려 오면 기준을 바꾼다 | 9.2 최종 290행 규칙 |
| 4-6 | 외부 링크 3개 + 문의 GitHub 링크(Google 광고 설정 `adssettings.google.com`, 파트너 사이트 데이터 사용 `policies.google.com/technologies/partner-sites`, GoatCounter 개인정보 안내 `goatcounter.com/help/privacy`): href가 문안과 같음, `target="_blank"`면 `rel="noopener noreferrer"`와 `sr-only` "(새 창에서 열림)". **열리는지는 dev가 배포 전 확인한 결과를 요청서에서 본다**(QA는 외부 사이트에 요청을 보내지 않는다) | 9.2 |
| 4-7 | 모든 페이지 푸터에 `privacy` 내부 링크가 **줄 맨 끝**(`github linkedin email rss privacy`), 높이 44px, `<nav>` 이름 `사이트 링크`(`외부 링크` 아님). 대상: sitemap의 모든 URL + 404 | 3.3, 8.4, 40번 |
| 4-8 | sitemap에 `/privacy`, `noindex` 없음, canonical = 자기 주소, OG는 기본 이미지, `check:output`의 sitemap 항목 수 검사가 `/privacy`를 포함 | 3.3 |
| 4-9 | Lighthouse 접근성·SEO 100: `lighthouserc.json`에 `/privacy` 추가 여부를 보고, 리눅스 CI 값은 PR 뒤라 "CI 확인 대기"로 적는다(agent-team 6). 게이트 단계에서는 로컬 맥 Lighthouse 3회 중앙값을 참고값으로 잰다 | AD-4 |
| 4-10 | PC 1280·360 × 라이트·다크: 가로 넘침 0, h1 1개, 글자 200%(`html{font-size:200%}`) 넘침 0, 링크 포커스 링, 콘솔 오류 0, 본문 대비(`.prose` 토큰) | 공통 |
| 4-11 | 회귀: 푸터 nav 이름 변경으로 깨지는 E2E·접근성 이름이 없는지(요청서의 E2E 결과 확인), 기존 푸터 링크 4개 동작 그대로, 글 상세·홈 레이아웃 변화 없음 | 8.4 |
| 4-12 | `public/ads.txt`가 `out/ads.txt`에 그대로 있음(PR-AD1은 광고 코드를 넣지 않으므로 `site.yaml` `ads.client` 대조는 PR-AD2에서) | 3.3 |

PR-AD1에는 광고 코드가 없으므로 AD-5(로컬 요청 0)는 `out/` `.html`의 `googlesyndication` 0건만 회귀로 본다.

### AD-5 로컬·CI에서 광고 스크립트 요청 0

| # | 방법 | 기대 |
| --- | --- | --- |
| 5-1 | 기본 `yarn build`의 `out/` 모든 `.html`에서 `<ins class="adsbygoogle"`·`googlesyndication`·스크립트 태그 | 0(`check:output`이 검사, JS 청크 안 로더 코드는 허용) |
| 5-2 | 기본 빌드에서 글 상세를 끝까지 스크롤 | 스크립트 요청 0, 점선 자리 표시만 |
| 5-3 | CI 로그(E2E 네트워크 검사 테스트가 돌았는지) | PR CI `Quality` 통과 |

## 3. 화면 확인 (A-D1 시안이 나오면 대조)

- 글 상세 본문 끝 광고 자리: 라벨 `광고`(mono, mute), 구분선·여백, 예약 높이(모바일·데스크톱 값은 A-D1), 다크·라이트 배경이 토큰. PC·360 × 라이트·다크 스크린샷.
- 라벨 대비 4.5:1 이상(`mute` 토큰, `opacity` 금지).
- 자리 표시가 링크·버튼처럼 보이지 않음, 포커스가 들어가지 않음(키보드 Tab 순서에서 건너뜀, 광고 iframe 자체는 제외).
- "광고를 눌러 달라" 같은 문구 없음(3.3).

## 4. 회귀

- 글 상세 G1-4(360×640 첫 화면 안 도구 줄), 태그 링크(PR-27), 관련 글·댓글 위치, 읽기 진행률.
- Lighthouse 글 상세 CI 값(광고 스크립트 없음 상태)이 기준값과 같음.

## 5. 못 할 것으로 예상

- 실제 광고 노출과 실제 스크립트가 만드는 TBT·CLS(라이브 PSI로만 본다, AD-3).
- 유럽 동의 메시지(A4, 콘솔 설정·지역 필요).
- AdSense 콘솔 상태(자동 광고 끔 등, 작성자).
