---
title: "Service Mesh와 Istio 알아보기"
description: "sidecar와 ambient, 두 가지 data plane 비교"
date: "2026-12-28"
categories: [infra]
tags: [kubernetes, istio, service-mesh]
series: istio-on-eks
seriesOrder: 1
draft: false
---

## Service Mesh

Kubernetes에서 `Service`는 요청을 어느 Pod로 보낼지까지만 해결한다. 그 요청이 **안전한지, 실패하면 어떻게 할지, 어디에서 느려지는지**는 다루지 않는다.

서비스가 2~3개일 때는 문제가 되지 않는다. 서비스가 늘어나면 같은 고민이 모든 서비스에서 반복된다.

### 애플리케이션에서 직접 해결한다면

`order` 서비스가 `payment` 서비스를 호출하는 상황을 생각해 보자.

| 필요한 것   | 애플리케이션이 해야 하는 일                    |
| ----------- | ---------------------------------------------- |
| 통신 암호화 | 인증서 발급, 배포, 교체를 처리하고 TLS 설정    |
| 호출자 확인 | 토큰이나 인증서를 검사해 `order`가 맞는지 확인 |
| 장애 대응   | timeout, retry, circuit breaker 구현           |
| 점진적 배포 | 새 버전으로 일부 요청만 보내는 로직            |
| 관측        | 메트릭과 trace 수집 코드 추가                  |

언어와 프레임워크마다 구현이 달라지고, 정책 하나를 바꾸려면 모든 서비스를 다시 배포해야 한다.

### 프록시로 옮긴다면

Service Mesh는 이 일을 애플리케이션 밖의 **프록시 계층**으로 옮긴다. 애플리케이션은 평소처럼 `payment`를 호출하고, 중간의 프록시가 트래픽을 가로채 처리한다.

```mermaid
flowchart TB
  accTitle: 서비스 메시의 control plane과 data plane
  accDescr: control plane이 서비스 목록, 라우팅 규칙, 정책, 인증서를 data plane의 각 프록시에 배포하고, order의 요청은 두 프록시 사이를 mTLS로 지나 payment에 도착한다.
  CP["control plane<br/>서비스 목록, 라우팅 규칙<br/>정책, 인증서"]
  subgraph DP["data plane"]
    direction LR
    O[order] --> P1[프록시]
    P1 <== mTLS ==> P2[프록시]
    P2 --> Pay[payment]
  end
  CP -. 설정 배포 .-> DP
```

- **data plane**: 실제 요청이 지나가는 프록시. 암호화, 라우팅, 정책 적용, 측정을 한다
- **control plane**: 프록시에 설정과 인증서를 내려준다. 요청이 직접 지나가지는 않는다

### Service Mesh가 주는 것

**보안**

- 서비스 사이를 mTLS로 암호화한다
- IP가 아니라 **서비스의 신원**(Kubernetes ServiceAccount)으로 호출자를 확인한다. Pod IP는 계속 바뀌지만 신원은 그대로다
- "`order`만 `payment`를 호출할 수 있다" 같은 인가 정책을 건다

**트래픽 제어**

- 요청 비율로 나누는 canary 배포
- header나 path에 따른 라우팅
- timeout, retry, fault injection

**관측**

- 코드를 고치지 않고 서비스 간 요청 수, 에러율, 지연 시간을 수집한다
- 서비스 호출 관계를 그래프로 볼 수 있다

### 대가

공짜는 아니다. 프록시가 CPU와 메모리를 쓰고, 요청 경로에 단계가 늘어난다. control plane과 프록시를 운영하고 업그레이드해야 하며, 장애를 볼 때 확인할 곳도 늘어난다. 그래서 **프록시를 어디에 두느냐**가 중요하다. Istio의 두 가지 방식이 갈리는 지점이다.

## [Istio](https://istio.io/latest/docs/)

Istio는 Service Mesh 오픈소스 중 하나다. control plane은 `istiod` 하나이고, 서비스 목록과 설정을 프록시에 배포하며 인증서를 발급하는 CA 역할도 한다. 인증서는 수명이 짧고 ServiceAccount 신원(SPIFFE)을 담는다.

data plane은 **sidecar**와 **ambient** 두 가지 방식이 있다.

## Sidecar 방식: Pod마다 프록시

sidecar는 직접 운영하지 않았다. 내 EKS에는 바로 ambient를 적용했다. 이 글의 sidecar 설명과 비교는 Istio 공식 문서를 기준으로 한다.

Pod 안에 Envoy 컨테이너를 하나 더 넣는다. namespace에 `istio-injection=enabled` label을 붙이면, Pod가 만들어질 때 webhook이 프록시를 주입한다.

![Istio sidecar 구조: 서비스마다 붙은 프록시와 istiod](/images/posts/contents/introduce-istio/istio-sidecar-architecture.png)
_출처: [Istio 문서](https://istio.io/latest/docs/ops/deployment/architecture/)_

```mermaid
flowchart LR
  accTitle: sidecar 모드의 요청 경로
  accDescr: order Pod의 app이 같은 Pod의 Envoy(15001 outbound)로 요청을 보내면, mTLS로 payment Pod의 Envoy(15006 inbound)에 전달되고 app으로 넘어간다.
  subgraph OP["order Pod"]
    A1[app] --> E1["Envoy<br/>15001 outbound"]
  end
  subgraph PP["payment Pod"]
    E2["Envoy<br/>15006 inbound"] --> A2[app]
  end
  E1 == mTLS ==> E2
```

Pod 네트워크의 iptables 규칙이 앱의 트래픽을 같은 Pod의 Envoy로 돌린다. 요청은 **출발지 Envoy와 목적지 Envoy를 모두 거치고**, 두 곳에서 HTTP를 해석한다.

**장점**

- 모든 Pod에서 L4와 L7 기능을 다 쓸 수 있다
- 프록시가 Pod 단위라 장애 영향이 그 Pod에 머문다
- 오래 사용된 방식이라 자료가 많고 지원 범위가 넓다(VM 포함)

**단점**

- Pod 수만큼 Envoy가 늘어난다. Pod마다 최대 사용량을 고려해 자원을 잡아야 한다
- mesh에 넣거나 프록시를 업그레이드하려면 **Pod를 다시 띄워야** 한다
- native sidecar를 쓰지 않으면 `Job`이 끝나지 않거나, 앱이 프록시보다 먼저 떠서 실패하는 문제를 신경 써야 한다. [Istio 1.27부터는 native sidecar가 기본값이다](https://istio.io/latest/news/releases/1.27.x/announcing-1.27/change-notes/)
- mTLS만 필요해도 L7 프록시 전체를 올려야 한다

## Ambient 방식: L4와 L7을 분리

sidecar를 없애고, data plane을 **두 계층**으로 나눴다.

| 계층                | 구성             | 배치                    | 하는 일                                          |
| ------------------- | ---------------- | ----------------------- | ------------------------------------------------ |
| L4 (secure overlay) | ztunnel          | 노드마다 1개(DaemonSet) | mTLS, 신원 인증, L4 인가, TCP 메트릭             |
| L7                  | waypoint (Envoy) | 필요한 곳에만 배포      | HTTP 라우팅, canary, retry, L7 인가, HTTP 메트릭 |

모든 workload는 L4 계층을 쓰고, L7 기능이 필요한 곳에만 waypoint를 더한다.

mesh에 넣는 것은 label 하나다. Pod를 다시 띄우지 않는다.

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: my-app
  labels:
    istio.io/dataplane-mode: ambient
```

### 트래픽은 어떻게 ztunnel로 가나

Pod에 프록시가 없는데 어떻게 가로챌까? 노드의 `istio-cni`와 `ztunnel`이 함께 처리한다.

1. ambient namespace에 Pod가 생기면 `istio-cni`가 알아챈다
2. `istio-cni`가 **Pod의 network namespace 안에** iptables 규칙을 넣는다
3. 그 network namespace를 ztunnel에 넘긴다
4. ztunnel 프로세스는 노드에 하나지만, **Pod의 network namespace 안에 listen socket을 연다**

![Pod가 ambient mesh에 들어가는 순서](/images/posts/contents/introduce-istio/pod-added-to-ambient.png)
_출처: [Istio 문서](https://istio.io/latest/docs/ambient/architecture/traffic-redirection/)_

| 포트  | 용도                                 |
| ----- | ------------------------------------ |
| 15001 | 앱이 내보내는 트래픽을 받는다        |
| 15006 | 들어오는 평문 트래픽을 받는다        |
| 15008 | 들어오는 HBONE(mTLS) 트래픽을 받는다 |

앱 입장에서는 평소처럼 통신하지만, 트래픽은 Pod를 떠나기 전에 ztunnel로 넘어간다. 기존 CNI를 교체하지 않고 그 뒤에 연결해 동작한다.

### HBONE

ambient의 프록시끼리는 **HBONE**(HTTP-Based Overlay Network Environment)으로 통신한다. 새 프로토콜이 아니라 세 가지 표준을 조합한 것이다.

- **mTLS**: 암호화와 상호 인증
- **HTTP/2**: 연결 하나에 여러 stream을 함께 보낸다
- **HTTP CONNECT**: TCP 연결을 터널로 감싼다

목적지 Pod의 15008 포트로 연결한다. 그래서 CNI의 NetworkPolicy에서는 앱 포트가 아니라 15008 트래픽으로 보이므로 이 포트를 허용해야 한다.

![HBONE 패킷 구조](/images/posts/contents/introduce-istio/hbone-packet.png)
_출처: [Istio 문서](https://istio.io/latest/docs/ambient/architecture/hbone/)_

### ztunnel의 신원

ztunnel은 노드에 하나지만 인증서를 섞어 쓰지 않는다. 노드에 있는 **workload의 ServiceAccount마다 인증서를 따로** 받고, 통신할 때는 ztunnel 자신이 아니라 그 workload의 신원을 쓴다. CA는 그 노드에 없는 workload의 인증서는 내주지 않는다.

![ztunnel이 istiod에서 설정과 인증서를 받는 흐름](/images/posts/contents/introduce-istio/ztunnel-architecture.png)
_출처: [Istio 문서](https://istio.io/latest/docs/ambient/architecture/control-plane/)_

### waypoint가 없을 때

```mermaid
flowchart LR
  accTitle: ambient 모드의 L4 요청 경로
  accDescr: order의 요청은 노드 A의 ztunnel에서 HBONE으로 노드 B의 ztunnel에 전달되고, 그곳에서 L4 인가 정책을 적용한 뒤 payment에 도착한다.
  O[order] --> ZA["ztunnel<br/>노드 A"]
  ZA == HBONE ==> ZB["ztunnel<br/>노드 B<br/>L4 인가 정책"]
  ZB --> Pay[payment]
```

ztunnel은 HTTP 내용을 해석하지 않는다. 같은 노드 안의 통신도 ztunnel을 거치므로 정책과 메트릭이 똑같이 적용된다.

### waypoint가 있을 때

> [!NOTE]
> 내 클러스터에는 아직 waypoint를 두지 않았고, 외부 트래픽을 받는 Istio ingress gateway만 쓴다. 이 절의 흐름과 manifest는 직접 적용한 것이 아니라 공식 문서를 기준으로 정리한 것이다.

```mermaid
flowchart LR
  accTitle: waypoint를 거치는 ambient 모드의 요청 경로
  accDescr: order의 요청은 ztunnel에서 HBONE으로 waypoint에 전달되어 L7 정책과 라우팅을 거친 뒤, 다시 HBONE으로 ztunnel을 지나 payment에 도착한다.
  O[order] --> Z1[ztunnel]
  Z1 == HBONE ==> W["waypoint<br/>L7 정책, 라우팅"]
  W == HBONE ==> Z2[ztunnel]
  Z2 --> Pay[payment]
```

waypoint는 일반 Deployment처럼 뜨는 Envoy라서 어느 노드에 있어도 된다. L7 처리는 목적지 쪽 waypoint **한 번**이다. sidecar의 양쪽 두 번과 다른 점이다. waypoint는 [기본적으로 Service 주소로 가는 트래픽만 처리한다](https://istio.io/latest/docs/ambient/usage/waypoint/). Pod IP를 직접 호출하면 waypoint를 거치지 않는다.

waypoint는 Gateway API의 `Gateway`로 만들고, `istio.io/use-waypoint` label로 사용할 대상을 지정한다. Gateway API CRD가 먼저 설치돼 있어야 한다.

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: my-app
  labels:
    istio.io/dataplane-mode: ambient
    istio.io/use-waypoint: waypoint
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: waypoint
  namespace: my-app
spec:
  gatewayClassName: istio-waypoint
  listeners:
    - name: mesh
      port: 15008
      protocol: HBONE
```

## Sidecar와 Ambient 비교

Istio 1.32.2 기준이다.

| 항목               | Sidecar                | Ambient                                                |
| ------------------ | ---------------------- | ------------------------------------------------------ |
| 프록시 위치        | 모든 Pod 안            | 노드마다 ztunnel + 필요한 곳에 waypoint                |
| mesh에 넣기        | label + **Pod 재시작** | label만                                                |
| mTLS, L4 인가      | 가능                   | ztunnel만으로 가능                                     |
| L7 라우팅, L7 인가 | 가능                   | **waypoint 필요**                                      |
| L7 처리 횟수       | 출발지와 목적지 2번    | waypoint 1번                                           |
| 자원               | Pod 수에 비례          | ztunnel은 노드 수, waypoint는 부하에 비례              |
| 프록시 업그레이드  | 앱 Pod 재시작          | 앱 Pod는 그대로                                        |
| 인증서를 가진 곳   | 각 Pod                 | 노드의 ztunnel                                         |
| 장애 영향 범위     | 해당 Pod               | ztunnel은 **노드 전체**, waypoint는 그것을 쓰는 서비스 |
| `EnvoyFilter`      | 지원                   | waypoint에는 지원하지 않음                             |

정리하면 sidecar는 **Pod마다 완전한 프록시**를 두는 방식이고, ambient는 **공통으로 필요한 L4는 노드에서 처리하고 L7은 필요할 때만 쓰는** 방식이다.

## 왜 Ambient를 골랐나

가장 크게 본 것은 **서비스 Pod를 건드리지 않는 것**이었다.

**mesh에 넣기 쉽다.** sidecar는 namespace에 label을 붙인 뒤 Pod를 다시 만들어야 프록시가 들어간다. 서비스를 하나씩 재시작해야 하고, 그만큼 도입할 때 조심할 것이 늘어난다. ambient는 `istio.io/dataplane-mode: ambient` label만 붙이면 떠 있는 Pod가 그대로 mesh에 들어간다.

**자원 요청이 줄어드는 구조다.** sidecar는 모든 Pod에 Envoy가 하나씩 붙어서 Pod 수만큼 CPU와 메모리를 더 요청한다. 노드가 작을수록 부담이 크다. ambient는 노드마다 ztunnel 하나를 두고, L7 기능이 필요한 곳에만 waypoint를 추가한다. 내 클러스터에는 아직 waypoint가 없다.

**업그레이드할 때 서비스 Pod를 재시작하지 않는다.** sidecar의 프록시 버전을 올리려면 mesh에 있는 모든 서비스 Pod를 다시 만들어야 한다. ambient는 istiod, istio-cni, ztunnel과 Gateway 프록시를 올리면 된다. 서비스를 만드는 쪽에서 mesh 업그레이드를 신경 쓸 일이 줄어든다.

공짜는 아니다. ztunnel은 노드 전체의 트래픽을 맡기 때문에, 장애가 나면 영향이 그 노드의 모든 Pod에 간다. [ztunnel을 in-place로 업그레이드하면](https://istio.io/latest/docs/ambient/upgrade/helm/) 그 노드의 ambient 트래픽 전체가 잠깐 끊기고, 오래 유지되는 연결은 영향을 받을 수 있다.

## Gateway API

Istio는 `Gateway`, `HTTPRoute` 같은 Kubernetes Gateway API를 지원한다. 외부에서 들어오는 트래픽은 Istio ingress `Gateway`로 받고, 서비스별 라우팅은 `HTTPRoute`로 정의했다.

## 다음 글

[다음 글](/posts/install-istio-ambient)에서는 EKS에 Istio ambient를 Helm으로 설치하는 과정과 values를 정리한다.

## 참고

- [What is Istio?](https://istio.io/latest/docs/overview/what-is-istio/)
- [Sidecar or ambient?](https://istio.io/latest/docs/overview/dataplane-modes/)
- [Ambient data plane](https://istio.io/latest/docs/ambient/architecture/data-plane/)
- [Ztunnel traffic redirection](https://istio.io/latest/docs/ambient/architecture/traffic-redirection/)
- [HBONE](https://istio.io/latest/docs/ambient/architecture/hbone/)
