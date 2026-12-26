---
id: PRD-001
area: site
title: comstering.github.io 전체 기획서 (마스터 PRD)
status: active
owner: comstering
created: 2026-10-27
updated: 2026-12-26
related: [PRD-005, PRD-006]
changelog:
  - 2026-12-26 2장·7장의 옛 상태 정리(PRD-006 광고 노출 중, Phase 3 완료). 요구사항 변경 없음
  - 2026-12-25 G3-6 통과로 PRD-005 done, 원문 삭제. 2장·4.2·4.4를 요약 링크로 바꿈
  - 2026-12-25 5.3에 GoatCounter 집계 방식 변경(#131) 기록
  - 2026-12-21 Phase 3 개발 완료(PR-26~30 머지)를 2장·4.2·7장에 반영, 요약 archive/phase-3_summary.md 추가. PRD-005 원문은 작성자 확인 2건(G3-6, 한글 별칭) 뒤 삭제
  - 2026-12-14 2장 현재 상태를 Phase 3 진행(PR-26·27·29 머지)과 PRD-006 대기에 맞춤, 4.2에 진행 표시, 7장에 AdSense 순서 안내. PRD-005 `in-progress`. 작성자 확인 목록은 PRD README로 모음
  - 2026-12-12 6.1 콘텐츠 스키마의 description 기준을 "80–160자 권장"에서 "제목에 덧붙이는 짧은 첨언(제목과 비슷하거나 조금 길게)"으로 정정(작성자 결정). 스키마 검증(min 1)은 그대로
  - 2026-12-06 PRD-006 approved. 6.1 스키마에 글 `ads` 선택 필드 추가
  - 2026-12-06 AdSense 재도입을 Phase 3와 분리해 PRD-006(draft)으로 기획. F-SE-09를 보류에서 별도 기획으로 이동
  - 2026-12-06 PRD-005 approved: 시리즈 페이지 F-SR-05 확정(`/series` 목록 포함), 태그·시리즈 페이지 모두 색인
  - 2026-11-08 v2.3 Phase 2 내용을 archive/phase-2_summary.md로 요약 보관하고 본문에서 정리(PRD-004 원문 삭제). 4.1 Phase 2 기능표 제거, 현재 상태·IA·로드맵 갱신
  - 2026-11-08 v2.2 Phase 2 완료. Phase 3 기획 PRD-005(review) 작성. 커스텀 도메인 결정(github.io 유지), 영문 About 보류로 이동, 시리즈 페이지 F-SR-05 신설, 4.4 수용 기준을 PRD-005로 넘김
  - 2026-11-08 6.2의 홈 문구 인용을 "실행해 본 것만 기록합니다"로 정정(PRD-004 changelog)
  - 2026-11-05 Class101 직함을 Software Engineer로, About 첫 화면에서 현재 회사 제외
  - 2026-11-05 6.2에 작성 원칙 "실행해 본 것만" 추가(홈 히어로 문구 확정)
  - 2026-11-02 v2.1 사이트 역할 분리(홈 = 블로그, About = 경력·이력서·기술), About ↔ 블로그 글 링크 폐기, /resume 페이지 폐기(About 인쇄본 PDF), 홈 대표 프로젝트 폐기, 인기글(F-HM-06) 추가, 스키마에서 relatedProject 삭제. 헤더 검색 팔레트(F-SR-01·02)를 Phase 2로 당기고 홈 검색창 제거, 검색 인덱스는 빌드 타임 JSON으로 결정
  - 2026-11-01 v2.0 Phase 0~1 내용을 archive/phase-0-1_summary.md로 요약 보관하고 본문에서 정리. 성능 측정 기준을 PRD-003에서 이 문서 5.1로 옮김. 남은 기능(Phase 2·3)과 계속 유효한 규칙만 남김
  - v1.0~v1.9 (2026-10-27~11-01) 이력은 archive 요약본 참고
---

# comstering.github.io 전체 기획서 (마스터 PRD)

> 사이트 전체의 방향, 계속 유효한 규칙, 남은 기능, 로드맵을 정의하는 최상위 기획서. Phase별 실행 기획서는 이 문서의 기능 ID를 참조한다. **끝난 Phase의 기록은 archive에 있다: Phase 0~1 [phase-0-1_summary.md](./archive/phase-0-1_summary.md), Phase 2 [phase-2_summary.md](./archive/phase-2_summary.md), Phase 3 [phase-3_summary.md](./archive/phase-3_summary.md).**

## 1. 개요

**한 줄 정의:** comstering.github.io는 Comstering의 개발 블로그다. 홈은 블로그이고, 경력·이력서·기술은 About 한 페이지에서 끝난다.

### 1.0 작성자 프로필 (콘텐츠·카피 기준)

- 주 직무: **DevOps · Cloud Native Engineer** (CJ Olive Young, 2024.06~). About·이력서·About OG의 직함은 이 표현을 기준으로 한다. 홈에서 보이는 정체성은 `comstering`(블로그)이다.
- 이전 경력: Class101, **Software Engineer** (2022.05~2024.03). 직함 표기는 Software Engineer로 통일한다(2026-11-05, 이전 표기 Web Developer (backend 중심)).
- 웹 개발 영역(backend·frontend) 안에서는 backend가 강점이다. backend 개발자로 소개하지 않는다.

### 1.1 비전

- **역할 분리:** 블로그(홈·글)는 개인 학습·프로젝트 기록, About은 회사 경력·이력서·기술이다. 두 영역은 서로 링크하지 않는다(6.2). 블로그 독자는 홈에서 글을 찾고, 채용 담당자는 상단바 `about`에서 경력과 `resume.pdf`를 확인한다.
- 디자인 방향은 **Terminal Graphite**(다크 중심, 단일 그린 포인트, 세로 리스트)를 유지한다. 기준 문서는 저장소 `DESIGN.md`.

### 1.2 목표 (2027년 상반기까지)

| ID | 목표 | 측정 지표 |
| --- | --- | --- |
| G1 | 채용 담당자가 핵심 역량을 빠르게 파악 | About 평균 체류 60초 이상, 이력서 PDF 다운로드 수 |
| G2 | 검색 유입으로 기술 독자 확보 | 월 오가닉 유입 세션(GoatCounter·Search Console), 색인된 글 비율 100% |
| G3 | 꾸준한 발행 습관 | 월 2편 이상 발행 |
| G4 | 품질 기준 유지 | 모든 측정 페이지가 5.1 차단선 통과, 접근성·SEO 100 |

### 1.3 타깃 사용자

| 페르소나 | 상황 | 원하는 것 | 핵심 페이지 |
| --- | --- | --- | --- |
| 채용 담당자·리크루터 | 지원서·링크드인에서 링크 클릭 | 경력, 대표 성과, 연락처를 빠르게 확인 | About, `resume.pdf` |
| 기술 면접관·현업 엔지니어 | 면접 전 검증 | 경력, 그리고 깊이 있는 글·코드 | About, 글 상세 |
| 검색으로 온 개발자 | EKS·Karpenter·Cilium 에러 검색 | 바로 따라할 수 있는 해결책 | 글 상세(목차, 코드 복사) |
| 본인(작성자) | 글 작성·사이트 운영 | 쉬운 발행, 깨지지 않는 배포 | Markdown, CI/CD |

### 1.4 핵심 가치

1. **기록:** 직접 해 보고 배운 것을 글로 남기고, 읽는 사람이 다음 글을 쉽게 찾는다(시리즈·인기글·태그).
2. **읽기 경험:** 긴 기술 글을 편하게 읽고, 원하는 부분으로 바로 이동한다.
3. **발견성:** 검색엔진과 사이트 내부 검색 모두에서 글이 잘 찾아진다.
4. **낮은 운영 비용:** 정적 사이트 + GitHub Pages, 서버 비용 0원.

## 2. 현재 상태 (2026-12-26)

| 항목 | 상태 |
| --- | --- |
| 완료 | Phase 0 안정화, Phase 1 읽기 경험, Phase 2 포트폴리오(2026-11-08). 상세는 archive 요약본 |
| 완료 | Phase 3 탐색(PRD-005, 2026-12-25 done): 시리즈 #85, 태그 #86·#88, 한글 검색 #94, SEO·게이트 #98. 요약 [phase-3_summary.md](./archive/phase-3_summary.md) |
| 진행 중 | [PRD-006](./006_platform_adsense.md) AdSense(in-progress). `/privacy`(#108)와 광고 자리(#116) 배포, **광고 노출 중.** 라이브 측정은 초기 로드까지 확인(남은 것은 PRD-006 5.1) |
| 작성자 확인 대기 | [PRD README](./README.md)의 "작성자 확인 대기" 표 |
| 스택 | Next.js 16 App Router 정적 export, React 19, Tailwind v4, GitHub Pages, GitHub Actions(CI 품질 게이트 + 자동 배포) |
| 페이지 | 홈(`/`), 글 상세(`/posts/[id]`), 태그(`/tags`, `/tags/[tag]`), 시리즈(`/series`, `/series/[slug]`), About(`/about`, `/resume.pdf`), 404, `/rss.xml`, `/sitemap.xml`, `/search-index.json` |
| 알려진 예외 | 없음(About 성능 예외는 Phase 2에서 해제) |

## 3. 정보 구조(IA)·사용자 여정

헤더 내비는 `posts · about`. 별도 Projects·이력서 페이지는 두지 않는다. 홈은 블로그, 경력은 About에서 끝나며 About과 글은 서로 링크하지 않는다(2026-11-02).

```mermaid
flowchart TD
    home["홈 /<br/>히어로 · 필터 · 글 목록<br/>사이드바: 인기글 · 시리즈 · 태그"]
    post["글 상세<br/>/posts/[id]"]
    about["About<br/>/about"]
    resume["resume.pdf<br/>About 인쇄본"]
    tags["태그 (Phase 3)<br/>/tags · /tags/[tag]"]
    series["시리즈 (Phase 3)<br/>/series · /series/[slug]"]
    home --> post & tags & series
    post --> tags & series
    header(("헤더 about")) --> about
    about --> resume
    classDef next fill:#e6f4ec,stroke:#087A41,stroke-width:2px;
    class tags,series next;
```

모든 페이지 공통: 헤더(`posts · about` · 검색 `⌘K` · 테마 토글) · 푸터(GitHub, LinkedIn, email, RSS).

| 여정 | 시작점 | 경로 | 성공 상태 |
| --- | --- | --- | --- |
| J1 채용 검토 | 이력서·LinkedIn 링크 | (홈 →) 헤더 `about` → 회사 바로가기 → `resume.pdf` | 3분 안에 경력·대표 성과·연락처 확인 |
| J2 검색 유입 | 구글·네이버 검색 결과 | 글 상세 → 목차 → 코드 복사 → 시리즈 다음 편 / 관련 글 | 문제 해결 + 두 번째 페이지 조회 |
| J2b 블로그 둘러보기 | 홈 | 히어로 → 인기글·시리즈 또는 카테고리·헤더 검색 → 글 | 두 번째 글 조회 |
| J3 구독·재방문 | RSS, 링크드인 공유 | 글 상세 → 댓글 / 저자 박스 → About | 댓글·반응, RSS 등록 |
| J4 주제 탐색 | 홈·글 상세 | 태그·시리즈 링크 또는 헤더 검색(⌘K) → 태그·시리즈 페이지 → 글 (Phase 3) | 원하는 주제 글 3편 이상 발견 |
| J5 글 발행(작성자) | 로컬 마크다운 | `draft: true`로 작성 → PR(스키마 검증·빌드·품질 게이트) → 머지 → 자동 배포 | 머지 후 10분 안에 라이브 |

## 4. 남은 기능 명세

Phase 0~2에서 끝난 기능(F-GL-01~04, F-HM-01~04·06, F-PO-01~12, F-SE-01~08, F-PJ-01, F-AB-01~04, F-SR-01·02 등)은 archive에 있다. 아래는 아직 만들지 않은 기능이다. 우선순위는 P0(그 기능을 만들 때 필수)·P1(권장)·P2(여유 있을 때)이고, 언제 만드는지는 7장 Phase가 정한다.

### 4.2 Phase 3 (PRD-005, 완료. 요약 [phase-3_summary.md](./archive/phase-3_summary.md))

| ID | 기능 | 요약 | 우선 |
| --- | --- | --- | --- |
| F-SR-04 | 태그 페이지 | `/tags`(글 수), `/tags/[tag]`. 별칭은 검색에서만 쓰고 별칭 URL은 만들지 않음 | P0 |
| F-SR-01 (보완) | 태그 링크 연결 | 홈 사이드바·글 상세 태그 → 태그 페이지, 검색 팔레트에 태그 결과 그룹 | P0 |
| F-SR-03 | 한글 검색 | 별칭 사전(`tags.yaml`에 한글 별칭), 초성 검색, 띄어쓰기·하이픈 정규화 | P1 |
| F-SR-05 | 시리즈 페이지 (신규) | `/series` 목록, `/series/[slug]`, 글 메타 시리즈 링크. 작성자 결정으로 넣음(2026-12-06) | P1 |
| F-HM-05 | 페이지네이션 | 글 30편 초과 시 도입. 지금 14편이라 Phase 3에서는 하지 않음 | P2 |

진행(2026-12-21): F-SR-04(PR-26), F-SR-01 태그 링크·팔레트 태그 그룹(PR-27·28), F-SR-03 한글 검색(PR-28), F-SR-05 시리즈 페이지(PR-29), 구조화 데이터·게이트(PR-30)가 모두 머지됐다.

### 4.3 보류

| ID | 기능 | 보류 이유 / 다시 볼 조건 |
| --- | --- | --- |
| F-PJ-02 | `/projects` 목록 | About 경력과 내용이 겹침. 프로젝트가 About에서 읽기 어려울 만큼 늘면 |
| F-PJ-03 | 프로젝트 상세 | About 설명·불릿과 대부분 같음 |
| F-PO-09 (보완) | 글 → 경력 연결(`relatedProject`) | 폐기(2026-11-02). About과 블로그는 서로 링크하지 않음 |
| F-AB-05 | 영문 About | `/en/about` + 영문 PDF. 작성자 "나중에 결정"(2026-11-08). 다시 볼 조건: 해외 채용 지원 계획이 생길 때 |
| F-SE-09 | AdSense | 보류 해제 → [PRD-006](./006_platform_adsense.md)(approved 2026-12-06, Phase 3와 별도). 글 상세 하단 수동 광고 1개, `/privacy` 동반 |

### 4.4 Phase 3 수용 기준

PRD-005의 게이트 G3-1~G3-6. 결과는 [phase-3_summary.md](./archive/phase-3_summary.md) 5장.

## 5. 품질 기준 (모든 Phase 공통)

### 5.1 성능 측정 기준

**측정 방식: 실제 Chrome 관측.** Lighthouse CI, 모바일 프리셋, `throttlingMethod: "devtools"`(느린 4G 수준 네트워크·CPU 4배 제한을 실제로 걸고 관측), 리눅스 CI 러너, 페이지마다 **3회 측정 중앙값**(`aggregationMethod: "median-run"`). 대상: 홈·글 상세·About(+ Phase별 추가 페이지).

| 등급 | 의미 | 성능 | LCP | CLS | TBT | 접근성 / SEO | 모범사례 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **차단 (error)** | 넘으면 PR 머지 불가 | ≥ 90 | ≤ 2.5s | ≤ 0.1 | ≤ 300ms | 100 / 100 | — |
| **목표 (warn)** | PR 댓글에 경고 | ≥ 95 | ≤ 2.0s | ≤ 0.05 | ≤ 200ms | — | ≥ 95 (`is-on-https` 제외) |

- 측정 조건을 문구에 반드시 적는다. 시뮬레이션(Lighthouse 기본)은 웹 글꼴 크기를 LCP에 그대로 더하는 계산 모델이라 쓰지 않는다(경위는 archive 4장).
- 차단선을 넘으면 숫자를 조용히 낮추지 않고 기획에 묻는다. 예외는 범위와 기한을 정해서만 둔다.
- 예외 없음(About 성능·CLS·TBT 예외는 Phase 2 PR-19에서 해제).
- 실사용 Core Web Vitals(75퍼센타일)는 Search Console에 데이터가 생기면 분기마다 보는 참고 지표.

### 5.2 그 밖의 품질 기준

| 항목 | 기준 | 측정 |
| --- | --- | --- |
| 초기 JS (글 상세) | ≤ 120KB gzip | `next build` 출력 |
| 본문 이미지 | ≤ 200KB (WebP 변환) | 빌드 산출물 검사 |
| 깨진 링크 | 0건 | 링크 체커(주 1회 + PR) |
| 빌드 시간 | ≤ 3분 (CI 전체는 15분 제한) | Actions 로그 |
| 디자인 토큰 | `src/`에 금지 색 패턴·hex·시안 표시(`.ph`) 0건 | CI 검사 |

### 5.3 비즈니스 KPI (분기 단위 점검)

| KPI | 목표 | 데이터 소스 |
| --- | --- | --- |
| 월 순방문자 | 기준치 측정 후 분기 +30% | GoatCounter |
| 검색 노출 → 클릭률(CTR) | ≥ 3% | Google Search Console, 네이버 서치어드바이저 |
| 색인된 페이지 | sitemap URL의 100% | Search Console |
| 글 → About 이동률 | ≥ 5% | GoatCounter 이벤트 또는 referrer |
| 발행 빈도 | 월 2편 | Git 로그 |
| RSS 구독 요청 | 기준치 측정 | `/rss.xml` 조회수 |
| 채용 관련 연락 | 분기 1건 이상 | 메일·LinkedIn 수신 |

GoatCounter 수치는 2026-12-25 16:10 KST(#131)부터 사이트 안 이동까지 센다. 그 전 수치와 비교하지 않고, 기준치는 이 시점 이후 데이터로 잡는다.

## 6. 운영 규칙 (계속 유효)

### 6.1 콘텐츠 스키마

```yaml
title: "EKS에 Karpenter 설치"     # 필수
description: "..."                # 필수, 제목에 덧붙이는 짧은 첨언(제목과 비슷하거나 조금 길게), 글마다 고유
date: "2025-07-07"                 # 필수. 작성자가 적은 날짜만 사용(수정일 표시 없음)
categories: [infra]                # 필수, 1~2개: infra | backend | frontend | oss | note
tags: [kubernetes, eks]            # 필수, content/tags.yaml에 등록된 값만
series: eks-from-scratch           # 선택, content/series.yaml에 등록
seriesOrder: 3                     # series가 있으면 필수
draft: false                       # 선택, true면 프로덕션·sitemap·RSS에서 제외
ads: false                         # 선택, 이 글에서 광고 숨김(PRD-006). 없으면 광고 표시
```

| 규칙 | 내용 |
| --- | --- |
| categories | 대표 없음. 표시는 고정 순서(`infra · backend · frontend · oss · note`), 쉼표로 묶음. 필터는 모든 값으로 걸림. 0편 카테고리는 칩 숨김 |
| 시리즈 | `content/series.yaml`(slug, title, label). `label`은 8자 이하 |
| 썸네일 | 없음. 공유 이미지는 빌드 때 OG 자동 생성(PNG) |
| 본문 문법 | 코드 펜스 `title="..."`·줄 하이라이트, `> [!NOTE]`·`> [!WARNING]` 콜아웃. 기존 글에는 소급하지 않음 |
| 빌드 검증 | 규칙 위반(필수 필드, 미등록 태그·시리즈, 중복 description, `updated`·`thumbnail`·`relatedProject` 등 폐기 필드)이 있으면 빌드 실패 |

### 6.2 콘텐츠·공개 원칙

| 원칙 | 내용 |
| --- | --- |
| 공개 범위 | 블로그·About에 이미 공개된 내용은 사용 가능. 새 사내 정보(내부 수치, 회사 환경의 CIDR·계정·도메인, 사내 아키텍처 그림)는 작성자 확인 |
| About ↔ 블로그 | **서로 링크하지 않는다**(2026-11-02). About은 회사 경력, 블로그는 개인 학습·프로젝트 기록이다. 블로그에 회사에서 배운 내용이 들어갈 수 있지만 대부분 개인 환경에서 다시 적용한 글이므로, 회사 경력·성과와 연결하지 않는다. 글 저자 박스의 일반 `about` 링크(사람 소개)는 허용 |
| 합산 수치 | 성과를 합쳐 하나의 큰 숫자로 만들지 않는다 |
| 실행해 본 것만 | 블로그 글은 직접 실행해 본 것만 쓴다(홈 문구 "실행해 본 것만 기록합니다"가 독자에게 하는 약속, 2026-11-05) |
| URL | `/posts/[id]`는 파일명 기준으로 고정. 바꾸면 검색 순위·댓글(Giscus `pathname` 매핑)이 끊긴다 |

### 6.3 비기능 요구사항

| ID | 영역 | 요구사항 |
| --- | --- | --- |
| NF-01 | 성능 | 서드파티 스크립트(GoatCounter, Giscus)는 지연 로드. 글꼴은 사이트가 쓰는 글자만 담은 단일 서브셋, `swap`, preload 없음 |
| NF-02 | 성능 | 본문 이미지는 빌드 때 WebP 변환·리사이즈, 원본은 저장소에만 |
| NF-03 | 접근성 | WCAG 2.2 AA. 대비 4.5:1 이상(글자색을 `opacity`로 낮추지 않음), 키보드만으로 모든 기능 사용, 버튼 이름에 보이는 글자 포함, 제목 단계 건너뛰지 않음, `prefers-reduced-motion` 존중 |
| NF-04 | 반응형 | 360px 폭에서 가로 스크롤 0(코드 블록·표 내부 제외), 터치 타깃 44×44px 이상 |
| NF-05 | SEO | 페이지당 h1 1개, 고유 title·description, 정규 URL 하나, 네이버·구글 소유확인 파일 유지 |
| NF-06 | 보안 | 외부 링크 `rel="noopener noreferrer"`. CSP로 허용 도메인 제한 검토 |
| NF-07 | 보안·공개성 | 글·이미지 속 회사 민감 정보 마스킹 확인(6.2) |
| NF-08 | 프라이버시 | GoatCounter(쿠키 없음) 유지. AdSense 재도입 시 개인정보처리방침 페이지 추가 |
| NF-12 | 보안 | 외부 API 토큰(GoatCounter 등)은 GitHub Secrets에만 두고 빌드 단계에서만 쓴다. 브라우저 코드·산출물·로그에 넣지 않는다 |
| NF-09 | 유지보수 | 콘텐츠 접근은 `src/lib/content/` 한 곳에서. 의존성은 정기 업데이트, 메이저 업그레이드는 품질 게이트 비교 후 머지 |
| NF-10 | 문서 | README에 글 작성·경력 수정·배포 방법. 세션별 `CONTEXT.md`·`STATUS.md` 갱신 |
| NF-11 | 비용 | 월 운영비 0원(GitHub Pages, GoatCounter, Giscus). 커스텀 도메인은 연 비용만 허용 |

## 7. 로드맵·백로그

```mermaid
flowchart LR
    done["Phase 0~2<br/>완료 2026-11-08<br/>(archive)"] --> P3
    subgraph P3["Phase 3 · 탐색 · 완료 2026-12-25 (archive)"]
        direction TB
        p3a[태그 페이지] --- p3b[태그 링크·팔레트 태그 결과] --- p3c[한글 검색 초성·별칭] --- p3d[시리즈 페이지]
    end
    P3 -->|"◇ G3 게이트, 분기 KPI 점검"| KPI((운영))
```

- PRD-005 사전 확인(2026-11-08): 커스텀 도메인은 `comstering.github.io` 유지, 영문 About은 나중에 결정(4.3 보류).
- Phase 3 이후는 분기마다 5.3 KPI를 점검하며 백로그에서 골라 진행한다.
- AdSense([PRD-006](./006_platform_adsense.md))는 `/privacy`와 광고 자리를 배포해 노출 중이다. 남은 확인은 PRD-006 5.1.

### 7.1 백로그 (후보)

| 항목 | 기대 효과 | 난이도 |
| --- | --- | --- |
| "지금 하는 일" `/now` 페이지 | 최근 관심사·학습 공유 | 하 |
| 글 끝 반응(Giscus reactions 활용) | 독자 피드백 | 하 |
| 뉴스레터(Buttondown 등 무료) | 재방문 채널. 구독 수요 확인 후 | 중 |
| Mermaid 다이어그램 본문 지원(빌드 타임 SVG) | 아키텍처 글 가독성. 글에 필요할 때만 | 중 |

## 8. 리스크·열린 결정

### 8.1 리스크

| 리스크 | 대응 |
| --- | --- |
| About의 수치 검증 질문에 답하지 못함 | 수치마다 측정 방법·기간을 개인 메모로 보관, 근거 없는 수치는 삭제 |
| URL 변경으로 검색 순위·댓글 유실 | 6.2 URL 원칙 |
| 기능 추가로 발행이 뒷전 | 분기마다 개발 1 : 글 2 비율, 발행을 로드맵 항목에 포함 |
| 세션 간 `cowork/` 문서 덮어쓰기 | 동기화 커밋은 최신본 기준. 끝난 Phase 문서는 archive로 요약 후 삭제 |

### 8.2 열린 결정

- [x] **커스텀 도메인:** `comstering.github.io` 유지(작성자 2026-11-08). 개인 도메인이 필요해지면 canonical·Giscus 매핑·검색엔진 재등록을 한 PR로 다시 기획
- [ ] **영문 About:** 나중에 결정(2026-11-08, 4.3 보류)
- [x] **검색 엔진:** 빌드 타임 JSON 인덱스로 결정(2026-11-02, Phase 2 archive). 본문 전체 검색이 필요해지면 Pagefind 재검토
- [ ] **MDX:** 지금은 도입하지 않음. 본문에 컴포넌트가 필요해지면 다시 판단
