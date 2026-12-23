# 03. 검증 계획: PRD-006 AdSense (AD-1~AD-5)

- 기준: PRD-006 4장 완료 조건, 3.1~3.3, 8장 개발 인계, 9.2 문안. 디자인 40번(A-D1 광고 자리 `site/post.html`, A-D2 `/privacy` `site/privacy.html`)
- 작성: 2026-12-14, 구현 전 계획. 2026-12-23 AD-1·AD-2·AD-5를 PRD-006 4.1 기준으로 다시 씀. 2026-12-21 AD-4를 PRD-006 9.2·디자인 40번·문의처 결정(GitHub 링크만)에 맞춰 고침
- 확인 시점(2026-12-21부터 검수 게이트, `.claude/rules/agent-team.md`): dev가 push·PR 전에 요청한 SHA를 dev worktree `out/`에서 확인하고 dev에게 `approve @<sha>` / `조건부 통과 @<sha>` / `수정 필요 @<sha>`로 답한다. 리눅스 CI·Lighthouse 값은 PR 뒤에 나오므로 "CI 확인 대기"로 적는다. PR-AD1(`/privacy`) → PR-AD2(광고 자리) → PR-AD3(라이브 측정)
- **planner 답(2026-12-14, PRD-006 4.1, PR #93)으로 아래 가정이 확정됐다:** ① 라이브는 `NEXT_PUBLIC_ADS_LIVE=1`로 빌드한 산출물만(배포 워크플로 빌드 단계에만 둔다, 이름은 개발이 바꿀 수 있음). 기본 `yarn build`·CI·로컬은 점선 자리 표시만. CI에 라이브 빌드가 없으면 QA가 PR마다 라이브 변수로 빌드해 확인하고 결과를 PR에 기록한다 ② 점선 자리 표시도 광고 자리 1개로 센다(`[aria-label="광고"]`). 라이브 빌드에서는 `ins.adsbygoogle` 1개도 센다 ③ "가까워질 때": 1화면보다 확실히 멀면 0, 반 화면 안이면 1(경계는 오차를 둔다) ④ `check:output`: 기본 빌드 `.html`에 `<ins class="adsbygoogle"`·`googlesyndication`·스크립트 태그 0(JS 청크 안 로더 코드는 허용). 라이브 빌드는 공개 글 상세 html만 `ins` 1개, 초기 HTML에 `adsbygoogle.js` script 태그 없음

## 1. 원칙

- **실제 광고 스크립트를 부르지 않는다.** 로컬·CI 확인에서 `pagead2.googlesyndication.com`으로 가는 요청은 Playwright `page.route`로 가로채 빈 JS(`window.adsbygoogle = window.adsbygoogle || []`)로 응답하고, 요청 횟수만 센다. 실제 광고를 띄우거나 누르지 않는다(무효 트래픽, PRD 3.3).
- 라이브 측정(AD-3)은 작성자·dev가 PageSpeed Insights로 한다. QA는 기록(날짜·URL·값)을 확인한다.

## 2. 항목별 확인 방법

### 공통 (PR-AD2 검수 게이트, 2026-12-23 PRD-006 4.1·3.1·8.2 기준으로 다시 씀)

- **두 산출물을 본다.** ① 기본 빌드 = dev worktree의 `out/`(요청 SHA, 작업 트리가 깨끗하면 재사용) ② 라이브 빌드 = `NEXT_PUBLIC_ADS_LIVE=1`(또는 dev가 요청서에 적은 이름·방법)로 **dev worktree 밖에서** 만든 별도 산출물. dev worktree의 `out/`을 덮어쓰지 않도록, 요청서의 방법이 없으면 같은 SHA를 내 scratchpad로 `git worktree add --detach` 또는 `git archive`로 꺼내 빌드한다(dev의 git 상태는 바꾸지 않는다). 라이브 산출물은 `<scratchpad>/qa/` 아래에 둔다. 서버는 qa 포트 4100 하나로 기본·라이브를 번갈아 띄운다
- **외부 광고 요청은 하나도 내보내지 않는다.** 두 빌드 모두 Playwright에서 `**/*googlesyndication.com/**`, `**/*doubleclick.net/**`, `**/*googleadservices.com/**`, `**/*google.com/adsense/**`, `**/*adtrafficquality.google/**`를 `route`로 가로챈다. `adsbygoogle.js`는 모의 JS(`window.adsbygoogle = window.adsbygoogle || []; window.adsbygoogle.push = function(o){ (window.__adPushes = (window.__adPushes||0)+1); return Array.prototype.push.call(this,o) }`)로 응답하고 나머지는 `abort`한다. 요청 URL과 횟수만 기록한다. 광고를 클릭하지 않는다
- **범위(작성자 결정 2026-12-23): PR-AD2 한 PR에 `AdSlot` + 노출 스위치(`deploy.yaml`의 `NEXT_PUBLIC_ADS_LIVE=1`) + `/privacy` 유럽 동의 문장·시행일을 담고, 머지 = 광고 노출이다.** 그래서 아래 S-1~S-5를 같이 본다(앞서 계획한 "스위치를 머지와 분리" 확인은 취소)
  - S-1 변수 위치: `NEXT_PUBLIC_ADS_LIVE`가 `.github/workflows/deploy.yaml` 빌드 단계에만 있고 `ci.yaml`·`package.json` 스크립트·`.env*`에는 없다(diff와 `grep`). 기본 빌드(dev `out/`)는 AD-5대로 광고 0
  - S-2 라이브 빌드(QA가 별도로 빌드)에서 AD-1·AD-2·CLS(2-7, 2-10)·인쇄(1-6)·`ads: false`(1-3)
  - S-3 `/privacy`: 1절 끝 유럽 동의 문장이 PRD-006 9.2 최종 문안과 글자 그대로 같고, 시행일(`time`·sitemap lastModified)이 요청서에 적힌 머지일 값이다(AD-4 4-2·4-5를 이 기준으로 바꿈)
  - S-4 되돌리기: `content/site.yaml` `ads.enabled: false`로 바꾼 복사본을 **라이브 변수를 켠 채** 빌드해 모든 페이지 `aside`·`ins`·광고 요청 0, `check:output` 통과를 확인한다(복사본은 scratchpad, dev worktree는 건드리지 않음)
  - S-5 라이브 CLS는 CI가 잡지 않는다(CI는 기본 빌드). **QA의 라이브 빌드 측정(모의 광고, 로컬)이 머지 전 유일한 사전 근거**이고 실제 광고 크기·지연은 반영하지 못한다는 점을 보고에 적는다. 실측은 PR-AD3(라이브 PSI)
- 선택자(2026-12-23 디자인 40번 정정 PR #114·PRD-006 정정 PR #113): 광고 자리는 `section[aria-label="광고"]`(이전 `aside`). QA는 요소 이름에 묶이지 않게 `[aria-label="광고"]`로 센다
- 조합: PC 1280·360 × 라이트·다크. 긴 글 `troubleshoot-cilium`, 짧은 글 1편(광고 자리가 첫 화면 가까이 있는 글), `ads: false` 글

### AD-1 광고는 공개 글 상세에만 1개

| # | 방법 | 기대 |
| --- | --- | --- |
| 1-1 | **기본 빌드**: sitemap의 모든 URL + 404를 열어 `[aria-label="광고"]`, `ins.adsbygoogle`, `.ad-slot--dev`를 센다 | 공개 글 상세(`ads !== false`) = `aside` 1·`ad-slot--dev` 1·`ins` 0. 홈·About·`/tags`·`/tags/*`·`/series`·`/series/*`·`/privacy`·404 = 모두 0 |
| 1-2 | **라이브 빌드**: 같은 방법 | 공개 글 상세 = `aside` 1·`ins.adsbygoogle` 1(`data-ad-client`=`site.yaml` `ads.client`, `data-ad-slot`=`postBottom`, `data-ad-format="auto"`, `data-full-width-responsive="true"`, `style="display:block"`), 점선 자리 표시 0. 그 밖 페이지 = 0 |
| 1-3 | `ads: false` 글 | 실데이터에 있으면 그 글, 없으면 PR의 E2E fixture·단위 테스트 결과를 인용. 라벨·프레임까지 통째로 0(자리 표시도 없음, 3.1 제외) |
| 1-4 | `ads.enabled: false` | E2E·스키마 테스트 결과 인용. QA가 직접 바꿔 빌드해야 하면 scratchpad 복사본에서만 |
| 1-5 | draft | 프로덕션 빌드에 draft 글 페이지가 없음(sitemap·`out/`) |
| 1-6 | 인쇄 | 글 상세 `emulateMedia({ media: "print" })`에서 `aside` `display: none`(두 빌드). `out/resume.pdf` 텍스트에 `광고`·`광고 자리` 없음 |
| 1-7 | 위치·모양(3.1, 디자인 40번) | DOM 순서 본문 → `aside` → 태그 → 저자 → 이전/다음 → 관련 글 → 댓글. 라벨 `광고`는 프레임 바깥 위, mono 12px, mute, `aria-hidden`. 프레임 안쪽 높이 280px(테두리 포함 282px), `--line` 테두리·`--surface` 배경, 안에 링크·버튼 없음, `#tag` 행과 48px. 360px에서 화면 끝까지(x=0, 폭 360), PC 폭 720. 라이트·다크 배경이 토큰. 기본 빌드 문구 `광고 자리 · 개발 환경에서는 광고를 불러오지 않습니다` |
| 1-8 | 높이가 서버 HTML에 있음 | JS를 끈 컨텍스트(`javaScriptEnabled: false`)에서도 `aside`와 280px 프레임이 그려지고, JS를 켠 뒤 `#tag` 행의 위치가 같다 |
| 1-9 | 키보드·접근성 | Tab 순서에 광고 자리가 들어오지 않음(모의 `ins`는 빈 요소). `aside` 이름 `광고` 1개, 랜드마크 중복 없음. 라벨 대비 4.5:1 이상 |

### AD-2 첫 로드 때 스크립트 요청 없음, 가까워질 때 1회 (라이브 빌드 + 모의)

| # | 방법 | 기대 |
| --- | --- | --- |
| 2-1 | 긴 글 첫 화면 로드, `networkidle` + 1초 뒤 `adsbygoogle.js` 요청 수 | 0. 초기 HTML(`out/posts/*.html`)에 `adsbygoogle.js` `<script>` 태그 없음 |
| 2-2 | 자리 위쪽이 뷰포트 아래 **반 화면 안**에 오게 스크롤 | 요청 1, `crossorigin="anonymous"`, URL `…/pagead/js/adsbygoogle.js?client=<ads.client>` |
| 2-3 | 자리가 **1 화면보다 확실히 먼**(예: 2 화면 아래) 위치까지만 스크롤 | 0(경계는 오차를 둔다, 4.1) |
| 2-4 | 끝까지 스크롤, 다시 위로, 다시 아래로 | 총 1회. `push({})` 1회(`__adPushes` = 1) |
| 2-5 | 짧은 글(자리가 처음부터 1 화면 안) | 로드 뒤 요청 1회(가까워진 상태라 바로 부르는 것이 기준과 맞음), 2회 이상 없음 |
| 2-6 | 클라이언트 이동(홈 → 글 → 다른 글, `next/link`) | 스크립트 태그 1개 유지, 글마다 `push({})` 1회씩, 중복 로드 없음 |
| 2-7 | unfilled(3.1): 모의로 `ins`에 `data-ad-status="unfilled"`를 붙인다 ① 프레임이 화면 아래(`top > innerHeight`)일 때 → 접힘(`hidden`) ② 화면 안·지나친 뒤 → 접지 않고 `표시할 광고가 없습니다`(`ad-slot--empty`) | ①② 모두 `layout-shift` 엔트리가 화면 안 요소에 생기지 않음(CLS 증가 0) |
| 2-8 | 서드파티 순서 | GoatCounter·Giscus 요청 시점이 기본 빌드와 같다(3.2) |
| 2-10 | 라이브 CLS(S-5) | 라이브 빌드 + 모의(빈 `ins`, 그리고 모의로 `ins`에 300×250·336×280·자리보다 큰 600px 높이 요소를 넣은 경우)에서 글 상세를 끝까지 스크롤하며 `layout-shift` 합계. 프레임보다 큰 광고는 아래로 자라므로 그때의 이동량을 따로 적는다 | 280px 안의 광고는 CLS 0, 큰 광고의 이동량은 기록(판단은 리드·작성자) |
| 2-9 | 콘솔 | 모의 상태에서 오류 0(abort된 광고 부가 요청의 네트워크 오류는 분리해서 적는다) |

### AD-5 기본 빌드에서 광고 스크립트 요청 0

| # | 방법 | 기대 |
| --- | --- | --- |
| 5-1 | 기본 빌드 `out/`의 `.html` 전부에서 `<ins class="adsbygoogle"`·`pagead2.googlesyndication.com` | 0. 모든 파일에서 `adsbygoogle.js`를 스크립트 태그로 박은 곳 0(JS 청크 안 로더 코드는 허용). `check:output`이 이 기준으로 바뀌었는지 diff로 확인 |
| 5-2 | 기본 빌드에서 모든 sitemap 페이지를 열고 글 상세는 끝까지 스크롤 | `googlesyndication`·`doubleclick` 등 광고 도메인 요청 0(route로 세기만 함) |
| 5-3 | 라이브 빌드 `check:output`(라이브 모드)이 있으면 결과 확인: 공개 글 상세만 `ins` 1, 나머지 0, 초기 HTML에 스크립트 태그 없음 | 4.1 |
| 5-4 | E2E | 요청서의 `test:e2e` 결과 인용(AD-5 네트워크 검사 테스트가 있는지). 리눅스 CI는 PR 뒤 |
| 5-5 | `ads.txt` | `out/ads.txt`의 게시자 ID = `site.yaml` `ads.client`(빌드 검증, 8.1) |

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
| 4-5 | 1절 마지막 문장("유럽 경제 지역… 동의 메시지가 표시됩니다")의 유무가 콘솔 동의 메시지 상태(W4)와 맞는가: 켜 둔 상태면 문장이 있고, 안 켰으면 이 문장만 빠짐(켠 뒤 한 줄 PR로 넣는다, AD2 머지 전까지). PR-AD1 기준(리드 2026-12-21)은 "없어야 정상"이었다. **PR-AD2 기준(작성자 2026-12-23): 이 PR에서 문장을 넣는다. 9.2와 글자 그대로 같아야 한다(S-3)** | 9.2 최종 290행 규칙 |
| 4-6 | 외부 링크 3개 + 문의 GitHub 링크(Google 광고 설정 `adssettings.google.com`, 파트너 사이트 데이터 사용 `policies.google.com/technologies/partner-sites`, GoatCounter 개인정보 안내 `goatcounter.com/help/privacy`): href가 문안과 같음, `target="_blank"`면 `rel="noopener noreferrer"`와 `sr-only` "(새 창에서 열림)". **열리는지는 dev가 배포 전 확인한 결과를 요청서에서 본다**(QA는 외부 사이트에 요청을 보내지 않는다) | 9.2 |
| 4-7 | 모든 페이지 푸터에 `privacy` 내부 링크가 **줄 맨 끝**(`github linkedin email rss privacy`), 높이 44px, `<nav>` 이름 `사이트 링크`(`외부 링크` 아님). 대상: sitemap의 모든 URL + 404 | 3.3, 8.4, 40번 |
| 4-8 | sitemap에 `/privacy`, `noindex` 없음, canonical = 자기 주소, OG는 기본 이미지, `check:output`의 sitemap 항목 수 검사가 `/privacy`를 포함 | 3.3 |
| 4-9 | Lighthouse 접근성·SEO 100: `lighthouserc.json`에 `/privacy` 추가 여부를 보고, 리눅스 CI 값은 PR 뒤라 "CI 확인 대기"로 적는다(agent-team 6). 게이트 단계에서는 로컬 맥 Lighthouse 3회 중앙값을 참고값으로 잰다 | AD-4 |
| 4-10 | PC 1280·360 × 라이트·다크: 가로 넘침 0, h1 1개, 글자 200%(`html{font-size:200%}`) 넘침 0, 링크 포커스 링, 콘솔 오류 0, 본문 대비(`.prose` 토큰) | 공통 |
| 4-11 | 회귀: 푸터 nav 이름 변경으로 깨지는 E2E·접근성 이름이 없는지(요청서의 E2E 결과 확인), 기존 푸터 링크 4개 동작 그대로, 글 상세·홈 레이아웃 변화 없음 | 8.4 |
| 4-12 | `public/ads.txt`가 `out/ads.txt`에 그대로 있음(PR-AD1은 광고 코드를 넣지 않으므로 `site.yaml` `ads.client` 대조는 PR-AD2에서) | 3.3 |

PR-AD1에는 광고 코드가 없으므로 AD-5(로컬 요청 0)는 `out/` `.html`의 `googlesyndication` 0건만 회귀로 본다.


## 3. 화면 확인 (디자인 40번 A-D1, 세부는 AD-1 1-7)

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
