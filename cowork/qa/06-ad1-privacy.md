# 06. PR-AD1 검수 게이트: `/privacy` (PRD-006 AD-4)

- 대상: `feat/pr-ad1-privacy` `5131c42`(push·PR 전 검수 게이트, `.claude/rules/agent-team.md`)
- 기준: [03 계획](./03-plan-adsense.md) AD-4(4-1~4-12), PRD-006 3.3·8.4·9.2 최종 문안(planner PR #107 `6f43d7f`, 머지 전), 디자인 40번 A-D2, 리드 기준(유럽 동의 메시지 문장은 W4 미확인이라 없어야 정상)
- 날짜: 2026-12-21 · 환경: dev worktree `out/`(이 SHA로 빌드됨, 작업 트리 깨끗해 재빌드하지 않음) → `yarn serve out -l 4100`(macOS 로컬), Playwright Chromium PC 1280×800·360×740, 라이트·다크
- 산출물(커밋 안 함): scratchpad `qa/ad1.mjs`, `qa/ad1.log`, `qa/shots-ad1/`, `qa/lhci-ad1/`

## 1. 판정

**`approve @5131c42`.** 중요 지적 0건. 제안 2건. 리눅스 CI·Lighthouse는 PR 뒤라 "CI 확인 대기"다.

## 2. 항목별 결과

| # | 확인 방법 | 결과 |
| --- | --- | --- |
| 4-1 | `/privacy` 200, title `개인정보처리방침 · Comstering`, h1 1개, 경로 `~ / privacy`(링크 44px), 헤더 메뉴(`posts·about`)에 없음, 사이드바·광고 자리 없음 | 통과 |
| 4-2 | h1 바로 아래 `<time datetime="2026-12-21">`(mono), `(PR-AD1 배포일)` 문자열 없음 | 통과(제안 R-1) |
| 4-3 | h2 6개가 9.2 순서·제목 그대로(1 광고 ~ 6 문의), 제목 단계 h1→h2. 기획 메모 `*(…)*`·`W4`·`S2` 없음. 9.2 최종 문안 19문장을 화면 텍스트와 대조: 모두 있음 | 통과(차이는 R-2 따옴표, `(새 창에서 열림)` sr-only 문구뿐) |
| 4-4 | 6 문의: `https://github.com/comstering` 링크, 본문에 `mailto:`·이메일 주소 0 | 통과 |
| 4-5 | 1절에 유럽 동의 메시지 문장 없음(W4 미확인 기준) | 통과 |
| 4-6 | 외부 링크 3개 + GitHub 링크 href가 문안과 같음, 4개 모두 `target="_blank"`·`rel="noopener noreferrer"`·sr-only `(새 창에서 열림)`. 실제로 열리는지는 dev의 curl 결과(HTTP 200, 광고 설정은 쿠키 안내 페이지로 이동)를 인용 | 통과(인용) |
| 4-7 | sitemap 52페이지 + 404 = 53페이지의 사이트 푸터: `<nav aria-label="사이트 링크">`, 순서 `github linkedin email rss privacy`, 모든 링크 높이 44px 이상, `외부 링크` 이름 0. 홈 푸터 `privacy` 클릭 → `/privacy` | 통과 |
| 4-8 | sitemap에 `/privacy`, canonical 자기 주소, `meta robots` 없음, OG 기본 `og.png` | 통과 |
| 4-9 | `lighthouserc.json`에 `/privacy.html`. 로컬 맥 Lighthouse 3회 중앙값(참고값): 성능 99, 접근성 100, SEO 100, LCP 1.63s, CLS 0, TBT 24ms | 리눅스 CI 확인 대기 |
| 4-10 | PC·360 × 라이트·다크: 가로 넘침 0, 글자 200%(`html{font-size:200%}`) 넘침 0, h1 1개, 콘솔 오류 0. Tab으로 본문 링크에 2px 포커스 링 | 통과 |
| 4-11 | 푸터 기존 링크 4개 href 그대로, nav 이름 변경에 따른 E2E는 요청서 결과(381 통과) 인용 | 통과(인용) |
| 4-12 | `out/ads.txt` = `public/ads.txt`. 회귀: `out/` `.html` 56개에 `googlesyndication`·`adsbygoogle` 0 | 통과 |

## 3. 제안 (머지를 막지 않음)

| # | 내용 |
| --- | --- |
| R-1 | 시행일 상수 `PRIVACY_EFFECTIVE_DATE = "2026-12-21"`. PRD 9.2는 배포일을 넣으라고 한다. 머지·배포일이 다르면 그날로 맞춘다(dev가 요청서에 같은 내용을 적음) |
| R-2 | 문안의 `"사이트"`가 화면에서 굽은 따옴표 `“사이트”`로 나온다. 표기 차이뿐이라 판단은 dev·planner |

참고: 본문 안 인라인 링크(예: `GoatCounter 개인정보 안내`)는 높이 21px다. 문장 안 링크라 WCAG 2.5.8 예외로 보고 44px 대상에서 뺐다.

## 4. 시안과 다른 곳 (판단: designer)

- dev가 요청서에 적은 대로 본문은 글과 같은 `prose prose-lg`이고 h2만 줄였다(시안 `.prose--doc`). 360 스크린샷에서 "제목만 글보다 작고 간격 좁게"(40번)로 보인다. 픽셀 대조는 하지 않았다.

## 5. 못 한 것

- 실제 Chrome(이 세션에 도구 없음), Safari·실기기, 스크린 리더.
- 리눅스 CI·Lighthouse(PR 뒤 CI 댓글에서 AD-4 접근성·SEO 100 확인 필요).
- 외부 링크를 QA가 직접 열기(외부 요청을 보내지 않음, dev curl 결과 인용).
