# 11. 사이트 전체 실제 Chrome 검수 (`main` `431cd63`)

- 대상: `431cd63` 코드의 정적 빌드(광고 없는 기본 빌드), 라이브는 읽기만
- 기준: PRD-005 G3-1~G3-6, DESIGN.md, `.claude/rules/ui.md`. 과거 보고서(01·04·05·06·08·10)의 "실제 Chrome 확인 못 함"을 메운다
- 날짜: 2026-12-25 · 환경: macOS 로컬, `yarn serve` 포트 4100
  - **Chrome**: 작성자의 실제 Chrome(Claude in Chrome), 창 폭 1488px. 좁은 폭은 iframe
  - **Chromium**: Playwright Chromium. 360·406px과 53개 URL 반복 측정
- 산출물(커밋 안 함): scratchpad `qa/sweep.mjs`, `qa/hit.mjs`, `qa/gc.mjs`, `qa/z200_*.png`

## 1. 판정

**수정 필요.** 주요 버그 2건(QA-10 집계 누락, QA-12 글자 200% 넘침), 사소 2건(QA-11, QA-13). 그 밖의 화면·키보드·검색·글 상세 기능은 실제 Chrome에서 통과했다. **G3-6은 실패**다.

## 2. 로컬 결과

| 항목 | 확인 | 환경 | 결과 |
| --- | --- | --- | --- |
| 화면 | 다크: 홈·글·`/about`·`/tags`·`/series/eks-from-scratch`·`/privacy`·404. 라이트: 홈·글·`/about` | Chrome | 통과 |
| 테마 전환 | 헤더 버튼으로 전환, 페이지를 옮겨도 유지 | Chrome | 통과 |
| 검색 팔레트 | `karp` → 태그 1·글 3, ↓로 선택 이동, Esc로 닫힘. 헤더 버튼으로 열고 Esc → 포커스가 검색 버튼으로 돌아오고 포커스 링이 보임. 단축키로 열었으면 원래 자리(body) | Chrome | 통과 |
| 팔레트 첫 열기 | Cmd+K 직후 친 글자가 사라짐 | Chrome | **실패(QA-11)** |
| 목차 | 항목 클릭 → 제목이 헤더(65px) 아래 88px에 멈추고 현재 항목 표시가 바뀜 | Chrome | 통과 |
| 시리즈 박스 | 클릭으로 펼침, Enter로 접힘, `aria-expanded` 일치 | Chrome | 통과 |
| 코드 복사 | Enter → `copied` → 약 2초 뒤 `copy`. 넘긴 값이 원문과 같음 | Chrome | 통과. 작성자 클립보드를 덮지 않으려고 `writeText`를 가로챔(실제 클립보드 쓰기는 못 함) |
| 이미지 확대 | Enter로 열림, Esc로 닫힘, 포커스가 이미지로 돌아옴 | Chrome | 통과 |
| 키보드 이동 | 첫 Tab은 `본문으로 건너뛰기`. 홈 Tab 60회 순서가 화면 순서와 같음. 글 제목의 포커스 링은 행 전체에 표시됨 | Chrome, 링 위치는 Chromium | 통과 |
| 카테고리 필터 | infra 선택 → 목록 변경, 칩 줄 위치 유지 | Chrome | 통과 |
| 콘솔 | 본 페이지에서 앱 오류 0(GoatCounter의 localhost 안내만). 53개 URL에서는 404 확인용 주소의 404만 | Chrome·Chromium | 통과 |
| 링크 | 53개 URL의 내부 링크·앵커. `/resume.pdf`만 404(이 빌드에는 `build:resume`을 안 돌림, 라이브는 200) | Chromium | 통과. 외부 링크는 확인 안 함 |
| 가로 넘침 100% | 360px 라이트·다크, 53개 URL | Chromium | 통과(0건) |
| 가로 넘침 200% | 360px 라이트, 406px 다크, 53개 URL | Chromium, 일부 Chrome iframe | **실패(QA-12)**: 시리즈 글 7편. 나머지 0건 |
| 터치 영역 | 헤더 로고·검색 버튼 44px | Chromium 360px | 통과. 일부 미달(QA-13) |

## 3. 라이브 결과 (읽기만)

| 항목 | 결과 |
| --- | --- |
| Rich Results Test `/about` | 통과: 프로필 페이지 유효 1개 |
| Rich Results Test `/tags/eks` | 통과: 탐색경로 유효 1개 |
| Rich Results Test `/` | 크롤링 성공, "감지된 항목 없음". 홈의 JSON-LD는 `WebSite`뿐이고 이 테스트가 보여 주는 리치 결과 유형이 아니라 버그로 보지 않는다 |
| G3-6 GoatCounter | **실패**: `/tags`는 집계가 있다. `/tags/eks`·`karpenter`·`kubernetes`·`cilium`, `/series`, `/series/eks-from-scratch`·`cilium-on-eks`는 공개 counter API가 404(집계 없음). 원인 후보는 QA-10 |
| OG | `/`·`/about`·`/tags/eks`·`/series/eks-from-scratch`의 og 태그가 있고 이미지는 모두 1200×630. **미리보기 도구로는 못 했다**(LinkedIn Post Inspector는 URL 제출과 재수집이 필요해 하지 않음) |
| 정적 파일 | `resume.pdf`·`rss.xml`·`sitemap.xml`·`search-index.json`·`ads.txt` 200, 없는 주소 404 |

## 4. 버그

### QA-10 (주요) 사이트 안에서 이동하면 GoatCounter에 집계되지 않는다

- 재현(Chromium, count 요청은 모의하고 `allow_local`을 켬): `/` 로드 → 1건. 홈에서 `#eks` 클릭 → 추가 0건. `/tags` 클릭 → 추가 0건. `/series/eks-from-scratch` 직접 열기 → 1건
- 기대: 페이지가 바뀔 때마다 그 경로가 한 번 집계된다
- 원인: `src/app/layout.tsx`의 `count.js`는 전체 로드 때 한 번만 보낸다. `next/link` 이동은 전체 로드가 아니다
- 영향: 태그·시리즈는 주로 안에서 눌러 들어가므로 G3-6과 KPI 기준치가 낮게 나온다. 홈에서 눌러 읽은 글도 글 조회수와 `popular`에서 빠진다
- 고칠 때: 첫 로드와 겹쳐 두 번 세지 않는지, `?category=` 변경과 뒤로가기를 셀지 정해야 한다. 고친 날부터 수치가 늘어 전후 비교가 끊기므로 날짜를 기록한다(planner)

### QA-11 (사소) 검색 팔레트를 처음 열 때 바로 친 글자가 사라진다

- 재현(Chrome): 페이지를 새로 로드 → Cmd+K → 바로 `karp`. 팔레트는 열리지만 입력창이 비어 있다
- 측정: 단축키부터 입력창 포커스까지 첫 번째 313ms(`/about`)·307ms(`/tags`), 두 번째 12ms. 두 번째는 바로 친 `cilium`이 모두 들어간다
- 원인: `SearchButton`이 팔레트 코드를 처음 열 때 불러온다(PRD-004 5.7의 의도). 서버가 로컬인데도 약 300ms라 내려받기 외의 지연도 있어 보인다(추정)
- 제안: 유휴 시간이나 버튼 hover·focus 때 미리 불러오기, 또는 열리는 동안 친 글자를 모아 `initialQuery`로 넘기기

### QA-12 (주요) 글자 200%에서 시리즈 글이 가로로 넘친다

- 리드가 먼저 발견해 developer가 맡고 있다. 재현됨
- 360px: `create-eks`·`custom-networking-karpenter-eni-troubleshooting`·`eks-custom-networking`·`karpenter` 119px, `install-karpenter`·`introduce-cilium-cni`·`troubleshoot-cilium` 117px
- **406px도 넘친다**: 앞의 4편 87px, 뒤의 3편 71px. 실제 Chrome iframe에서 `create-eks`는 360px 119px, 406px 89px
- 넘치는 요소는 `.series__toggle`. 목차가 없는 `install-cilium-eks`는 시리즈 박스가 있어도 0px이라 `contents`와 한 줄에 놓일 때만 생긴다

### QA-13 (사소, 제안) 터치 영역이 44px에 조금 못 미치는 곳

- 글 끝 작성자 상자의 `about` 링크 43.5px(QA-1과 같은 종류), 홈 카테고리 칩 약 42px(`::after`가 테두리 안쪽 기준이라 2px 모자람), 코드 복사 버튼 약 42px
- 글 머리의 카테고리 링크(`infra`)는 높이 17px이다. DESIGN.md의 "터치 영역은 44px 이상"과 다르다. 예외로 둘지는 web-designer가 판단한다

## 5. 못 한 것

- 실제 IME 조합 입력. Chrome 도구는 완성된 글자를 넣어 조합 과정을 대신하지 못한다
- 360px 실제 Chrome 창(iframe과 Playwright로 대신함), Safari·Firefox·실기기, 스크린 리더 낭독
- 실제 클립보드 쓰기, OG 미리보기 도구
- 라이브 글 상세(`/posts/*`)와 광고(무효 트래픽 위험으로 열지 않음). 광고 충원 뒤 CLS는 09에 그대로 남는다
- 라이트 테마의 태그·시리즈·`/privacy`·404는 이번에 Chrome에서 직접 보지 않았다(360px 라이트는 Chromium 측정만)

## 6. QA-12 수정 검수 게이트 (`fix/post-series-box-zoom`)

**`수정 필요 @1510eb5`**. 처음에 approve했다가 철회했다. QA가 시리즈 글만 재서 시리즈 없는 글의 회귀(QA-15, `code-reviewer`가 발견)를 놓쳤다. 다음 SHA부터는 글 전체의 본문 위치를 `main`과 비교한다. 환경은 위와 같고, 수정 빌드와 `main` 빌드를 같은 조건으로 비교했다.

| 확인 | `main` | `1510eb5` |
| --- | --- | --- |
| 시리즈 글 8편, 200%, 접힘 320·360·406px | 7편, 최대 127·120·88px | 0 |
| 같은 조건 480px | 4편, 최대 14px | 0 |
| 200%, 시리즈 펼침 320·360px | 6편 75px, 1편 35px | 0 |
| 320~480px, 100·125·150·200%, 접힘·시리즈 펼침·목차 펼침 전체 | 넘침 있음 | 0 |

실제 Chrome iframe(`karpenter`)에서도 320·360·406px 200%와 360px 100%가 0이다. 360px·200%에서 포커스 링과 Enter 펼침, 버튼 높이 44px 이상을 확인했다(Chromium).

### QA-15 (주요) 1280px 이상에서 시리즈 없는 글의 본문이 32px 밀린다

- 글 15편을 360·768·1024·1279·1280·1440px에서 `main`과 비교했다. 시리즈 없는 7편이 1280·1440px에서 `.prose` 위치와 문서 높이가 모두 +32px이다. 나머지 76개 조합은 같다(Chromium, 글자 100%)
- 원인: 1280px부터 목차가 숨어 빈 `.post-tools`의 여백이 `container-type` 때문에 겹치지 않는다
- 제안: `container-type`을 1279px 이하에만 두기(QA가 시험하지는 않음)

### QA-14 (사소) 640px 이상에서 목차를 펼치면 시리즈 박스가 넘친다

- `main`과 `1510eb5`의 값이 같은 기존 문제다. 200%는 640~1024px에서 2~4편(최대 403px), 150%는 640~768px, 125%는 640px 1편 19px이다. 100%는 0
- 원인: 목차가 한 줄을 다 쓰면 시리즈 박스가 다음 줄의 `auto` 열에 놓이고, 줄바꿈하지 않는 제목(`.series__now`)이 열을 늘린다
- 제안: 1279px 이하에서 `.post-tools > details[open] ~ .series { grid-column: 1 / -1; }`. Chrome에 주입해 두 경우(768px·640px)가 0이 되는 것을 확인했다
- 못 한 것: 리눅스 CI, 브라우저 설정의 글꼴 크기 변경(`html` font-size 주입으로 대신함)

### 라운드 2: `approve @81014bc`

| 확인 | 결과 |
| --- | --- |
| QA-15: 글 15편 × 12개 폭(320~1440) × 접힘·시리즈 펼침·목차 펼침, 글자 100% | 540개 상태의 문서 높이, 본문 위치, 도구 줄 요소 위치·크기가 `main`과 같음(Chromium) |
| QA-12·QA-14: 같은 상태를 125·150·175·200%와 200% 다크로 | 넘침 0. `main`은 200%에서 45개 상태, 최대 403px |
| 실제 Chrome iframe: 200% 5경우, 100% 1280px 2경우 | 넘침 0, `apply-aws-iac` 1280px 본문 468.75(`main`과 같음) |

배치를 비교할 때는 이미지를 먼저 모두 불러오고 전환 효과를 꺼야 한다. 그러지 않은 첫 측정은 344개 상태가 다르다고 나왔다(고정한 뒤 0). 키보드·포커스는 `1510eb5`에서 본 결과다.

## 7. QA-10 수정 검수 게이트 (`fix/goatcounter-spa-pageviews`)

**`approve @e396d4f`**. 실제 `count.js` 내용을 쓰고 전송은 브라우저 안에서 가로챘다. 통계 서버로 나간 집계 요청은 0건이다(Chromium, 따로 적은 것만 Chrome).

| 흐름 | 결과 |
| --- | --- |
| `/` → `/tags/eks` → `/tags` → 뒤로 → 앞으로 → `/about` | 이동마다 1건, 경로·referrer·제목 맞음. `main`은 첫 `/` 1건뿐 |
| 같은 링크 다시 클릭, 카테고리 필터 2번, 목차 해시, 해시 뒤로가기 | 0건 |
| 검색 팔레트로 글 이동, 404 → `/`, 전체 로드 | 각 1건 |
| `count.js` 차단 | 이동 정상, 오류 0 |
| 화면 | 53개 URL × 360·1280px에서 문서 높이와 제목·본문·푸터 위치가 `main`과 같음 |
| 실제 Chrome: `/` → 태그 → `/about` → 뒤로 | 3건, 값 맞음(`count` 함수를 가로챔) |

### QA-16 (사소) 느린 연결에서 제목이 빈 채로 전송될 때가 있다

- 느린 4G 등 세 가지 느린 조건에서 글 15편씩 45건 중 1건, 그때 제목이 채워지기까지 289ms(지연은 100ms 고정). 별도의 더 느린 흐름에서도 1건
- 경로와 건수는 맞다. `popular`는 경로로 집계해 영향이 없다
- 제안: 제목이 채워질 때까지 기다리되 상한을 둔다

알려진 한계: `count.js`가 오기 전에 떠난 페이지는 빠진다(`main`도 같음). 100ms 안에 연달아 이동하면 앞 페이지의 제목이 뒤 페이지 것으로 간다.

못 한 것: 실제 대시보드 반영(배포 뒤 G3-6 재확인), 리눅스 CI, Safari.

### 라운드 2: `approve @d46fc93`

제목이 채워질 때까지 기다리고 상한을 2초로 둔 변경만 다시 봤다(Chromium).

| 확인 | 결과 |
| --- | --- |
| QA-16: 글 15편 × 조건 4가지 × 2번 = 120건(느린 조건 90건) | 빈 제목 0, 이전 제목 0, 모두 1건씩. 제목이 가장 늦게 채워진 때는 616ms |
| 제목이 끝까지 빔 | 약 2.1초 뒤 제목 없이 1건 |
| 기다리는 중에 다시 이동 | 두 페이지가 1건씩 |
| 위 표의 흐름과 화면 비교 | 같은 결과. 통계 서버로 나간 집계 요청 0건 |

실제 Chrome은 `e396d4f`에서 본 결과다. 제목을 기다리는 동안(최대 약 2초) 사이트를 떠나면 그 1건은 빠질 수 있다(코드로 판단, 재현은 안 함).
