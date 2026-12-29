# 46. 사이트 전체 디자인 검토 (2026-12-29, 12-30 skill 재검토)

_디자인 → 개발·기획·작성자. 화면·시각·사용성만 본다. IA·콘텐츠·흐름은 기획의 PRD-010(#207)이 맡는다._

**결론:** 데스크톱은 시안대로 정돈돼 있고, 문제는 대부분 **모바일에서 글을 읽는 도중**(이미지·표·검색 결과·긴 글 이동)에 있다. `V`는 고칠 곳(결정 불필요), `D`는 작성자 결정이 필요한 제안이다. 크기: **S** = CSS·문구 몇 줄, **M** = 컴포넌트 동작 변경 + E2E.

**12-30에 디자인 skill 3개로 다시 판단해 바뀐 것:** 상위 5개의 순서(V5 → V6), V4·V11·V13 권장 조정, V16~V19·D5 추가. 근거와 채택하지 않은 권고는 [6장](#6-skill-재검토-2026-12-30).

## 디자이너 의견

**잘 된 것**
- 목록 문법(`meta → title → support`)이 홈·태그·시리즈·404에서 같아 사이트가 하나로 읽힌다. 세로 리스트를 고른 것은 맞았다.
- 바닥 품질이 탄탄하다. 잰 11개 화면의 글자 대비가 라이트·다크 모두 4.5:1 이상, 문서 가로 넘침 0, 뒤로 가기에서 스크롤 위치 복원(2400 → 2400), `reduced-motion`에서 애니메이션 0개.
- 1280px 글 상세가 가장 좋다. 720px 열, 조용한 목차·코드·콜아웃·도표가 글을 방해하지 않는다.

**가장 아쉬운 것**
- **모바일에서 "읽는 도중"이 설계에서 빠졌다.** 360px 첫 화면과 목록은 먼저 봤지만 이미지 확대, 3열 표, 긴 글에서의 이동, 검색 결과는 PC 기준으로 정해졌다. 상당수는 내 시안의 빈틈이다(V1·V5·D1).
- 글이 늦게 시작한다. 360×740에서 본문 첫 줄이 503~581px(화면의 68~79%)에 있다(V16, 효과는 작다).
- 겉모습만 보면 흔한 개발 블로그 문법이다(검은 바탕 + 녹색 하나, mono 메타, `$`·`//`). 이 사이트를 구별하는 것은 "실행해 본 것만"이라는 **글 내용**인데 화면은 그것을 문구 한 줄로 말한다. 색·서체를 바꾸자는 뜻은 아니다(확정 결정). 장식은 더 늘리지 말고, 힘은 글 안의 것(명령·도표·에러 메시지)을 잘 보이게 하는 데 쓰자.

**가장 먼저 할 것:** V2·V4·V3을 한 PR로. 셋 다 작고, 지금 모바일 독자가 매번 겪는다. 그다음이 V1이다.

## 0. 먼저 고칠 5개

순서는 영향과 크기를 같이 본다. 작은 것을 먼저 내고, V1은 동작 변경이라 뒤에 둔다(그동안은 확대 창에서 핀치 확대를 할 수 있다, `viewport`가 막지 않음. 실기기 확인은 못 했다). 번호는 바꾸지 않았다.

| 순위 | 번호 | 문제 | 권장 | 크기 |
| --- | --- | --- | --- | --- |
| 1 | V2 | 모바일 3열 표의 첫 열이 49px로 눌린다(최신 설치 글) | 3열 이하 표 칸 최소 폭 `6em` | S |
| 2 | V4 | 모바일 검색 결과 제목이 한 줄에서 잘려 뒷부분이 안 보인다 | 640px 미만은 두 줄까지 | S |
| 3 | V3 | 목차의 현재 위치가 건너뛰기 뒤에 사라지거나 다른 절에 남는다 | 띠 안 맨 위 제목, 띠가 비면 지나간 마지막 제목 | S |
| 4 | V1 | 모바일에서 이미지를 눌러 확대해도 대부분 커지지 않는다 | 좁은 화면에서는 원본에 가깝게 키우고 밀어 본다 | M |
| 5 | V6 | `/series`·`/tags`에서 헤더의 현재 위치 표시가 없다(시안과 다름) | `match`에 두 경로 추가 | S |

V5(404 고정 경로)는 6위로 내렸다. 404에는 이미 `cd ~`·검색·최신 글이 있어 `error-recovery`는 통과하고, V6은 `nav-state-active`(우선순위 HIGH)이며 화면 4종에 걸린다.

## 1. 고칠 곳

### V1. 모바일 이미지 확대가 확대가 아니다 (M)
- **화면·재현:** 글 상세 `apply-aws-iac`, 360×740, 콘솔 스크린샷을 누른다.
- **근거:** 본문에서 318px인 이미지가 `dialog.lightbox`에서는 310px다(원본 1440px). 4편 21장 중 가로형은 모두 같고, 본문에서 145·149px로 작게 나온 2장과 목록 안 286px 3장만 310px로 커진다. `padding: 1.5rem`과 `max-width: min(100%, …)` 때문이다. 콘솔 캡처의 글자는 두 상태 모두 읽을 수 없다. 커서·버튼은 확대를 약속한다(`cursor: zoom-in`). 시안 `system/components.css`의 `.lightbox__fig img`도 같아 **시안의 잘못**이다(12번 E3는 "원본 폭 > 표시 폭"만 정했다). **PC에서도** 1280×800에서 세로가 긴 이미지는 `max-height` 때문에 본문보다 작아진다(718px → 705px).
- **권장:** 640px 미만에서 이미지 폭 `min(원본, 900px)`, `dialog`는 `overflow: auto`·왼쪽 위 정렬·`overscroll-behavior: contain`. 이미지를 한 번 더 누르면 화면 맞춤. 닫기 버튼과 `Esc`는 그대로.
- **확인:** 360px에서 확대 뒤 이미지 표시 폭 ≥ 본문 폭의 2배, 문서 가로 넘침 0. PC에서는 확대 뒤 폭이 본문 표시 폭보다 작아지지 않는다(작아질 경우 폭에 맞추고 세로 스크롤).

### V2. 모바일에서 열이 셋인 표 (S)
- **화면·재현:** `install-istio-ambient`의 `구성 / Cilium 설정 / 특징` 표, 360px.
- **근거:** 열 폭 49 / 229 / 69px. `kube-proxy 유지 (권장)`이 네 줄로 쪼개지고 `특징` 열은 낱말 중간에서 화면 밖이다. 인라인 코드가 긴 열이 나머지를 밀어낸다.
- **권장:** `.prose .table-scroll table:not(:has(tr > :nth-child(4))) :is(th, td) { min-width: 6em }`. 주입해 확인(Chromium, 360px): 문제 표는 86 / 229 / 86px(표 400px, `.table-scroll` 안에서 스크롤, 오른쪽 흐림 유지), 다른 2·3열 표는 화면 안에 그대로, 4열 표는 변화 없음, 문서 넘침 0. 처음 적은 `7em` 전체 칸은 **지금 화면에 다 들어오는 표 2개(3열 release 표 320→329px, `introduce-istio` 4열 표 320→406px)에 가로 스크롤을 새로 만든다**.

### V3. 목차 현재 위치가 사라진다 (S)
- **화면·재현:** 1280px 이상 글 상세. 긴 글 중간으로 한 번에 이동하거나(스크롤 막대 끌기, `Page Down` 여러 번) 중간에서 새로고침.
- **근거:** `install-istio-ambient`·`install-karpenter`에서 `scrollY` 3000·6000·1500으로 건너뛰면 `.toc a[aria-current]`가 0개다(12-30 실제 Chrome에서도 재현). `troubleshoot-istio-ambient-cni-taint`에서는 1500으로 올라와도 **끝 절 `참고`가 현재로 남는다**(틀린 표시). 새로고침은 그 위치의 제목이 띠 안에 있으면 맞고 아니면 비어 있다(4편 중 1편). `useActiveHeading`(`components/PostToc.tsx`)은 제목이 화면 위 35% 띠에 **들어올 때만** 값을 바꾼다. 휠·`Page Down`·목차 누르기는 정상.
- **권장(12-30 개발 질문 뒤 정정):** 띠(헤더 아래 16px ~ 화면 위 35%) 안에 제목이 있으면 **그중 맨 위**가 현재, 띠가 비면 **지나간 마지막 제목**. scroll 리스너 금지(`DESIGN.md` 6장)는 지킨다. 접힌 목차도 같은 훅이다.
- **처음 권장안(지나간 마지막 제목)은 쓰지 않는다.** 건너뛰기만 재고 클릭을 재지 않았다. 개발 측정(Chromium 1280×800, 전 글의 목차 항목): 클릭 172번 중 36번이 다음 항목으로 갔다(제목 바로 아래 다음 제목이 띠 안에 있을 때). 위 규칙은 0번이고, 건너뛰기 119곳에서는 1곳(헤더 선에 걸친 제목)만 어긋난다.
- **확인:** 목차를 누르면 누른 항목이 현재. 중간으로 한 번에 이동해도 현재 표시가 있다.

### V4. 검색 팔레트 제목 말줄임 (S)
- **화면·재현:** 360px, 팔레트를 열고 `istio`.
- **근거:** `EKS에 Istio Ambient 설치하기 (with Cilium, hel…`, `Cilium과 Istio Ambient를 함께 쓸 때 새 노드의 네…`처럼 **글이 무엇을 다루는지 담긴 뒷부분(`…네트워크가 끊기는 문제`)이 잘린다**. 두 제목이 서로 구분은 된다(처음에 "구분되지 않는다"고 쓴 것은 지나쳤다). 모바일 팔레트는 전체 화면이라 세로 공간이 남는다. 초기 `recent`도 5편 중 3편이 잘린다. 1280px는 잘림 없음.
- **권장:** 640px 미만에서 `.palette__item-title`을 `white-space: normal` + `line-clamp: 2`. 소제목 보조 줄(`.palette__item-sub`)은 한 줄 유지.

### V5. 404의 고정 경로 (S)
- **화면·재현:** `/no-such-page` 등 아무 없는 주소.
- **근거:** `cd /posts/missing-page` / `no such file or directory: /posts/missing-page`가 `not-found.tsx`에 문자열로 있다. 방문자는 자기가 연 주소가 아닌 경로를 보고 다른 곳으로 잘못 갔다고 읽는다. 시안 `404.html`의 경로는 예시였고 "실제 경로를 넣는다"를 적지 않은 것은 **시안의 빠짐**이다.
- **권장:** 클라이언트에서 `usePathname()`(또는 `location.pathname`) 값을 넣는다. 서버 렌더 값은 `cd <요청한 주소>`처럼 중립 문구. 긴 경로는 `overflow-wrap: anywhere`.

### V6. `/series`·`/tags`에서 현재 위치 밑줄이 없다 (S)
- **화면:** `/series`, `/series/*`, `/tags`, `/tags/*`.
- **근거:** `Header.tsx`의 `posts` 조건이 `/`와 `/posts`뿐이다. 시안 `series.html`·`series-index.html`·`tags.html`·`tag.html`은 `posts`에 `aria-current="page"`가 있다(**시안과 다름**). 42번 R3의 연장.
- **권장:** `match`에 `/series`·`/tags` 추가. `aria-current` 값은 하위 구역이므로 `"true"`가 더 정확하다(밑줄 모양은 같게).

### V7. 영문 단수형 (S)
- `/tags`의 `1 tags`(묶음 2곳, `tags/page.tsx`), 글 상세의 `1 views`(`ViewCounter.tsx`). 태그 상세 OG는 이미 `1 post`로 나온다(코드 확인).
- **권장:** 1이면 `1 tag`, `1 view`. 조회수를 못 받았을 때의 `- views`·`0 views`(조회수 요청이 막히거나 404일 때 확인)는 **숨기되 폭은 유지**하는 편이 낫다(새 글마다 `0 views`가 보인다).

### V8. 360px에서 시리즈 바가 두 줄 (S)
- **화면·재현:** 목차와 시리즈가 함께 있는 글, 360px. `series istio` / `2/3`으로 갈린다(`istio` 3편 모두, `cilium` 1·3편. 버튼 높이 44px는 그대로라 겹침은 없다).
- **권장:** 640px 미만에서 `series ` 낱말을 화면에서 빼고 `istio 2/3`(접근 이름에는 유지) 또는 `white-space: nowrap`. 앞의 것을 권장.

### V9. 한글 문장이 mono라 낱말 사이가 벌어진다 (S)
- **화면:** 홈 사이드바 시리즈 설명과 `/series/*`의 `other series`(`.feat-row__metric`, 13px mono), 팔레트 빈 결과의 안내 문장.
- **근거:** `EKS를  처음부터  구축하고  운영하기`처럼 공백이 고정폭(0.6em)이라 한 문장이 낱말 목록으로 읽힌다(Chrome·Mac). `DESIGN.md` 4장의 mono는 **meta·수치·라벨**이고 문장이 아니다.
- **권장:** 이 곳들은 `font-sans`(`text-meta` 크기 유지). 날짜·편수·태그·라벨의 mono는 그대로.

### V10. 모바일 코드 글자 (S)
- **근거:** 360px 코드 블록 글자 12.1px(본문 16px, PC는 12.8px). 한글 주석은 `font-style: italic`(`.hljs-comment`)이 합성 기울임이 된다.
- **권장:** 640px 미만 코드 13px(`text-meta`), 주석의 italic 제거(색으로 이미 구분, 5.05:1).

### V11. 360px에서 `note` 칩이 안 보인다 (S)
- **근거:** 홈 칩 줄의 `note 1` 오른쪽 끝이 434px(화면 360). 앞 칩 `oss 2`가 거의 온전히 보여 **더 있다는 단서가 없다**.
- **권장:** `flex-wrap`으로 두 줄. 앞서 적은 "가로 스크롤 + 흐림" 대안은 뺀다(`chip-collection-reflow`: 줄이거나 숨기기 전에 먼저 줄바꿈).

### V12. 글자 32px에서 헤더 버튼 크기가 다르다 (S)
- **근거:** 테마 버튼 88×88px, 검색 버튼 36px 높이(360px에서 36×36, 1280px에서 176×36. 16px에서 테마 44px). 테마 버튼은 `h-11 w-11`(rem), 검색 버튼은 px라 따로 커진다.
- **권장:** 테마 버튼을 `--tap`(44px) 고정으로. 아이콘 버튼은 글자 크기를 따라 커질 필요가 없다(43번 4항).

### V13. 제목의 외톨이 줄 (S)
- **근거:** 1280px 글 상세 h1이 `…(with Cilium,` / `helmfile)`, About 소개 큰 문장이 `…엔지니어` / `최한수입니다.`로 끝난다(1280px만. 360px About은 괜찮다). 저장소에 `text-wrap` 지정이 하나도 없다.
- **권장:** 글·페이지 h1, 본문 h2·h3, About 소개 문장에 `text-wrap: balance`. `keep-all`은 그대로. `balance`는 점진적 향상이라 **마지막 줄의 낱말을 검사 조건으로 삼지 않는다**(`heading-line-balance`). 말줄임이 걸린 목록 제목에는 넣지 않는다.

### V14. 360px About의 두 번째 버튼 줄 (S)
- **근거:** `github`·`linkedin`은 테두리가 투명해 글자가 `email` 버튼 왼쪽 선보다 안쪽에서 시작한다. 들여쓰기처럼 보인다.
- **권장:** 640px 미만에서 네 버튼을 2×2 같은 폭, 뒤 두 개에 `line` 테두리.

### V15. 제목 `#` 링크의 누르는 크기 (S, 제안)
- **근거:** 360px에서 본문 제목 옆 `#` 링크가 10×23~13×29px다. WCAG 2.5.8(24px)은 주변에 다른 대상이 없으면 예외라 위반은 아니지만 손가락으로 맞히기 어렵다.
- **권장:** 모양은 두고 `::after`로 44px 누르는 영역(헤더 검색 버튼과 같은 방식).

### V16. 모바일 위 여백 (S, 제안, 12-30 신규)
- **근거:** 360px 글 상세 5편에서 헤더 65px 아래 48px를 띄운 뒤 경로가 113px에서 시작하고, 본문 첫 요소는 503~581px(화면 740px)다. `content-priority`(모바일은 핵심 내용 먼저).
- **권장:** 640px 미만 `main` 위 여백 48 → 24px(`layout.tsx`의 `py-12` → `pt-6 pb-12 sm:pt-12`). 홈 첫 글도 같은 만큼 올라온다. 줄어드는 것은 24px뿐이라 우선순위는 낮다.

### V17. 경로 `~` 링크의 누르는 폭 (S, 12-30 신규)
- **화면:** 모든 하위 페이지의 `~ / posts / …`(`components/post/PostPath.tsx`).
- **근거:** `::after`로 24px를 만들었지만 실제 눌리는 폭은 16px다. 뒤의 `/` 구분자가 `opacity-60`이라 `::after`보다 위에 그려진다. 주변 24px 안에 다른 대상이 없어 WCAG 2.5.8 위반은 아니다(`touch-target-size`·`no-precision-required` 기준에는 못 미친다).
- **권장:** `~` 링크에 `z-index: 1`(`relative z-[1]`). 주입해 확인: 16 → 25px, 넘침 0.

### V18. `theme-color`가 없다 (S, 12-30 신규)
- **근거:** 잰 화면 모두 `<meta name="theme-color">`가 없다(`app/layout.tsx`). 모바일 브라우저의 주소창 색이 페이지 바탕과 따로 논다. 실기기 확인은 못 했다.
- **권장:** 테마가 OS가 아니라 사이트 토글(기본 다크)이라 `media` 쿼리 값으로는 어긋난다. 클라이언트에서 테마가 바뀔 때 `--canvas` 계산값을 meta에 넣는다(hex를 `src/`에 적지 않는다).

### V19. 작은 것 (S, 12-30 신규)
- 팔레트 결과 목록(`globals.css` `.palette__results`)에 `overscroll-behavior: contain`(`web-design-guidelines` Touch). 배경 스크롤은 이미 잠겨 있고 iOS에서의 차이는 확인하지 못했다.
- 검색의 `불러오는 중`(`SearchPalette.tsx`)과 입력 안내 문구 끝에 `…`(같은 skill Typography·Forms).

**개발 참고(디자인 범위 밖, 성능):** `rehype-images.ts`가 위치와 상관없이 글의 첫 이미지에 `fetchpriority="high"`(지연 로딩 없음)를 준다. 360px에서 그 이미지는 3216~12819px 아래에 있는 글이 있다(`apply-aws-iac`·`introduce-istio`·`install-istio-ambient`).

## 2. 더 좋은 방향 (결정 불필요, 글쓰기)

- **B1. 좁은 화면의 Mermaid:** 가로로 긴 도표(`introduce-istio`의 4개)는 360px에서 화면의 1.3~1.7배라 첫 모습이 잘린 상자다(45번의 스크롤 결정은 유지). 노드가 가로로 4개 이상이면 `flowchart TB`로 쓰는 것을 글 기준(`post-style.md`)에 한 줄 넣자(post-editor).

## 3. 작성자 결정 필요

### D1. 모바일 긴 글에서 목차·맨 위로 가는 길 (권장: 넣는다, M)
- **근거:** 1280px 이상에는 고정 목차와 `↑ 맨 위로`가 있지만 그 아래는 글 맨 위의 접힌 목차뿐이다. 가장 긴 글(`install-istio-ambient`)은 360px에서 높이 17,515px(화면 24개)다. 주 독자(모바일 검색 유입)가 다른 절로 갈 방법이 스크롤뿐이다.
- **권장:** 1280px 미만, 위쪽 목차 바가 화면 밖으로 나가면 오른쪽 아래에 44px `↑` 버튼 하나(누르면 목차 바로). **광고 자리가 화면에 있으면 숨긴다**(광고 옆 고정 요소는 오클릭 위험). 키보드 포커스가 간 요소를 가리지 않는다(`focus-not-obscured`). `line-strong` 테두리, 그림자 없음.
- **순서:** V1~V6 다음. 헤더가 고정이라 검색·메뉴는 지금도 닿고, 빠진 것은 목차와 맨 위뿐이다. 자동 광고는 꺼져 있어(PRD-006) 앵커 광고와 겹치지 않는다.
- **대안:** 목차를 아래에서 올라오는 시트로 연다(더 편하지만 크다). / 지금 그대로.

### D2. 홈 사이드바 시리즈: 제목을 앞에 (권장: 바꾼다, S)
- **근거:** 큰 글자가 slug(`eks-from-scratch`), 사람이 읽는 한글 제목은 그 아래 흐린 mono다. `/series` 목록은 반대로 제목이 크고 slug가 메타라 **같은 정보의 위계가 화면마다 다르다**(`consistency`). slug는 만드는 쪽의 이름이다(`frontend-design`: 사용자가 알아보는 말로 부른다). 지금 값은 25번 6장·`DESIGN.md` 홈 "`N편 · slug · 시리즈 제목`"과 일치한다.
- **권장:** 제목(15px 600, sans)을 링크로, slug는 `N편` 옆 mono 메타. 글 상세·글 목록의 slug·label 표기는 그대로.

### D3. 접힌 시리즈 박스에 시리즈 제목 (권장: 바꾼다, S)
- **근거:** **640px 이상**에서 접힌 박스는 `istio-on-eks 2/3 <지금 글 제목>`이라 바로 위 h1을 한 번 더 말한다(시안·41번 결정대로 구현됨). 시리즈가 무엇인지는 펼쳐도 slug뿐이다. 640px 미만 접힘은 제목 없이 `series istio 2/3`만이라 해당 없다.
- **권장:** 640px 이상 접힘은 시리즈 제목(`EKS에 Istio Ambient 적용하기`), 지금 글은 펼친 목록의 `← 지금 글`이 말한다. 모바일 접힘(04번)은 그대로. 급하지 않다.

### D4. 모바일 홈의 시리즈 들어가는 길 (PRD-010 3장의 질문, 권장: 넣는다, S)
- **근거:** 1024px 미만에서 시리즈 블록은 글 18편 아래(360px에서 화면 6개 뒤)다. 글 메타의 `series …` 링크는 평소 일반 메타와 모양이 같아 누를 수 있어 보이지 않는다.
- **권장:** V11을 `flex-wrap`으로 고칠 때 **칩 둘째 줄 끝에** `all series →`를 링크 모양(필터 칩과 구분, 높이 44px)으로 둔다. 1024px 이상은 사이드바에 있으니 숨긴다. V11 말고 더 늘어나는 높이가 없다. 둘째 줄 자체가 첫 글을 약 50px 내리지만(지금 첫 글 제목 아래 453px) 360×740 첫 화면 안이다. 헤더 메뉴는 늘리지 않는다(38번). `DESIGN.md` 홈 순서를 바꾸는 결정이다.
- **대안:** 칩 아래 별도 한 줄(44px 더 내려감). / 지금 그대로.

### D5. 홈 히어로 커서는 잠깐만 깜빡인다 (권장: 바꾼다, S, 12-30 신규)
- **근거:** 커서가 끝없이 깜빡인다(`home.css`, `iterations: Infinity`). 5초를 넘는 자동 깜빡임은 멈추거나 숨길 방법이 있어야 한다(WCAG 2.2.2, A. `web-design-guidelines` Animation). `reduced-motion`은 OS 설정을 켠 사람만 돕는다. 내 시안에서 온 값이다.
- **권장:** `animation-iteration-count: 4`(4.4초) 뒤 켜진 채로 멈춘다. 주입해 확인: 5.2초 뒤 동작 중 애니메이션 0, 커서는 보인다. "깜빡이는 곳은 여기 하나"(시그니처 1번)는 그대로고 `DESIGN.md` 홈 히어로의 값만 바뀐다.
- **대안:** 지금 그대로(장식 하나라 방해는 작다. 기준 A 미충족은 남는다).

**PRD-010 3번(이전/다음을 시리즈 순서로)에 대한 디자인 의견:** 찬성. 지금 이전/다음 자리·모양을 그대로 쓰고 라벨 옆에 `series istio 3/3` 메타만 더한다. 광고 자리 순서(40번)에 영향이 없다.

## 4. 바꾸지 않을 것

세로 리스트와 연도 머리, 색 토큰(라이트·다크 모두 한 accent), 1280px 본문 720px 열과 목차 위치(42번), 시리즈·태그 페이지 구조, 팔레트의 태그/글 묶음과 초성 검색, 코드 블록(파일명·`copy`), 콜아웃, 데스크톱 Mermaid, 헤더 터치 영역(보이는 높이는 19px여도 눌리는 높이 44px 확인).

## 5. 검토 방법과 못 한 것

- **대상:** `main` + 발행 대기 글을 담은 기본 빌드 사본(광고 없음, 글 상세의 광고 자리는 개발 환경 점선 표시). 홈, 글 상세 6편, `/series`(+1), `/tags`(+1), `/about`, `/privacy`, 404, 검색 팔레트.
- **1차(12-29):** `origin/main` `07bae23`(#206까지, 공개 글 18편) 빌드에서 V1~V14·D1~D4를 Playwright Chromium(1280·360, 라이트·다크)으로 재확인. 그 전 실측은 실제 Chrome(Mac, 안쪽 폭 1488px) + Playwright(360·390·414·768·1280·1440, 루트 32px).
- **2차(12-30, skill 재검토):** `origin/main` `2365ca2`를 `yarn build`(광고 라이브 아님). `07bae23`과 `src/`·`posts/`·`content/` 차이 없음. Playwright Chromium 360·1280 × 라이트·다크 12개 화면, 실제 Chrome(1488px)으로 홈·글 상세·`/series`·`/tags`·404·팔레트(콘솔 오류 없음).
- **못 한 것:** Chrome 좁은 폭(420px를 요청해도 626px까지만 줄고 페이지 폭은 반영되지 않아 좁은 폭은 전부 Playwright), Safari·Firefox, 실기기·핀치 확대, 스크린 리더 낭독, IME 조합 입력, Giscus 댓글, 광고 라이브 상태, 인쇄(`resume.pdf`), 성능 측정.

## 6. skill 재검토 (2026-12-30)

Skill 도구로 부른 것: `web-design-guidelines`(원격 규칙 문서는 규칙 목록·출력 형식으로만 썼다), `ui-ux-pro-max`(프로젝트 `.claude/skills/`. `references/quick-reference.md` 전체와 `--domain ux` 검색. `--design-system`은 새 방향이 필요 없어 돌리지 않았다), `frontend-design`. `impeccable`은 쓰지 않았다.

약자: **WDG** = `web-design-guidelines`, **UX** = `ui-ux-pro-max`, **FD** = `frontend-design`.

### 6.1 기존 항목의 판정

| 항목 | 걸리는 규칙 | 판정 |
| --- | --- | --- |
| V1 | UX `gesture-alternative`(핀치만으로 두지 않는다), WDG Touch `overscroll-behavior: contain` | 유지 |
| V2 | UX `horizontal-scroll`, Table Handling(감싼 영역의 가로 스크롤 허용) | 유지 |
| V3 | UX `nav-state-active` | 유지 |
| V4 | UX Essential Text Truncation(Critical), `truncation-strategy`(말줄임보다 줄바꿈) | 유지(2위). 근거 문장을 정정 |
| V5 | UX `error-recovery`는 통과, FD "무엇이 잘못됐는지 말한다" | **순위 내림**(5 → 6) |
| V6 | UX `nav-state-active`(HIGH) | **상위 5개로 올림** |
| V7·V9 | FD 문구·서체 | 유지 |
| V8 | UX Compact Label Overflow(High) | 유지 |
| V10 | UX `readable-font-size` | 유지 |
| V11 | UX `chip-collection-reflow` | **권장 좁힘**(줄바꿈만) |
| V12 | UX `dynamic-type` | 유지 |
| V13 | WDG Typography `text-wrap: balance`, UX `heading-line-balance` | **범위 h2·h3 추가, 검사 조건 완화** |
| V14 | UX `state-clarity` | 유지 |
| V15 | UX `web-target-size`(예외 해당), `touch-target-size` | 유지(제안) |
| D1 | UX `persistent-nav`, `focus-not-obscured` | 유지, 조건 1개 추가 |
| D2·D3 | UX `consistency`, FD "사용자가 아는 말" | 유지, 근거 보강 |
| D4 | UX `content-priority` | 유지 |
| B1 | UX `responsive-chart`(작은 화면에서 재배치) | 유지 |

### 6.2 새로 찾은 것

| 항목 | 규칙 | `file:line` |
| --- | --- | --- |
| D5 커서 무한 깜빡임 | WDG Animation(5초 넘는 자동 동작) | `src/app/home.css:80` |
| V16 모바일 위 여백 | UX `content-priority` | `src/app/layout.tsx` `<main>` |
| V17 `~` 누르는 폭 | UX `touch-target-size`, `no-precision-required` | `src/components/post/PostPath.tsx:24` |
| V18 `theme-color` | WDG Dark Mode & Theming | `src/app/layout.tsx:24` |
| V19 overscroll·`…` | WDG Touch, Typography | `src/app/globals.css:1178`, `SearchPalette.tsx:149,179` |
| 첫 이미지 우선순위(개발 참고) | WDG Images | `src/lib/content/rehype-images.ts:70` |

### 6.3 통과한 것
글자 대비 4.5:1(라이트·다크 11개 화면), 아이콘 버튼 이름, 건너뛰기 링크, `:focus-visible` 대체 표시, `Shift+Tab` 83~89번에서 고정 헤더에 **완전히** 가려진 포커스 없음, `copy` 결과 `aria-live`, 이미지 `width`·`height`와 지연 로딩, `reduced-motion`, `transition: all` 없음, 필터의 URL 반영, 확대 허용(`viewport`), 확대·팔레트의 배경 스크롤 잠금, 숫자 `tabular-nums`.

### 6.4 충돌해서 채택하지 않은 것

_2026-12-30: 작성자 지시로 다시 판단했다. 결론은 [49번](./49-skill-advice-decisions.md)이 대체한다(12px 글자는 채택)._

| skill 권고 | 충돌하는 결정 |
| --- | --- |
| WDG 제목·버튼 Title Case | `DESIGN.md` 1장 보이스(영어 소문자 mono) |
| WDG 날짜는 `Intl.DateTimeFormat` | `DESIGN.md` 시그니처 4번(`YYYY-MM-DD` mono) |
| UX 12px 미만 글자 금지 | `DESIGN.md` 4장 `text-micro` 11px(키 표시·팔레트 보조·배지. 칩·태그의 작은 수도 11px) |
| UX 아이콘 + 글자 라벨(테마·모바일 검색 버튼) | 헤더 확정 시안. 접근 이름은 있다 |
| UX 모바일 가로 스크롤 회피(Mermaid·표) | 45번(도표 스크롤), `DESIGN.md` 7장(넓은 표 스크롤) |
| UX 터치 대상 44px(태그) | `DESIGN.md` 5장(태그 32px + 간격 12px 예외) |
| FD "흔한 기본값"(검은 바탕 + 녹색 하나, 가운뎃점 메타, mono 라벨, `→`) | "Terminal Graphite"·시그니처 3~5번. FD도 정해진 방향이 우선이라고 한다 |

채택하지 않은 그 밖: `touch-action: manipulation`(글에서는 두 번 눌러 확대가 쓸모 있다), `translate="no"`·`-webkit-tap-highlight-color`(실제로 확인한 문제가 없다).
