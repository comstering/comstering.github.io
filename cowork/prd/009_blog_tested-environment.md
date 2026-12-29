---
id: PRD-009
area: blog
title: 글의 "검증 환경" 표시
status: dropped
owner: comstering
created: 2026-12-28
updated: 2026-12-30
related: [PRD-001, PRD-007, PRD-010]
---

# 글의 "검증 환경" 표시

> **`dropped` (2026-12-30, [PRD-010](./010_site_review-2026-12.md)).** 만들지 않는다. 버전은 필요한 글의 본문에 적는다. 아래는 기록이며 구현 기준이 아니다.

## 0. 요약

- 글에 "이 환경에서 해 봤다"(예: EKS 버전)를 한 줄로 보여 준다. **선택 항목**이고 값이 없으면 아무것도 그리지 않는다.
- 작성자 결정(2026-12-28): PRD-007 후보 B를 진행한다. 수정일은 계속 숨긴다(PRD-001 6.1). 다른 후보(A·C·D)는 미결정.
- 값은 **작성자가 확인한 것만** 넣는다. 6장의 목록은 확인을 받기 위한 자료이지 넣을 값이 아니다.

## 1. 문제

2025년에 쓴 EKS·Cilium 글을 검색해 온 사람은 지금 내 버전에 맞는지 판단해야 한다. 버전은 코드 블록 안에 흩어져 있거나 아예 없다. 독자가 실제로 겪는다는 것은 추정이다(방문 수치는 보지 않았다).

## 2. 범위

| 포함 | 제외 |
| --- | --- |
| frontmatter 선택 필드와 빌드 검증 | 수정일·"마지막 확인일" 표시 |
| 글 상세의 한 줄 표시 | 홈·목록·태그·시리즈·검색 인덱스·RSS·OG·JSON-LD |
| README "글 작성 가이드" | 최신 버전과 비교, "오래된 글" 경고 |
| 작성자가 확인한 글에 값 넣기 | 본문 내용 수정 |

## 3. 요구사항

### F-PO-14 frontmatter

```yaml
env:                  # 선택
  - "EKS 1.33"
  - "AL2023 (ARM64)"
```

- 문자열 목록. 항목은 1~6개, 항목당 30자 이하. 적은 순서 그대로 보인다.
- 빈 목록, 빈 문자열, 중복 항목, 목록이 아닌 값은 빌드 실패(다른 frontmatter 규칙과 같은 방식). 상한 숫자는 디자인에서 360px로 확인해 바꿀 수 있다.
- 이름과 버전을 나눈 객체 형식은 쓰지 않는다. 지금은 비교·필터에 쓰지 않는다.

### F-PO-14a 표시

- 라벨 `검증 환경`과 값들. 값은 글자로 읽힌다(이미지·툴팁 아님). 스크린 리더에서 라벨과 값이 이어진다.
- 위치 **권장: 도구 줄(`.post-tools`) 아래, 본문 시작 앞.** 버전을 본문 전에 보면서 첫 화면 제약을 건드리지 않는다. 최종 위치와 모양은 디자인이 정한다.
- **360×640 제약**(`.claude/rules/posts.md`, E2E `post-toolbar.spec.ts`): 제목·설명·도구 줄의 하단이 640px 안이어야 한다. 글 머리(`PostHeader`)에 줄을 넣는 안은 이 여유를 줄이므로, 고른다면 값이 가장 많은 글로 리눅스 CI에서 통과해야 한다.
- 값이 길거나 많으면 줄바꿈한다. 360px 가로 넘침 0. 색·글꼴은 `DESIGN.md` 토큰.
- 값이 없는 글의 화면과 본문 HTML은 바뀌지 않는다. JS를 더하지 않는다.

## 4. Success Criteria

| ID | 기준 | 확인 |
| --- | --- | --- |
| SC-1 | 값이 있는 글에 `검증 환경`과 값이 적은 순서대로 보인다 | E2E |
| SC-2 | 값이 없는 글의 산출 HTML(본문·글 머리)이 도입 전과 같다 | 전후 비교를 PR에 기록 |
| SC-3 | 잘못된 값(빈 목록, 중복, 상한 초과, 문자열)에서 빌드 실패, 파일 이름 표시 | PR에 실행 결과 |
| SC-4 | 360px 가로 넘침 0, 상한까지 채운 값에서도 `.post-tools` 하단 ≤ 640px | E2E, 리눅스 CI |
| SC-5 | 라이트·다크 대비 4.5:1 이상, 접근성 100, 글 페이지 JS 증가 0 | qa, Lighthouse CI |
| SC-6 | 실제 글에 들어간 값이 모두 작성자 확인을 받은 것이다 | 글 PR 본문에 확인 내역 |

## 5. 작업 목록

| 순서 | 담당 | 내용 |
| --- | --- | --- |
| 0 | 작성자 | `approved`, 8장 답 |
| 1 | web-designer | 표시 위치·모양 시안(360·PC, 값 0개·1개·6개) |
| PR-E1 | developer | 스키마, 표시, E2E, README. PRD-001 6.1 스키마 표는 기획이 갱신 |
| PR-E2 | post-editor | 작성자가 확인한 값만 `posts/`에 넣기 |

## 6. 적용 후보와 글에서 읽히는 값 (작성자 확인용)

**코드 블록과 본문 글자만 검색했다. 스크린샷 속 버전은 보지 않았다.** 글에 적힌 값이 실제로 돌려 본 환경과 같은지는 모른다.

| 글 | 글에서 읽히는 것 | 확인할 것 |
| --- | --- | --- |
| `create-eks` | EKS `1.33`, `AL2023_ARM_64_STANDARD`, addon vpc-cni `v1.19.5-eksbuild.3`, coredns `v1.12.1-eksbuild.2`, kube-proxy `v1.33.0-eksbuild.2` | 이 중 보여 줄 것. Terraform·AWS provider 버전 |
| `eks-custom-networking` | addon vpc-cni `v1.19.5-eksbuild.3` | EKS 버전 |
| `install-karpenter` | EC2NodeClass `al2023@latest`, API `karpenter.sh/v1`. 설치 버전은 `${KARPENTER_VERSION}`이라 **없음** | EKS·Karpenter 버전 |
| `install-cilium-eks` | addon kube-proxy `v1.33.0-eksbuild.2`, API `karpenter.sh/v1`. **Cilium 버전 없음** | EKS·Cilium 버전 |
| `troubleshoot-cilium` | 버전 없음 | EKS·Cilium 버전 |
| `custom-networking-karpenter-eni-troubleshooting` | 버전 없음 | EKS·Karpenter·VPC CNI 버전 |
| `karpenter`, `introduce-cilium-cni` | 버전 없음(개념 위주) | 환경 표시 대상인지 |
| `apply-aws-iac`, `bitnami-helm-chart-contribute` | 검색에서 버전을 못 찾음 | 대상인지, 대상이면 버전 |

대상 아님(권장): 자격증 후기 2편, 회고, 첫 기여, 블로그 이전.

## 7. 리스크

- 지금 와서 예전 환경의 버전을 기억하지 못할 수 있다. 그 글은 비워 둔다. 추측해 넣으면 "실행해 본 것만 기록합니다"와 어긋난다.
- 값이 일부 글에만 있으면 없는 글이 덜 검증돼 보일 수 있다. 문구로 메우지 않는다.

## 8. 결정 대기였던 것 (닫음)

**먼저 정할 것: 이 기능을 만들까.** 작성자 의견(2026-12-29, 확정 아님): "자세한 버전은 글에 필요할 때 적는 게 좋겠다." 그 뒤 발행한 `install-istio-ambient`(#204)·`troubleshoot-istio-ambient-cni-taint`(#206)는 본문에 환경·버전 표를 둔다. 기획 권장은 `dropped`([PRD-010](./010_site_review-2026-12.md) 3장). **2026-12-30 `dropped`로 닫았다.** 아래는 만들기로 했다면 물었을 질문이다.

1. 6장의 글마다 실제 환경 값은 무엇인가? Terraform state·커밋·메모로 확인할 수 있는 것만 알려 주세요.
2. 라벨은 `검증 환경`으로 할까? (다른 안: `테스트한 환경`)
3. 무엇까지 적을까: 주요 버전만(권장, 예: EKS·Karpenter·Cilium) / addon 빌드 번호까지
4. 위치를 도구 줄 아래(권장)로 시안을 만들면 되는가?
