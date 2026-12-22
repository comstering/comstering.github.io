# 07. PR-AD1 수정분 사후 확인: `/privacy` 본문 `font-display: optional` (PR #108, `daaca93`)

- 대상: `feat/pr-ad1-privacy` `5131c42..daaca93`. 바뀐 코드는 `src/app/privacy/privacy.css`뿐이다: `@font-face "Pretendard Doc"`(optional, 전역과 같은 파일) + `.doc` font-family
- 배경: [06](./06-ad1-privacy.md)에서 `5131c42`를 approve한 뒤 리눅스 CI Lighthouse에서 `/privacy` CLS가 0.112(차단선 0.1 초과)로 나왔다. 원인은 글꼴 교체 때 문단 줄 수가 바뀌는 것이다. 이 수정의 CSS 커밋 `5d8a150`은 QA 승인 전에 push됐다(dev가 밝힘). 그래서 이 문서는 사후 확인이다. 디자인 CONTEXT 4장 글꼴 결정과 충돌할 수 있어 디자인 Q26·작성자 승인 대기인 임시안이다
- 날짜: 2026-12-22 · 환경: dev worktree `out/`(작업 트리 깨끗) → `yarn serve out -l 4100`(macOS 로컬), Playwright Chromium. 렌더링된 글꼴은 CDP `CSS.getPlatformFontsForNode`로 쟀다
- 산출물(커밋 안 함): scratchpad `qa/ad1-font.mjs`, `qa/ad1-font.log`, `qa/shots-ad1-font/`

## 1. 판정

**`조건부 통과 @daaca93`.** 중요 지적 0건. 리눅스 CI에서 `/privacy` CLS 0.000으로 차단선 통과(3장). 첫 방문 폴백과 글꼴 섞임은 작성자가 허용한 한계이고, 제안 QA-5(preload)는 작성자 결정으로 적용하지 않는다.

## 2. 항목별 결과

| # | 확인 | 결과 |
| --- | --- | --- |
| (1) 빠른 연결 | 같은 탭 재방문 3회(캐시): `.doc p` = Pretendard 3/3. **첫 방문(새 컨텍스트) 5회: Pretendard 2/5, 폴백(.SF NS + Apple SD Gothic Neo) 3/5.** localhost인데도 그렇다. preload가 없어 CSS를 읽은 뒤에야 112KB 글꼴을 받으므로 optional 차단 시간(약 100ms)을 자주 넘긴다. 실제 네트워크에서는 첫 방문이 거의 늘 폴백일 것으로 본다 | 알려진 한계(아래 4장) |
| (2) 폭·테마·대비 | PC·360 × 라이트·다크 가로 넘침 0(폴백 상태 PC·360도 0). 본문 대비 17.0(라이트)/16.2(다크). 콘솔 오류 0. 첫 문단 PC 3줄·360 6줄(Pretendard일 때) | 통과 |
| (3) 느린 연결 | CSS 400ms 지연 + 1.6Mbps/150ms(PC·360): `.doc`은 끝까지 폴백. h1은 Pretendard(swap). 글꼴 요청 `/_font/pretendard-subset.woff2` 1건(Variable·Doc 두 face가 같은 파일). 맥 CLS 0(리눅스 폴백 글꼴은 재현 못 함, 참고값) | 통과 |
| (4) 다른 페이지 | `/`·글 상세·About·`/tags`·시리즈의 글꼴 선언이 `"Pretendard Variable", …` 그대로이고 `.doc`·`Pretendard Doc` face 없음. privacy CSS 청크를 쓰는 HTML은 `out/privacy.html` 하나 | 통과 |

## 3. 리눅스 CI와 작성자 결정

- `daaca93` CI(run 50971401053, `Quality` 통과): `/privacy` 성능 98, 접근성 100, SEO 100, LCP 1.7s, **CLS 0.000**(수정 전 `5131c42` 계열 0.112 ❌), TBT 93ms. AD-4의 접근성·SEO 100과 차단선이 리눅스 CI에서 확인됐다(리드 전달).
- **작성자 결정(2026-12-22): `/privacy` 본문 글꼴 optional 예외를 허용한다. preload는 시도하지 않는다.** 따라서 4장의 첫 방문 폴백·글꼴 섞임은 받아들인 한계이고, QA-5(preload 제안)는 적용하지 않는 것으로 닫는다.

## 4. 알려진 한계·제안

| # | 종류 | 내용 |
| --- | --- | --- |
| 한계 | 작성자 허용(2026-12-22) | 첫 방문에서 `/privacy` 본문만 시스템 글꼴이고 h1·헤더·푸터는 Pretendard라 한 페이지에 두 글꼴이 섞인다(스크린샷 `slow-fallback-pc.png`·`slow-fallback-m360.png`). CLS를 막으려는 트레이드오프이며 designer에게 측정값을 보냈다 |
| QA-5 | 제안(사소, 닫음: 작성자가 preload 시도 없음으로 결정) | optional을 유지한다면 `/privacy`에만 글꼴 `preload`를 두어 첫 방문에도 차단 시간 안에 도착할 확률을 높이는 방법이 있다. 다른 페이지 정책(preload 없음)과 달라지므로 Q26에서 같이 정한다 |

## 5. 못 한 것

- 리눅스 폴백 글꼴(Noto CJK, `Pretendard Fallback` size-adjust) 재현.
- 실제 Chrome·Safari·실기기, 실제 모바일 네트워크.
