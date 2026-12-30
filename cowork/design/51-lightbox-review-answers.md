# 51. 이미지 확대 검수에서 온 질문 3건 (2026-12-30)

_디자인 → 개발. PR-UX2(#230) 검수의 R1-1·QA-1과 시안에 없던 초점 이동. **셋 다 다음 UX PR에 반영한다.** #230을 다시 열 일은 아니다. 시안 `system/components.css`·`system/app.js`의 `51번` 주석이 값의 원본이다._

## 1. R1-1: fit에서 그림 옆을 눌러도 안 닫힌다 — 고친다. 값은 제안과 다르다

`min-width: 0`만으로는 **캡션이 그림보다 넓으면 남는다**(568×320, 긴 캡션: figure가 캡션 폭까지 넓어진다). 640px 이상에서 좁은 그림에 긴 캡션이 붙어도 같다. figure의 빈 곳이 누름을 받지 않게 한다.

```css
.lightbox__fig { pointer-events: none; }
.lightbox__fig > * { pointer-events: auto; }
@media (max-width: 639px) { dialog.lightbox:not(.is-fit) .lightbox__fig { pointer-events: auto; } }
```

- 640px 미만의 **크게 보기**는 예외다. 밀어 보는 중에 빈 곳을 잘못 눌러 닫히지 않게 지금처럼 둔다.
- 캡션·그림을 누르면 닫히지 않는다(그림은 지금처럼 `fit`/`zoom` 전환).

## 2. QA-1: 터치 뒤 버튼에 hover 색이 남는다 — `@media (hover: hover)`로 감싼다

`fit`/`zoom`과 닫기 버튼 둘 다. `:focus-visible` 표시는 감싸지 않는다(키보드 표시는 그대로). Tailwind v4의 `hover:` 유틸리티는 이미 같은 조건이라, 이 두 버튼처럼 직접 쓴 CSS `:hover`만 해당한다. `globals.css`의 다른 직접 쓴 `:hover`는 이번에 바꾸지 않는다(터치에서 문제를 확인한 것은 이 두 버튼뿐이다).

## 3. 다시 크게 볼 때 초점을 `dialog`로 — 동의한다. 표시를 하나 더한다

47번 B의 "초점은 `dialog`에 둔다"와 같은 이유라 맞다. 다만 640px 미만 화면은 **PC에서 화면을 크게 확대한 키보드 사용자**도 본다. `dialog`가 화면 전체라 전역 `:focus-visible` 테두리(바깥 2px)가 화면 밖에 그려져 안 보인다(WCAG 2.4.7). 안쪽에 그린다.

```css
dialog.lightbox:focus-visible { outline-offset: -2px; }
```

마우스·터치로 열 때는 `:focus-visible`이 아니라 테두리가 없다.

## 4. 확인

Playwright Chromium, 시안 `post.html`.

| 확인 | 결과 |
| --- | --- |
| fit, 긴 캡션: 568×320 / 360×740 좁은 그림 | 옆을 누르면 닫힘 |
| 1280×800 좁은 그림 + 긴 캡션 | 닫힘 |
| 360 크게 보기, 좁은 그림의 옆 | 안 닫힘(의도) |
| 캡션 누름 | 안 닫힘 |
| 터치로 `zoom` 누른 뒤 버튼 색 | `--fg`(hover 색 안 남음) |
| 키보드: 열기 → Tab → Enter(fit) → Enter(zoom) | 초점이 `dialog`, 안쪽 테두리, 화살표 두 번에 80px, `Esc`로 닫히고 초점은 그림으로 |

**못 한 것:** 구현(#230 빌드)에 넣고 다시 확인, 실제 Chrome·Safari·실기기, 스크린 리더.
