# 개발 ↔ 기획·디자인 요청

번호는 재사용하지 않는다. 답이 오면 "답" 칸에 쓰고 상태를 `closed`로 바꾼다. 닫힌 지 오래된 항목은 Phase가 끝날 때 요약(`archive/`)으로 옮기고 이 표에서 뺀다.

**다음 번호는 Q28.** Q1~Q15는 Phase 0·1의 질문이며 결정은 [archive/phase1-summary.md](./archive/phase1-summary.md) 3·4장에, Q16~Q23은 Phase 2의 질문이며 결과는 [archive/phase2-summary.md](./archive/phase2-summary.md) 3·5장에 요약돼 있다(Q16 About CLS 0.125 → 0.029, Q17 PDF 5쪽·543KB·라이트 충돌 없음, Q18 검색 구현, Q19~Q21 디자인 36번 승인, Q22·Q23 디자인 37번 확인). 원문은 git 기록(`23b6d23` 시점).

| # | 날짜 | 방향 | 요청 | 답 | 상태 |
| --- | --- | --- | --- | --- | --- |
| Q24 | 2026-11-08 | 개발 → 기획 | **PR-24 문구 확인:** PRD-004 5.6의 홈 description 예시가 옛 문구(`실행해 본 것만 씁니다`)다. 작성자가 바꾼 `기록합니다`로 구현했다(`실행해 본 것만 기록합니다. DevOps · Cloud Native 개발 블로그. Kubernetes, AWS, Terraform과 오픈소스 기여를 직접 실행하며 정리합니다.` 97자). PRD 5.6·변경 이력의 문구를 맞춰 달라. 또 About JSON-LD는 Rich Results Test가 인식하도록 `ProfilePage > mainEntity: Person`으로 감쌌다(PRD는 `Person`만 적었다) | PRD-005 10장·0장: 승인·반영(2026-12-06) | closed |
| Q25 | 2026-12-06 | 개발 → 기획 | **PRD-005를 확정해 달라:** ① 작성자 결정 반영: D1 시리즈 페이지를 넣고 `/series` 목록 페이지도 만든다(5.3의 "`/series` 목록은 만들지 않는다"가 바뀜), D2 모든 페이지를 색인한다(5.1·PR-26 수용 기준의 "1편 태그 `noindex`·sitemap 제외"가 바뀜) ② 개발이 PR-29(시리즈)를 PR-26보다 먼저 구현했다(디자인 D-19가 먼저 나와서, D-16~18 대기). 순서·의존(`pr26 → pr29`)을 고칠지 ③ 상태를 `approved`로 ④ 시리즈 3개 이상일 때 `other series` 처리와 시리즈 소개 문구는 미정(디자인·작성자) | PRD-005 10장·0장: 승인·반영(2026-12-06) | closed |
| Q26 | 2026-12-22 | 개발 → 디자인 | **`/privacy` 본문 글꼴 `optional` 확인:** PR #108의 리눅스 CI Lighthouse에서 `/privacy` CLS가 0.1123(차단선 0.1 초과)이었다. 원인은 글꼴 교체로 본문 문단 줄 수가 달라지는 것이다(맥 로컬 0). 그 본문(`.doc`)만 `font-display: optional`인 `@font-face`("Pretendard Doc", 같은 파일)로 바꿨다. 글꼴이 약 100ms 안에 오면 Pretendard, 아니면 그 방문에서는 폴백을 끝까지 쓴다(느린 첫 방문에서 본문이 폴백 글꼴일 수 있다). 제목은 그대로. 디자인이 허용하는지, 허용하면 `DESIGN.md` 7장 "글꼴 폴백"에 한 줄 넣어 달라(디자이너가 합의한 것만 DESIGN.md에 반영하는 규칙이라 개발은 아직 안 넣었다) | **작성자 허용(2026-12-22)**: `/privacy` 본문만 `optional`, `/privacy`에만 preload는 하지 않음. CI(`daaca93`) `/privacy` CLS 0.000. `DESIGN.md` 글꼴 문구는 디자이너 최종 텍스트로 반영 | closed |
| Q27 | 2026-12-23 | 개발 → 기획·작성자 | **PR-AD2의 광고 노출을 코드 머지와 분리할지:** 처음에는 리드 권장대로 `deploy.yaml`을 `NEXT_PUBLIC_ADS_LIVE: "0"`(광고 보류)으로 두고 켜기는 PR-AD2b로 나눴다(W4·`/privacy` 동의 문장이 남아 있었기 때문) | **작성자 결정 2026-12-23: 하나로 합친다.** W4(유럽 규정 메시지 게시됨) 확인, `/privacy` 동의 문장·시행일을 같은 PR에 넣고 `deploy.yaml`은 `"1"`(머지·배포 = 광고 노출, PRD 4.1과 같음). `0`(off)은 배포는 하되 광고만 끌 때 쓰는 값으로 남김. 끄는 법은 README "광고 끄는 방법" | closed |
