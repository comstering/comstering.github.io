# 39. 디자인 답변: 태그 목록·상세, 태그 링크, 검색 팔레트 태그 그룹 (PRD-005 D-16·D-17·D-18)

- 대상: 개발(PR-26·27·28), 기획(PRD-005 확인)
- 날짜: 2026-12-06
- 시안: `site/tags.html`, `site/tag.html`(kubernetes, 7편), `site/tag-single.html`(1편 태그), `site/index.html`(사이드바), `site/post.html`(글 끝 태그), `site/og.html`(태그 OG), 팔레트(`system/app.js`·`search-index.js`)
- 생성기: `tools/build-tags-mockup.py` (실제 `posts/*.md`·`content/tags.yaml`에서 글 15편·태그 30개를 읽는다. draft 제외)
- 스크린샷: `review/39-*.png`

## 결정 요약

| 항목 | 결정 |
| --- | --- |
| `/tags` 정렬 | **글 수 묶음**(`8편`, `7편` … `1편`)으로 나누고 묶음 안은 알파벳 순. 묶음 제목 오른쪽에 그 묶음의 태그 수(`10 tags`). 글 수를 숫자 배지로 일일이 달지 않는다 |
| 1편 태그 | **다른 태그와 같게** 보인다(흐리게 하지 않는다). 흐리게 하면 대비가 AA 아래로 떨어지고(a11y 규칙), D2에 따라 이 페이지도 색인되는 정식 페이지다. 12개가 `1편` 묶음에 모여 자연스럽게 아래로 간다 |
| 태그 상세 | 경로 `~ / tags / <태그>`, h1 `#<태그>`(`#`만 mute), 리드 `N개의 글`, **글 목록은 홈과 같은 `post-item` 세로 리스트**(사이드바 없음). 6편 이상이고 연도가 둘 이상이면 연도 머리(`year-head`)를 넣는다. 아래에 `← all tags` |
| 관련 태그 | **넣는다, 최대 5개.** 같은 글에 함께 쓰인 횟수 순(동률이면 전체 글 수 순). 홈 사이드바 태그와 같은 `side-tags`(`#eks 6`). 1편 태그도 관련 태그가 있으면 보인다(숫자 1). 없으면 블록 자체를 숨긴다 |
| 태그 OG | 기존 OG 템플릿 그대로. 제목 `#kubernetes`, 위 오른쪽 `tags`, 아래 mono 줄 `tag · 8 posts · eks · aws · karpenter`(함께 쓰인 태그 3개). `/tags`는 제목 `tags`, 아래 줄 `N tags · M posts` |
| 홈 사이드바 태그 (D-17) | 버튼이 아니라 **링크**(`<a href="/tags/<태그>">`). 상위 10개 + `all tags →`(`.side-all`, `all series →`와 같은 모양). 터치 44px |
| 글 끝 `#tag` (D-17) | `<a class="tag">`, 높이 44px, hover accent. 글자 크기는 그대로(13px) |
| 팔레트 태그 그룹 (D-18) | 아래 |

## D-16 상세 · 구현 규칙

- `/tags`: `h1 tags`, 리드 `글 N편 · 태그 M개. 글이 많은 태그부터 보여 줍니다.` 묶음은 `<section aria-labelledby>`+`h2`(`8편`)로 구조를 지킨다. 링크는 `#태그` mono, 행 높이 44px(`.tag-links a`).
- 태그 상세 `meta description`: `<태그> 태그 글 N편: <최신 글 제목 2개>` 형태(PRD-005 PR-30에서 길이 검사). `<title>`은 `#<태그> · Comstering`.
- 글 수는 **draft를 뺀 공개 글 기준**이다. 시안 데이터에서 `kubernetes`는 8편이 아니라 **7편**(draft 1편 제외). 구현도 `getAllPosts()`의 공개 글로만 센다.
- `/tags/[tag]`의 목록 `h2`는 시각적으로 숨기고(`sr-only`) 제목 단계를 건너뛰지 않는다. 글 제목은 `h3`.
- 1편 태그 페이지(`tag-single.html`)도 같은 틀이다. 별도 안내 문구·`noindex`를 두지 않는다(38번 D2).

## D-18 팔레트 태그 그룹

- 입력이 있으면 `tags N` 그룹이 `posts N` **위**에 나온다. 태그는 **최대 3개**만 보이고 그룹 라벨의 N은 맞은 전체 개수. 입력이 없으면 지금처럼 `recent`(글만).
- 태그 행: 왼쪽 `#kubernetes`(mono, 검색어 강조는 accent), 오른쪽 mono `7편`. 높이·선택 표시는 글 행과 같다. 선택하면 `/tags/<태그>`로 이동.
- 맞는 순서: 이름 완전 일치 > 이름 앞부분 > 이름 중간 > 별칭. 같으면 글 수가 많은 태그가 먼저.
- **별칭으로 맞으면 보조 줄**을 둔다: `k8s → kubernetes`(mono 11px, 검색어는 accent). 이름으로 맞으면 보조 줄 없음.
- 한글 별칭(`카펜터`)은 **초성**(`ㅋㅍㅌ`)으로도 맞는다(시안은 한글 자모만 입력했을 때 별칭의 초성과 비교). 한글 별칭 자체는 시안 예시이고 실제 별칭은 작성자가 `tags.yaml`에 쓴다(PR-28).
- 태그는 맞았는데 글이 0개로 필터된 경우(글 그룹 없음)엔 `posts` 라벨을 숨긴다.
- 빈 결과: `‘zzzz’에 대한 글이나 태그가 없습니다.` + mono 보조 `제목, 태그, 소제목으로 찾습니다. 한글 이름(카펜터)이나 초성(ㅋㅍㅌ)으로도 찾을 수 있습니다.`
- 접근성: 태그·글 행 모두 `role="option"`, `aria-activedescendant`는 전체 행 기준으로 이어진다(태그 `pi-0`~, 글은 그 뒤). 상태 안내(`role="status"`)는 `태그 N개, 글 M개`.

## CSS

`system/components.css` 끝 "Phase 3 — 태그": `.tag-groups`·`.tag-group`·`.tag-group__head`·`.tag-group__n`·`.tag-links`·`.tag-posts`·`.related-tags`·`.tag-back`·`.link-arrow--back`, `.side-tags a`(44px), `.post-foot .tag`(44px), `.palette__item--tag`. 토큰만 쓰고 hex·`dark:`·기본 팔레트는 없다.

## 개발에 넘기는 것

1. PR-26(태그 페이지): `/tags`·`/tags/[tag]`는 위 규칙대로. 관련 태그는 빌드 때 계산(공출현 횟수).
2. PR-27(태그 링크): 홈 사이드바·글 끝 태그를 링크로, 터치 44px.
3. PR-28(검색): `search-index.json`에 태그 목록(`{ n, c, a }` 이름·글 수·별칭)을 같이 담는다. 시안의 `window.SEARCH_TAGS` 모양과 같다. 한글·초성 매칭은 별칭 대상.
4. 태그 OG는 `renderOg({ title: '#태그', site: 'tags', meta: [...] })`로 만든다. 새 레이아웃 없음.

## 검증 (2026-12-06, 로컬 정적 서버)

- Playwright Chromium 360·1280: 새 시안 3장 가로 넘침 0, h1 1개, 태그 링크 높이 44px, 팔레트(`kub`·`k8s`·`ㅋㅍㅌ`·`카펜터`·빈 결과·무입력) 동작 확인. `k8s` 입력 후 Enter로 태그 페이지 이동.
- 실제 Chrome(Claude in Chrome): `ㅋㅍㅌ` → `#karpenter`(`카펜터 → karpenter`, 3편) 확인. 처음엔 캐시된 옛 스크립트라 결과가 안 나와 강력 새로고침 뒤 확인했다.
- 못 한 것: 모바일 실기기, 스크린 리더 낭독, 라이트 테마에서의 새 요소 눈 확인(토큰만 써서 같을 것으로 본다).

## 기획에 알릴 것

- PRD-005 PR-26: 1편 태그도 색인(D2)이므로 `noindex` 항목 제거는 38번과 같다.
- 관련 태그·초성 검색·태그 최대 3개 노출은 이 문서의 디자인 제안이다. 범위에 넣을지는 기획이 확인한다.
