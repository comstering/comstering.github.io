# cowork/develop

개발 담당(Claude Code)의 작업 공간. **기획자·디자이너가 "지금 어디까지 구현됐고, 다음은 무엇이고, 무엇을 고쳐야 하는지"를 한곳에서 보게 하는 곳**이다.

## 문서

| 파일 | 내용 | 갱신 시점 |
| --- | --- | --- |
| [CONTEXT.md](./CONTEXT.md) | **새 세션이 먼저 읽는 인수인계 문서.** 역할, 읽는 순서, 명령·기준값. 규칙·PR 순서·함정은 `.claude/rules/` | 규칙이 바뀔 때 |
| [STATUS.md](./STATUS.md) | 진행 중인 Phase의 PR 상태, 다음 작업, 현재 측정 기준값, 세션 기록 | PR을 열거나 머지할 때마다 |
| [REQUESTS.md](./REQUESTS.md) | 개발 → 기획·디자인 질문과 요청 (번호 `Q1`~). 답이 오면 답을 적고 닫는다 | 질문이 생기거나 답이 올 때 |
| [AUDIT-2026-12-30.md](./AUDIT-2026-12-30.md) | 사이트 전체 코드 점검 결과(고칠 만한 것, 권장 순서) | 한 번 쓰고, 처리한 항목은 PR 번호를 적는다 |

## 규칙

- 개발은 PRD 번호·PR 번호·기능 ID(F-PO-03 등)·디자인 문서 번호(12번 E1 등)를 그대로 인용한다.
- 시안과 다르게 구현한 곳은 숨기지 않고 PR 본문과 STATUS.md "세션 기록"에 적고, 디자이너가 판단할 것은 REQUESTS.md에 질문으로 남긴다. 디자이너는 거기서 수정 여부를 정한다.
- 기획·디자인의 답은 `cowork/prd`, `cowork/design`에 적고, 여기에는 REQUESTS.md의 답변란에 번호만 링크한다.
- 합의 전 내용은 구현 기준이 아니다(`cowork/design/README.md`와 같은 규칙).

## 폴더

| 경로 | 내용 |
| --- | --- |
| `archive/` | 끝난 Phase의 개발 요약 보관본(핵심만). Phase 0·1·2 요약과 목록은 `archive/README.md` |
| `tools/shoot.mjs` | PC·Mobile 스크린샷 촬영 (정적 빌드 기준) |
| `tools/publish-shots.sh` | 스크린샷을 `pr-screenshots` 브랜치에 올리고 PR용 URL 출력 |
| `tools/resume-pdf-prototype.mjs` | About → 인쇄 CSS → A4 `resume.pdf` 시험 제작(PR-22 `build-resume-pdf.mjs`의 기초) |

## 세션 규칙

- 세션을 시작하면 CONTEXT.md → STATUS.md를 읽고, STATUS.md의 "다음 작업"부터 이어 간다.
- 세션을 끝내거나 PR 상태가 바뀔 때마다 STATUS.md의 "세션 기록"과 "다음 작업"을 갱신한다. 다음 세션이 이 폴더만 읽고 이어 갈 수 있어야 한다.
