# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

개인 개발 사이트 및 블로그 포스팅 사이트. Next.js 기반 정적 사이트로 GitHub Pages에 배포.

## Commands

```bash
yarn dev          # Start dev server (localhost:3000, Turbopack enabled)
yarn build        # Production build (static export)
yarn start        # Start production server
yarn lint         # Run ESLint
yarn check:tokens # DESIGN.md 금지 패턴 검사 (src/)
yarn check:content # experience.yaml 제목이 src/에 하드코딩됐는지 검사
yarn check:output # 빌드 산출물 검사 (yarn build 이후, out/)
yarn build:resume # out/about을 인쇄해 out/resume.pdf 생성 (yarn build 이후, Playwright 브라우저 필요)
yarn test:e2e     # Playwright E2E (yarn build·build:resume 이후, out/ 사용)
yarn build:live   # 광고 라이브 빌드(NEXT_PUBLIC_ADS_LIVE=1) → out-live/ (PRD-006). check:output:live, test:e2e:live와 짝
```

## Tech Stack

- **Framework**: Next.js 16 with App Router (Turbopack 빌드)
- **React**: 19.3
- **TypeScript**: 5.x
- **Styling**: Tailwind CSS v4 (@tailwindcss/postcss, @tailwindcss/typography)
- **Theme**: next-themes (dark/light mode support)
- **Icons**: lucide-react, react-icons
- **Markdown**: 
  - gray-matter (frontmatter parsing)
  - remark (markdown processing)
  - remark-gfm (GitHub Flavored Markdown)
  - remark-html (HTML conversion)
  - rehype-highlight (code syntax highlighting)
  - rehype-external-links (external link handling)
- **Deployment**: GitHub Actions (`.github/workflows/deploy.yaml`) → GitHub Pages
- **Data**: yaml + zod (`content/*.yaml`을 빌드 때 검증)
- **Test**: Playwright(E2E), Lighthouse CI
- **Package Manager**: Yarn

## Architecture

### Static Export Configuration
- **Output**: Static export mode (`output: "export"`)
- **Images**: Unoptimized (required for static export)
- **Trailing Slash**: Disabled

### Directory Structure

```
src/
├── app/              # App Router pages
│   ├── posts/        # Blog post listings
│   │   └── [id]/     # Individual post pages (dynamic route)
│   └── about/        # About page
├── components/       # React components (ui/ = 공통 UI, post/ = 글 상세)
├── lib/              # posts.ts, content/(frontmatter 스키마·검증), site.ts
└── context/          # React Context providers (e.g., theme)

posts/                # Markdown blog posts (*.md files)
content/              # tags.yaml(정규 태그), series.yaml(시리즈 레지스트리), profile·experience·site.yaml(About·홈 데이터)
e2e/                  # Playwright 테스트
public/               # Static assets
scripts/              # 빌드·CI 스크립트 (check-*, build-resume-pdf, fetch-popular 등)
cowork/prd/           # 기획서 (PRD-001 마스터, 진행 중인 Phase의 PRD, 끝난 Phase는 archive/)
cowork/design/        # 디자인 시스템 명세와 시안
```

### Blog Post System
- Posts are stored as Markdown files in `/posts/` directory (파일명이 URL이므로 발행 후 바꾸지 않는다)
- Frontmatter parsed with gray-matter, validated with zod at build time (`src/lib/content/`) — 규칙은 README의 "글 작성 가이드" 참고
- `draft: true` 글은 프로덕션 빌드(목록·상세·sitemap·RSS)에서 제외된다
- Markdown converted to HTML with remark/rehype pipeline
- Syntax highlighting via rehype-highlight
- Dynamic routes: `/posts/[id]`

## Deployment Workflow

배포 경로는 GitHub Actions 하나다. 수동 배포 스크립트와 별도 배포 브랜치는 쓰지 않는다.

1. `main`에 push (또는 Actions의 `workflow_dispatch`) → `.github/workflows/deploy.yaml` 실행
2. `yarn build`로 `/out`에 정적 파일 생성 → Pages artifact로 업로드
3. `actions/deploy-pages`가 GitHub Pages에 배포

`main`에 머지되면 10분 안에 라이브에 반영된다. 이전 커밋으로 되돌리려면 Actions 탭에서 `Deploy`를 `workflow_dispatch`로 실행한다. PR에서는 `CI`(Quality)가 먼저 돈다.

## 문서 읽는 순서

- **UI 작업 전**: [DESIGN.md](./DESIGN.md)의 토큰과 규칙을 확인한다. 명세 원본과 시안은 `cowork/design/`.
- **기능 작업 전**: 해당 영역의 PRD를 확인한다. `cowork/prd/README.md`의 목록에서 찾는다 (마스터 PRD-001, 진행 중인 Phase의 PRD. 끝난 Phase 요약은 `cowork/prd/archive/`).
- **현재 상태**: [CONTEXT.md](./CONTEXT.md)(요약과 배포 정보). 진행 중인 작업과 다음 작업은 `cowork/develop/STATUS.md`
- **개발 세션 시작 시 (항상 먼저)**: `cowork/develop/CONTEXT.md` → `cowork/develop/STATUS.md`를 읽고 STATUS.md의 "다음 작업"부터 이어 간다. 작업(PR 오픈, 머지 확인, 결정, 세션 종료)이 끝날 때마다 사용자가 시키지 않아도 `cowork/develop/STATUS.md`와 `REQUESTS.md`를 갱신한다. `cowork/`는 저장소에 커밋한다(public 저장소라 비밀·연락처·내부 수치는 쓰지 않는다)

## 세션별 기록 (cowork)

기획·디자인·개발 세션이 따로 돌고 사용자가 문서로 중계한다. 세션이 바뀌어도 이어갈 수 있도록 **역할에 맞는 문서를 시작할 때 읽고, 작업이 끝날 때마다 기록한다.** 사용자가 매번 지시하지 않아도 항상 적용한다.

| 역할 | 시작할 때 읽기 | 끝날 때 기록 |
| --- | --- | --- |
| 디자인 (시안 검토·디자인 답변) | `cowork/design/CONTEXT.md` → `STATUS.md` | `STATUS.md`(할 일·열린 항목·변경 이력·최종 갱신), 새 질문·답은 `NN-주제.md` + `cowork/design/README.md` 목록 |
| 개발 (PR 구현) | `cowork/develop/README.md` → `STATUS.md`, `REQUESTS.md` | `STATUS.md`, 질문은 `REQUESTS.md` |
| 기획 | `cowork/prd/README.md` | PRD 문서와 목록 |

- 작업이 끝나기 전에 기록을 먼저 고치고 응답한다. 확인하지 못한 것은 "못 했다"고 적는다.
- 다른 세션 폴더의 답은 해당 폴더에 쓰고, 질문 쪽 문서에는 번호만 링크한다.
- `cowork/`(prd·design·develop·qa·code-reviewer)는 저장소에 커밋한다. 저장소가 public이므로 비밀·연락처·내부 수치는 쓰지 않는다.
- 커밋·PR: **개발 세션은 작업이 끝나면 묻지 않고 커밋·push·PR까지 한다. 디자인·기획 세션은 다른 세션에 문서를 넘기는 시점마다 커밋·PR한다.** 머지는 작성자가 한다. 자세한 기준은 [.claude/rules/commit-and-pr.md](./.claude/rules/commit-and-pr.md).

## Agent team

기획(`planner`)·디자인(`web-designer`)·개발(`developer`)·글 검수(`post-editor`)·코드 리뷰(`code-reviewer`)·QA(`qa`)를 Claude Code agent teams로 운영할 수 있다(`code-reviewer`·`qa`는 팀원이 아니라 sub agent로 부른다). agent 정의는 `.claude/agents/`, 운영 규칙은 [.claude/rules/agent-team.md](./.claude/rules/agent-team.md), 시작 프롬프트와 한계는 [cowork/TEAM.md](./cowork/TEAM.md). 팀원은 자기 소유 파일만 쓰고, 승인·확정·머지·발행은 작성자가 정한다.

## Rules

매번 지켜야 하는 규칙과 겪은 함정은 [.claude/rules/](./.claude/rules/README.md)에 주제별로 나눠 둔다(경로가 지정된 파일은 그 경로를 다룰 때만 읽힌다). 새 함정·규칙은 맞는 파일에 한 줄 추가한다. 지금 상태·결정 기록은 `cowork/`에 둔다.

## CI

`pull_request`(대상 `main`)마다 `.github/workflows/ci.yaml`이 돈다. 필수 체크는 **Quality**이고, 아래 작업이 실패·취소되면 실패한다.

- **Build:** `yarn install --frozen-lockfile` → `yarn lint` → `yarn check:tokens` → `yarn check:content` → `yarn build`(frontmatter·콘텐츠 검증 포함) → `yarn check:output` → `yarn build:resume`. 만든 `out/`을 다음 작업에 넘긴다
- **E2E**와 **Lighthouse(작업 4개)** 를 동시에: E2E는 `yarn test:e2e` → `yarn build:live` → `yarn check:output:live` → `yarn test:e2e:live`(광고 라이브 빌드, 광고 스크립트는 모의). Lighthouse는 `lighthouserc.json`의 URL을 나눠 `yarn lhci`
- **Lighthouse report:** 결과를 합쳐 요약 댓글 1개와 artifact `e2e-lighthouse-reports`를 남긴다
- **문서만 바뀐 PR**(`cowork/`, `.claude/`, 저장소 루트의 `*.md`만)은 E2E·Lighthouse를 건너뛴다. 하나라도 다른 경로가 있으면 전부 돈다

로컬에서 PR 전에 같은 명령으로 확인할 수 있다(단 `yarn lhci`는 로컬에서 돌리지 않는다, pr-workflow.md). 기준값은 `cowork/develop/CONTEXT.md` 6장, PR 순서는 [.claude/rules/pr-workflow.md](./.claude/rules/pr-workflow.md).

- `check:tokens`: `src/`(`globals.css` 제외)에서 Tailwind 기본 팔레트 색 클래스, `dark:`, hex 색상, 시안 표시(`ph`)를 찾으면 실패
- `check:output`: 모든 글의 og:image 파일 존재, `rss.xml`·`sitemap.xml`·`search-index.json` 유효성과 항목 수, JSON-LD·홈 description 길이, 광고 자리(`section[aria-label="광고"]`)·`<ins class="adsbygoogle">` 개수가 빌드 모드(`NEXT_PUBLIC_ADS_LIVE`: 없음 dev·`0` off·`1` live)와 맞음

## Path Aliases

- `@/*` → `./src/*`

## Skills

사용하는 skill 목록과 설치/복구 명령은 [SKILLS.md](./SKILLS.md)에 기록한다. skill을 추가/삭제하면 SKILLS.md를 같이 갱신한다. 새 skill 설치 전에는 반드시 사용자에게 확인받는다.

## Design System

UI 작업은 [DESIGN.md](./DESIGN.md)의 토큰과 규칙만 사용한다. 컴포넌트에 hex 값, `dark:` 색상 클래스, Tailwind 기본 팔레트(`gray-*`, `sky-*` 등)를 쓰지 않는다. 글 목록은 카드 그리드가 아니라 세로 리스트.
