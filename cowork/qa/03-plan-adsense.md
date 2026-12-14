# 03. 검증 계획: PRD-006 AdSense (AD-1~AD-5)

- 기준: PRD-006 4장 완료 조건, 3.1~3.3, 8장 개발 인계. 디자인 A-D1(광고 자리)·A-D2(`/privacy`)는 아직 없다(시안이 나오면 시안 대조 항목을 더한다)
- 작성: 2026-12-14, 구현 전 계획. PR-AD1(`/privacy`) → PR-AD2(광고 자리) → PR-AD3(라이브 측정) 순서로 각 PR 최종 커밋에서 확인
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
| 4-1 | `/privacy` 200, h1 1개 `개인정보처리방침`, 경로 `~ / privacy`, 읽기 폭 | PRD 8.4 |
| 4-2 | 모든 페이지 푸터에 `privacy` 내부 링크(44px), 헤더 메뉴에는 없음 | 3.3 |
| 4-3 | sitemap 포함, `noindex` 없음, canonical | 3.3 |
| 4-4 | 문안이 작성자 확인본과 같은지, 시행일 채워짐, 외부 링크 2개(Google 광고 설정, 파트너 사이트 데이터 사용)가 실제로 열림(새 창 표시 `sr-only`) | 9장 |
| 4-5 | Lighthouse 접근성·SEO 100(`lighthouserc.json`에 `/privacy` 추가 여부) | AD-4 |
| 4-6 | 360px 가로 넘침 0, 라이트·다크, 글자 200% | 공통 |
| 4-7 | `public/ads.txt`가 `out/ads.txt`에 있고 게시자 ID가 `site.yaml` `ads.client`와 같음(다르면 빌드 실패 규칙, 8.1) | 3.3 |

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
