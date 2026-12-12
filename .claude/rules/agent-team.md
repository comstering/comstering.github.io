# Agent team 운영 규칙

> Claude Code agent teams(실험 기능)로 팀을 꾸릴 때의 규칙이다. 시작 프롬프트, 흐름, 한계는 [cowork/TEAM.md](../../cowork/TEAM.md).

팀원은 `.claude/agents/`의 정의를 agent type으로 쓴다. 정의 본문은 팀원 시스템 프롬프트에 붙는다. 팀원은 CLAUDE.md·`.claude/rules/`·project skill을 일반 세션처럼 읽고, 리드의 대화 기록은 받지 않는다(spawn 프롬프트에 필요한 맥락을 적는다).

| agent type | 역할 | 쓰는 파일(소유) | 읽기만 |
| --- | --- | --- | --- |
| `planner` | 기능 명세·PRD | `cowork/prd/**` | 전부 |
| `web-designer` | 시안·디자인 명세·구현 검토 | `cowork/design/**` | `src/`, `DESIGN.md`, PRD |
| `developer` | 구현·검증·PR | `src/`, `scripts/`, `e2e/`, `public/`(글 이미지 제외), `DESIGN.md`, `cowork/develop/**`, 설정·CI | PRD, 시안 |
| `post-editor` | 글 검수·정리 | `posts/**`, `content/tags.yaml`·`series.yaml`, `public/images/posts/contents/**` | 전부 |

## 규칙

- **한 파일은 한 역할만 쓴다.** 두 팀원이 같은 파일을 고치면 덮어쓴다. 소유 밖 파일을 고쳐야 하면 소유자에게 메시지로 요청한다.
- **흐름:** `planner`(PRD) → 작성자가 `approved` → `web-designer`(시안) → 작성자가 확정 → `developer`(구현). 개발자는 `approved` PRD와 확정 시안 없이 구현하지 않는다. `approved`·확정은 작성자(사용자)가 정한다. 리드는 이 두 관문에서 사용자에게 묻는다.
- **합의 전 내용은 구현 기준이 아니다.** 열린 질문은 문서에 "결정 대기"로 적는다. 결정 근거는 문서 번호(PRD-005 D-16, 디자인 39번 등)로 인용한다.
- 세션 사이 소통은 메시지, **기록은 문서**다(`cowork/` 각 폴더의 STATUS·REQUESTS·번호 문서). 메시지로만 합의하고 문서에 안 남기지 않는다.
- 글 쓰기는 작성자(사용자)가 한다. `post-editor`는 작성자가 쓴 글을 검수·정리하고 사실을 만들어 넣지 않는다. 발행(`draft` 해제)은 작성자가 정한다.
- **git:** 한 작업 폴더에는 한 브랜치다. 팀원이 각자 브랜치를 바꾸지 않는다. 팀원은 자기 소유 파일만 만들고, 커밋·PR은 [commit-and-pr.md](./commit-and-pr.md)와 [git-shell.md](./git-shell.md)를 따라 **파일을 지정해** 한다. 서로 다른 역할의 변경은 PR을 나누고, 병렬로 PR이 필요하면 `origin/main` 기준 별도 worktree를 쓴다. 머지는 작성자가 한다.
- 새 의존성·전역 도구·**skill 설치는 사용자에게 먼저 묻는다.** 어떤 팀원도 `skill-finder`가 찾은 skill을 묻지 않고 설치하지 않는다([SKILLS.md](../../SKILLS.md)).
- 팀원 수는 4명이 상한이고, 한 번에 일이 있는 팀원만 띄운다. 같은 파일을 만지거나 순서가 있는 일은 팀보다 단독 세션이 낫다. 토큰은 팀원 수만큼 늘어난다.
