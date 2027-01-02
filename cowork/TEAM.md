# Agent team 가이드

기획·디자인·개발 세션을 사용자가 문서로 중계하던 방식을, Claude Code **agent teams**(실험 기능)로 한 세션 안에서 팀원끼리 메시지로 주고받게 바꾼 것이다. 문서 기록 규칙(cowork 각 폴더의 STATUS·REQUESTS·번호 문서)은 그대로다. 운영 규칙의 원문은 [.claude/rules/agent-team.md](../.claude/rules/agent-team.md).

## 팀 구성

| agent type | 역할 | 정의 파일 | 쓰는 곳 |
| --- | --- | --- | --- |
| `planner` | 기능 명세·PRD | [planner.md](../.claude/agents/planner.md) | `cowork/prd/` |
| `web-designer` | 시안·디자인 명세·구현 검토 | [web-designer.md](../.claude/agents/web-designer.md) | `cowork/design/` |
| `developer` | 구현·검증·PR | [developer.md](../.claude/agents/developer.md) | `src/`, `scripts/`, `e2e/`, `DESIGN.md`, `cowork/develop/` |
| `post-editor` | 글 검수·정리 | [post-editor.md](../.claude/agents/post-editor.md) | `posts/`, `content/tags.yaml`·`series.yaml` |
| `code-reviewer`(Orca `agy` 워커) | PR 코드 리뷰 | [code-reviewer.md](../.claude/agents/code-reviewer.md) | 없음(읽기 전용) |
| `qa`(Orca `agy` 워커) | 실제 Chrome 화면 검증·버그 보고 | [qa.md](../.claude/agents/qa.md) | `cowork/qa/OPEN-BUGS.md` (열린 항목만) |

글 검수 기준은 [.claude/rules/post-style.md](../.claude/rules/post-style.md)(`posts/`를 다룰 때 자동으로 읽힌다).

## 모델

| agent type | 모델 | 이유 |
| --- | --- | --- |
| `planner`, `web-designer`, `developer` | `inherit` = 리드의 모델 | 사용자 전역 설정이 `opusplan`(계획은 Opus, 실행은 Sonnet)이다. 정의의 `model` 필드는 `opusplan`을 받지 않아(`sonnet`·`opus`·`haiku`·`fable`·전체 모델 ID·`inherit`만) `inherit`로 두어 리드를 따른다 |
| `qa`, `code-reviewer` | `opus` | 판단·검증이 일이라 Opus로 고정한다. `opus` 별칭은 현재 Opus 5.5 |

- 모델 우선순위: spawn 프롬프트에 적은 모델 → 정의의 `model` → `CLAUDE_CODE_SUBAGENT_MODEL`(`inherit`가 아닐 때) → 리드의 모델. **spawn 프롬프트에 모델을 적으면 정의를 덮어쓰니 적지 않는다.** `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1`을 쓰면 정의의 `model`이 모두 무시된다(지금 설정에는 없다).
- **`opusplan`의 계획/실행 전환이 팀원 안에서 되는지는 공식 문서에 없어 확인하지 못했다.** 팀원은 리드의 권한 모드로 시작하고(팀원별 지정 불가), 리드가 plan 모드에서 띄우면 팀원도 계획을 낸 뒤 자동 승인으로 일한다. 세 역할을 계획 중심으로 돌리고 싶으면 리드를 plan 모드에서 시작한다. 리드 세션 모델은 `/model`로 바꾸지 않는다.

## 설정

- 켜는 값: `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`. 전역(`~/.claude/settings.json`)에 이미 있고, 다른 PC에서도 되도록 프로젝트 `.claude/settings.json`에도 같은 값을 둔다.
- 팀원 표시 방식(`teammateMode`)은 개인 취향이라 프로젝트에 두지 않는다. tmux·iTerm2에서 분할 화면을 쓰려면 전역에 `"teammateMode": "auto"`.
- 팀 설정은 `~/.claude/teams/`, 작업 목록은 `~/.claude/tasks/`에 생기며 저장소에는 없다. 직접 고치지 않는다.

## 시작 프롬프트 예시

팀은 자연어로 만든다. 일이 있는 팀원만 띄운다.

- **새 기능 하나를 처음부터:**
  > agent team을 만들어줘. planner agent type으로 "<기능>"의 PRD 초안을 쓰게 하고, 작성자 승인 전까지 다른 팀원은 띄우지 마. PRD가 approved되면 web-designer로 시안, 확정되면 developer로 구현할 거야.
- **이미 approved된 PRD 구현:**
  > web-designer와 developer agent type으로 팀을 만들어줘. PRD-005 PR-27을 web-designer가 시안으로 확정하고, developer는 확정 뒤에 cowork/develop/STATUS.md의 다음 작업부터 구현해.
- **구현·검수 한 번에:**
  > developer agent type으로 팀원을 만들어줘(모델은 정하지 마). developer가 <PR-N / 작업>을 구현해 로컬 검증까지 끝내면 push·PR 하지 말고 code-reviewer와 qa를 sub agent로 불러 검수를 받아. 최종 SHA에 approve가 나면 push하고 PR을 열어. 결과는 나한테 보고해. 머지는 내가 해.
- **글 검수:**
  > post-editor agent type 팀원 하나로 posts/<slug>.md를 검수해줘. 사실 확인 질문부터 보고하고, 오탈자·서식은 바로 고쳐도 돼.

spawn 프롬프트에는 대상 파일·PRD 번호·완료 조건을 적는다. 팀원은 리드의 대화 기록을 받지 못한다.

## 검수 게이트 (push·PR 전에 리뷰·QA)

작성자 결정(2026-12-21): PR을 연 뒤가 아니라 **열기 전에** `code-reviewer`와 `qa`가 검수한다. 작성자 결정(2026-12-30): 둘은 팀원이 아니라 **sub agent**로 부른다. 규칙 원문은 [agent-team.md](../.claude/rules/agent-team.md) "검수 게이트".

```
developer: 구현 → 로컬 검증 → 요청서(고정 양식)
   ├──▶ code-reviewer(sub agent): worktree의 git diff origin/main...<sha> ─┐ (한 응답에서 동시에)
   └──▶ qa(sub agent):           worktree의 out/(<sha>)으로 화면 검수    ─┤
   결과는 부른 쪽(developer)에게 돌아온다
   중요 지적 있음 → developer 수정(새 SHA) → SendMessage로 같은 sub agent를 이어 부른다
   approve가 나면 그 sub agent는 끝. 그 뒤 커밋이 바뀌면 새로 띄운다
   approve @<최종 sha> → developer가 push + PR(본문에 판정 원문과 통과 커밋 해시)
PR 뒤: CI(리눅스 Lighthouse 등) 결과 반영 → 커밋이 바뀌면 새로 띄워 검수를 다시 받는다
```

- **이어 부르기:** 팀원이 끝난 sub agent를 이어 부를 수 있는지는 확인하지 못했다. 안 되면 직전 지적 목록을 넘겨 새로 띄우고 리드에게 알린다.
- **통합 검증:** 여러 작업에 걸친 `qa`는 리드가 부른다. 팀원이 sub agent를 띄우지 못하면 리드에게 알리고 리드가 띄운다(팀원이 띄우는 것은 PR-UX2에서 처음 시험한다).
- **`out/` 재사용:** developer가 마지막 검증 빌드를 요청한 SHA로 했고 작업 트리가 깨끗하면 qa는 다시 빌드하지 않는다.
- **중요 / 제안:** 중요만 approve를 막는다. 제안은 developer가 고르고 안 한 이유를 적는다. 이 구분이 루프를 끝낸다.
- **CI에서만 나오는 것**(리눅스 Lighthouse, 폰트·폭 차이)은 PR 뒤에 확인한다. 검수 단계에서 통과로 적지 않고 "CI 확인 대기"로 적는다.
- **PR 댓글:** 검수 중에는 쓰지 않는다. PR 본문에는 판정 원문과 통과 커밋 해시를 그대로 붙인다.
- **강제 수단은 지침뿐이다.** `git push`·`gh pr create`를 막는 훅은 두지 않았다. 어기는 일이 생기면 `PreToolUse` 훅(승인 기록 파일이 없으면 차단)을 검토한다.

### 요청서 템플릿 (`<scratchpad>/developer/review-request.md`)

양식은 고정이다. 아래 항목만 적고, "이건 괜찮으니 넘어가라" 같은 유도는 적지 않는다. 변경 설명과 스크린샷은 PR 본문에 쓴다.

```md
작업 트리: <경로> (브랜치 <이름>)
커밋: <sha> (out/은 이 커밋으로 빌드됨: 예/아니오)
근거 문서: PRD-… PR-… (절), 디자인 NN번
한 검증: <명령별 통과/실패, E2E 개수, 확인한 브라우저·폭>
못 한 검증: <실제 Chrome, Safari, 리눅스 CI, …>
직전 지적(새로 띄워 다시 받을 때만): <번호, 파일:줄, 지적 / 반박이면 근거>
```

### spawn 프롬프트 템플릿 (공통 규칙은 agent-team.md에 있으니 반복하지 않는다)

```
너는 <agent type>이다(이름 <name>). 리드=main. 팀원: <이름 목록>.
worktree: <경로> (브랜치 <브랜치>, origin/main 기준 <sha>). 임시 파일: <scratchpad>/<역할>/. 커밋 끝줄: 팀원 자신의 실제 모델(리드가 모델명을 정해 주지 않는다).
할 일: <PRD/PR 번호와 완료 조건 3~5줄>
읽을 것: <문서와 절만>
넘길 곳: <누구에게 무엇을, 어떤 형식으로>
```

## 첫 실행(2026-12-14)에서 배운 것

5명(기획·디자인·개발·QA·리뷰어)이 한 번에 돌아 PR 5개(#92~#96)를 냈고, PR-28(#94)은 리뷰 루프 **2라운드**로 끝났다(R1 중요 1건 수정, R2 머지 가능). 일하는 방식에서 드러난 것:

- **역할별 worktree를 리드가 미리 만든다.** 한 작업 폴더에는 한 브랜치라서, `git worktree add <경로> -b <브랜치> origin/main`으로 역할마다 폴더를 주고 spawn 프롬프트에 경로를 적는다. 빌드가 필요한 폴더(개발)는 `yarn install --frozen-lockfile`을 미리 돌린다. QA는 리뷰가 끝난 PR 브랜치의 개발 worktree에서 빌드한다.
- **임시 파일 이름이 겹친다.** 모두 공용 scratchpad에 `commit-msg.txt`·`pr-body.md`를 써서 서로 덮어썼다. spawn 프롬프트에 **역할별 하위 폴더**(`scratchpad/<역할>/`)를 지정한다.
- **서버 포트를 역할별로 나눈다**(개발 4000, QA 4100, 디자인 4200). 자기가 띄운 프로세스만 끈다.
- **실제 Chrome 확인은 팀원 세션에서 안 됐다**(`mcp__claude-in-chrome__*` 없음). 모두 Playwright Chromium으로 대신했고 "못 했다"고 적었다. 필요하면 리드 세션이나 작성자가 확인한다. → 2026-12-25부터는 Claude in Chrome으로 직접 검사한다. 팀을 띄우기 전에 리드 세션에서 `/chrome`으로 켜고 도구가 보이는지 확인한다(규칙은 `agent-team.md`).
- **`STATUS.md`는 개발이 소유**하고, 다른 역할은 자기 폴더에만 쓴다. PR이 여러 개 열리면 STATUS 충돌이 생길 수 있어 머지 순서를 정한다(코드 PR 먼저).
- **커밋 `Co-Authored-By` 표기는 팀원 자신의 실제 모델로 쓴다**(작성자 결정 2026-12-24). 처음엔 리드가 지정한 값과 팀원 실제 모델(QA는 Opus 5.5)이 갈렸다.
- **범위 밖 발견은 막지 않고 다음 PR로 넘긴다.** QA·디자인이 찾은 사소한 것(QA-1~3, V7 등)은 PR-30 "같이 고칠 것"에 올렸다. 열린 PR에 넣으면 리뷰·QA를 다시 돌려야 한다.

## 관문 (사용자가 정한다)

1. PRD `draft → approved` — 작성자 확인 뒤에만 시안·구현을 시작한다.
2. 시안 확정 — 작성자 확인 뒤에만 구현을 시작한다.
3. 코드 리뷰·QA approve — 최종 SHA에 approve를 받아야 push·PR을 한다. 머지 결정은 작성자가 한다.
4. PR 머지 — 작성자가 한다.
5. 글 발행(`draft` 해제) — 작성자가 한다.

## 한계 (공식 문서 기준)

- 팀은 세션 하나에 하나, 중첩 불가. 리드는 바꿀 수 없다.
- 팀원(화면 분할)이 sub agent를 띄울 수 있는지는 확인하지 못했다(2026-12-30). PR-UX2에서 처음 시험한다.
- in-process 팀원은 `/resume`·`/rewind`로 복원되지 않는다.
- 팀원은 리드의 권한 모드로 시작한다(팀원별 모드 지정 불가).
- agent 정의의 `skills` 항목은 팀원에게 적용되지 않는다. 팀원은 프로젝트·사용자 설정의 skill을 읽는다(그래서 정의 본문에 쓸 skill 이름을 적어 뒀다).
- 정의의 `tools`로는 경로별 쓰기 제한을 걸 수 없다. 소유 파일 규칙은 지침이다. 어기는 일이 생기면 `TaskCompleted` 훅으로 막는 것을 검토한다(아직 두지 않았다).
- 토큰 비용은 팀원 수에 비례한다.

## 토큰 절약 (2026-12-21 점검)

측정(문서 크기, UTF-8 바이트): 모든 팀원이 자동으로 읽는 것은 `CLAUDE.md` 8.8KB와 경로 지정 없는 규칙(`agent-team.md`·`git-shell.md`·`pr-workflow.md`·`commit-and-pr.md`·`README.md`) 약 17KB, 거기에 정의 파일 3~4KB다. 시작할 때 정의 파일이 시키는 읽기는, 개발을 예로 들면 100KB가 넘었다( `develop/STATUS.md` 22KB + `CONTEXT.md` 11KB + PRD 22~33KB + `DESIGN.md` 22KB). 다른 역할도 같은 큰 문서(`DESIGN.md`, PRD, STATUS)를 겹쳐 읽는다.

| 중복·낭비 | 조치 |
| --- | --- |
| 정의 파일 6개가 같은 규칙을 각각 적음(공개 저장소, 못 했다, skill 설치, 임시 파일, git 사용법) | 공통 규칙을 `agent-team.md` 한 곳에만 두고 정의 파일에서 뺐다(자동으로 읽히므로 팀원은 손해 없음) |
| spawn 프롬프트마다 환경 설명(커밋·PR 방법, 임시 파일, 포트)을 반복 | 위 "spawn 프롬프트 템플릿"으로 줄임. 공통은 규칙 파일에 있음 |
| reviewer·qa가 같은 PR을 각자 다시 파악(PRD·STATUS·시안을 따로 읽음) | **요청서 한 파일**을 둘이 같이 읽음. 읽을 PRD·시안 절도 요청서가 지정 |
| qa가 developer가 이미 한 빌드·전체 검증을 다시 실행 | 같은 SHA면 `out/` 재사용, 의심 항목만 재확인 |
| `develop/STATUS.md` 22KB 중 세션 기록 15KB를 시작 때마다 통째로 읽음 | "한눈에 보기"·"다음 작업"까지만 읽도록 지시. 오래된 세션 기록은 archive로 옮기는 것은 #98 머지 뒤로 미룸(충돌 방지) |
| 큰 문서(PRD-006 33KB, DESIGN.md 22KB)를 전부 읽음 | `grep -n`으로 필요한 절만 읽도록 공통 규칙에 명시 |

남은 후보(작성자 판단): `CLAUDE.md`의 CI·디렉토리 구조 서술이 `develop/CONTEXT.md`·규칙과 겹친다. `qa`·`code-reviewer`는 `opus`라서 같은 분량이면 비용이 더 든다(작성자 결정이라 유지). `pr-workflow.md`는 개발 전용인데 모든 팀원이 읽는다(2.8KB, 경로 지정으로 바꿀 수 있으나 개발이 빠뜨릴 위험이 있어 두었다).
