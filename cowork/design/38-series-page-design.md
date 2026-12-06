# 38. 디자인 답변: 시리즈 페이지·목록 시안 (PRD-005 D-19, D1·D2 결정)

작성: 디자인 세션 · 2026-12-06
답변 대상: 기획 `prd/005_discovery_search-and-tags.md` 8장 D-19, 0장 결정 대기 D1·D2
쓰는 개발 PR: PR-29 시리즈 페이지(기획 PRD-005 7장)
시안: `site/series.html`(eks-from-scratch, 소개 있음), `site/series-cilium.html`(소개 없음), `site/series-index.html`(`/series` 목록). 생성기 `tools/build-series-mockup.py`. 스크린샷 `review/38-*.png`
**D-16(태그 목록·상세)·D-17(태그 링크 모양)·D-18(검색 팔레트 태그 그룹)은 아직 답하지 않았다.** 이 문서는 D-19와 작성자 결정 두 건을 먼저 넘긴다.

## 1. 작성자 결정 (2026-12-06)

| 항목 | 결정 | 영향 |
|---|---|---|
| D1 시리즈 페이지를 넣을까 | **넣는다.** 시안을 보고 정함. 글 메타의 시리즈 표기를 링크로 만들고 `/series` 목록 페이지도 만든다 | PRD-005 PR-29 유지. 목록 페이지는 PRD에 없던 범위라 기획이 반영 |
| D2 1편뿐인 태그 페이지의 검색엔진 노출 | **모든 페이지를 노출한다.** `noindex`·sitemap 제외 없음. 모든 글과 태그·시리즈 페이지가 색인 대상 | PRD-005 5.1·PR-26 수용 기준(1편 태그 `noindex`)을 바꿔야 함. 기획 몫 |

## 2. 결론 (D-19)

| 항목 | 답 |
|---|---|
| `/series/[slug]` 구성 | 경로 `~ / series / <slug>` → h1 시리즈 제목 → 소개(있을 때만) → 메타 줄 `N편 · 첫 글 날짜 → 마지막 글 날짜 · 1편부터 읽기 →` → 편 목록 → `// other series` |
| 소개 | `series.yaml`의 `description`(작성자가 씀)이 있으면 `page-head__lead`로 한 줄. 없으면 줄 자체를 생략(빈 칸·자리 표시 없음). 시안의 문구는 예시 |
| 편 목록 | **시리즈 순서(1편→N편)**. 날짜 내림차순이 아니다. 왼쪽 번호 `01`~(mono, 글 hover에서 accent), 글 모양은 홈 목록과 같다(날짜·카테고리 → 제목 → 설명). 태그는 뺀다(글 상세에서 본다). 스크린리더용 `N편.` 접두를 제목 링크에 둔다 |
| 1편부터 읽기 | 첫 글로 가는 `link-arrow`. 시리즈에 처음 들어온 독자가 바로 읽기 시작하게 한다(J4) |
| 다른 시리즈 | 맨 아래 `// other series`에 다른 시리즈 링크(편수·제목). 시안은 시리즈 2개라 1개만 보인다(3개 이상일 때 처리는 미정, 5장) |
| 사이드바 | 없음(태그 상세와 같은 읽기 폭 `.read`) |
| `/series` 목록 | 경로 `~ / series` → h1 `series` → `N개의 시리즈 · 글 M편` → 시리즈별 한 행(slug · 편수 · 기간 → 제목 → 소개). **마지막 글이 최신인 시리즈가 위** |
| 들어가는 길 | ① 글 메타 `series eks 3/5`(홈·태그 상세·글 상세·404 목록) ② 홈 사이드바 시리즈 이름 ③ 홈 사이드바 `all series →` ④ 글 상세 시리즈 박스 맨 아래 `시리즈 전체 보기` ⑤ 시리즈 페이지 경로의 `series` ⑥ 시리즈 페이지의 `// other series` |
| 넣지 않은 것 | 헤더 `series` 메뉴(시리즈가 2개), 검색 팔레트 시리즈 그룹(PRD-005 5.5는 태그만). 필요해지면 D-18에서 다시 묻는다 |

## 3. 컴포넌트 (개발에 넘길 규칙)

`system/components.css` 맨 끝 "Phase 3 — 시리즈 페이지" 구간.

| 클래스 | 규칙 |
|---|---|
| `.series-meta` | mono 13px, mute. 편수·기간·`1편부터 읽기` 링크(터치 44px) |
| `.ep-list` / `.post-item.ep` | `ol`, 번호 열 36px(640px 이상 56px) + 본문. 행 전체가 제목 링크의 `::before` 오버레이로 눌린다 |
| `.ep__no` | mono 13px, mute, 행 hover에서 accent |
| `.post-item__meta .meta-link` | 글 메타 안의 시리즈 링크. **오버레이보다 위**(`position: relative; z-index: 1`), 터치 영역 44px(`padding-block: 14px; margin-block: -14px`), 평소 mute, hover accent + 밑줄, 포커스 링 |
| `.series-index` | `ul`, 목록 페이지의 행 컨테이너. 행은 기존 `.post-item` |
| `.side-all` | 사이드바 블록 아래 `link-arrow--mute` 한 줄(`all series →`). D-17의 `all tags →`도 같은 모양을 쓴다 |

- `meta-link`는 제목 링크가 행 전체를 덮는 구조(`post-item__title a::before`)와 부딪치므로 z-index가 없으면 눌리지 않는다. 시안에서 Playwright·실제 Chrome으로 클릭 이동을 확인했다.
- 시안 값: 시리즈 페이지는 1280px에서 소개 있는 쪽 1407px, 없는 쪽 1060px 높이. 360px에서 가로 넘침 0, h1 1개.

## 4. 개발에 넘기는 것

- `series.yaml`에 `description`(선택 필드)을 추가하고 zod 스키마·빌드 검증을 맞춘다. 작성자가 소개를 쓴다(PRD-005 PR-29).
- 시리즈 페이지의 h1은 시리즈 제목, 글 제목 링크에는 `N편.` 접두를 `sr-only`로 둔다. 편 목록은 `ol`.
- 정적 export에서 `/series`, `/series/[slug]`를 모두 `generateStaticParams`로 만든다. 모든 페이지를 색인하므로 sitemap에 `/series`와 모든 `/series/[slug]`를 넣는다(D2).
- 글 메타의 시리즈 표기(`series eks 3/5`)를 `meta-link`로 바꾼다. 글 상세 시리즈 박스에는 `시리즈 전체 보기` 링크를 추가한다. 홈 사이드바의 시리즈 이름은 시리즈 페이지로, 블록 아래에 `all series →`.
- 확인 기준: 360px 가로 넘침 0, 메타 링크가 행 클릭보다 우선, 키보드 포커스 모양, 글자 200%.

## 5. 못 한 것

- `/series` 목록 페이지를 실제 Chrome에서 눈으로 보는 것(Playwright와 실제 Chrome 클릭 이동까지), 키보드 포커스 모양 확인, Safari·Firefox, 실기기.
- 시리즈 소개 문구(작성자), 시리즈가 3개 이상일 때 `other series` 처리(시안은 2개).

## 6. 기획에 알릴 것

- D2 결정으로 PRD-005 5.1 "1편 태그 `noindex`·sitemap 제외"와 PR-26 수용 기준을 바꿔야 한다.
- D1 결정으로 `/series` 목록 페이지와 글 메타 시리즈 링크가 범위에 들어온다(PR-29 또는 PR-27).
- D-16·D-17·D-18 답변은 다음 번호 문서로 이어진다.
