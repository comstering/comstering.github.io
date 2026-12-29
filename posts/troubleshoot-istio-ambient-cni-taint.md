---
title: "Cilium과 Istio Ambient를 함께 쓸 때 새 노드의 네트워크가 끊기는 문제"
description: "data plane보다 먼저 뜨는 서비스 Pod를 startup taint로 막기"
date: "2026-12-29"
categories: [infra]
tags: [kubernetes, eks, istio, cilium, troubleshooting, taint, unmanaged-pod-watcher]
series: istio-on-eks
seriesOrder: 3
draft: false
---

Istio 1.26.2 ambient를 쓸 때, 새 노드에 올라간 서비스 Pod가 한동안 DB의 DNS 이름을 조회하지 못했다. 그 노드의 istio-cni와 ztunnel이 정상이 되기 전에 서비스 Pod가 스케줄된 것이 문제였다. Istio를 1.32로 올린 것만으로는 해결되지 않았고, 올린 뒤에 Istio의 startup taint를 걸고 나서는 재발하지 않았다. 설치 구성은 [2편](/posts/install-istio-ambient)에 있다.

## 환경

| 항목 | 버전/구성 |
|---|---|
| 증상을 겪은 Istio | 1.26.2 ambient, 1.32로 올린 뒤(startup taint 없음) |
| 해결한 구성 | 1.32 + startup taint |
| CNI | AWS VPC CNI + Cilium (chaining, kube-proxy 대체) |
| 글을 쓰는 시점 | EKS 1.36, Cilium 1.20.6 |

Cilium은 [이전 글](/posts/troubleshoot-cilium)에서 정리한 대로 `unmanagedPodWatcher`를 켜서, Cilium이 관리하지 않는 Pod를 cilium-operator가 다시 만들게 해 두었다.

```yaml title="cilium values.yaml (발췌)"
operator:
  unmanagedPodWatcher:
    restart: true
    intervalSeconds: 15
  extraArgs:
    - '--pod-restart-selector=app.kubernetes.io/name!=aws-node'
```

## 증상

새 노드에 올라간 서비스 Pod가 **DB의 DNS 이름을 조회하지 못해** 접속에 실패했다. 그 노드의 ztunnel 로그에는 istio-cni와 통신하지 못한다는 내용이 있었고, ztunnel은 Ready가 아니었다. 시간이 지나면 저절로 정상이 됐다.

<!-- TODO: ztunnel 로그 -->

| 구분 | 내용 |
|---|---|
| 발생 조건 | 새 노드가 뜰 때. 노드 증설이나 교체가 여기에 해당한다 |
| 영향 범위 | 새 노드에 스케줄된 mesh 안의 서비스 Pod. 이미 떠 있는 노드에서는 문제가 없었다 |
| 지속 시간 | istio-cni와 ztunnel이 다시 만들어져 Ready가 될 때까지 |

ambient에서는 istio-cni의 `ambient.dnsCapture`가 [기본으로 켜져 있어](https://github.com/istio/istio/blob/1.26.2/manifests/charts/istio-cni/values.yaml) mesh에 들어간 Pod의 DNS 요청도 ztunnel로 간다. 그래서 ztunnel이 정상이 아니면 앱에서는 DNS 조회 실패로 보인다.

## 원인 추적

직접 확인한 것은 ztunnel 로그, cilium-operator가 istio-cni와 ztunnel Pod를 다시 만드는 모습, 그리고 이미 떠 있는 노드에는 문제가 없다는 점이다. 아래의 순서는 이 관찰과 구성에서 추론한 것이다.

1. 새 노드가 생긴다.
2. cilium, istio-cni, ztunnel DaemonSet Pod가 거의 동시에 스케줄된다. istio-cni와 ztunnel chart의 기본 toleration은 모든 `NoSchedule` taint를 허용해서([ztunnel](https://github.com/istio/istio/blob/1.26.2/manifests/charts/ztunnel/templates/daemonset.yaml), [cni](https://github.com/istio/istio/blob/1.26.2/manifests/charts/istio-cni/templates/daemonset.yaml)), cilium taint가 있어도 뜬다.
3. 두 Pod는 기본 설정에서 `hostNetwork`를 쓰지 않는다. cilium agent가 준비되기 전에 뜨면 **Cilium이 관리하지 않는 Pod**가 된다.
4. cilium-operator가 이 Pod들을 다시 만들기 전에 cilium agent가 준비되고, `node.cilium.io/agent-not-ready` taint가 제거된다.
5. 서비스 Pod가 스케줄된다.
6. istio-cni와 ztunnel은 아직 Cilium 네트워크 밖에 있어 정상 동작하지 않고, 서비스 Pod의 네트워크도 동작하지 않는다.
7. cilium-operator가 istio-cni와 ztunnel Pod를 다시 만든 뒤에 정상이 된다.

```mermaid
flowchart TB
  accTitle: 새 노드에서 네트워크가 끊기는 순서
  accDescr: istio-cni와 ztunnel이 cilium agent보다 먼저 떠 Cilium이 관리하지 않는 Pod가 되고, cilium taint가 풀려 서비스 Pod가 스케줄된 뒤, cilium-operator가 두 Pod를 다시 만들 때까지 서비스 네트워크가 동작하지 않는다.
  A[새 노드 생성] --> B["istio-cni, ztunnel이<br/>cilium agent보다 먼저 기동"]
  B --> C["cilium agent 준비<br/>cilium taint 제거"]
  C --> D["서비스 Pod 스케줄<br/>네트워크 동작 안 함"]
  D --> E["cilium-operator가<br/>istio-cni, ztunnel 재생성"]
  E --> F[정상 동작]
```

`node.cilium.io/agent-not-ready` taint는 [cilium agent가 노드를 준비하면 제거된다](https://docs.cilium.io/en/v1.20/installation/taints/). istio-cni와 ztunnel이 준비됐는지는 알려 주지 않는다.

ztunnel과 istio-cni는 노드의 [Unix domain socket으로 통신한다](https://istio.io/latest/docs/ambient/architecture/traffic-redirection/). Cilium 밖에 있는 istio-cni가 API server에 접근하지 못해 ztunnel과의 연결까지 안 된 것으로 추정한다. Cilium이 kube-proxy를 대체하는 클러스터라, Cilium이 관리하지 않는 Pod는 ClusterIP에 접근하기 어렵기 때문이다.

## 대응: 버전 업그레이드 후 startup taint

Istio를 1.32로 올리는 것만으로는 해결되지 않았다. 올린 뒤에도 startup taint를 걸기 전에는 증상이 났다. 버전을 올린 다음 startup taint를 거는 것이 해결 방법이었다.

### 1. 버전 업그레이드: ztunnel까지 확인하는 controller

controller가 ztunnel까지 확인하게 하려면 버전을 올려야 했다. 1.26.2에서는 startup taint를 건 적이 없어서, 아래 1.26.2의 동작은 chart와 controller 코드를 읽어 확인한 것이다.

untaint controller는 [Istio 1.22](https://istio.io/latest/news/releases/1.22.x/announcing-1.22/change-notes/)부터 있었다. 하지만 1.26.2의 [controller 코드](https://github.com/istio/istio/blob/1.26.2/pilot/pkg/controllers/untaint/nodeuntainter.go)는 istio-cni Pod가 Ready인지만 보고 taint를 뗀다. ztunnel은 확인하지 않으므로, ztunnel이 정상이 아닌 노드에도 서비스 Pod가 올라갈 수 있다.

ztunnel까지 확인하는 동작은 [1.32.0의 변경 사항](https://istio.io/latest/news/releases/1.32.x/announcing-1.32/change-notes/)에 버그 수정으로 올라 있다.

> Fixed the ambient node-untaint controller removing the `cni.istio.io/not-ready` taint when only `istio-cni` was ready. It now also waits for ztunnel to be ready on the node, so pods are not scheduled onto a node whose ztunnel is still wedged.

| 버전 | taint를 떼는 조건 |
|---|---|
| 1.26.2 | istio-cni Ready |
| 1.31.3 이상의 1.31 | 기본은 istio-cni Ready, 설정하면 ztunnel까지 |
| 1.32.0 이상 | ambient에서 기본으로 둘 다 Ready |

환경 변수 `PILOT_NODE_UNTAINT_CHECK_ZTUNNEL`로 [1.31.3 이상에서는 켜고](https://istio.io/latest/news/releases/1.31.x/announcing-1.31.3/), 1.32에서는 `false`로 끌 수 있다.

> [!NOTE]
> 1.26.2의 [istiod chart template](https://github.com/istio/istio/blob/1.26.2/manifests/charts/istio-control/istio-discovery/templates/deployment.yaml)에서는 `taint.enabled`로 controller 환경 변수(`PILOT_ENABLE_NODE_UNTAINT_CONTROLLERS`)를 설정하는 부분을 찾지 못했다. 이전 버전에서 쓰려면 먼저 확인해야 한다.

### 2. startup taint

문제는 새 노드가 뜰 때 생겼다. 그래서 istio-cni와 ztunnel이 준비될 때까지만 서비스 Pod를 막으면 된다. 노드를 만들 때 `cni.istio.io/not-ready` taint를 붙이고, istiod의 node untaint controller가 준비를 확인한 뒤 떼게 한다.

[2편의 istiod values](/posts/install-istio-ambient#istiod)에 아래를 더한다. 1.32.2에서는 `taint.enabled: true`면 [chart가 controller를 켜는 환경 변수를 함께 설정한다](https://github.com/istio/istio/blob/1.32.2/manifests/charts/istio-control/istio-discovery/templates/deployment.yaml).

```yaml title="istiod-values.yaml (추가)"
taint:
  enabled: true
```

taint는 Karpenter NodePool의 `startupTaints`와 관리형 노드 그룹의 taint 설정, 둘 다에 걸었다.

```yaml title="nodepool.yaml (발췌)"
startupTaints:
  - key: cni.istio.io/not-ready
    value: "true"
    effect: NoSchedule
```

cilium taint가 풀려도 istio taint가 남아 있으면 서비스 Pod는 스케줄되지 않는다. cilium-operator가 istio-cni와 ztunnel을 다시 만드는 과정은 그대로 일어난다. 달라지는 것은 그동안 서비스 Pod가 그 노드에 올라가지 않는다는 점이다.

> [!NOTE]
> 이 방식은 Cilium 밖의 istio-cni와 ztunnel이 Ready가 되지 못한다는 조건에 기댄다. controller는 Ready만 보고, Cilium이 관리하는 Pod인지는 보지 않는다. kube-proxy가 남아 있는 클러스터라면 Ready가 된 뒤에 다시 만들어질 수 있으므로 istio-cni와 ztunnel의 toleration을 좁히는 것도 검토해야 한다. 구성에서 추론한 것이고 재현해 보지는 않았다.

### 적용할 때 주의

> [!WARNING]
> **istiod 설정을 먼저 반영한 뒤 taint를 붙인다.** 거꾸로 하면 taint를 떼 줄 controller가 없다.

cilium-operator와 CoreDNS는 istio와 상관없이 떠야 해서, 두 컴포넌트에 `cni.istio.io/not-ready` toleration을 직접 추가했다. istiod의 toleration은 chart가 넣어 준다.

cilium values의 `operator.tolerations`는 적는 목록이 chart 기본값을 덮어쓴다. 그래서 기본 항목도 모두 적고 아래 항목을 더했다.

```yaml title="cilium values.yaml (발췌)"
operator:
  tolerations:
    # 기본 항목 중략
    - key: cni.istio.io/not-ready
      operator: Exists
```

- cilium-operator가 뜨지 못하면 관리되지 않는 Pod를 다시 만들 수 없다.
- **모든 노드에 taint가 붙어도** 풀릴 수 있어야 한다. toleration이 없으면 서로를 기다리며 멈춘다.
  - ztunnel은 istiod를 DNS로 찾는다 → CoreDNS가 떠야 한다
  - CoreDNS가 뜨려면 cilium taint가 풀려야 한다 → cilium-operator가 떠야 한다

## 결과

1.32로 올리고 startup taint를 건 뒤에는 같은 증상이 재발하지 않았다.

## 참고

- [채널톡: istio-cni가 준비되지 않은 노드에 Pod가 스케줄링 될 때](https://docs.channel.io/tech-blog/ko/articles/ambient-mode-troubleshooting-2-1f761f31)
- [istio PR #61490: gate node untaint on ztunnel readiness](https://github.com/istio/istio/pull/61490)
- [Cilium: taints](https://docs.cilium.io/en/v1.20/installation/taints/)
