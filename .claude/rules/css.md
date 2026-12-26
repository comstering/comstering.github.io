---
paths:
  - "**/*.css"
  - "src/**"
---

# CSS 함정 (겪은 것)

- **CSS `font:` 단축 속성에 `var()`를 여러 개 쓰지 않는다.** 빌드 CSS 압축이 `font:400 var(--a),var(--b)`로 쉼표를 끼워 넣어 선언이 통째로 무효가 된다(dev 서버에서는 정상으로 보여 PR 스크린샷으로는 안 잡힌다, PR-12). `font-family`·`font-size`·`font-weight`로 나눠 쓴다. `check:output`이 빌드 CSS에서 이 패턴을 잡는다.
- **전역 `:focus-visible`(globals.css)은 Tailwind 레이어 밖이라 `outline-none` 유틸리티가 안 먹는다.** 포커스 링을 끄려면 `globals.css`에 일반 CSS 규칙(예: `.post-link:focus-visible`)을 추가한다.
- **`overflow-x-auto` 컨테이너는 안쪽 요소의 `::after` 히트 영역 확장을 위아래로 잘라 낸다**(overflow-y도 auto가 됨). 칩 줄에 `py-1.5 -my-1.5`로 여유를 줘서 해결(Q14).
- **페이지 CSS(`about.css`·`home.css`)는 `globals.css`보다 나중에 로드돼 같은 선택자 우선순위면 이긴다.** 인쇄(`@media print`) 레이아웃 규칙을 globals.css에 두면 화면 규칙에 덮여 시안 크기가 안 먹는다(PR-22에서 쪽 수가 6쪽으로 나온 원인). 인쇄 레이아웃은 `about.css` 끝의 `@media print`에, 라이트 토큰 덮어쓰기·숨김(hex 필요)만 globals.css에 둔다.
- **긴 한글 본문이 첫 화면을 채우는 페이지는 글꼴 swap이 CLS를 만든다(리눅스 CI에서만 보임).** `/privacy`(PR-AD1)가 폴백 → Pretendard로 바뀔 때 문단 줄 수가 달라져 CLS 0.112(차단선 0.1 초과)였다(맥 로컬 0). 폴백 폭 보정(`size-adjust`)만으로는 맞출 수 없어(전역 값이라 페이지마다 다르게 못 바꿈) 그 본문(`.doc`)만 `font-display: optional`인 별도 `@font-face`("Pretendard Doc", `privacy.css`)를 쓴다. 맥에서는 폴백 글꼴이 Pretendard와 거의 같아 재현이 안 되니 Lighthouse 아티팩트의 `layout-shifts`(원인 `Web font loaded`)와 `screenshot-thumbnails`로 본다. **처방은 작성자가 허용했다(2026-12-22, 디자인 Q26): 첫 화면이 긴 한글 문단으로 가득 찬 문서 페이지의 본문(`/privacy`의 `.doc`)에만 `optional` 예외를 둔다.** CI 결과 `/privacy` CLS 0.112 → 0.000. 예외는 그 본문만이고 제목·헤더·푸터와 다른 페이지는 전역 `swap`을 유지한다. `/privacy`에만 글꼴 preload를 두는 것은 하지 않기로 했다(다른 페이지 정책과 다름). 새 긴 문서 페이지를 만들 때는 같은 방법을 쓰되 CI Lighthouse로 CLS를 확인한다.
- **2열 그리드에서 사이드바가 두 행에 걸치면 짧은 쪽 내용이 늘어나는 게 아니라 위쪽 행이 늘어난다.** 홈(`.home`, `"hero aside" "list aside"`)에서 글 수가 적은 카테고리를 고르면 글 목록이 사이드바보다 짧아지고, 걸친 항목이 필요한 추가 높이가 두 auto 행에 나뉘어 hero 행이 97px → 297~382px로 늘며 칩 줄·목록이 아래로 밀렸다(라이브에서 발견, 필터 E2E가 위치를 보지 않아 지나갔다). `grid-template-rows: auto 1fr`로 남는 높이를 마지막 행이 받게 한다. 높이가 바뀌는 상태(필터·접힘·빈 상태)는 그 상태로 바꿔 보고 위쪽 `top`이 안 변하는지 잰다.
- 화면 확인은 `yarn build` 결과(`out/`)로 한다. dev 서버와 빌드 CSS가 다를 수 있다.
- **Tailwind 스캔 범위를 `source("..")`로 좁히지 않는다.** `.next`가 남은 채 광고 라이브 빌드를 하면 글이 광고 CSS를 링크하지 않을 때가 있었다(#179, 원인은 못 밝힘). 제외는 `globals.css`의 `@source not`으로 하고, `check:output`의 광고 CSS 검사(#182)를 지우지 않는다.
