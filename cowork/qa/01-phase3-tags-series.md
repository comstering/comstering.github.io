# 01. Phase 3 머지분 검증: 태그 목록·상세(PR-26), 태그 링크(PR-27), 시리즈(PR-29)

- 대상: `main` `26aa60f`(#85 PR-29, #86 PR-26, #88 PR-27 머지 후)
- 기준: PRD-005 1장 게이트 G3-1~G3-6, 5.1~5.4, 6장. 디자인 38번(시리즈)·39번(태그)
- 날짜: 2026-12-14 · 환경: macOS 로컬, `yarn build` → `yarn serve out -l 4100`, Playwright Chromium(1280×800, 360×740), 라이트·다크(`colorScheme` + `localStorage.theme`)
- 산출물(커밋 안 함): 확인 스크립트·스크린샷·Lighthouse 리포트는 scratchpad `qa/` 폴더

## 1. 판정

**조건부 통과(알려진 한계).** 머지된 세 PR로 확인할 수 있는 G3-1 ①~④, G3-5, D2(색인)는 통과. 차단 버그 없음. 남은 것은 사소 2건과 시안 차이 1건, 그리고 PR-28·PR-30 범위(G3-2, G3-4, 구조화 데이터, Lighthouse URL 추가)다.

## 2. 자동 검증

| 명령 | 결과 |
| --- | --- |
| `yarn lint` → `check:tokens` → `check:content` → `build` → `check:output` → `build:resume` | 모두 통과(태그 페이지 30개, 시리즈 2개, PDF 5쪽) |
| `yarn test:e2e` | 305 통과, 3 건너뜀(로컬 맥) |
| QA 확인 스크립트(Playwright, 아래 3장) | 181항목 통과 |
| Lighthouse CI(리눅스, #88 댓글) | `/tags` 99·100·100, `/tags/kubernetes` 99·100·100, `/series/eks-from-scratch` 99·100·100(성능·접근성·SEO). LCP 1.6s, CLS ≤ 0.014, TBT ≤ 56ms |
| Lighthouse 로컬(맥, 3회 중앙값, CI에 없는 URL) | `/series` 99·100·100(LCP 1.62s, CLS 0.038, TBT 26ms), `/series/cilium-on-eks` 99·100·100, `/tags/toleration`(1편 태그) 99·100·100. 맥 CLS는 판단 근거 아님 |

## 3. PRD 항목별 결과

| ID | 확인 방법 | 결과 |
| --- | --- | --- |
| G3-1 ① | 글 상세 `/posts/install-karpenter` 끝 `#karpenter` 클릭 → `/tags/karpenter`(3편) → 다른 글 클릭 → `/posts/custom-networking-karpenter-eni-troubleshooting` | 통과 |
| G3-1 ② | 홈 사이드바 `#eks` → `/tags/eks`. `all tags →` → `/tags` | 통과 |
| G3-1 ③ | 홈 목록 메타 `series cilium 3/3` 클릭 → 글이 아니라 `/series/cilium-on-eks`로 감(오버레이보다 위) → 2편 클릭 → `/posts/install-cilium-eks` | 통과 |
| G3-1 ④ | 홈 사이드바 `all series →` → `/series` → 첫 행 → `/series/cilium-on-eks` | 통과 |
| G3-2 | 한글·초성 검색, 팔레트 태그 그룹 | **해당 없음(PR-28).** 계획은 [02](./02-plan-pr28.md) |
| G3-3 | Lighthouse 차단선·접근성 100·SEO 100 | 측정한 페이지는 모두 통과. **`/series`가 `lighthouserc.json`에 없다**(PRD G3-3은 `/series` 포함). 로컬 측정은 통과. 버그 QA-3 |
| G3-4 | 인덱스 크기·응답 시간 | 해당 없음(PR-28). 지금 인덱스 7.0KB, gzip 2.9KB(글 15편) |
| G3-5 | sitemap의 `/tags`·`/series`·태그 30·시리즈 2 = 34항목. 페이지 35개(홈 포함)를 열어 모두 200. 그 페이지들 안의 `/tags`·`/series`·`/posts` 링크 49개 모두 200. 링크된 태그는 모두 sitemap에 있음 | 통과 |
| G3-5 (0편 태그) | 지금 데이터에 draft 전용 태그가 없다(`operator-lifecycle-manager`의 `kubernetes`는 공개 글에도 있음). 코드(`getTagList`·`getTagPage`가 공개 글만 셈)와 `/tags/kubernetes`가 7편(draft 제외)인 것으로 확인 | 통과(실데이터 사례 없음, 코드·간접 확인) |
| G3-6 | GoatCounter 조회 | **못 했다**(배포 후 작성자 확인). `count.js`가 `/tags`·`/tags/toleration`·`/series`·`/series/eks-from-scratch`에 들어 있는 것만 확인 |
| D2 | 태그·시리즈 페이지 35개에 `meta robots` 없음, `robots.txt` `Allow: /`, sitemap 포함 | 통과 |
| 5.1 `/tags` | title `tags · Comstering`, description `주제별로 글 찾기. 태그 30개`, canonical, OG `/tags/og.png`(PNG 200). 글 수 묶음 5개(8·7·3·2·1편), 묶음 안 알파벳 순, 합계 30 | 통과 |
| 5.1 1편 태그 | `#toleration`과 `#eks`의 글자색·투명도·크기가 같음(흐리게 하지 않음, 39번) | 통과 |
| 5.2 `/tags/[tag]` | title `#kubernetes · Comstering`, description `kubernetes 태그 글 7편: <최근 2개 제목>`, canonical 자기 자신, OG PNG. 관련 태그 5개(`<small>` 글 수, 44px). `/tags/aws`(7편, 2025·2026)는 연도 머리 있음, `/tags/kubernetes`(한 해)는 없음. `← all tags` 44px | 통과 |
| 5.3 `/series/[slug]` | 경로·h1·메타 줄(`5편 · 2025-07-03 → 2025-07-10 · 1편부터 읽기`), `1편부터 읽기` → `/posts/create-eks`, `ol.ep-list` 5항목 `01`~`05`, 제목 링크 `sr-only` `N편.`, 목록에 태그 없음, `description`이 없어 소개 줄 없음, `// other series` 있음 | 통과 |
| 5.3 `/series` | `2개의 시리즈 · 글 8편`, 마지막 글이 최신인 `cilium-on-eks`가 위, title `series · Comstering` | 통과 |
| 5.3 시리즈 박스 | 글 상세 시리즈 박스를 펼치면 `시리즈 전체 보기`(44px) → `/series/eks-from-scratch`. **접힌 상태에서는 안 보인다**(시안과 다름, 4장) | 통과(시안 차이 있음) |
| 5.4 | 홈 사이드바 태그 = `<a href="/tags/…">`(44px, `<small>` 글 수), 글 상세 끝 `#tag` 링크(44px), 홈 목록 행의 `#tag`는 링크 아님(E2E로도 확인) | 통과 |
| 6장 구조화 데이터 | 태그·시리즈 페이지에 JSON-LD 없음 | 해당 없음(PR-30 범위). PR-30에서 확인 |
| 공통: 360px 가로 넘침 | 10개 경로 × PC/360 × 라이트/다크 = 0px. 글자 200%(640폭, `html{font-size:200%}`)도 `/tags`·`/tags/kubernetes`·`/series`·시리즈 상세 0px | 통과 |
| 공통: h1 1개 | 위 모든 조합 | 통과 |
| 공통: 터치 44px | `/tags`·`/series`로 가는 모든 링크(제목 오버레이 링크 제외) 44px 이상. 예외: 경로(breadcrumb) 링크 43.5px(QA-1) | 통과(사소 1) |
| 공통: 키보드 | Tab으로 사이드바 태그·`meta-link`·`1편부터 읽기`·`/tags` 링크·글 끝 태그에 도달, `:focus-visible` 2px accent 링(글 끝 태그는 `transition-colors` 때문에 150ms 동안 mute에서 accent로 바뀜, 최종 accent) | 통과 |
| 공통: 콘솔 | 새 페이지 오류 0. 글 상세에서 GoatCounter 조회수 API가 404(집계 없는 글)를 내 브라우저가 네트워크 오류 한 줄을 찍음. Phase 3과 무관한 기존 동작(`ViewCounter`가 0으로 처리) | 통과(기존 동작 메모) |

## 4. 버그

| # | 심각도 | 요약 | 재현 | 기대 | 실제 | 환경 |
| --- | --- | --- | --- | --- | --- | --- |
| QA-1 | 사소 | 경로(breadcrumb) 링크 `~`·`tags`·`series`의 높이가 43.5px | `/tags/kubernetes`에서 `nav[aria-label="현재 위치"] a`의 높이를 잰다 | 44px 이상(ui.md "가능하면 44px", PRD NF-04) | 43.5px(`py-3` + 줄 높이 19.5px). `~`는 가로만 `::after`로 넓힘. Phase 1부터 있던 글 상세 경로도 같음 | PC·360, 라이트·다크 |
| QA-2 | 사소 | Lighthouse 요약 댓글의 범례가 `lighthouserc.json`과 다르다 | PR #88 CI 댓글 범례 | 차단선 = 성능 ≥ 90·LCP·CLS·TBT·접근성·SEO(`lighthouserc.json` `error`, develop STATUS) | 댓글은 성능·CLS·TBT를 "목표선"으로 적음 | CI 댓글 |
| QA-3 | 사소 | G3-3의 `/series`(목록)가 Lighthouse CI 대상에 없다 | `lighthouserc.json` `collect.url` | PRD G3-3: `/tags`, `/tags/kubernetes`, `/series`, `/series/eks-from-scratch` | `/series` 없음(로컬 측정은 통과) | 설정 |

QA-2·QA-3은 PR-30(SEO·게이트·문서)에서 같이 고쳐도 된다.

## 5. 시안과 다른 곳 (판단: designer)

| 위치 | 시안 | 구현 |
| --- | --- | --- |
| 글 상세 시리즈 박스 `시리즈 전체 보기` | `site/post.html` 62행: `.series__all`이 `.series__list` 밖에 있고 `components.css`는 접힘 때 `.series__list`만 숨김 → 접힌 상태에서도 링크가 보인다 | `globals.css` `.series:not(.is-expanded) .series__all { display: none }` → 펼쳐야 보인다(PR-29). PRD 5.3 "맨 아래 `시리즈 전체 보기`"로 들어가는 길이 한 번 더 눌러야 나온다 |
| `/tags` 태그 링크 묶음 | `div.tag-links`(시안 그대로) | 같음. PRD 6장 "목록은 `ul`/`ol`"과는 다름. 기획·디자인 참고용(버그 아님, Lighthouse 접근성 100) |

## 6. 못 한 것

- **실제 Chrome(Claude in Chrome) 확인을 못 했다.** 이 세션에 `mcp__claude-in-chrome__*` 도구가 없다. 화면 확인은 Playwright Chromium으로만 했다.
- Safari·Firefox·실기기, 스크린 리더 낭독.
- 리눅스 CI에서 QA가 직접 돌린 측정(머지된 PR의 CI 댓글 값을 인용), `/series` 목록의 리눅스 CI Lighthouse.
- G3-6 GoatCounter(배포 후), G3-2·G3-4(PR-28), 구조화 데이터(PR-30).
