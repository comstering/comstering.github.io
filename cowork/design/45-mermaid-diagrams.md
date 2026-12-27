# 45. Mermaid 다이어그램 표시

- 대상: 개발(developer-2), qa
- 날짜: 2026-12-27
- 기획: PRD-008(PR #193, 작성자 승인 12-27). F-PO-13a·13b, SC-2·SC-3의 모양을 정한다
- 상태: **확정.** 작성자가 정할 것은 없다. 시안 HTML은 만들지 않는다. **렌더해 본 것은 아니다**(3장 값은 계산, 모양은 구현 뒤 대조)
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

- **SVG를 상자에 맞춰 줄이지 않는다.** Mermaid 기본값 `useMaxWidth: true`는 `width: 100%`를 넣어 글자가 줄어드니 `flowchart`·`sequence` 둘 다 `false`로 둔다.
- SVG의 `width`·`height`는 **렌더된 px ÷ 16 rem**으로 쓴다(`viewBox` 유지). 16px 설정에서는 원래 크기 그대로이고, 큰 글자 설정에서는 글자와 함께 커진다(43번).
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
| sequence 참여자 상자 | `surface` | `line-strong` 1px | `fg` |
| 생명선 | - | `line-strong` 1px | - |
| 메시지 선·화살촉 | - | `mute` 1.5px (점선 종류는 점선 유지) | `fg` |
| 메모(Note) | `surface` | `line-strong` 1px | `fg` |
| 활성 구간 | `surface` | `line-strong` 1px | - |
| loop·alt·opt 틀 | 없음 | `line-strong` 1px 점선 | 종류 라벨 `mute`(칠 `surface`), 조건 `fg` |
| 순서 번호(`autonumber`) | `fg` | 없음 | `canvas` |

계산한 대비(라이트 / 다크): `fg` 글자 canvas 17.0 / 16.2, surface 18.5 / 15.3. `mute` canvas 5.19 / 6.53. `line-strong` canvas 3.17 / 3.49, surface 3.45 / 3.29.

## 4. 글꼴과 간격

- 글꼴은 `--font-sans`(Pretendard) 400, **14px**(2장의 rem 환산 전). 코드처럼 보이는 라벨도 같은 글꼴이다. 렌더할 때 Pretendard를 로드하고 폭을 잰다(PRD-008 5장).
- 노드 안 여백 12px 안팎, `nodeSpacing`·`rankSpacing` 40, 사각 노드 모서리 6px. sequence의 나머지 간격은 Mermaid 기본값.
- `.prose`의 문단 여백·링크 색·이미지 테두리가 SVG 안(`foreignObject` 라벨 포함)에 새지 않게 한다. `zoomable` 대상도 아니다.

## 5. 글 쓸 때 (README에 넣을 것)

- `style`, `classDef`, `linkStyle`, `%%{init}%%`로 색·글꼴을 바꾸지 않는다(테마가 깨진다).
- 휴대폰에서 덜 스크롤하려면 `flowchart TB`를 먼저 쓰고 라벨은 짧게 쓴다.

## 6. 구현 뒤 확인

- 360px·1280px, 라이트·다크: 라벨이 상자를 넘지 않는지, 3장에 없는 Mermaid 기본색(연보라·노랑)이 남지 않았는지.
- 넓은 다이어그램: 상자 안에서만 스크롤, 키보드 화살표로 움직임, 왼쪽 끝이 잘리지 않음.
- 32px 글자 설정: 글자가 같이 커지고 페이지 가로 넘침 0.
