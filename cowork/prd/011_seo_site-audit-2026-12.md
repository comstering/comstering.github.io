---
id: PRD-011
area: seo
title: SEO 점검 (2026-12-30)
status: approved
owner: comstering
created: 2026-12-30
updated: 2026-12-30
related: [PRD-001, PRD-005, PRD-010]
---

# SEO 점검 (2026-12-30)

작성자 지시(2026-12-30, "seo-audit은 지금 사이트 한 번 확인해보자")로 `seo-audit` skill의 순서(크롤·색인 → 기술 → 페이지 → 콘텐츠)를 따라 점검했다. 코드는 고치지 않았다.

**`approved`는 3번(대체 텍스트)뿐이다(작성자 확정 2026-12-30, 디자인 48번 D6).** 나머지는 아래 상태를 따른다.

| 번호 | 상태 |
| --- | --- |
| 1 색인 확인 | **작성자 몫, 보류.** Search Console 읽기는 보류 |
| 2 바깥 링크 | 작성자 작업(README W21). 승인할 구현 없음 |
| 3 대체 텍스트 | **승인, 완료(#225).** 2026-12-30 `main`(`e6b93c5`)의 공개 글 이미지 74개에서 파일명 꼴 alt 0개. 아래 1장 3번의 수치는 점검 때 값이다 |
| 4 검색 결과 제목 | **미승인.** 착수하지 않는다(`custom-networking-…` 제목은 PRD-010 PR-POST1, #211에서 따로 바뀌었다) |
| 5 About sitemap 수정일 | **미승인.** 착수하지 않는다 |

## 0. 요약

기술 기본기는 갖춰져 있다. **가장 큰 문제는 Google 검색에서 글이 하나도 보이지 않는 것**이고, 원인은 Search Console 없이는 알 수 없다.

| 순위 | 문제 | 영향 | 크기 | 누가 |
| --- | --- | --- | --- | --- |
| 1 | Google `site:` 검색에 글이 없다 | 높음 | 확인부터(개발 0) | 작성자 |
| 2 | 바깥에서 사이트로 들어오는 링크 자리가 비어 있다 | 중간 | 몇 분 | 작성자 |
| 3 | 본문 이미지 74개 중 65개의 대체 텍스트가 파일명 꼴 | 중간 | 글 PR 1~2개 | post-editor |
| 4 | 검색 결과 제목에 이름·검색어가 빠진 곳 | 중간~낮음 | S | 작성자 결정, developer·post-editor |
| 5 | About의 sitemap 수정일이 낡았다 | 낮음 | 한 줄 | developer |

## 1. 상위 5개

### 1. Google 검색에 글이 보이지 않는다

- **문제:** 방문자 흐름의 입구(J2, 목표 G2 "색인된 글 비율 100%")가 막혀 있을 가능성이 크다.
- **근거**(2026-12-30, 작성자의 Chrome, 한국어 Google):
  - `site:comstering.github.io`(생략 결과 포함) 결과 3개: 홈, About, `sitemap.xml`.
  - `site:comstering.github.io/posts` 결과 0개.
  - 글 제목 검색(`"EKS에 Karpenter 설치" comstering`)에서 이 사이트는 홈만 나오고 글은 나오지 않았다. 이 글은 2025-07-07 글이다.
- **사이트 쪽에서 막는 것은 찾지 못했다:** sitemap의 58개 URL 모두 200, `robots.txt` 허용, 글에 `noindex` 없음, canonical 자기 참조, 글 18편 모두 홈의 정적 HTML에서 한 번에 링크, sitemap은 Googlebot UA로도 200 `application/xml`. git 기록상 `robots.txt`가 전체를 막은 적도 없다.
- **한계:** `site:` 결과는 색인 목록과 정확히 같지 않다. 확정은 Search Console의 URL 검사로만 된다.
- **영향:** 높음. 글의 제목·설명·구조화 데이터를 고쳐도 색인되지 않으면 검색 유입이 없다.
- **권장:** 3장의 순서로 Search Console을 확인한 뒤, 제외 사유에 맞는 후속을 따로 정한다. 그 전에 SEO용 코드 변경을 늘리지 않는다.

### 2. 바깥에서 들어오는 링크 자리가 비어 있다

- **문제:** 새 `github.io` 사이트는 바깥 링크가 적으면 크롤이 늦다고 알려져 있다. 1번의 원인인지는 모른다.
- **근거:** GitHub 프로필의 website 칸이 비어 있다(`gh api users/comstering`). 프로필 README와 저장소 homepage에는 링크가 있다. `implement-my-site` 글은 예전 Naver Blog를 말하는데, 그 블로그에서 이 사이트로 오는 링크가 있는지는 확인하지 않았다.
- **영향:** 중간. **크기:** 몇 분.
- **권장:** 프로필 website 칸에 사이트 주소를 넣고, Naver Blog에 새 블로그 안내 글이나 프로필 링크를 둔다. 공유할 때는 글 주소를 직접 건다.

### 3. 이미지 대체 텍스트가 파일명 꼴

- **문제:** `terraform-cloud-login`, `k9s`, `node-spec`처럼 그림이 무엇을 보여 주는지 알 수 없다.
- **근거:** 공개 글 본문 이미지 74개 중 65개, 13편(영문·숫자·`-_.`만으로 된 alt를 센 값). Istio 글 2편의 alt는 문장으로 잘 돼 있다.
- **영향:** 중간. 이미지 검색과 스크린 리더 모두에 걸린다. Lighthouse 접근성 100은 alt의 내용을 보지 않는다.
- **권장:** post-editor가 화면을 보고 한 줄 설명으로 바꾼다. 화면의 값(계정·내부 이름)은 옮겨 적지 않는다. 최근 시리즈 글부터 나눠 진행한다.
- **확인:** 파일명 꼴 alt 0개. 각 alt는 화면에 보이는 것을 말하는 한 문장이고, 작성자가 확인한다. `check:output` 통과.
- 새 글 기준에도 alt 한 줄을 넣는다(디자인 48번 V21).

### 4. 검색 결과 제목에 이름·검색어가 빠진 곳

- **근거:**
  - About의 `<title>`은 `About · Comstering`이다. 본문 h1(`최한수 Choi Hansu`)과 설명에는 이름이 있다. 이름으로 찾는 채용 담당자(G1)에게는 제목이 약하다.
  - 영문 제목 글 `EKS Custom Networking`, `Custom network Karpenter ENI troubleshooting`, `Bitnami helm chart open source contribute`는 한글 검색어나 증상이 제목에 없다. `custom-networking-…`은 PRD-010 PR-POST1에서 이미 다룬다.
- **영향:** 중간~낮음(1번이 풀려야 효과가 있다). **크기:** S.
- **권장:** About 제목을 `About 최한수 · Comstering`으로(제목 템플릿은 그대로). 나머지 영문 제목 2편은 PR-POST1처럼 안을 내고 작성자가 고른다. 파일명(URL)은 바꾸지 않는다.

### 5. About의 sitemap 수정일이 낡았다

- **근거:** `src/lib/site.ts`의 `ABOUT_LAST_MODIFIED`가 `2026-11-08`인데 `content/profile.yaml`은 12-05(`21d64fd`, 자격증 추가)와 12-06(`e41db05`)에 바뀌었다. 코드 주석은 데이터를 고치면 함께 갱신하라고 적혀 있다.
- **영향:** 낮음. Google은 `lastmod`가 실제 변경과 맞을 때만 참고한다. **크기:** 한 줄.
- **권장:** 날짜를 갱신하고, `content/*.yaml`을 고치는 PR에서 빠지지 않게 할 방법(검사 또는 규칙 한 줄)을 developer가 정한다.

## 2. 그 밖의 작은 것

| 항목 | 근거 | 영향 | 의견 |
| --- | --- | --- | --- |
| 모든 외부 링크에 `rel="nofollow"` | `src/lib/posts.ts`의 `rehype-external-links` 설정. 공식 문서·자기 PR 링크에도 붙는다 | 낮음 | 빼도 된다(`noopener noreferrer`는 유지). 급하지 않다 |
| 글 상세에 `BreadcrumbList` 없음 | 태그·시리즈 페이지에는 있고 글에는 `BlogPosting`만 | 낮음 | 검색 결과의 경로 표시용. 선택 |
| 글의 첫 이미지에 `fetchpriority="high"` | 디자인 46번의 개발 참고. 모바일에서 첫 이미지가 화면 한참 아래인 글이 있다 | 낮음(측정 안 함) | 재 보고 정한다 |
| 끝에 `/`를 붙인 주소는 404 | 라이브 `/about/`, `/tags/` 404 | 낮음 | 정적 export 설정의 결과. URL 정책을 바꾸지 않는다. 바깥에 링크할 때 `/` 없이 |

## 3. Search Console에서 작성자가 확인해 주면 좋은 것

**수치와 화면 내용은 저장소에 쓰지 않는다.** 채팅으로 알려 주면 되고, 문서에는 그에 따라 하기로 한 작업만 남긴다.

1. **URL 검사** — 홈, `/posts/install-karpenter`, `/posts/troubleshoot-istio-ambient-cni-taint` 3개: 색인 여부, 제외 사유, 마지막 크롤링 날짜, Google이 고른 canonical, "실시간 URL 테스트" 결과. 색인이 안 돼 있으면 "색인 생성 요청"을 누른다.
2. **Sitemaps** — `sitemap.xml`의 상태, 마지막으로 읽은 날짜, 발견된 URL 수. `가져올 수 없음`이면 지우고 다시 제출한다.
3. **페이지(색인 생성) 보고서** — `/posts/*`가 어느 사유에 있는가. `*.txt`(예: `/about.txt`)가 목록에 보이는가.
4. **직접 조치·보안 문제** — 둘 다 "문제 없음"인가.
5. **속성** — `https://comstering.github.io/` URL 접두어 속성인가.
6. **설정 → 크롤링 통계** — 호스트 상태에 오류가 있는가.
7. **코어 웹 바이탈** — 데이터가 있는가(README W18).

| 제외 사유 | 뜻하는 것 | 다음 |
| --- | --- | --- |
| 발견됨 - 현재 색인이 생성되지 않음 | 주소는 아는데 아직 안 읽음 | 색인 요청, 2번(바깥 링크), 기다림 |
| 크롤링됨 - 현재 색인이 생성되지 않음 | 읽었지만 넣지 않음 | 글 내용·제목 점검, 1편 태그 `noindex` 재검토(PRD-005 D2의 조건) |
| 중복 / Google이 다른 canonical 선택 | 다른 주소를 원본으로 봄 | 그 주소를 확인 |
| robots.txt 차단 · `noindex` · 리디렉션 · 404 | 사이트 쪽 문제 | 개발이 고친다 |
| URL을 Google이 알 수 없음 | sitemap·링크가 전달되지 않음 | 2번(sitemap 상태) |

그 밖에 확인해 주면 좋은 것: 글 1편을 [Rich Results Test](https://search.google.com/test/rich-results)에 넣기(F-SE-03 수용 기준. 기록에는 About·태그 페이지만 있다, [QA 11번](../qa/11-chrome-sweep.md)), 네이버 서치어드바이저의 수집 현황.

## 4. 확정 결정과 충돌하는 일반 SEO 조언

아래는 **권장하지 않는다.** 바꾸려면 작성자 결정이 필요하다.

| 일반 조언 | 충돌하는 결정 | 지금 |
| --- | --- | --- |
| meta description 150~160자 | 설명은 제목에 덧붙이는 짧은 첨언(작성자 2026-12-12, 360×640 제약) | 글 설명 23~70자 |
| 수정일 표기·`dateModified` 갱신 | PRD-001 6.1: 수정일 없음, `updated` 필드는 빌드 실패 | `dateModified` = 발행일 |
| 얇은 태그 페이지 `noindex`·삭제 | PRD-005 D2: 모두 색인 | sitemap 58개 중 태그·시리즈 37개, 1편 태그 11개. 3장의 사유에 따라 재검토 |
| 홈 제목·h1에 키워드 넣기 | 확정 시안의 히어로(`$ history`)와 사이트 이름 | 홈 설명에는 주제어가 있다 |
| 주소(slug·끝 `/`) 정리 | 파일명은 URL이라 바꾸지 않는다, Giscus 매핑 | — |
| 커스텀 도메인 | 작성자 2026-11-08: `comstering.github.io` 유지 | — |
| About에서 글로 내부 링크 | PRD-001 4.3: About과 블로그를 잇지 않는다 | — |

## 5. 통과한 것

| 항목 | 확인한 것 |
| --- | --- |
| 크롤 | `robots.txt`에 sitemap 주소, `/_next/static/` 허용. HTTP → HTTPS 301, HSTS 있음. 없는 주소는 404 |
| sitemap | XML 파싱 성공, 58개 모두 200, 로컬 빌드와 라이브의 URL 목록이 같다. 검증 파일(`google…`, `naver…`)·404는 없음 |
| RSS | XML 파싱 성공, 18편, 모든 페이지에 `<link rel="alternate">` (W3C 검증기는 돌리지 않음) |
| 메타데이터(F-SE-01) | 색인 대상 58개 페이지 모두 title·description 고유, canonical 자기 참조, h1 1개, 제목 단계 건너뜀 0, `lang="ko"`, `og:image` 있음 |
| 구조화 데이터(F-SE-03, 브라우저) | 홈 `WebSite`, About `ProfilePage > Person`, 글 `BlogPosting`(headline·날짜·author·image), 태그·시리즈 `CollectionPage`+`BreadcrumbList` |
| 내부 링크 | sitemap의 모든 페이지가 홈에서 2번 안. `check:output`의 링크 3,344개 통과 |
| 성능 | 이번에 재지 않음. CI의 SEO 100·차단선과 [QA 09번](../qa/09-ad3-live.md)의 PageSpeed Insights 기록을 따른다 |

## 6. 점검 방법과 못 한 것

- **대상:** `origin/main` `3ab2ee4`의 `yarn build`(광고 라이브 아님)·`yarn check:output` 통과, 정적 HTML 전수 파싱. 라이브는 `robots.txt`·`sitemap.xml`·`rss.xml`(curl), sitemap URL의 상태 코드(curl, JS 실행 없음), About·태그 페이지(Chrome). 라이브 글 상세는 브라우저로 열지 않았다.
- **못 한 것:** Search Console, 네이버 검색 노출(브라우저 확장이 접근을 막아 확인하지 않음), Bing 검색 노출(봇 확인 화면이 떠 멈춤), Rich Results Test, W3C Feed Validator, 새 성능 측정, 검색어·노출 수·백링크 조사.
