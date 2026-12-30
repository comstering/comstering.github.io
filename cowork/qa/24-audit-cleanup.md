# 24. 점검 정리: 번들·토큰·대비 테마·표 키보드 (PR-AUD1)

- 날짜: 2026-12-30
- 판정: `a95bcb0` approve → **`approve @9ec7695`**(버그 0). 뒤 커밋은 `e2e/accessibility.spec.ts`만 바꿨다(글과 검색어를 산출물에서 고름)
- 기준: PRD-010 7장 PR-AUD1과 공통 기준(PR #222), 디자인 48번 V20·V22·V23, 49번 X4, 50번(PR #224)
- 환경: macOS, 개발이 이 SHA로 빌드한 `out/`·`out-live/`. 비교 대상은 개발이 만든 수정 전 빌드. Playwright Chromium, 실제 Chrome은 1372px·다크
- 쓴 skill: `web-design-guidelines`, `ui-ux-pro-max`(ux 검색), `playwright-best-practices`

## 1. 결과

| 항목 | 확인 | 결과 |
| --- | --- | --- |
| A1 | `ZodError`가 든 청크, 홈 스크립트 합계 | 통과. 1개 → 0개, gzip 219.3 → 187.8KB(`noModule` 포함, 로컬 빌드) |
| A1 | 카테고리 필터 5개, 360px | 통과. 결과 수·URL·`aria-pressed`가 전과 같다 |
| A4 | 26개 화면 × 360·1280px × 라이트·다크 | 통과. `main`과 본문 폭이 전과 같다 |
| A8 | 같은 화면의 문서 높이 | 통과. 홈 +80px(360)·+76px(1280), 디자인 50번 값과 같다 |
| A8 | 검색 빈 결과·초성 한 글자 안내, 360·1280px × 라이트·다크, 실제 Chrome | 통과. Pretendard 13px |
| A9 | `src/`, `DESIGN.md` | 통과. 지운 것이 남아 있지 않다 |
| V20 | 강제 색상 어두움·밝음 × 360·1280px | 통과. 일치 낱말, 선택 행, 선택 칩, 현재 메뉴(1280px에서 잼)가 구분된다. `aria-pressed`는 본 화면(홈·About·글·태그) 중 홈 칩에만 있다 |
| X4 | 링크 7개 위치·크기, hover, 강제 색상, 인쇄 | 통과. 전과 같고 강제 색상에서 보인다. 인쇄는 URL만 남고, 전에 github·linkedin 뒤에 붙던 빈 ` ()`가 없어졌다 |
| V22 | 표 11개, `install-istio-ambient` Tab·화살표 키 | 통과. 초점 링이 보이고(실제 Chrome 포함) 360px의 밀리는 표가 끝(80px)까지 움직인다 |
| V23 | `install-istio-ambient` | 통과. `pre` 14개 모두 `group`, `region` 0, 키보드 스크롤 됨 |
| 공통 | 26개 화면 × 2폭 × 2테마 | 통과. 가로 넘침 0, axe 위반 0, 페이지 오류 0, 360×640에서 `.post-tools` 하단 640px 이하 |
| 테스트 | 새·바뀐 E2E 4개를 10번씩(80회, 재시도 없음) | 모두 통과 |
| 테스트(`9ec7695`) | 바뀐 spec의 새 테스트 3개를 5번씩(30회, 재시도 없음) | 모두 통과. 화면 확인은 `a95bcb0` 결과를 그대로 쓴다(`src/` 변경 없음) |

## 2. 광고 라이브 빌드

외부 요청은 막았다. `check:output:live` 통과, 글 18편 × 360·1280px에서 광고 자리 1개, 상자 높이 282px, 360px 화면 전폭, 280px를 채워도 밀림 0, 가로 넘침 0. `test:e2e:live` 16/16.

**절차를 어긴 것 2건:**

- 첫 approve를 보낼 때 라이브 빌드는 글 2편만 본 상태였다. 바로 뒤에 18편을 모두 확인했고 판정은 그대로다.
- 실제 Chrome을 쓰는 동안 `out-live/` 서버(4102)가 떠 있었다(README 규칙 위반, [23](./23-table-toc-search.md)에 이어 두 번째). 실제 Chrome에서는 `out/`(4100)만 열었다.

## 3. 못 한 확인

- 실제 Windows 대비 테마(Chromium 흉내만), Safari의 표 키보드 스크롤, 실기기, 스크린 리더.
- 실제 Chrome의 라이트 테마와 좁은 폭(Playwright로만 봤다).
- 리눅스 CI·Lighthouse: 검수 때 PR이 없어 "CI 확인 대기".
