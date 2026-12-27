# 45. Mermaid 다이어그램 표시

- 대상: 개발(developer-2), qa
- 날짜: 2026-12-27
- 기획: PRD-008(PR #193, 작성자 승인 12-27). F-PO-13a·13b, SC-2·SC-3의 모양을 정한다
- 상태: **확정.** 작성자가 정할 것은 없다. 시안 HTML은 만들지 않는다. **렌더해 본 것은 아니다**(3장 대비 값은 계산, 모양은 구현 뒤 대조). 12-27 개발 PR-M1의 실측 전제(인라인 SVG, `htmlLabels` 끔, 16px)에 맞춰 2·4장을 고치고 7장을 더했다
- 대상: `flowchart`, `sequenceDiagram`

## 1. 상자

본문 안의 다이어그램 하나마다 상자 하나다.

| 항목 | 값 |
| --- | --- |
| 배경 | 칠하지 않는다(`canvas`가 비친다) |
| 테두리 | 1px `line`, `rounded-md`. 그림자 없음 |
| 안쪽 여백 | 16px |
| 바깥 여백 | 위아래 `1.5em` (콜아웃과 같음) |
| 폭 | 본문 열(`--w-read`)을 넘지 않는다. 좁은 다이어그램은 가운데 |
| 640px 미만 | 코드 블록처럼 좌우 `--gutter`만큼 밖으로 빼고 좌우 테두리·모서리를 없앤다 |

라벨 `// diagram`, 파일명 바, 복사·확대 버튼은 두지 않는다.

## 2. 좁은 화면과 스크롤

- **자연 폭의 75%(글자 12px)까지만 줄고, 그보다 좁으면 상자 안에서 가로 스크롤한다.** SVG에 `width: W/16 rem; max-width: 100%; min-width: (W×0.75)/16 rem; height: auto`(W는 렌더된 px 폭, `viewBox` 유지). Mermaid의 `useMaxWidth`는 `flowchart`·`sequence` 둘 다 `false`로 둔다(`width: 100%`는 한없이 줄인다). rem이라 큰 글자 설정에서는 함께 커진다(43번).
- 상자에 `overflow-x: auto`. 페이지에는 가로 스크롤이 생기지 않는다. 가운데 정렬은 `margin-inline: auto`로 한다(flex `justify-content: center`는 넘칠 때 왼쪽이 잘린다).
- 오른쪽에 더 있다는 표시는 표(`.table-scroll`)의 흐림 배경을 그대로 쓴다.
- 상자는 `tabindex="0"`, `role="group"`, `aria-label`은 `accTitle` 값. 넘치지 않아도 같게 둔다(스크립트 없이). 포커스 링은 사이트 공통(`accent` 2px).

## 3. 색

**다이어그램 안에는 `accent`와 `surface-2`를 쓰지 않는다.** `accent`는 링크·포커스 몫이고, `surface-2` 위의 `line-strong`은 라이트에서 2.94:1이라 SC-2(3:1)에 못 미친다. 값은 `globals.css`의 변수라 라이트·다크가 저절로 따라간다(치환 방법은 개발이 정한다).

| 요소 | 칠 | 선·테두리 | 글자 |
| --- | --- | --- | --- |
| flowchart 노드(모든 모양) | `surface` | `line-strong` 1px | `fg` |
| 연결선·화살촉 | - | `mute` 1.5px | - |
| 연결선 라벨 | `canvas` (선을 가린다, 불투명) | 없음 | `fg` |
| subgraph | 없음 | `line-strong` 1px 점선(4 4) | 제목 `mute` |
| sequence 참여자 상자(database·queue·collections·entity·boundary·control 도형 포함) | `surface` | `line-strong` 1px | `fg` |
| 생명선 | - | `line-strong` 1px | - |
| 메시지 선·화살촉 | - | `mute` 1.5px (점선 종류는 점선 유지) | `fg` |
| 메모(Note) | `surface` | `line-strong` 1px | `fg` |
| 활성 구간 | `surface` | `line-strong` 1px | - |
| loop·alt·opt 틀 | 없음 | `line-strong` 1px 점선 | 종류 라벨 `mute`(칠 `surface`), 조건 `fg` |
| `box` 묶음 | 없음 | `line-strong` 1px 점선(4 4) | 제목 `mute` |
| `rect` 색 영역 | 없음(글에 적은 색은 쓰지 않는다) | `line-strong` 1px 점선(4 4) | - |
| 순서 번호(`autonumber`) | `fg` 원(반지름 12px) | 없음 | `canvas` 16px(75%에서 12px) |

계산한 대비(라이트 / 다크): `fg` 글자 canvas 17.0 / 16.2, surface 18.5 / 15.3. `mute` canvas 5.19 / 6.53. `line-strong` canvas 3.17 / 3.49, surface 3.45 / 3.29.

## 4. 글꼴과 간격

- 글꼴은 `--font-sans`(Pretendard) 400, **16px**(2장의 rem 환산 전, 가장 줄어도 12px). 코드처럼 보이는 라벨도 같은 글꼴이다. 렌더할 때 Pretendard를 로드하고 폭을 잰다(PRD-008 5장).
- 글자는 SVG `text`(`htmlLabels` 끔). 노드 안 여백 12px 안팎, `nodeSpacing`·`rankSpacing` 40, 사각 노드 모서리 6px. sequence의 나머지 간격은 Mermaid 기본값.
- `.prose`의 문단 여백·링크 색·이미지 테두리가 SVG 안에 새지 않게 한다. `zoomable` 대상도 아니다.

## 5. 글 쓸 때 (README에 넣을 것)

- `style`, `classDef`, `linkStyle`, `%%{init}%%`로 색·글꼴을 바꾸지 않는다(테마가 깨진다).
- 휴대폰에서 덜 스크롤하려면 `flowchart TB`를 먼저 쓰고 라벨은 짧게 쓴다.

## 6. 구현 뒤 확인

- 360px에서 가장 줄어든 글자가 12px 이상인지.
- 360px·1280px, 라이트·다크: 라벨이 상자를 넘지 않는지, 3장에 없는 Mermaid 기본색(연보라·노랑)이 남지 않았는지.
- 넓은 다이어그램: 상자 안에서만 스크롤, 키보드 화살표로 움직임, 왼쪽 끝이 잘리지 않음.
- 32px 글자 설정: 글자가 같이 커지고 페이지 가로 넘침 0.

## 7. 선택자, 인쇄, 지원 밖 종류

색은 Mermaid가 SVG에 넣는 스타일을 사이트 CSS가 덮고 토큰 `var()`를 쓴다(개발 방식). 3장 표를 선택자로 옮기면 아래와 같다. 이름은 렌더 결과에 맞춰 고쳐도 되고, 색 배정은 바꾸지 않는다.

| 선택자 | 값 |
| --- | --- |
| `.node rect, .node polygon, .node path, .node circle, rect.actor` | `fill: surface; stroke: line-strong; stroke-width: 1px` |
| `.label text, .label tspan, text.actor tspan, .messageText, .noteText, .loopText, .edgeLabel text` | `fill: fg; stroke: none` |
| `.flowchart-link, .messageLine0, .messageLine1` | `stroke: mute; stroke-width: 1.5px; fill: none` (점선은 Mermaid 값 유지) |
| `.marker`와 sequence 화살촉 `marker path` | `fill: mute; stroke: mute` |
| `.edgeLabel rect` | `fill: canvas; opacity: 1` |
| `.cluster rect` | `fill: none; stroke: line-strong; stroke-dasharray: 4 4` |
| `.cluster-label text, .labelText` | `fill: mute` |
| `.actor-line` | `stroke: line-strong; stroke-width: 1px` |
| `.note, .labelBox, [class^="activation"]` | `fill: surface; stroke: line-strong` |
| `.loopLine` | `stroke: line-strong; stroke-dasharray: 4 4` |
| `rect.rect` (`box`와 `rect` 영역 둘 다) | `fill: none; stroke: line-strong; stroke-width: 1px; stroke-dasharray: 4 4` |
| `g > rect.rect ~ text`, 그 `tspan` (`box` 제목. `g >`를 빼면 `rect` 영역 뒤의 메시지까지 걸린다) | `fill: mute` |
| `autonumber` 원 / 숫자(`.sequenceNumber`) / 번호가 붙는 선 | `fg` / `canvas`, `font-size: 16px` / `stroke-width: 2px`(원 반지름 = 6 × 굵기) |

- **인쇄:** `globals.css`의 `@media print`가 이미 토큰을 라이트로 바꾸므로 색은 따로 하지 않는다. SVG는 `max-width: 100%; min-width: 0`(종이에는 스크롤이 없다), 상자는 `break-inside: avoid`.
- **지원 밖 종류**(`flowchart`·`sequenceDiagram` 외): 위 색 덮어쓰기를 걸지 않고 Mermaid 기본색을 둔다. 상자에 표시(예: `data-diagram="other"`)를 달고 **배경만 `var(--code-fg)`**로 칠한다. 두 테마에서 같은 밝은 값이라 Mermaid의 어두운 글자가 다크에서도 보인다. hex는 쓰지 않는다. 모양은 보증하지 않는다(PRD-008 2장).

## 8. 구현 대조 (2026-12-27, 개발 `9f6fc5c`, PR 전)

**결과: 고칠 것 없음.** 개발 worktree는 건드리지 않고 같은 커밋의 사본에 미리보기 글(지원 2종 + `stateDiagram`)을 넣어 `yarn build`했다.

- 환경: 로컬 Playwright Chromium 1280·360px, 라이트·다크, 글자 16·32px, 인쇄 미디어. 실제 Chrome은 16px PC 다크만(콘솔 오류 없음).
- 맞음: 상자(1·2장), 75% 축소(360px에서 0.75배, 글자 12px)와 상자 안 스크롤, 키보드 화살표 스크롤·`accent` 포커스 링, 페이지 가로 넘침 0, 3·7장 색, 32px에서 함께 커짐, 인쇄 라이트 색·줄임, 지원 밖 종류의 밝은 배경.
- 개발 보충: `autonumber` 원이 보이도록 번호가 붙는 선에 `stroke-width: 1.5px`. 3장의 메시지 선 굵기와 같아 그대로 받는다.
- 참고: 바깥과 연결이 없는 `subgraph`만 있는 `flowchart TB`는 가로로 놓일 수 있다(Mermaid 배치). 글을 쓸 때 볼 것.
- **못 한 것:** Safari·Firefox·실기기, 스크린 리더, 리눅스 CI 빌드의 글자 폭, 실제 Chrome의 큰 글자 설정, 종이 인쇄.

**정정(2026-12-27, code-reviewer R1-2·qa QA-23):** 처음 3장에 `box`가 빠져 다크에서 테두리가 거의 안 보였다(1.04:1). 8장의 미리보기 글에도 `box`·`rect`가 없어 놓쳤다. 3·7장에 더했다. `line-strong` on `canvas` 3.17 / 3.49, 제목 `mute` 5.19 / 6.53(계산). `rect` 색 영역은 글에 적은 색이 다크에서 `fg` 글자를 가릴 수 있어 같은 점선 틀로 그린다. 이 두 요소의 화면은 아직 대조하지 않았다.

**개발 `4e87389` 대조(2026-12-27):** 로컬 사본, Playwright Chromium 1280px 라이트·다크와 360px 다크, `box`·`rect`·참여자 종류·번호 1~13을 넣은 미리보기.

- 받음: `box` 점선 틀, 번호 16px·원 반지름 12px(두 자리도 들어간다), 참여자 종류 도형의 `surface`/`line-strong`. 8장의 1.5px은 2px로 바뀌었다.
- **고칠 것(중요):** `rect rgb()` 영역이 글에 적은 색 그대로라 다크에서 안의 `fg` 글자가 안 보인다. 7장의 `rect.rect`(속성 선택자 없이)로 덮는다.
- `box` 제목은 아직 `fg`다. 7장대로 `mute`(제안).
- 참고: 자기 자신에게 보내는 메시지의 라벨 아래 끝이 번호 원에 살짝 닿는다. 그대로 둔다.

**`ff96f95` 재확인(2026-12-27): 고칠 것 없음.** `rect` 영역은 점선 틀로, `box` 제목은 `mute`, 영역 뒤 메시지는 `fg`(1280px 라이트·다크, 로컬 Playwright Chromium). 자기 호출 라벨 아래가 번호 원과 2~3px 겹치는 것(QA-26)은 글자가 읽히므로 **그대로 둔다.**
