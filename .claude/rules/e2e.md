---
paths:
  - "e2e/**"
  - "playwright.*"
  - "lighthouserc.json"
  - ".github/workflows/**"
---

# E2E·CI 함정 (겪은 것)

- E2E는 `out/`을 쓴다. 코드를 고치고 `yarn build`(와 `yarn build:resume`) 없이 테스트하면 이전 결과로 돈다.
- **E2E 서버 포트는 로컬에서 worktree마다 다르다**(`playwright.server.ts`, CI만 4173·4180). 떠 있는 서버는 재사용하지 않는다(여러 worktree가 4173을 같이 쓰면 남의 빌드를 검사한다). `serve`는 포트가 쓰이면 다른 포트로 옮겨 뜨고 `--no-port-switching`도 막지 못한다(14.2.8). 직접 띄울 때는 출력된 주소가 요청한 포트인지 확인한다.
- **링크가 `::before`로 행 전체를 덮으면** Playwright `locator.click()`이 대상이 가로채였다며 30초를 기다린다. 좌표(`page.mouse.click`)로 누른다.
- **홈 글 목록은 하이드레이션 때 정적 HTML에서 클라이언트 렌더로 교체된다**(`useSearchParams`). 교체 직전 요소를 재면 `boundingBox()`가 null이라 E2E가 간헐 실패한다(PR-21, #149, #167의 CI: 칩 스타일·행 포커스 링). 홈은 `e2e/support/home.ts`의 `gotoHome(page)`로 열어 교체가 끝난 뒤 만지고, 홈 목록·칩의 위치·크기·스타일·포커스·글자 검사는 `toPass`나 `toHaveCSS`처럼 재시도하는 단정을 쓴다(`page.goto("/")` 뒤 핸들이나 `evaluate` 한 번으로 단정하지 않는다).
- **CI에서만 나오는 문제가 있다.** 리눅스 CI Lighthouse는 맥 로컬과 글꼴·CPU가 달라 CLS가 다르게 나온다(About 로컬 0 vs CI 0.125). Lighthouse 단계를 `error`로 올리기 전에 CI 결과를 본다. 리포트는 아티팩트 `e2e-lighthouse-reports`(`.lighthouseci`)에서 받는다(`gh run download <run> -n e2e-lighthouse-reports`).
- CI에서만 난 실패는 실패 값(기대값·실제값·재시도 값)이 추정한 원인과 맞는지 계산해 보고, 재현한 조건에서 고치기 전에는 실패하고 고친 뒤에는 통과하는지 확인한다(#179·#196에서 추정만으로 넘어갔다).
- Lighthouse 차단선을 넘으면 기준을 조용히 낮추지 않고 기획에 묻는다. 게이트 기준값은 `cowork/develop/CONTEXT.md` 6장.
- **E2E 기대값을 지금 콘텐츠에 고정하지 않는다.** 글·태그·시리즈 수, 1편뿐인 태그 이름, `/posts/<특정 글>` 같은 값을 하드코딩하면 새 글 하나로 코드 변경 없이 CI가 깨진다(Phase 3의 #85·#86·#88에서 세 번 나왔다). 기대값은 빌드 데이터(`content/*.yaml`, 글 목록)나 화면에서 계산하고, "1편인 태그 아무거나"처럼 고른다. 특정 글이 꼭 필요하면 테스트 전용 fixture 글을 쓴다.
- **끄기 스위치가 있는 기능은 끈 상태를 CI와 같은 순서로 증명한다**(광고 PR #116에서 두 번 놓쳤다). ① 산출물 검사(`check:output`)와 E2E가 스위치 값을 읽어 기대값을 정한다(켜졌다고 가정하지 않는다). ② 스위치 값은 워크플로의 **한 곳**(job `env`)에만 두고 빌드·검사 단계가 같이 읽는다. ③ PR 전에 끈 상태(전체 끔, 글 하나 끔, 배포 변수 끔)로 `lint → build → check:output → E2E`를 한 번 끝까지 돌려 결과를 요청서에 적는다.
