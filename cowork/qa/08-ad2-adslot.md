# 08. PR-AD2 검수 게이트: 광고 자리 `AdSlot` + 노출 스위치 + `/privacy` 유럽 문장 (PRD-006 AD-1·AD-2·AD-5)

- 대상: `feat/pr-ad2-adslot-b`. 라운드 1 `54611eb`(wt/dev) → 최종 `aced35d`(wt/dev2, 요청 SHA는 `3f01938`. `aced35d`는 그 위에 `deploy.yaml` 변수를 job 수준으로 옮긴 커밋이고 `src/`가 같아서 같은 `out/`·`out-live/`로 판정)
- 기준: [03 계획](./03-plan-adsense.md) AD-1·AD-2·AD-5·S-1~S-5, PRD-006 3.1·3.2·4.1·8.2·9.2, 디자인 40번, 작성자 결정 2026-12-23(한 PR, 머지 = 광고 노출, W3 자동 광고 끔·W4 유럽 메시지 게시)
- 날짜: 2026-12-23 · 환경: macOS 로컬 정적 빌드, `yarn serve` 포트 4100에 기본(`out/`)·라이브(`out-live/`)를 번갈아, Playwright Chromium PC 1280×800·360×740, 라이트·다크. 광고 도메인(googlesyndication·doubleclick·googleadservices·adtrafficquality 등)은 모두 `route`로 가로채 `adsbygoogle.js`만 모의 JS로 응답하고 나머지는 abort했다. **외부로 나간 광고 요청 0, 클릭 없음**
- 산출물(커밋 안 함): scratchpad `qa/ad2.mjs`, `qa/ad2-*.log`, `qa/ad2-err.mjs`, `qa/ad2-past.mjs`, `qa/s4*/`(되돌리기 빌드), `qa/shots-ad2/`

## 1. 판정

| 라운드 | SHA | 판정 | 내용 |
| --- | --- | --- | --- |
| 1 | `54611eb` | 수정 필요 | QA-6 범위(작성자 결정과 다름: `deploy.yaml` `"0"`, `/privacy` 그대로), QA-7 되돌리기 경로에서 `check:output`이 실패 |
| 2 | `aced35d` | **approve** | 중요 0. 제안 QA-8(선택자 `section`). QA-6·QA-7 닫음 |
| 3 | `3e9ca41`(PR #116, `aside` → `section`) | 수정 필요(테스트만) | 제품 코드 지적 0, QA-8 닫음. QA-9: CI `E2E (ads live)` CLS 테스트가 로드 때 이동까지 세서 리눅스에서 실패 |
| 4 | `d7a8183`(테스트만) | **approve** | 채운 뒤 이동만 합산 + 600px 유효성 테스트. QA 모의 측정과 같은 창. 두 테스트 desktop·mobile 각 3회 12건 통과. QA-9 닫음 |
| 최종 | `2c4ee93`(PR #116, `d7a8183` 뒤 CI·테스트만) | **approve** | 리눅스 CI run 51230794554 통과: `E2E (ads live)` 16건(desktop 8·mobile 8), Lighthouse 8페이지. `src/` 변경 없음 |

## 2. 항목별 결과 (`aced35d`)

| # | 확인 | 결과 |
| --- | --- | --- |
| AD-1 기본 | sitemap 52 + 404 = 53페이지: 공개 글 15편만 `[aria-label="광고"]` 1·`ad-slot--dev` 1·`ins` 0, 그 밖 0 | 통과 |
| AD-1 라이브 | 같은 53페이지: 글 15편만 자리 1·`ins.adsbygoogle` 1(`data-ad-client` = `ca-pub-2657417531473772`, `data-ad-slot` = `4759556285`, `auto`, `full-width-responsive`, `display:block`), 그 밖 0 | 통과 |
| 1-6 인쇄 | 4조합 × 두 빌드 `display: none` | 통과 |
| 1-7 모양 | 본문 뒤 footer 첫 항목, 다음이 태그. 프레임 282px(280 + 테두리), 태그와 48px, 360에서 x=0·폭 360, PC 폭 720, 가로 넘침 0. 라벨 `광고` mono 12px·`aria-hidden`·프레임 위, 대비 5.19(라이트)/6.53(다크). 프레임 안 링크·버튼 0. 기본 빌드 문구 `광고 자리 · 개발 환경에서는 광고를 불러오지 않습니다` | 통과 |
| 1-8 서버 렌더 | JS를 끈 컨텍스트에서도 282px 프레임, 태그 위치 같음 | 통과 |
| 1-9 키보드·접근성 | Tab 250회 중 광고 자리 포커스 0, 이름 `광고` 1개 | 통과 |
| AD-2 지연 로드 | 긴 글: 로드 0 → 자리 2화면 아래 0 → 1.6화면 아래 1(`rootMargin 100%`) → 반 화면·끝·위·끝 계속 1, `push` 1. `script[data-ads-loader]` 1개, `crossorigin="anonymous"`, `?client=ca-pub-…`. 가장 짧은 글(자리 2.8화면 아래)도 0 → 1 | 통과 |
| 2-6 클라이언트 이동 | 홈 → 글 → 이전/다음 글: 스크립트 1개 유지, 글마다 `push` 1 | 통과 |
| 2-7 unfilled | 화면 아래 → `hidden`, 화면 안·지나친 뒤 → `ad-slot--empty` + `표시할 광고가 없습니다`(282px 유지). PC·360 CLS 0(지나친 뒤 1280에서 한 번 0.020이 나왔으나 8회 재측정에서 0, 광고 자리 bbox는 그대로라 광고와 무관한 이동이다. 같은 크기의 로드 중 이동이 CI에서 QA-9로 드러났다) | 통과 |
| R1-4 스크립트 실패 | `adsbygoogle.js` abort: 화면 아래 `hidden`, 화면 안 `ad-slot--empty`, CLS 0 | 통과 |
| 2-8 서드파티 | GoatCounter·Giscus 요청 시점 그대로 | 통과 |
| AD-5 기본 | 53페이지 모두 열고 글 끝까지 스크롤: 광고 도메인 요청 0. HTML 56개에 `<ins class="adsbygoogle"`·`pagead2.googlesyndication.com`·`adsbygoogle.js` 스크립트 태그 0(라이브도 스크립트 태그 0) | 통과 |
| S-1 변수 | `deploy.yaml` job env `NEXT_PUBLIC_ADS_LIVE: "1"` 한 곳(Build·Check build output 공통). `ci.yaml`은 변수 없음(라이브는 `build:live` 스크립트로 테스트용 별도 산출물). `.env*` 없음 | 통과 |
| S-3 `/privacy` | 1번 절 끝 유럽 문장이 PRD-006 9.2와 글자 그대로 같음(두 빌드). `<time dateTime="2026-12-23">`, sitemap lastmod 2026-12-23, `배포일` 문자열 없음 | 통과(머지일이 다르면 상수 조정, 요청서 1번) |
| S-4 되돌리기 | `aced35d`를 `git archive`로 꺼내 빌드. `ads.enabled: false`: `build:live`+`check:output:live`, deploy 모드(변수 1로 `build`+`check:output`), 기본 `build`+`check:output` 모두 통과, 라이브 53페이지 자리·`ins`·광고 요청 0. 글 `ads: false`(karpenter): deploy 모드 통과, karpenter만 0·나머지 14편 1 | 통과 |
| 회귀 | 360 홈·About·`/privacy`·`/tags/kubernetes`·글 상세 넘침 0·h1 1, 4조합 콘솔 오류 0 | 통과 |

## 2-1. 라운드 3 (`3e9ca41`) 다시 본 것

- 광고 자리 `<section class="ad-slot…" aria-label="광고">`(article·main 안). ARIA 스냅샷 `region "광고"` 1, `complementary` 0, main 안 `aside` 0. axe-core 전체 실행(기본·라이브, 두 글)에서 광고 관련 위반 0. `landmark-unique` 1건은 yaml 코드 블록 `pre[role=region]` 중복으로 기존 사항
- `[aria-label="광고"]` 선택자로 기본 45·라이브 69항목 다시 통과. CSS에 `aside` 선택자 없음
- PR #116 본문의 되돌리기 표 S1·S2는 QA S-4 결과와 같다. S3(deploy `"0"`)는 dev 결과 인용

## 2-2. 채우기 전 이동의 정체 (R5-2 annotation, CI 아티팩트 `e2e-lighthouse-reports` → `playwright-report-live`)

| 프로젝트 | 테스트 | 채우기 전 layout-shift |
| --- | --- | --- |
| desktop | 280px 채움, 600px 유효성 | 1건, value **0.019694**(첫 CI 실패 값 0.0197과 같음), 탐색 후 142ms·239ms. 움직인 노드: `DIV.mt-10`(post-tools), `P.mt-4 text-lead`(설명), `P.mt-6 …font-mono`(메타 줄), `#text` |
| mobile | 같음 | 0건 |

로드 직후 글 머리 제목 블록의 높이가 바뀌어 그 아래 요소가 밀린 것이다. 광고 자리와는 무관하다. 글꼴 교체(swap)로 제목 줄바꿈이 달라진 것으로 **추정**한다(기존 글 상세 리눅스 CI CLS 0.030과도 맞는다). 글꼴 로드 시각까지 맞춰 본 직접 증거는 없다.

## 3. 라이브 CLS (S-5)

**CI는 기본 빌드(점선 자리)로만 Lighthouse를 재므로 라이브 광고의 CLS를 잡지 않는다. 머지 전 근거는 아래 QA 로컬 모의 측정뿐이다.** 실제 광고의 크기·지연·iframe 동작은 반영하지 못했고, 실측은 배포 뒤 AD-3(PageSpeed Insights 라이브 글 3편)이다.

| 모의 광고 | 채워질 때 위치 | CLS(PC 1280) | CLS(360) |
| --- | --- | --- | --- |
| 250px, 280px | 화면 안 | 0 | 0 |
| 600px(예약 280px 초과, 프레임 602px로 자람) | 화면 안 | 0.026 | 0.069 |
| 600px | 화면 아래 | 0 | 0 |
| unfilled·스크립트 실패 | 화면 안·아래 | 0 | 0 |

## 4. 지적 이력

| # | 등급 | 내용 | 결과 |
| --- | --- | --- | --- |
| QA-6 | 중요 | `54611eb`가 작성자 결정(한 PR, 머지 = 노출)과 다름 | `9d3269c`·`aced35d`에서 수정, 닫음 |
| QA-7 | 중요 | `ads.enabled: false`로 라이브 빌드하면 산출물은 광고 0인데 `check:output:live`가 글 15편 "자리 0개"로 실패(설정을 읽지 않음) | `9d3269c`(check:output)·`3f01938`(E2E)에서 수정, QA가 다시 빌드해 닫음 |
| QA-8 | 제안 | 디자인 40번 정정(PR #114)·PRD-006 정정(PR #113)이 광고 자리를 `section[aria-label="광고"]`로 바꾼다. `aced35d`는 `aside` | `3e9ca41`에서 `section`으로 바꿈, 닫음 |
| QA-9 | 주요(테스트) | `ads-live.spec.ts:105`가 `__cls`를 페이지 로드부터 더해(`buffered`) 리눅스 글꼴 교체 이동(0.0197)까지 세서 CI가 2회 실패(run 51229557347). 태그 위치는 그대로라 광고 문제 아님. 광고를 채우기 직전에 0으로 맞추면 된다 | `d7a8183`에서 수정, 닫음(리눅스 CI 확인 대기) |

## 5. 못 한 것

- 실제 광고 로드와 실제 광고의 CLS·성능(AD-3, 배포 뒤).
- 실제 Chrome(이 세션에 도구 없음), Safari·실기기.
- 리눅스 CI는 `2c4ee93`에서 통과를 확인했다(새 라이브 3단계 포함). 리눅스 글꼴 교체를 로컬에서 재현하지는 못했다.
