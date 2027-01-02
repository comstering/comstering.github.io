# 54. 인쇄 토큰 누락과 검은 쪽 여백 (2026-12-30)

_디자인 → 개발·작성자. PR-UX4 검수 R1-1에 대한 답. [48번](./48-site-audit-skills.md) 6.1을 고쳤다._

## 1. R1-1: 배경을 켜고 인쇄하면 코드가 안 보인다 — 맞다. 6.1의 빠짐이다

6.1은 코드 글자를 `--fg`로 바꾸면서 코드 바탕 토큰은 그대로 두었다. 나는 **배경 인쇄를 끈 상태만** 확인했다. 배경을 켜면 대비 1.06:1이다.

| 토큰(인쇄) | 값 | 비고 |
| --- | --- | --- |
| `--code-bg` | `#fff` | 개발 제안 그대로 |
| `--code-bar` | `#f3f3f3` | 개발 제안 그대로 |
| `--code-line` | `#cfcfcf` | 권장 추가. 안 넣으면 파일 이름 줄 밑에 검은 선이 남는다 |

배경을 켠 코드 블록의 가장 낮은 대비는 7.99:1이다(파일 이름 줄).

## 2. 새로 찾은 것 (V26, P1): 배경을 켠 인쇄는 쪽 여백이 검다

- **대상:** 글 인쇄(배경 그래픽 켬)와 **`resume.pdf`**. `build:resume`가 다크 테마에서 `printBackground: true`로 만든다. 로컬 빌드의 `resume.pdf`는 5쪽 모두 여백이 검다.
- **원인:** next-themes가 `<html style="color-scheme: dark">`를 넣는다. 인라인 값이라 인쇄 CSS의 `color-scheme: light`를 이기고, 브라우저가 여백을 어두운 바탕색으로 칠한다. PR-UX4 때문이 아니라 `main`에 있던 문제다.
- **고침:** 인쇄 토큰 블록의 `color-scheme: light;`에 `!important`. 주입해 확인: 여백이 흰색, `resume.pdf` 5쪽 그대로.
- **확인할 것(구현 뒤):** `resume.pdf`의 네 모서리가 흰색. `build-resume-pdf.mjs`는 `body` 배경만 검사해 이 문제를 못 잡는다.
- **못 한 것:** 라이브의 `resume.pdf`는 내려받지 않아 확인하지 않았다. 실제 Chrome 인쇄 창, Safari·Firefox.

**확인 환경:** `main` 빌드에 CSS를 주입, Playwright Chromium PDF(A4).

**반영(12-30):** 1·2장 모두 PR #242에 들어갔다(머지 전). 개발 빌드의 `resume.pdf`는 5쪽, 여백 흰색을 확인했다.
