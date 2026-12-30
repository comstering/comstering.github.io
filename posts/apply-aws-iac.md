---
title: "데린이의 AWS Cloud, IaC Terraform Cloud 구축기"
description: "Terraform 코드로 간편하게 AWS Cloud Infra를 구축하자."
date: "2025-07-01"
categories: [infra]
tags: [aws, terraform, iac]
---

## What is AWS?

AWS: Amazon Web Services

대표적인 Cloud Infra를 제공해주는 회사로 전세계에 서비스를 제공할 수 있는 Cloud Platform을 제공해준다.

## What is IaC?

IaC: Infra as Code

Infra 관리를 Code를 통해서 할 수 있게 해주는 기술이다.

IaC란 기술은 Cloud라는 기술이 없었다면 생길 수 없던 기술이다.

On-premises 환경에서 인프라 구축은 코드로 절대 할 수 없다.

직접 인터넷 선을 연결해야 되고 서버 장비도 들여야 되고 이러한 작업을 Code로 한다는 건 말이 안된다.

하지만 Cloud라는 개념이 생기면서 웹상에서 클릭 몇번으로 자신의 서버를 만들 수 있는 세상이 되면서 이러한 Cloud 환경에서의 리소스 관리를 어떻게 조금 더 효율적으로 관리할 것인가라는 요구사항이 생겼다.

이러한 Cloud Infra를 관리할 사람은 당연히 개발자이고 개발자에게 가장 친숙한 것은? 당연히 Code일 것이다.

심지어 Code로 관리하게 되면 git과 같은 형상관리/버전관리 툴을 이용해서 변경내용을 전부 기록으로 남길 수 있다.

### [Terraform](https://developer.hashicorp.com/terraform)

나는 그 중에서 대표적인 IaC 중 하나인 terraform을 사용하기로 했다.

Terraform은 [HashiCorp](https://www.hashicorp.com/ko)라는 회사에서 개발된 IaC 도구이다. HCL(HashiCorp configuration language)이라는 독자적 언어를 사용한다.

내가 Terraform을 선택한 몇 가지 이유들이다.

1. 커뮤니티가 되게 활발한 것
2. 독자적인 언어이지만 이해하기 쉬운 가독성 높은 언어인 것
3. 필요한 리소스 생성에 대한 레퍼런스를 쉽게 찾을 수 있는 것
4. (아마 가장 큰 이유) 최근 회사에서 도입을 진행하면서 사용했었던 것

뭐 이러한 이유로 인해서 나는 IaC로 Terraform을 사용하기로 했다.

### How to CI/CD

Terraform을 사용할 때 고민했던 것이 권한관리 및 CI/CD이다.

1. Terraform으로 IaC를 사용하려면 거의 최고 권한자인 Administrator에 준하는 권한이 필요하다.
   1. 생성, 삭제, 수정이 모든 AWS 리소스들에 대해서 가능해야 되기 때문이다.
2. 이러한 권한 그냥 아무 유저 혹은 아무 Role에게나 부여할 수 없다.
   1. 개인 프로젝트이긴 하지만, 혹시나 만약 내 정보가 탈취가 된다거나 나중에 협업을 진행하게 된다면 이 부분은 큰 문제로 작용될 것이다.

### Terraform Cloud

그래서 나는 Terraform에서 제공해주는 Terraform Cloud를 통해서 CI/CD를 구축했다.

#### Terraform Cloud 계정 생성

일단 Terraform Cloud는 HashiCorp 계정으로 바로 로그인을 할 수 있다. HashiCorp 계정은 GitHub을 통해 OAuth2 인증이 가능하다.

당연히 개발자들의 모든 연결고리가 되는 계정인 GitHub이 있기 때문에 바로 GitHub을 통해서 계정을 생성했다.

| Terraform Cloud login                                                                    | HashiCorp Login                                                               |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| ![HCP Terraform 로그인 화면: HCP 계정으로 계속하기 버튼과 사용자 이름·비밀번호 입력란](/images/posts/contents/apply-aws-iac/terraform-cloud-login.png) | ![HashiCorp Cloud Platform 로그인 화면: 이메일 입력란과 Sign in with GitHub 버튼](/images/posts/contents/apply-aws-iac/hashicorp-login.png) |

#### AWS IAM Role 생성 및 Terraform Cloud 연동

AWS의 리소스 생성과 사용에 대한 모든 관리는 AWS IAM을 통해 권한관리를 한다.

Terraform Cloud 역시 AWS의 리소스 생성을 하려면 AWS IAM을 사용해야 된다.

- AWS IAM OpenID Connect 생성
  ![AWS IAM의 Add Identity provider 화면: OpenID Connect를 선택하고 Provider URL과 Audience를 입력한 상태](/images/posts/contents/apply-aws-iac/aws-iam-terrafom-openid-connect.png)
- IAM Role 생성 및 Trust Relationship
  ![IAM Role의 Trust relationships 탭: Terraform Cloud의 OIDC provider를 신뢰하는 정책 JSON](/images/posts/contents/apply-aws-iac/aws-iam-role-terraform-tr.png)
- Terraform Cloud Workspace Variable 추가
  ![Terraform Cloud workspace의 Variables 화면: 환경 변수 TFC_AWS_PROVIDER_AUTH와 TFC_AWS_RUN_ROLE_ARN](/images/posts/contents/apply-aws-iac/terraform-cloud-variables.png)

#### Terraform Cloud VCS GitHub Repository 연결

위에서 말했듯이 Terraform은 Code를 통해서 Infra를 관리한다. 즉, 기본적으로 Code가 관리되어야 한다.

우리는 코드를 관리하는 가장 혁신적인 도구인 Git을 사용하고 있고 GitHub를 통해서 공유하고 관리할 수 있다.

Terraform은 GitHub를 사용해서 VCS를 진행할 수 있으며 IaC 코드가 관리되는 Repository를 연결해서 Code를 가져와서 provisioning 할 수 있다.

![Terraform Cloud의 Version Control 설정 화면: GitHub repository가 연결돼 있고 VCS trigger는 Branch-based](/images/posts/contents/apply-aws-iac/terraform-cloud-vcs.png)

#### Infra 구축

이제 연동 준비는 모두 끝났으니 간단하게 VPC와 subnet, 라우팅 테이블들을 만들어보자

- vpc

  ```hcl
  resource "aws_vpc" "main" {
    cidr_block = "10.0.0.0/16"

    enable_dns_hostnames = true
    enable_dns_support   = true

    tags = {
      Name = "my-vpc"
    }
  }
  ```

- subnet

  ```hcl
  data "aws_availability_zones" "available" {
    state = "available"
  }

  locals {
    az                 = data.aws_availability_zones.available.names
    public_subnet_cidr = ["10.0.0.0/26", "10.0.0.64/26", "10.0.0.128/26"]
  }

  resource "aws_subnet" "public" {
    vpc_id = aws_vpc.main.id
    count  = length(locals.public_subnet_cidr)

    cidr_block        = locals.public_subnet_cidr[count.index]
    availability_zone = local.az[count.index]

    map_public_ip_on_launch = true

    tags = {
      Name = "my-vpc-public-${format("%02s", count.index)}-${local.az[count.index]}"
    }
  }
  ```

- routing table

  ```hcl
  resource "aws_route_table" "public" {
    vpc_id = aws_vpc.main.id

    route {
      cidr_block = "0.0.0.0/0"
      gateway_id = aws_internet_gateway.igw.id
    }

    tags = {
      Name = "my-vpc-public-route-table"
    }
  }
  ```

## Result

작성한 Code를 push하면 Planning을 하고 위에서 설정한 Base Branch에 머지가 되면 Plan & Apply를 진행한다.

사진은 기존 terraform cloud로 vpc를 생성했던 이력이 없어서 다른 Planned 기록과 Applied 기록을 가져왔다.

### Planned

![Terraform Cloud의 Plan finished 화면: 새로 생성할 AWS 리소스 목록](/images/posts/contents/apply-aws-iac/terraform-plan.png)

### Applied

![Terraform Cloud의 Plan finished와 Apply finished 화면: IAM role policy attachment를 생성한 결과](/images/posts/contents/apply-aws-iac/terraform-apply.png)

### AWS Console Result

이제 정상적으로 AWS에 VPC가 생성되었는지 확인해보면 아래처럼 내가 설정한 형태로 Provisioning 되어 있는 것을 볼 수 있다.

![AWS VPC 콘솔의 Resource map: VPC의 Subnet, Route table, Network connection이 선으로 이어진 구조](/images/posts/contents/apply-aws-iac/aws-provision-result.png)

## Finished

AWS에 대해서는 이전 블로그에서 간단하게 설명했었다.

하지만 console을 통해서 일일이 관리하다보니 내가 언제 생성했었는지도 모르는 리소스가 계속 남아있고 또 어딘가에서 비용을 계속 잡아먹고 있지만 찾지 못하는 그런 리소스들이 하나둘 생기기 시작했다.

IaC라는 형태의 Cloud Infra 관리 방법을 알게 되면서 관리되지 않는 리소스는 없게 되었고 git commit 이력을 통해서 어떤 변경사항이 있었는지 모두 확인할 수 있게 되어 Cloud Infra 관리가 더 수월해졌다.

IaC라는 기술이 다른 형태로도 제공이 되는 도구도 있어서 조금 더 공부하고 적용해보려고 한다.
