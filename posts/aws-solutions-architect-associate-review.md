---
title: "AWS Certified Solutions Architect – Associate 자격증 취득 후기"
description: "SAA 시험으로 AWS 지식을 점검하고 결과를 정리한다"
date: "2026-12-05"
categories: [infra]
tags: [aws, solutions-architect, associate, certification]
---

AWS를 5년 넘게 썼고, 문제은행으로 이틀(실제 공부 4시간 미만) 준비해서 SAA에 한 번에 합격했다. 이 글은 실무 경험이 있는 사람에게 SAA가 어느 정도 난이도인지, 그리고 어디서 공부가 필요했는지를 정리한 후기다.

## 왜 SAA인가

AWS를 사용한 지 5년이 넘었고 DevOps로 일한 지도 2년 반이 넘었다. 매일 쓰는 서비스는 익숙하지만, 쓰지 않는 서비스까지 포함해 AWS를 전체적으로 아는지는 스스로 점검해 본 적이 없었다.

[AWS Certification](https://aws.amazon.com/ko/certification/)을 보면 자격증 종류가 정말 많다.

![AWS 자격증 페이지의 Associate 자격증 목록: Solutions Architect 등의 자격증 배지](/images/posts/contents/aws-solutions-architect-associate-review/aws-certification-list.png)

그중 Solutions Architect Associate(SAA)는 회사의 요구사항에 맞춰 적절한 아키텍처와 AWS 서비스를 고를 수 있는지를 검증한다. 특정 서비스 하나가 아니라 AWS 전반을 묻기 때문에, 지식 점검이라는 목적에 가장 잘 맞았다.

### 응시 비용

응시료는 $150이다. 외국 자격증은 왜 이렇게 비싼지 모르겠다. 다행히 회사가 AWS 파트너라서 50% 할인 바우처를 지원해 줬고, $75에 응시했다. 그래도 결제 기준으로 한화 10만원이 조금 넘어서 아까운 마음은 어쩔 수 없었다.

## 시험 개요

- 문제 형식: 객관식만 출제된다. 정답이 하나인 문제와 여러 개인 문제가 섞여 있다.
- 시험 시간: 140분
- 언어: 한국어를 선택할 수 있다. 영어가 부담스러운 나에게는 큰 장점이었다.

## 준비 과정

얼마나 공부해야 하는지 이것저것 찾아봤지만, 5년 동안 AWS를 써 온 상태라면 새로 개념을 공부하기보다 문제 유형에 익숙해지는 편이 효율적이라고 판단했다.

이틀 동안 아래 순서로 준비했고, 공부 시간은 합쳐서 4시간이 되지 않는다.

1. 인프런 SAA 강의 하나를 빠르게 정독했다.
2. 강의에서 제공하는 문제은행을 풀었다.
3. [awsquiz.org](https://www.awsquiz.org/)에서 100문제 정도를 추가로 풀고 시험장에 갔다.

문제은행을 풀면서 구분이 된 것은 두 가지다.

- **운영하며 다뤄 본 영역**(IAM, VPC, EKS 등): 문제를 풀 때 실제 운영 경험을 떠올려 판단했다.
- **써 본 적 없는 세부 옵션**: S3 Standard, S3 Standard-IA, S3 Glacier Deep Archive 같은 스토리지 클래스는 직접 고를 일이 거의 없었다. 이런 부분은 문제은행에서 틀리거나 헷갈린 문제를 찾아보며 채웠다.

## 시험 진행

### 일정 예약

[AWS Certification SAA](https://aws.amazon.com/ko/certification/certified-solutions-architect-associate) 페이지에서 시험 예약을 시작한다.

![AWS Certified Solutions Architect - Associate 소개 페이지와 시험 일정 예약 버튼](/images/posts/contents/aws-solutions-architect-associate-review/aws-saa-certificate-page.png)

AWS Training Center 로그인 화면이 나오고, 로그인한 뒤 검색창에 solutions를 입력하면 SAA 시험을 찾을 수 있다.

![AWS Training and Certification의 로그인 또는 계정 생성 화면](/images/posts/contents/aws-solutions-architect-associate-review/aws-training-center-login.png)

응시 방식은 세 가지다.

- 센터 방문 오프라인 시험
- 응시자 컴퓨터로 보는 온라인 시험
- 추가 private access

![SAA-C03 응시 방식 선택 화면: 시험 센터 방문, OnVUE 온라인, Private Access Code](/images/posts/contents/aws-solutions-architect-associate-review/exam-schedule-2.png)

온라인은 간편하지만 독립된 공간이 필요하고 노트북 원격 제어를 허용하는 등 챙길 것이 많아서, 센터에 가서 보기로 했다. 응시 가능한 센터는 많았다. 강남에서만 6곳이 넘게 보였다.

시험 언어는 한국어로 선택할 수 있었다.

![SAA-C03 시험 언어 선택 화면: Korean이 선택돼 있다](/images/posts/contents/aws-solutions-architect-associate-review/exam-schedule-3.png)

### 준비물

- 신분증 2장: 주민등록증, 운전면허증, 여권 중 2개, 또는 1개와 본인 명의 신용카드

### 시험 난이도

문제 난이도는 어렵지 않았다. 다만 직접 써 보지 않은 세부 옵션을 묻는 문제가 꽤 있었다. 스토리지 클래스 같은 부분인데, 문제은행을 풀면서 미리 봐 둔 내용이라 맥락만 파악하면 바로 풀 수 있었다. 나머지는 실제로 운영에 적용한 경험을 바탕으로 풀었다.

고민한 문제가 조금 있었지만 140분 중 45분을 남기고 시험장을 나왔다.

## 결과

오전에 시험을 마치자마자 응시 완료 메일이 왔고, 결과는 24시간 안에 나온다고 해서 회사에 출근해 일했다. 퇴근 후 저녁 9시 30분쯤 메일이 왔고 합격이었다.

![Credly의 AWS Certified Solutions Architect - Associate 배지 화면: 발급일과 만료일이 함께 표시돼 있다](/images/posts/contents/aws-solutions-architect-associate-review/credly.png)

푸는 동안은 간당간당하다는 느낌이었는데 한 번에 합격해서 기분이 좋았다. 5년 넘게 AWS를 쓰고 DevOps로 관리해 왔는데 떨어지면 곤란하겠다는 생각도 있었다.

## 정리

- **경력자에게 SAA는 새로 배우는 시험이 아니라 점검하는 시험이다.** 운영하며 쓴 영역은 경험으로 풀 수 있었고, 공부가 필요했던 곳은 직접 써 보지 않은 서비스의 세부 옵션이었다.
- **준비 기간은 짧아도 되지만 강의 정독과 문제 풀이는 필요하다.** 경력이 있어도 안 써 본 영역에서 점수가 갈린다.
- **한국어로 응시할 수 있고 센터도 많다.** 영어와 원격 감독이 부담이라면 센터 응시를 추천한다.
- **비용이 가장 큰 부담이다.** 회사 바우처 같은 지원이 있다면 활용하는 편이 좋다.

외국 자격증에는 만료 기간이 있다는 점이 아쉽다. 그래도 앞으로 Cloud 생태계 자격증을 하나씩 취득하며 내가 가진 지식을 점검해 나갈 생각이다.
