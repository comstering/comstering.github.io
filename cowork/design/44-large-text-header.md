# 44. 큰 글자에서 고정 헤더가 화면을 가리는 것

- 대상: 리드, 작성자, 개발
- 날짜: 2026-12-26
- 원 관찰: [43번](./43-font-size-rem.md) 8장
- 상태: **A 확정(작성자 2026-12-26).** 개발이 구현한다. 고정이 남는 창(QA-20)은 6장
- 대상 코드: `components/Header.tsx`, `app/globals.css`

## 1. 지금

라이브 `/about`, Playwright Chromium, 브라우저 글자 크기 설정(CDP `Page.setFontSizes`). 값은 헤더 높이와 화면 높이에서 차지하는 비율이다.

| 글자 | 360×640 | 390×844 | 640×360(가로) | 1280×800 |
| --- | --- | --- | --- | --- |
| 16px | 65px · 10% | 65px · 8% | 65px · 18% | 65px · 8% |
| 20px | 81px · 13% | 81px · 10% | 81px · 23% | 81px · 10% |
| 24px | 127px · 20% | 127px · 15% | 97px · 27% | 97px · 12% |
| 32px | **214px · 33%** | 214px · 25% | **169px · 47%** | 129px · 16% |

높이만의 문제가 아니다. 앵커 여백은 `--header-h`(64px) + 24px로 고정이라, 32px에서 `/privacy`의 소제목으로 이동하면 제목 위치(88px)가 헤더 아래 끝(214px)보다 위에 있어 **제목이 가려진다.** 읽기 진행률 바도 같은 64px 위치에 그려진다(코드로만 봤다).

## 2. 안

| 안 | 내용 | 얻는 것 | 잃는 것 |
| --- | --- | --- | --- |
| **A (권장)** | 좁거나 낮은 화면(글자 기준)에서 **헤더 고정을 푼다.** 모양은 그대로 | 읽는 화면 전부를 본문이 쓴다. 가려지는 제목이 없다. CSS 몇 줄 | 글 중간에서 검색·메뉴를 쓰려면 맨 위로 올라가야 한다. 첫 화면의 헤더 높이는 그대로다 |
| B | 고정을 두고 줄 수를 줄인다 | 언제나 헤더가 보인다 | 320px 폭 안에 한 줄은 안 들어간다. 메뉴를 접는 버튼을 새로 만들거나 로고·테마 버튼을 숨겨야 한다. 메뉴·버튼 사이 간격만 좁혀 보니 214px 그대로였다 |
| C | 내리면 숨고 올리면 나타난다 | 공간과 접근을 둘 다 얻는다 | 스크립트와 움직임이 늘고, 214px가 다시 나타나 본문을 덮는다. 키보드 포커스·동작 줄이기 처리가 필요하다 |

**권장 A(확정).** 큰 글자를 쓰는 사람에게 가장 모자란 것은 읽는 공간이다. 새 UI를 만들지 않는다.

## 3. A의 구현

```css
/* 큰 글자(또는 아주 좁고 낮은 화면): 헤더를 고정하지 않는다. em은 브라우저 글자 크기 설정 기준 */
@media (max-width: 19.99em), (max-height: 14em) {
  :root { --header-h: 0px; }
  .site-header { position: relative; }
}
```

- `--header-h`를 0으로 하면 앵커 여백(24px), 진행률 바 위치, 홈 사이드바 `top`이 같이 맞는다.
- `Header.tsx`의 `sticky` 유틸리티보다 위 규칙이 이겨야 한다. `@layer` 밖에 두고, 계산된 `position`이 `relative`인지 확인한다. `static`이 아니라 `relative`인 것은 `z-40`을 유지하기 위해서다.

### 언제 걸리는가

| 글자 | 폭 조건(19.99em 이하) | 높이 조건(14em 이하) |
| --- | --- | --- |
| 16px | 319px 이하 | 224px 이하 |
| 24px | 479px 이하 | 336px 이하 |
| 32px | 639px 이하 | 448px 이하 |

- **16px에서는 320px 이상 폭, 225px 이상 높이인 모든 화면이 지금과 같다.** 데스크톱을 크게 확대해 CSS 화면이 이보다 작아지면 같이 풀린다(의도).
- 32px의 360·390·430px 폭과 가로 640×360·844×390에서 풀린다. 32px의 768×1024(17%)와 1280×800(16%)은 고정을 유지한다.

## 4. 구현 뒤 확인

- 16px: 320·360·640×360·1280에서 헤더 높이 65px, `position: sticky`.
- 32px: 360×640과 640×360에서 `relative`, `/privacy`·글 상세의 앵커 이동 뒤 제목이 화면 위 24px. 1280×800은 `sticky`.
- 진행률 바가 풀린 상태에서 화면 맨 위에 붙는지, `/`의 1024px 이상 낮은 창에서 사이드바가 정상인지.
- `DESIGN.md` 5장 `--header-h` 옆에 한 줄: `큰 글자(폭 20em 미만 또는 높이 14em 이하)에서는 헤더를 고정하지 않고 --header-h를 0으로 둔다.`

## 5. 한계

- A는 라이브 `/privacy`에 위 CSS를 덮어써 32px의 320×640·360×640·640×360·1280×800에서 확인했다(풀림 3곳에서 제목 위치 24px, 1280은 고정 유지). 16px의 같은 네 크기는 지금과 같았다.
- 못 한 것: 진행률 바와 홈 사이드바(글 상세는 광고 때문에 라이브를 열지 않았다), 실제 Chrome 설정, Safari·Firefox·실기기. iOS Safari의 확대·글자 설정이 `em` 조건에 걸리는지는 확인하지 못했다.

## 6. QA-20: 고정이 남는 창에서 `--header-h`를 실제 높이로

**결정(2026-12-26, 디자인). 16px 화면은 그대로라 작성자 선택은 없다.** 3장(A)은 그대로 두고 그 위에 더한다. 3장 구현은 PR #172에 있으므로 그 위에서 하거나 머지 뒤 후속 PR로 한다.

### 문제

큰 글자인데 고정이 남는 창(24px 480×800, 32px 768×1024·1280×800 등)에서 `--header-h`가 64px 고정이라 앵커로 간 제목이 가려지고 진행률 바가 헤더와 겹친다. 헤더 높이는 줄 수에 따라 4rem이 되기도, 그보다 크기도 하고, 몇 줄이 될지는 CSS 미디어 쿼리로 알 수 없다(여백이 px라 `em` 조건과 맞지 않고, 맞추려 하면 16px의 좁은 화면 값이 바뀐다). 그래서 **높이를 재서 넣는다.**

### 구현 (`components/Header.tsx`, 이미 클라이언트 컴포넌트)

```tsx
const ref = useRef<HTMLElement>(null);

useEffect(() => {
  const header = ref.current;
  if (!header) return;
  const root = document.documentElement;
  const isSticky = () => getComputedStyle(header).position === "sticky";
  const sync = () => {
    // clientHeight는 아래 테두리를 빼므로 16px에서 지금 값(64px)과 같다
    if (isSticky()) root.style.setProperty("--header-h", `${header.clientHeight}px`);
    else root.style.removeProperty("--header-h"); // CSS의 0px이 적용된다
  };
  sync();
  const observer = new ResizeObserver(sync);
  observer.observe(header);
  // 고정 여부만 바뀌면(창 높이 변경) 헤더 크기는 그대로라 resize도 듣는다
  window.addEventListener("resize", sync);

  // #앵커로 바로 들어오면 브라우저가 64px 기준으로 이미 스크롤했다. 가려졌을 때만 다시 맞춘다
  document.fonts.ready.then(() => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target || !isSticky()) return;
    const { top } = target.getBoundingClientRect();
    if (top >= 0 && top < header.clientHeight) target.scrollIntoView();
  });

  return () => {
    observer.disconnect();
    window.removeEventListener("resize", sync);
  };
}, []);
```

- `<header ref={ref} …>`. CSS의 `--header-h: 64px`는 그대로 둔다(스크립트 전·없을 때의 값).
- `getElementById("")`는 `null`이라 해시가 없으면 아무것도 안 한다. 잘못 인코딩된 해시에서 `decodeURIComponent`가 던지지 않게 감싼다.
- `PostToc`(#172)는 `--header-h`를 관찰자를 만들 때 읽는다. 첫 로드에서 `Header`의 효과가 먼저 돌아 실제 값을 읽는지 확인한다. 창 크기를 바꾼 뒤 옛 값이 남는 것은 그대로 둔다.
- `DESIGN.md` 5장 `--header-h`: `64(고정 헤더의 실제 높이를 스크립트가 넣는다. 고정이 풀리면 0)`.

### 확인

| 설정 | 창 | 기대 |
| --- | --- | --- |
| 16px | 320·360·480×800·768×1024·1280×800 | `--header-h` 64px, 앵커 제목 위치 지금과 같음 |
| 24px | 480×800(두 줄), 1280×800(한 줄) | `--header-h` 126px / 96px, 제목이 헤더 아래 |
| 32px | 768×1024(두 줄), 1280×800(한 줄) | 168px / 128px, 제목이 헤더 아래, 진행률 바가 헤더 아래 끝 |
| 32px | 360×640 | 고정 해제, `--header-h` 0(3장 그대로) |

- 앵커는 두 가지로 본다: 페이지 안에서 누른 것, `#…`가 붙은 주소로 바로 연 것.
- 창 높이를 바꿔 고정 ↔ 해제를 오가도 값이 따라가는지.

### 조사와 한계

라이브 `/privacy`에 3장의 CSS와 `sync`를 주입해 Playwright Chromium에서 16·18·20·24·28·32px × 다섯 창을 쟀다. 고정인 모든 조합에서 앵커 제목이 헤더 아래에 왔고, 16px은 `--header-h` 64px·제목 위치가 같았다. React 코드로는 만들지 않았고, 진행률 바·목차(글 상세), 주소로 바로 연 앵커, Safari·Firefox·실기기는 확인하지 못했다.
