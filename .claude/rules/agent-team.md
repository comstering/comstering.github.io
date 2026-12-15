# Agent team 운영 규칙

> Claude Code agent teams(실험 기능)로 팀을 꾸릴 때의 규칙이다. 시작 프롬프트, 흐름, 한계는 [cowork/TEAM.md](../../cowork/TEAM.md).

팀원은 `.claude/agents/`의 정의를 agent type으로 쓴다. 정의 본문은 팀원 시스템 프롬프트에 붙는다. 팀원은 CLAUDE.md·`.claude/rules/`·project skill을 일반 세션처럼 읽고, 리드의 대화 기록은 받지 않는다(spawn 프롬프트에 필요한 맥락을 적는다).

| agent type | 역할 | 쓰는 파일(소유) | 읽기만 |
| --- | --- | --- | --- |
| `planner` | 기능 명세·PRD | `cowork/prd/**` | 전부 |
| `web-designer` | 시안·디자인 명세·구현 검토 | `cowork/design/**` | `src/`, `DESIGN.md`, PRD |
| `developer` | 구현·검증·PR | `src/`, `scripts/`, `e2e/`, `public/`(글 이미지 제외), `DESIGN.md`, `cowork/develop/**`, 설정·CI | PRD, 시안 |
| `post-editor` | 글 검수·정리 | `posts/**`, `content/tags.yaml`·`series.yaml`, `public/images/posts/contents/**` | 전부 |
| `code-reviewer` | PR 코드 리뷰(정확성·규칙·보안·성능·테스트) | `cowork/code-reviewer/**` | 전부(코드는 고치지 않음) |
| `qa` | PRD·시안 기준으로 실제 화면 검증, 버그 보고 | `cowork/qa/**` | 전부(코드는 고치지 않음) |

모델: `planner`·`web-designer`·`developer`는 `model: inherit`(리드를 따른다. 전역 설정이 `opusplan`), `qa`·`code-reviewer`는 `model: opus`. `opusplan`은 정의의 `model`에 쓸 수 없다. spawn 프롬프트에 모델을 적으면 정의를 덮어쓰니 적지 않는다. 자세한 내용은 [cowork/TEAM.md](../../cowork/TEAM.md).

## 규칙

- **한 파일은 한 역할만 쓴다.** 두 팀원이 같은 파일을 고치면 덮어쓴다. 소유 밖 파일을 고쳐야 하면 소유자에게 메시지로 요청한다.
- **흐름:** `planner`(PRD) → 작성자가 `approved` → `web-designer`(시안) → 작성자가 확정 → `developer`(구현·PR) → `code-reviewer`(리뷰) → `developer`(수정) → `qa`(PRD·시안 기준 화면 검증) → 작성자가 머지. 개발자는 `approved` PRD와 확정 시안 없이 구현하지 않는다. `approved`·확정·머지는 작성자(사용자)가 정한다. 리드는 이 관문에서 사용자에게 묻는다.
- **`code-reviewer`·`qa`는 코드를 고치지 않는다.** 지적과 버그는 developer에게 보내고(시안 차이는 web-designer, 요구사항 모호함은 planner), 고친 뒤 다시 본다. PR 댓글은 아래 "리뷰 루프"에서만 올린다.
- `code-reviewer`는 코드가 바뀐 PR에 쓴다. `qa`는 리뷰 루프가 끝난 **최종 커밋**에서 한 번 확인하고(고칠 게 나오면 고친 부분만 재리뷰·재확인), 그 전에는 PRD 항목에서 검증 계획만 미리 쓴다. 글·문서만 바뀐 PR은 생략하고, 글은 `post-editor`가 본다. `qa`는 화면이 바뀐 PR에 쓴다.
- **리뷰 루프(작성자 결정 2026-12-14):** developer가 PR을 열면 `code-reviewer`가 리뷰하고, developer가 고치고, 다시 리뷰받아 `머지 가능`이 될 때까지 돈다. 사람이 중계하지 않고 팀원이 메시지로 주고받는다. 절차는 [cowork/TEAM.md](../../cowork/TEAM.md) "리뷰 루프".
  - developer는 PR을 열자마자 `code-reviewer`에게 PR 번호와 변경 요약을 보낸다.
  - `code-reviewer`는 **라운드마다 PR에 요약 댓글 1개**(`gh pr comment`)와 developer에게 같은 내용의 메시지를 보낸다. 인라인 댓글을 흩뿌리지 않는다. 댓글은 작성자의 GitHub 계정으로 올라간다.
  - **차단 지적(중요)만 고쳐야 머지 가능이 된다.** 사소·제안은 developer가 고르거나 근거를 적고 넘어간다. 라운드 2부터는 새 커밋과 이전 지적의 해결 여부만 본다(새 취향 지적을 쌓지 않는다).
  - developer는 지적마다 `수정` / `반박(근거)` / `작성자 판단 필요` 중 하나로 답하고, 같은 브랜치에 커밋·push한다(고치다 범위를 넓히지 않는다). 반박이 풀리지 않으면 리드가 사용자에게 올린다.
  - **최대 3라운드.** 넘으면 멈추고 리드가 남은 지적과 쟁점을 사용자에게 보고한다. `머지 가능`이 나오면 `qa`로 넘긴다.
- **합의 전 내용은 구현 기준이 아니다.** 열린 질문은 문서에 "결정 대기"로 적는다. 결정 근거는 문서 번호(PRD-005 D-16, 디자인 39번 등)로 인용한다.
- 세션 사이 소통은 메시지, **기록은 문서**다(`cowork/` 각 폴더의 STATUS·REQUESTS·번호 문서). 메시지로만 합의하고 문서에 안 남기지 않는다.
- 글 쓰기는 작성자(사용자)가 한다. `post-editor`는 작성자가 쓴 글을 검수·정리하고 사실을 만들어 넣지 않는다. 발행(`draft` 해제)은 작성자가 정한다.
- **git:** 한 작업 폴더에는 한 브랜치다. 팀원이 각자 브랜치를 바꾸지 않는다. 팀원은 자기 소유 파일만 만들고, 커밋·PR은 [commit-and-pr.md](./commit-and-pr.md)와 [git-shell.md](./git-shell.md)를 따라 **파일을 지정해** 한다. 서로 다른 역할의 변경은 PR을 나누고, **역할마다 `origin/main` 기준 별도 worktree를 리드가 미리 만들어 준다**(경로·브랜치·포트·임시 파일 폴더는 spawn 프롬프트에 적는다. 자세한 내용은 [cowork/TEAM.md](../../cowork/TEAM.md) "첫 실행에서 배운 것"). 머지는 작성자가 한다.
- 새 의존성·전역 도구·**skill 설치는 사용자에게 먼저 묻는다.** 어떤 팀원도 `skill-finder`가 찾은 skill을 묻지 않고 설치하지 않는다([SKILLS.md](../../SKILLS.md)).
- 팀원은 6종이지만 **동시에 3~5명 이하**로, 일이 있는 팀원만 띄운다(공식 문서 권장). 같은 파일을 만지거나 순서가 있는 일은 팀보다 단독 세션이 낫다. 토큰은 팀원 수만큼 늘어난다.
