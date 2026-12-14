# 02. 검증 계획: PR-28 한글 검색·팔레트 태그 그룹 (PRD-005 G3-2, G3-4)

- 기준: PRD-005 5.5(검색 보완), 4.1(별칭), 1장 G3-2·G3-4, 디자인 39번 "D-18 팔레트 태그 그룹"
- 작성: 2026-12-14, 구현 전 계획. 최종 확인은 `reviewer`가 "머지 가능"을 낸 뒤 최종 커밋에서 한 번(결과는 `04-pr28.md`)
- 환경: dev worktree에서 `yarn build` → `yarn serve out -l 4100`. Playwright Chromium(PC 1280×800, 모바일 360×740), 라이트·다크. 실제 Chrome은 도구가 있으면 쓴다
- 별칭 값(`tags.yaml` 한글 별칭)은 작성자 확인 전 초안이다. 아래 예시(`카펜터`, `쿠버네티스`)는 PRD 예시이고, PR에 실제로 들어간 별칭으로 바꿔 확인한다

## 1. 자동 검증 (먼저)

`yarn lint` → `check:tokens` → `check:content` → `build` → `check:output` → `build:resume` → `test:e2e`. CI `Quality`와 Lighthouse 댓글(리눅스)도 본다. 통과해도 아래 항목을 직접 본다.

## 2. 검색 결과 (G3-2, 5.5)

팔레트를 `⌘K`(PC)·헤더 검색 버튼(360)으로 열고 입력한다. 각 행은 PC 라이트에서 먼저, 표시 항목(3장)은 네 조합 모두.

| # | 입력 | 기대 | 근거 |
| --- | --- | --- | --- |
| S-1 | `카펜터` | `tags` 그룹에 `#karpenter 3편` + 보조 줄 `카펜터 → karpenter`. 글 결과에 Karpenter 글 3편(`karpenter`, `install-karpenter`, `custom-networking-karpenter-eni-troubleshooting`) | G3-2, 5.5 별칭 |
| S-2 | `k8s` | `tags`에 `#kubernetes 7편` + 보조 줄 `k8s → kubernetes`. 글 결과에 kubernetes 태그 글 7편 | G3-2 |
| S-3 | `custom networking`, `custom-networking`, `customnetworking`, `Custom_Networking` | 네 입력 모두 `#custom-networking` 태그와 글 2편(`eks-custom-networking`, `custom-networking-karpenter-eni-troubleshooting`) | G3-2, 정규화 |
| S-4 | `ㅎㄱ` | 제목에 "후기"가 든 글 2편(`aws-solutions-architect-associate-review`, `terraform-associate-004-review`)이 결과에 있다. "문제 해결" 글도 초성 `ㅎㄱ`이라 함께 나올 수 있음(허용, planner 확인 2026-12-14) | G3-2, 초성 |
| S-5 | `ㅋㅍㅌ` | `#karpenter`(별칭 `카펜터`의 초성) | 39번 D-18 |
| S-6 | `ㅎ` (초성 1자) | 초성 검색이 돌지 않는다(2자 이상 규칙). 오탐 대량 없음 | 5.5 초성 |
| S-7 | 소제목에만 있는 한글 단어의 초성 | 초성은 소제목을 보지 않는다 → 맞지 않음 | 5.5 "본문 소제목은 초성 대상에서 뺀다" |
| S-8 | `kub` | `#kubernetes` 이름 앞부분 일치, 보조 줄 없음 | 39번 순서 |
| S-9 | 태그가 4개 이상 맞는 입력(예: `c` 또는 `e`) | 태그는 3개만 보이고 그룹 라벨 N은 전체 개수. 순서: 완전 일치 > 앞부분 > 중간 > 별칭, 같으면 글 수 많은 순 | 39번 |
| S-10 | 가중 | 같은 입력에서 제목 일치 글이 태그·별칭 일치 글보다 위, 초성 일치는 가장 아래 | 5.5 가중 |
| S-11 | `zzzz` | `‘zzzz’에 대한 글이나 태그가 없습니다.` + 보조 문구(한글 이름·초성 안내) | 39번 빈 결과 |
| S-12 | 빈 입력 | 지금처럼 `recent` 글 5편, 태그 그룹 없음 | 39번 |
| S-13 | 태그만 맞고 글 0 | `posts` 라벨 숨김 | 39번 |
| S-14 | 기존 회귀 | `karpenter` → 3편, `ENI` → 3편(소제목 줄), 대소문자 무시, 최신 글 먼저 | PRD-004 G2-8, 기존 E2E |
| S-15 | 분해된 자모 입력(NFD `카펜터`) | NFC와 같은 결과 | 5.5 NFC |

## 3. 팔레트 동작·표시

| # | 항목 | 방법 | 조합 |
| --- | --- | --- | --- |
| P-1 | 태그 행 Enter → `/tags/<태그>` 이동(G3-2 끝) | `k8s` → ↓ 없이 Enter(첫 행이 태그) → URL `/tags/kubernetes` | PC·360 |
| P-2 | 키보드만으로 태그 행 → 글 행 이동 | ↓↑로 태그 3개 → 글로 넘어가고 `aria-activedescendant`가 이어진다(태그 `pi-0`~, 글은 그 뒤) | PC |
| P-3 | 클릭·탭 | 태그 행 클릭 → 태그 페이지, 행 높이 44px 이상 | 360 |
| P-4 | 접근성 | 태그·글 행 모두 `role="option"`, `role="status"` 문구 `태그 N개, 글 M개` | PC |
| P-5 | 강조 | 검색어 부분 accent, 보조 줄 mono 11px, 별칭 줄에서 검색어 accent | 4조합 스크린샷 |
| P-6 | 360px | 팔레트 안 가로 넘침 0, 긴 별칭 보조 줄이 넘치지 않음 | 360 라이트·다크 |
| P-7 | 회귀 | 포커스 트랩, Esc 복귀, `/` 단축키, 배경 스크롤 잠금(O-8), 처음 열기 전 인덱스 미요청 | 기존 E2E + 직접 |
| P-8 | 콘솔 | 팔레트 열기·입력·이동 중 오류 0 | 4조합 |
| P-9 | 홈 사이드바 | PR-27에서 태그가 링크로 바뀐 뒤 `search:open` 이벤트가 남아 있다. 사이드바 태그 클릭이 팔레트를 열지 않고 태그 페이지로 간다(회귀) | PC |

## 4. 인덱스와 성능 (G3-4)

| # | 항목 | 방법 | 기준 |
| --- | --- | --- | --- |
| I-1 | 인덱스 크기 | `gzip -c out/search-index.json | wc -c`(지금 2,883B, 글 15편). PR의 100편 fixture 결과와 그 측정 방법 확인 | ≤ 50KB gzip(100편) |
| I-2 | 인덱스 내용 | 태그 목록 `{ n, c, a }`(이름·글 수·별칭), draft 글·draft 전용 태그 없음, 글 수 = 공개 글 기준 | 39번, D2 |
| I-3 | 첫 결과 시간 | 인덱스 로드 뒤 입력 → 결과까지. `performance.now()`로 `카펜터`·`ㅎㄱ`·`k8s` 각 10회 중앙값, 100편 fixture가 있으면 그것으로도 | ≤ 100ms |
| I-4 | 처음 열기 전 요청 없음 | 페이지 로드 뒤 `search-index.json` 요청 0(기존 동작 유지) | Phase 2 |
| I-5 | Lighthouse | CI 댓글에서 기존 6페이지 차단선 유지 | PRD-001 5.1 |

## 5. 데이터 검증 (4.3)

| # | 항목 | 방법 |
| --- | --- | --- |
| D-1 | 별칭을 두 태그에 넣으면 빌드 실패 | scratchpad 복사본에서 `tags.yaml`을 바꿔 `yarn build` → 실패 메시지 확인. dev worktree는 건드리지 않는다 |
| D-2 | 별칭이 다른 정규 태그 이름과 같으면 실패 | 위와 같음 |
| D-3 | 글 frontmatter에 한글 별칭을 쓰면 실패하고 정규 태그를 안내 | 위와 같음 |

dev worktree의 git 상태를 바꾸면 안 되므로 D-1~D-3은 E2E·단위 테스트(`content-schema.spec.ts`)에 있으면 그 결과를 인용하고, 없으면 scratchpad 복사본에서만 한다. 복사가 무거우면 "못 했다"로 적고 테스트 추가를 dev에게 요청한다.

## 6. 판정 기준

- **수정 필요:** S-1~S-4, P-1 중 하나라도 실패(G3-2), I-1·I-3 기준 초과(G3-4), 기존 검색 회귀(S-14, P-7), 콘솔 오류.
- **조건부 통과:** 별칭 초안이 작성자 확인 전, 리눅스 CI 미확인 등 알려진 한계만 남음.
- **통과:** 위 전부 통과.

## 7. 못 할 것으로 예상

- 실제 Chrome(도구가 없으면), Safari·iOS 한글 IME 조합 중 입력(조합 중 `input` 이벤트), 실기기.
