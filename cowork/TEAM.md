# Agent team 가이드

기획·디자인·개발 세션을 사용자가 문서로 중계하던 방식을, Claude Code **agent teams**(실험 기능)로 한 세션 안에서 팀원끼리 메시지로 주고받게 바꾼 것이다. 문서 기록 규칙(cowork 각 폴더의 STATUS·REQUESTS·번호 문서)은 그대로다. 운영 규칙의 원문은 [.claude/rules/agent-team.md](../.claude/rules/agent-team.md).

## 팀 구성

| agent type | 역할 | 정의 파일 | 쓰는 곳 |
| --- | --- | --- | --- |
| `planner` | 기능 명세·PRD | [planner.md](../.claude/agents/planner.md) | `cowork/prd/` |
| `web-designer` | 시안·디자인 명세·구현 검토 | [web-designer.md](../.claude/agents/web-designer.md) | `cowork/design/` |
| `developer` | 구현·검증·PR | [developer.md](../.claude/agents/developer.md) | `src/`, `scripts/`, `e2e/`, `DESIGN.md`, `cowork/develop/` |
| `post-editor` | 글 검수·정리 | [post-editor.md](../.claude/agents/post-editor.md) | `posts/`, `content/tags.yaml`·`series.yaml` |
| `code-reviewer` | PR 코드 리뷰 | [code-reviewer.md](../.claude/agents/code-reviewer.md) | `cowork/code-reviewer/` |
| `qa` | 실제 화면 검증·버그 보고 | [qa.md](../.claude/agents/qa.md) | `cowork/qa/` |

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
- **구현한 PR 리뷰·검증:**
  > code-reviewer와 qa agent type으로 팀을 만들어줘. code-reviewer는 PR #<번호>의 diff를 리뷰하고, qa는 PRD-005 PR-27의 Success Criteria를 정적 빌드(out/)에서 PC·360px·라이트/다크로 확인해. 둘 다 코드는 고치지 말고 developer에게 보고해.
- **글 검수:**
  > post-editor agent type 팀원 하나로 posts/<slug>.md를 검수해줘. 사실 확인 질문부터 보고하고, 오탈자·서식은 바로 고쳐도 돼.

spawn 프롬프트에는 대상 파일·PRD 번호·완료 조건을 적는다. 팀원은 리드의 대화 기록을 받지 못한다.

## 리뷰 루프 (PR → 리뷰 → 수정 → 재리뷰 → QA)

PR을 열면 팀원들이 메시지로 주고받으며 리뷰·수정을 돈다. 사람이 중계하지 않는다. 규칙의 요약은 [agent-team.md](../.claude/rules/agent-team.md).

```
developer: 구현 → 검증 → PR 열기 ──메시지(PR 번호·요약)──▶ code-reviewer
code-reviewer: 라운드 1 리뷰 → PR 요약 댓글 1개 + 메시지(R1-1…, 중요/제안)
   ├─ 중요 0개 → 판정 "머지 가능" ──▶ (리드·developer에 알림) ──▶ qa
   └─ 중요 있음 → developer: 지적마다 수정/반박/작성자 판단 필요 → 같은 브랜치에 커밋·push
                  ──메시지(처리 결과)──▶ code-reviewer: 라운드 2(새 커밋·이전 지적만) …
최대 3라운드. 넘으면 멈추고 리드가 남은 쟁점을 작성자에게 보고.
```

- **시작 프롬프트 (리드에게):**
  > developer, code-reviewer, qa agent type으로 팀을 만들어줘(모델은 정하지 마). developer가 <PR-N / 작업>을 구현해 PR을 열면 곧바로 code-reviewer에게 PR 번호를 보내. code-reviewer는 리뷰하고 PR에 요약 댓글 1개와 developer에게 메시지로 지적을 보내. developer는 지적마다 수정/반박/작성자 판단 필요로 답하고 같은 브랜치에 고쳐 push한 뒤 다시 리뷰받아. 중요 지적이 0개가 되면(최대 3라운드) qa가 최종 커밋을 확인하고, 그 결과를 나한테 보고해. 머지는 내가 해.
- **이미 열린 PR만 리뷰·수정할 때:** developer와 code-reviewer를 띄우고 "PR #<번호>부터 리뷰 루프를 돌려"라고 한다. developer가 그 PR 브랜치에서 일하도록 작업 폴더를 맞춘다(한 폴더에는 한 브랜치).
- **중요 / 제안:** 중요만 머지를 막는다. 제안은 developer가 고르고, 안 한 것은 이유를 적는다. 이 구분이 루프가 끝나게 하는 장치다.
- **PR 댓글은 작성자의 GitHub 계정으로 올라간다.** 라운드마다 요약 1개뿐이고 인라인 댓글은 쓰지 않는다. 비밀·내부 정보는 쓰지 않는다.
- **반박:** developer가 지적이 틀렸다고 근거와 함께 답하면 code-reviewer는 타당성을 따져 철회하거나 유지한다. 풀리지 않으면 작성자가 정한다.
- **QA 시점:** 리뷰 루프가 끝난 최종 커밋에서 한 번 한다. 리뷰 수정이 화면을 바꿀 수 있고, 리눅스 CI(Lighthouse·E2E) 결과는 PR이 열려야 나오기 때문이다. 구현하는 동안 `qa`는 PRD 항목에서 검증 계획만 미리 쓸 수 있다. QA 중 버그가 나와 고치면 그 부분만 재리뷰·재확인한다.
- **작업 폴더:** `code-reviewer`는 `gh pr diff`로 읽으니 체크아웃이 필요 없다. `qa`는 PR 브랜치가 체크아웃된 폴더에서 `yarn build`로 `out/`을 만든다. developer가 쉬는 동안(리뷰 후)에만 한다.
- **세션이 없을 때도 PR마다 자동으로 돌리고 싶다면:** GitHub Actions에서 Claude Code를 돌리는 방법이 따로 있다. API 키 시크릿과 비용이 들고 외부 서비스로 코드를 보내는 일이라 지금은 설정하지 않았다. 필요하면 말씀해 주시면 따로 제안한다.

## 관문 (사용자가 정한다)

1. PRD `draft → approved` — 작성자 확인 뒤에만 시안·구현을 시작한다.
2. 시안 확정 — 작성자 확인 뒤에만 구현을 시작한다.
3. 코드 리뷰·QA 판정 — 두 agent가 판정을 내리지만 머지 결정은 작성자가 한다.
4. PR 머지 — 작성자가 한다.
5. 글 발행(`draft` 해제) — 작성자가 한다.

## 한계 (공식 문서 기준)

- 팀은 세션 하나에 하나, 중첩 불가. 리드는 바꿀 수 없다.
- in-process 팀원은 `/resume`·`/rewind`로 복원되지 않는다.
- 팀원은 리드의 권한 모드로 시작한다(팀원별 모드 지정 불가).
- agent 정의의 `skills` 항목은 팀원에게 적용되지 않는다. 팀원은 프로젝트·사용자 설정의 skill을 읽는다(그래서 정의 본문에 쓸 skill 이름을 적어 뒀다).
- 정의의 `tools`로는 경로별 쓰기 제한을 걸 수 없다. 소유 파일 규칙은 지침이다. 어기는 일이 생기면 `TaskCompleted` 훅으로 막는 것을 검토한다(아직 두지 않았다).
- 토큰 비용은 팀원 수에 비례한다.
