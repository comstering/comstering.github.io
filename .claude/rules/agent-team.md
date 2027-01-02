# Agent team 운영 규칙

> Claude Code agent teams(실험 기능)로 팀을 꾸릴 때의 규칙이다. **모든 팀원이 자동으로 읽는 공통 규칙은 여기 한 곳에만 둔다**(정의 파일 `.claude/agents/*.md`에 반복하지 않는다). 시작 프롬프트·템플릿·한계는 [cowork/TEAM.md](../../cowork/TEAM.md).

팀원은 `.claude/agents/`의 정의를 agent type으로 쓴다. 팀원은 CLAUDE.md·이 규칙·project skill을 일반 세션처럼 읽고, 리드의 대화 기록은 받지 않는다. **`code-reviewer`·`qa`는 Claude 팀원·sub agent가 아니라 리드가 Orca Orchestration으로 띄우는 `agy`(`Gemini Neon`) 워커로 부른다**(작성자 결정 2027-01-02, 아래 "검수 게이트").

| agent type | 역할 | 쓰는 파일(소유) | 읽기만 |
| --- | --- | --- | --- |
| `planner` | 기능 명세·PRD | `cowork/prd/**` | 전부 |
| `web-designer` | 시안·디자인 명세·구현 검토 | `cowork/design/**` | `src/`, `DESIGN.md`, PRD |
| `developer` | 구현·검증·PR | `src/`, `scripts/`, `e2e/`, `public/`(글 이미지 제외), `DESIGN.md`, `cowork/develop/**`, 설정·CI | PRD, 시안 |
| `post-editor` | 글 검수·정리(1차 Claude, 2차 `agy` 재검수) | `posts/**`, `content/tags.yaml`·`series.yaml`, `public/images/posts/contents/**` | 전부 |
| `code-reviewer`(Orca `agy` 워커) | 코드 검수(정확성·규칙·보안·성능·테스트) | 없음(읽기 전용) | 전부(코드는 고치지 않음) |
| `qa`(Orca `agy` 워커) | PRD·시안 기준으로 실제 Chrome 화면 검증, 버그 보고 | `cowork/qa/OPEN-BUGS.md`(열린 항목 변동 시만) | 전부(코드는 고치지 않음) |

모델: Claude 팀원(`planner`·`web-designer`·`developer`·`post-editor`)은 `inherit`(리드를 따름, 전역 설정 `opusplan`). `code-reviewer`·`qa`·글 2차 재검수는 리드가 Orca Orchestration(`--agent antigravity --model gemini-4-neon-high`, 보안·빌드 핵심 변경이나 2라운드 이상 쟁점은 `gemini-4-neon-xhigh`)으로 띄운다. spawn 프롬프트에 모델을 적으면 정의를 덮어쓰니 Claude 팀원은 적지 않는다.

## 흐름과 관문

`planner`(PRD) → 작성자 `approved` → `web-designer`(시안) → 작성자 확정 → `developer`(구현) → **검수 게이트(PR 전)** → PR → 작성자 머지. `approved`·확정·머지·글 발행은 작성자가 정하고, **리드는 반드시 존재한다**(`planner`가 Lead를 겸하지 않는다). 개발자는 `approved` PRD와 확정 시안 없이 구현하지 않는다.

### 총괄 Lead(Projects Orca Coordinator) 소통 규칙 (작성자 결정 2027-01-02)

- **단계별 상태 보고:** 리드는 단계가 바뀔 때마다(착수·기획·디자인·구현·검수 요청·PR 오픈·완료/블로커) 총괄 Lead에게 `orca orchestration send`로 상태를 한두 줄 보고한다.
- **사용자 판단 관문:** PRD `approved`, 디자인 확정, 방향 결정, PR 머지, 글 발행 등 모든 사용자 의견·승인이 필요한 사항은 팀원이 리드에게 보고하고, 리드가 `orca orchestration ask`로 총괄 Lead에 물어본 뒤 총괄 Lead의 `reply`를 받아 진행한다.

### 검수 게이트 (작성자 결정 2026-12-21, 2027-01-02 Orca `agy` 전환)

**검수자는 리드가 Orca Orchestration으로 띄우는 `agy`(`Gemini Neon`) 워커이고, PR 하나의 검수는 같은 워커가 맡는다:**

- **부르는 방법:** `developer`가 로컬 검증을 마치고 요청서를 작성해 `SendMessage`로 **리드에게 검수를 요청**한다. 리드는 `orca orchestration worker-start --environment local --agent antigravity --model gemini-4-neon-high --worktree current --spec-file <요청서_경로> --json`으로 `code-reviewer`와(화면이 바뀌면) `qa`를 **같은 커밋 SHA**에 대해 띄운다. 핵심 보안·빌드 변경이나 2라운드 이상 쟁점은 `gemini-4-neon-xhigh`로 승격한다.
- **넘기는 것(양식 고정, [TEAM.md](../../cowork/TEAM.md)):** 역할 정의 경로(`.claude/agents/<역할>.md`), 작업 트리, 커밋, 근거 문서, 한 검증, 못 한 검증. "이건 괜찮으니 넘어가라" 같은 유도는 적지 않는다.
- **지적이 있을 때:** 판정(`approve @<sha>` 또는 지적)은 `worker_done`으로 리드에게 돌아오고, 리드가 `developer`에게 전달한다. `developer`가 고친 뒤 새 커밋과 처리 내용(반박은 근거 포함)을 리드에게 보내면, 리드가 `orca orchestration send --to dispatch:<id>`로 **같은 검수자에게 재검수를 요청**한다. **이어 부르기가 안 되면** 직전 지적 목록을 넘겨 새로 띄운다.
- **approve가 나면 그 워커의 일은 끝이다**(다시 부르지 않는다). 다음 PR이나, **approve 뒤에 커밋이 바뀐 경우**(문서·테스트만이어도)는 새로 띄워 다시 받는다.
- **결과:** 검수자는 판정과 지적을 리드에게 `worker_done`으로 돌려준다. `qa`는 결함을 다른 팀원에게 직접 보내지 않는다(시안·요구사항 건은 리드가 web-designer·planner에게 전달한다).
- **기록 (2027-01-02 경량화 확정):** PR별 개별 보고서와 리뷰 이력 표는 쓰지 않고 **개발 PR 본문(판정 원문 + 통과 SHA)**으로 일원화한다. `code-reviewer`는 읽기 전용이며 반복 지적은 `.claude/rules/` 추가를 제안한다. `qa`는 열린 버그·미확인 라이브 항목이 새로 생기거나 닫힐 때만 별도 worktree에서 `cowork/qa/OPEN-BUGS.md`를 커밋·PR한다(변동 없으면 PR 생략). 리드는 그 PR 번호를 developer와 총괄 Lead에게 알린다.

1. developer가 로컬 검증을 끝내면 **push·PR 없이** 요청서를 써서 리드에게 `code-reviewer`(화면이 바뀌면 `qa`도) 기동을 요청한다. 둘 다 **같은 커밋(SHA)** 을 본다.
2. `code-reviewer`는 developer worktree의 `git diff origin/main...<sha>`를 읽기만 한다. `qa`는 그 worktree의 `out/`을 쓴다(`out/`이 이 SHA로 빌드됐고 작업 트리가 깨끗하면 다시 빌드하지 않는다). 둘 다 그 worktree의 코드·git 상태를 바꾸지 않는다.
3. 판정은 `approve @<sha>` 또는 지적이다. 지적은 번호(`R1-1`, `QA-1`)와 등급(**중요** = 고쳐야 approve, **제안** = 고르거나 근거를 적고 넘어감)을 붙인다. 중요가 0개일 때만 approve. 고친 커밋은 직전 지적의 해결 여부와 바뀐 부분을 본다.
4. developer는 지적마다 `수정` / `반박(근거)` / `작성자 판단 필요`를 정하고, 고치면 새 SHA를 리드를 통해 같은 검수자에게 보낸다. 세 번 고쳐도 approve가 나지 않으면 리드가 `orca orchestration ask`로 총괄 Lead(사용자)에게 올린다.
5. **최종 SHA에 approve를 받기 전에는 `git push`와 `gh pr create`를 하지 않는다.** PR 본문에 검수자의 **판정 원문과 통과 커밋 해시를 그대로** 붙인다(요약하지 않는다). 검수 중에는 PR 댓글을 쓰지 않는다.
6. **리눅스 CI·Lighthouse 값은 PR이 열려야 나온다.** CI가 실패하거나 문서에 CI 값을 채워야 하면 developer가 PR 뒤에 고쳐 push하되, 커밋이 바뀌었으니 검수를 다시 받는다. CI에서만 나오는 값은 "CI 확인 대기"로 적고 근거 없이 통과로 쓰지 않는다.

`code-reviewer`는 코드가 바뀐 변경에, `qa`는 화면이 바뀐 변경에 쓴다. 글·문서만 바뀌면 생략하고, 글은 `post-editor` 2단계 검수를 거친다.

**`post-editor`도 상시로 두지 않는다(작성자 결정 2026-12-29, 2027-01-02 2단계 전환):** 글 검수 요청이 오면 리드가 Claude `post-editor`(`opusplan`)를 띄워 1차 검수·수정을 한 뒤, 리드가 **`agy`(`gemini-4-neon-high`) 온디맨드 워커로 2차 재검수**를 요청한다. 2차 의견(및 총괄 Lead 경유 사용자 답변)을 Claude `post-editor`가 반영해 최종본 PR을 연다. **종료 조건은 그 PR이 머지되는 것**이다.

## 공통 규칙 (모든 팀원)

- **소유:** 한 파일은 한 역할만 쓴다. 소유 밖 파일을 고쳐야 하면 소유자에게 메시지로 요청한다. `code-reviewer`·`qa`는 코드를 고치지 않고 지적·버그를 자기를 부른 쪽에 돌려준다(시안 차이·요구사항 모호함은 부른 쪽이 web-designer·planner에게 전달한다).
- **기록:** 소통은 메시지, **기록은 문서**(`cowork/` 각 폴더의 STATUS·REQUESTS·번호 문서)다. 합의 전 내용은 구현 기준이 아니고 "결정 대기"로 적는다. 결정 근거는 문서 번호(PRD-005 D-16, 디자인 39번)로 인용한다.
- **정직:** 확인하지 못한 것은 "못 했다"고 적는다. 측정값에는 환경(로컬·CI·브라우저)을 적는다.
- **실제 브라우저 검사(작성자 결정 2026-12-25, 2027-01-02 `agy` QA 규칙 추가):** 화면을 실제로 확인해야 하는 일(developer의 화면 확인, qa 검수, web-designer의 구현 검토, 라이브 확인)은 **실제 Chrome**으로 직접 한다.
  - **Claude 팀원(`developer`·`web-designer`):** 시작할 때 ToolSearch로 `mcp__claude-in-chrome__*`를 한 번에 불러온다. 도구가 없거나 연결이 안 되면 검수를 시작하기 전에 리드에게 알린다(작성자가 `/chrome`으로 켠다). 리드가 진행하라고 하면 Playwright Chromium으로 대신하고 "실제 Chrome 확인은 못 했다"고 적는다.
  - **`agy` `qa` 워커:** **`chrome-devtools` MCP**(`chrome-devtools-mcp`)로 실제 Chrome을 반드시 띄워 검수한다. 도구가 없거나 Chrome을 띄울 수 없으면 **검수를 진행하거나 approve하지 않고 즉시 리드에게 보고**한다.
  - 작성자의 실제 브라우저다(독립 프로필로 뜬 `chrome-devtools-mcp`는 예외). Claude in Chrome은 `tabs_context_mcp` 뒤 **새 탭**에서만 일하고 그 새 탭만 닫는다(기준 탭과 종료 때는 아래 "팀원 탭 그룹"). 다른 탭은 읽지 않는다. 확인 창을 띄우는 동작은 피한다. 로그인이 필요한 곳에서 제출·변경(sitemap 제출, 설정 저장)은 작성자에게 묻고 한다.
  - **팀원 탭 그룹(작성자 결정 2026-12-30):** 상시 팀원(`developer`·`web-designer`·`planner`)은 각자 탭 그룹에 `https://comstering.github.io/` 기준 탭 하나를 열어 두고 닫지 않으며 다른 주소로 옮기지 않는다. 테스트·검수·시안 캡처는 자기 그룹에 새 탭을 열어 하고, 끝나면 그 새 탭만 닫는다. 광고가 붙는 라이브 `/posts/*`는 아래 광고 규칙대로 열지 않는다. `post-editor`는 종료하기 전에, `code-reviewer`·`qa`는 결과를 돌려주기 전에 자기가 만든 탭을 모두 닫는다.
  - **광고:** 라이브 글 상세(`/posts/*`)는 작성자 승인 없이 열지 않고, 광고는 누르지 않는다(무효 트래픽 위험). 화면 검사는 로컬 `out/`(기본 빌드, 광고 없음)으로 한다.
  - Chrome 창은 약 406px 아래로 줄지 않는다. **360px은 Playwright Chromium**으로 재고 그렇게 적는다. Safari·실기기·스크린 리더·실제 IME 조합 입력은 Chrome으로 대신할 수 없으니 "못 했다"고 적는다.
- **공개 저장소:** 비밀·연락처·내부 수치를 문서·코드·PR 댓글에 쓰지 않는다.
- **설치:** 새 의존성·전역 도구·skill은 설치하지 않고 사용자에게 제안한다([SKILLS.md](../../SKILLS.md)).
- **skill(작성자 결정 2026-12-30):** 자기 정의 파일의 "반드시 쓰는 skill" 표에서 조건이 맞으면 **Skill 도구로 부른다**(이름만 적거나 기억으로 대신하지 않는다). 판정·보고에 `쓴 skill:` 한 줄을 적고, 조건인데 안 썼으면 이유를 적는다. skill의 일반 조언이 저장소 규칙·PRD·`DESIGN.md`와 충돌하면 **저장소 규칙이 이긴다**(아래 예외).
- **예외: 디자인 조언(작성자 결정 2026-12-30):** `design-taste-frontend`·`frontend-design`의 디자인 조언이 `DESIGN.md`와 다르면 `DESIGN.md`가 자동으로 이기지 않는다. **web-designer**가 조언의 근거, 지금 디자인과의 비교, UI/UX 평가를 적고 더 나은 쪽을 고른다(확정 결정을 뒤집으면 근거 문서 번호도 적는다). developer는 임의로 바꾸지 않고 web-designer에게 넘기고, qa는 부른 쪽에 돌려준다. 선택 결과로 `DESIGN.md`가 바뀌면 developer가 반영한다. 다른 skill, 코드 규칙, 접근성·보안 규칙, 새 의존성·글꼴을 설치하지 않는 것은 그대로다.
- **git:** 한 작업 폴더에는 한 브랜치. 리드가 역할마다 `origin/main` 기준 worktree를 만들어 주고(경로·브랜치는 spawn 프롬프트), 팀원은 브랜치를 바꾸지 않는다. 커밋은 파일을 지정해 `git add`하고 `git commit -F <파일>`, `gh pr create --body-file <파일>`을 쓴다([git-shell.md](./git-shell.md)). 커밋 끝줄(`Co-Authored-By`)은 **팀원 자신의 실제 모델**로 쓴다(작성자 결정 2026-12-24). 자기 시스템 프롬프트가 알려 주는 모델 이름(예: `Claude Opus 5.5`, `Claude Sonnet 5.5`)을 그대로 쓰고, 모르면 추측하지 말고 `Claude`로만 쓴다. PR 본문 끝줄은 `🤖 Generated with [Claude Code](https://claude.com/claude-code)` 그대로다. 머지는 작성자.
- **임시 파일·서버:** 임시 파일은 리드가 알려 준 scratchpad 아래 **자기 역할 폴더**(`<scratchpad>/<역할>/`)에만 쓴다(공용 파일명을 쓰면 서로 덮어쓴다). 서버 포트는 developer 4000, qa 4100, designer 4200이고 자기가 띄운 프로세스만 끈다. 저장소 폴더에 실험 산출물을 남기지 않는다.
- **읽기 절약(토큰):** 정의 파일의 "시작할 때 읽는 것"은 **해당 작업에 필요한 절만** 읽는다. PRD는 0장 요약과 해당 PR 절, `DESIGN.md`·PRD-006(30KB 이상) 같은 큰 문서는 `grep -n`으로 절을 찾아 그 부분만, `STATUS.md`는 "한눈에 보기"·"다음 작업"까지만(세션 기록은 필요할 때). 요청서·메시지에 이미 요약된 내용은 원문을 다시 읽지 않는다. 같은 문서를 팀원마다 통째로 읽게 시키지 않는다. 보고에는 파일을 통째로 붙이지 않고 경로·핵심만 쓴다.
- **팀 크기:** 팀원(`planner`·`web-designer`·`developer`·`post-editor`)은 **동시에 3~5명 이하**로 띄우고 `post-editor`는 일이 있을 때만 띄운다. `code-reviewer`·`qa`는 sub agent라 팀원이 아니다. 같은 파일을 만지거나 순서가 있는 일은 팀보다 단독 세션이 낫다. 토큰은 팀원 수만큼 늘어난다.
