# 25. PR-UX3 검수: 404 경로·현재 위치·작은 것들 (2026-12-30)

_검수 게이트(PR 전). 대상 `a7fcffd`(`fix/ux3-small-mobile`). 근거: PRD-010 PR-UX3, 디자인 46번 V5~V7·V17~V19, 47번 H, 51번._

**판정: approve @a7fcffd.** 차단·주요 0건, 사소 1건(QA-29).

## 1. 결과

정적 빌드(`out/`, 이 커밋). Playwright Chromium 360·1280px, 라이트·다크. 표시한 것은 실제 Chrome(1488px)에서도 봤다.

| ID | 결과 | 확인 |
| --- | --- | --- |
| V5 | 통과 | 일반·한글·긴 경로·`<img onerror>`·잘못된 인코딩·쿼리와 해시: 두 줄 모두 요청 경로, 넘침 0, HTML로 해석되지 않음. `missing-page` 없음. 글자 200%·360px 긴 경로도 넘침 0. 한글 경로는 실제 Chrome 확인 |
| V6 | 통과 | sitemap의 `/series`·`/tags`와 상세 35개 모두 `aria-current="true"`, 밑줄 2px. 홈·글은 `page`, `/privacy`·404는 없음. `/series`·`/tags`는 실제 Chrome 확인 |
| V7 | 통과 | `1 tag`, `1 view`, `1,234 views`. 404·500·차단·깨진 JSON이면 숨기고 폭 50.4px 유지, CLS 0 |
| V17 | 통과 | `~`가 있는 모든 페이지에서 눌리는 폭 25px, 높이 44px |
| V18 | 통과 | 모든 페이지에서 meta 1개, `--canvas`와 같음. 토글·사이트 안 이동·뒤로·새로고침 뒤에도 같음. 토글은 실제 Chrome 확인 |
| V19 | 통과 | `overscroll-behavior: contain`, 두 문구 끝 `…`. `불러오는 중…`은 화면에 안 보이는 `role="status"` 문구다(전부터) |
| 51번 1 | 통과 | 긴 캡션에서 그림 옆을 누르면 닫힘(568 fit, 1280, 실제 Chrome), 캡션은 안 닫힘. 640px 미만 크게 보기는 figure가 누름을 받음 |
| 51번 2 | 통과 | 터치로 `fit`을 누른 뒤 색이 닫기 버튼과 같음(`:hover`가 남은 상태는 E2E 반복 실행으로 확인). 마우스 hover 색은 그대로 |
| 51번 3 | 통과 | 키보드로 열거나 다시 크게 볼 때 `dialog`에 안쪽 2px 테두리. `Esc` 뒤 초점은 그림 |

- 공개 페이지 58개 × 2폭: 가로 넘침 0, 콘솔 오류 0.
- 광고 라이브 빌드(`out-live/`, 광고 모의): 5개 주소 × 2폭 × 2테마에서 넘침 0, CLS는 404(0.018)를 빼고 0, 광고 자리 308px 유지, 확대 창 정상. CSS 파일 이름은 `out/`과 같다.
- 관련 E2E 9개를 5번씩 반복: 80 통과, 10 건너뜀(모바일 전용), 실패 0.

## 2. QA-29 (사소, 제안): 404에서 긴 경로면 본문이 한 번 밀린다

- **재현:** 360px에서 `/posts/custom-networking-karpenter-eni-troubleshootin`(글 주소의 끝 글자 빠짐)을 연다.
- **실제:** 처음에는 `<요청한 주소>`가 그려지고, 스크립트가 뜬 뒤 경로로 바뀌며 두 줄이 늘어 제목이 60px 내려간다. CLS 0.254(CPU 4배 느리게 3번 모두 같음), 390px 0.249, 1280px 0.009. 짧은 경로는 0~0.018.
- **비교:** PRD-001 차단선은 0.1이지만 404는 Lighthouse 대상이 아니고 PRD-010 V5에도 CLS 기준이 없다. 서버 문구 뒤에 경로를 넣는 것은 디자인 47번 H의 지정이라 막지 않는다.
- **제안:** 경로를 첫 그리기 전에 넣거나(인라인 스크립트), 경로가 들어갈 때까지 두 줄을 그리지 않고 자리를 잡는 방법. 디자인 판단이 필요하다.

## 3. 못 한 확인

실제 Chrome 640px 미만·라이트 화면 캡처, Safari, iOS·Android 실기기(주소창 색, 팔레트 overscroll, 터치 hover), 스크린 리더, 리눅스 CI·Lighthouse(CI 확인 대기). GitHub Pages가 매우 긴 주소에 404.html을 주는지는 모른다(로컬 `serve`는 500이라 응답을 `404.html`로 모의했다).

쓴 skill: `web-design-guidelines`, `ui-ux-pro-max`(ux 검색), `playwright-best-practices`, `seo-audit`(404·메타 범위). `impeccable`은 새 화면이 없어 쓰지 않았다.
