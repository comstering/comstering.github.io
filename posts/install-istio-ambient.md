---
title: "EKS에 Istio Ambient 설치하기 (with Cilium, helmfile)"
description: "Cilium CNI를 그대로 두고 ambient 올리기"
date: "2026-12-29"
categories: [infra]
tags: [kubernetes, eks, istio, service-mesh, cilium, helm]
series: istio-on-eks
seriesOrder: 2
draft: false
---

[앞 글](/posts/introduce-istio)에서 서비스 Pod를 건드리지 않는 ambient를 골랐다. 내 EKS는 AWS VPC CNI와 Cilium을 chaining해 쓰고 있어서, CNI를 교체하지 않고 그 위에 Istio를 올려야 했다. 이 글은 Istio와 함께 쓰기 위한 Cilium 설정, Istio chart의 values, 외부 트래픽을 받는 Gateway를 순서대로 정리한다.

처음에는 1.23.2로 설치했고, 1.30.0까지는 helmfile을 썼다. 여러 Helm chart를 한 번에 배포하고 순서를 지킬 수 있어서였다. 1.30.0에서 Argo CD ApplicationSet으로 바꿨으며, 이 글의 values와 manifest는 1.32.2 기준이다.

## 환경과 구성

| 항목 | 버전/구성 |
|---|---|
| EKS | 1.36, arm64 |
| 노드 OS | Bottlerocket |
| CNI | AWS VPC CNI + Cilium 1.20.6 (chaining, kube-proxy 대체) |
| Istio | 1.32.2 ambient |
| Gateway API | v1.7.1 (experimental channel) |

계정 ID, SG, 인증서 ARN, 도메인은 `<...>`나 `example.com`으로 바꿔 적었다.

외부 요청은 NLB와 Istio Gateway를 거쳐 앱에 도착한다. TLS는 NLB에서 종료한다. Gateway까지 TLS를 가져갈 필요는 없다고 판단했고, 클러스터 내부 통신은 mTLS로 따로 암호화하기 때문이다.

```mermaid
flowchart TB
  accTitle: 외부 요청이 앱에 도착하는 경로
  accDescr: 클라이언트의 HTTPS 요청은 NLB에서 TLS가 종료되고, NLB에서 Istio Gateway까지는 평문으로, Gateway에서 mesh 안의 앱까지는 mTLS인 HBONE으로 전달된다.
  C[클라이언트] -- HTTPS --> N["NLB<br/>TLS 종료"]
  N -- 평문 --> G[Istio Gateway]
  G == "mTLS (HBONE)" ==> A[앱]
```

> [!NOTE]
> 전 구간이 암호화되는 것은 아니다. NLB에서 Gateway까지는 평문이고, mTLS는 Gateway에서 mesh 안의 workload로 가는 구간에 적용된다.

## 먼저 Cilium을 맞춘다

CNI를 교체하지 않고 chaining을 유지했다. 아래는 지금 Cilium values에서 관련된 부분이다. 대부분은 원래 쓰던 설정이고, Istio 때문에 바꾼 것은 일부다.

```yaml title="cilium values.yaml"
cni:
  chainingMode: aws-cni    # VPC CNI와 chaining (원래 구성)
  exclusive: false         # aws-node DaemonSet도 계속 실행되도록
socketLB:
  enabled: true            # eBPF 소켓 LB (원래 기능)
  hostNamespaceOnly: true  # istio 통합
  tracing: true            # 디버깅
envoy:
  enabled: false           # Istio 통합을 위해 끔
kubeProxyReplacement: true
bpf: { masquerade: true }
ipMasqAgent: { enabled: true, config: { nonMasqueradeCIDRs: ["<VPC CIDR>"] } }
policyAuditMode: true      # 정책 위반을 drop하지 않고 AUDIT으로 기록만
```

[Cilium의 Istio 연동 문서](https://docs.cilium.io/en/v1.20/network/servicemesh/istio/)는 두 가지 구성을 안내한다.

| 구성 | Cilium 설정 | 특징 |
|---|---|---|
| kube-proxy 유지 (권장) | `kubeProxyReplacement: false` (기본값) | ClusterIP 라우팅은 kube-proxy가 맡는다. 방해가 가장 적다 |
| kube-proxy 제거 | `kubeProxyReplacement: true`, `socketLB.hostNamespaceOnly: true`, `cni.exclusive: false` | kube-proxy를 없앨 수 있지만 세 설정이 모두 필요하다 |

내 클러스터는 Istio를 올리기 전부터 Cilium이 kube-proxy를 대체하고 있었다. 굳이 되돌릴 이유가 없어 두 번째 구성을 그대로 썼다. 여기에 더해 Istio 때문에 바꾼 것은 두 가지다.

- `socketLB.hostNamespaceOnly: true`: `kubeProxyReplacement`를 켜면 Pod 안에서도 socket 기반 load balancing이 동작해 Istio의 프록시 처리를 방해할 수 있다. 이 값은 socket LB를 host namespace로 제한한다([Cilium의 Istio 연동 문서](https://docs.cilium.io/en/v1.20/network/servicemesh/istio/))
- `envoy.enabled: false`: Istio와 통합하려고 껐다

`cni.exclusive: false`는 원래 `aws-node`를 위해 둔 값이다. [같은 문서](https://docs.cilium.io/en/v1.20/network/servicemesh/istio/)는 Cilium이 Istio의 CNI plugin을 방해하지 않도록 하는 데에도 이 값이 필요하다고 안내한다.

> [!WARNING]
> `policyAuditMode: true`라서 지금은 정책으로 차단되는 트래픽이 없다. 아래의 `CiliumClusterwideNetworkPolicy` 2개도 차단 모드에서 검증한 것이 아니다.

ambient의 kubelet probe는 `169.254.7.127`로 SNAT되어 들어온다. default-deny 정책을 쓴다면 허용해야 한다.

```yaml title="allow-ambient-hostprobes.yaml"
apiVersion: cilium.io/v2
kind: CiliumClusterwideNetworkPolicy
metadata:
  name: allow-ambient-hostprobes
spec:
  enableDefaultDeny: { ingress: false, egress: false }
  endpointSelector: {}
  ingress:
    - fromCIDR: ["169.254.7.127/32"]
```

Cilium에는 앱 포트가 아니라 HBONE(15008)으로 보이므로, 클러스터 내부의 15008도 ingress와 egress 모두 허용한다.

```yaml title="allow-ambient-hbone.yaml"
apiVersion: cilium.io/v2
kind: CiliumClusterwideNetworkPolicy
metadata:
  name: allow-ambient-hbone
spec:
  enableDefaultDeny: { ingress: false, egress: false }
  endpointSelector: {}
  ingress:
    - fromEntities: [cluster]
      toPorts:
        - ports: [{ port: "15008", protocol: TCP }]
  egress:
    - toEntities: [cluster]
      toPorts:
        - ports: [{ port: "15008", protocol: TCP }]
```

`bpf.masquerade`는 [Istio 문서와 내 설정이 어긋난 부분](#걸렸던-것-bpfmasquerade)이라 뒤에 따로 적었다.

## control plane과 data plane 설치

helmfile에 정의한 release는 아래와 같다.

| release | chart | 먼저 있어야 하는 것(`needs`) |
|---|---|---|
| istio-base | `istio/base` | - |
| istiod | `istio/istiod` | istio-base |
| istio-cni | `istio/cni` | istio-base, istiod |
| ztunnel | `istio/ztunnel` | istiod |
| external-istio-gateway | `./istio-gateway` | istiod |
| istio-addons | `./addons` | istiod |

아래는 Istio 1.30.0 시점의 `helmfile.yaml`이다. `needs`로 순서를 지킨다. istio-base 다음에 istiod가 오고, istio-cni, ztunnel, gateway, addons는 istiod 뒤에 설치된다.

```yaml title="helmfile.yaml"
repositories:
  - name: istio
    url: https://blob.istio.io/istio-release/charts
  - name: kiali
    url: https://kiali.org/helm-charts

releases:
  # Istio Control Plane
  - name: istio-base
    namespace: istio-system
    chart: istio/base
    version: 1.30.0
  - name: istiod
    namespace: istio-system
    chart: istio/istiod
    version: 1.30.0
    values: [values/istiod.yaml]
    needs: [istio-system/istio-base]
  - name: istio-cni
    namespace: istio-system
    chart: istio/cni
    version: 1.30.0
    values: [values/cni.yaml]
    needs: [istio-system/istio-base, istio-system/istiod]
  # Istio Data Plane
  - name: ztunnel
    namespace: istio-system
    chart: istio/ztunnel
    version: 1.30.0
    values: [values/ztunnel.yaml]
    needs: [istio-system/istiod]
  - name: external-istio-gateway
    namespace: istio-gateway
    chart: ./istio-gateway
    values: [values/external-gateway.yaml]
    needs: [istio-system/istiod]
  # 주석 처리된 internal gateway 블록은 생략
  - name: istio-addons
    namespace: istio-system
    chart: ./addons
    values: [values/addons.yaml]
    needs: [istio-system/istiod]
```

Gateway API CRD는 이 파일에 없다. 아래에 적은 values는 지금 쓰는 1.32.2 기준이라, 1.30.0 시점의 이 파일이 참조하던 `values/*.yaml`과 같지 않을 수 있다.

`base` chart는 기본값을 그대로 썼다. 업그레이드할 때는 control plane(istiod)을 istio-cni와 ztunnel보다 먼저 올려야 한다.

### istiod

ambient profile을 쓰고, access log를 JSON으로 남긴다. 이미지는 ECR pull through cache에서 받는다. spot 노드가 회수돼도 control plane이 남도록 replica를 2개 이상 두고 노드마다 분산한다.

```yaml title="istiod-values.yaml"
profile: ambient

env:
  PILOT_ENABLE_ALPHA_GATEWAY_API: "true"

meshConfig:
  accessLogEncoding: JSON
  accessLogFile: /dev/stdout

# ECR pull through cache. 최상위 hub와 global.hub를 모두 설정한다
hub: <account>.dkr.ecr.<region>.amazonaws.com/docker-hub/istio
global:
  hub: <account>.dkr.ecr.<region>.amazonaws.com/docker-hub/istio
  # 메시 안의 클러스터 이름. 지정하지 않으면 Kubernetes다. ztunnel의 값과 같아야 한다
  multiCluster:
    clusterName: my-cluster

resources:
  requests: { cpu: 50m, memory: 192Mi }
  limits: { memory: 192Mi }

autoscaleEnabled: true
autoscaleMin: 2
autoscaleMax: 5

# spot 노드 1대가 회수돼도 control plane이 남도록 노드마다 분산
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: kubernetes.io/hostname
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels: { app: istiod }
    matchLabelKeys: [pod-template-hash]
```

### istio-cni와 ztunnel

```yaml title="cni-values.yaml"
# cni
profile: ambient
resources:
  requests: { cpu: 10m, memory: 128Mi }
  limits: { memory: 128Mi }
ambient:
  enabled: true
  ipv6: false
  reconcileIptablesOnStartup: true   # 재시작할 때 기존 Pod의 규칙을 다시 맞춘다
```

ztunnel은 data plane이라 메모리를 넉넉히 잡고 request와 limit를 같게 뒀다.

```yaml title="ztunnel-values.yaml"
# ztunnel: data plane이라 여유를 크게 두고 request = limit
profile: ambient
resources:
  requests: { cpu: 50m, memory: 256Mi }
  limits: { memory: 256Mi }
# istiod의 global.multiCluster.clusterName과 같아야 한다
multiCluster:
  clusterName: my-cluster
```

`hub` 설정은 istio-cni와 ztunnel 모두 istiod와 같다. 클러스터 이름은 metric의 `source_cluster`, `destination_cluster`와 Kiali에 표시된다. istiod와 ztunnel의 값이 다르면 ztunnel이 workload 인증서를 발급받지 못한다.

## 외부 트래픽 받기

### Gateway

`istio-gateway` namespace에 `Gateway`를 만들면 NLB가 함께 만들어진다. TLS는 NLB에서 ACM 인증서로 종료하고, Gateway는 HTTP로 받는다. NLB에 접속한 쪽의 IP는 proxy protocol로 전달한다.

```yaml title="gateway.yaml"
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: external-gateway
  namespace: istio-gateway
  labels:
    istio-component: gateway
  annotations:
    service.beta.kubernetes.io/aws-load-balancer-name: external-gateway
    service.beta.kubernetes.io/aws-load-balancer-type: external
    service.beta.kubernetes.io/aws-load-balancer-nlb-target-type: ip
    service.beta.kubernetes.io/aws-load-balancer-scheme: internet-facing
    service.beta.kubernetes.io/aws-load-balancer-cross-zone-load-balancing-enabled: "true"
    service.beta.kubernetes.io/aws-load-balancer-proxy-protocol: "*"
    # ARN이 아니라 Security Group ID(또는 이름)를 쉼표로 나열한다
    service.beta.kubernetes.io/aws-load-balancer-security-groups: "<80 포트를 여는 SG ID>,<443 포트를 여는 SG ID>"
    service.beta.kubernetes.io/aws-load-balancer-manage-backend-security-group-rules: "true"
    service.beta.kubernetes.io/aws-load-balancer-ssl-cert: "<ACM 인증서 ARN>"
    service.beta.kubernetes.io/aws-load-balancer-ssl-ports: "443"
    service.beta.kubernetes.io/aws-load-balancer-ssl-negotiation-policy: "ELBSecurityPolicy-TLS13-1-2-Res-2021-06"
spec:
  gatewayClassName: istio
  infrastructure:
    parametersRef:
      group: ""
      kind: ConfigMap
      name: external-gateway-options
  listeners:
    - name: http
      hostname: "*.<domain>"
      port: 80
      protocol: HTTP
      allowedRoutes: { namespaces: { from: All } }
    - name: https
      hostname: "*.<domain>"
      port: 443
      protocol: HTTP          # NLB에서 TLS 종료
      allowedRoutes: { namespaces: { from: All } }
```

Istio가 만드는 Deployment는 직접 수정하지 않고 `parametersRef`의 ConfigMap으로 patch한다.

```yaml title="external-gateway-options.yaml"
apiVersion: v1
kind: ConfigMap
metadata:
  name: external-gateway-options
  namespace: istio-gateway
data:
  deployment: |
    spec:
      template:
        spec:
          containers:
            - name: istio-proxy
              resources:
                requests: { cpu: 50m, memory: 256Mi }
                limits:
                  cpu: null        # istio 기본 CPU limit 제거
                  memory: 256Mi
          topologySpreadConstraints:
            - maxSkew: 1
              topologyKey: kubernetes.io/hostname
              whenUnsatisfiable: DoNotSchedule
              matchLabelKeys: [pod-template-hash]
              labelSelector:
                matchLabels:
                  gateway.networking.k8s.io/gateway-name: external-gateway
```

HPA(최소 2, 최대 5, CPU 50%)와 PDB(`minAvailable: 1`)를 함께 둔다.

NLB가 뒤로 연결을 새로 맺기 때문에 Gateway에는 NLB의 IP만 보인다. 그래서 proxy protocol v2를 켜고 `EnvoyFilter`로 받는다. `allow_requests_without_proxy_protocol: true`는 header 없이 들어오는 클러스터 안의 직접 호출을 허용한다.

proxy protocol이 알려 주는 것은 **NLB에 직접 접속한 쪽**의 IP다. NLB 앞에 CDN을 두면 CDN edge의 IP가 되므로, 실제 사용자 IP는 CDN이 넣어 주는 `X-Forwarded-For`의 값으로 확인해야 한다. TLS는 NLB에서 끝나 Gateway에는 평문만 들어오므로 `tls_inspector` 필터는 필요 없다.

> [!NOTE]
> 처음에는 `tls_inspector`도 함께 넣었다가 뺐다. 뺀 뒤에도 외부 응답과 access log의 클라이언트 IP는 같았다. Gateway에서 TLS를 종료하거나 passthrough하는 listener를 추가한다면 `proxy_protocol`이 `tls_inspector`보다 앞에 오도록 이 `EnvoyFilter`를 함께 고쳐야 한다. 그렇지 않으면 `tls_inspector`가 proxy protocol header를 먼저 읽어 SNI를 알아내지 못한다.

```yaml title="proxy-protocol.yaml"
apiVersion: networking.istio.io/v1alpha3
kind: EnvoyFilter
metadata:
  name: proxy-protocol
  namespace: istio-gateway
spec:
  workloadSelector:
    labels:
      istio-component: gateway
  configPatches:
    - applyTo: LISTENER
      patch:
        operation: MERGE
        value:
          listener_filters:
            - name: envoy.filters.listener.proxy_protocol
              typed_config:
                "@type": type.googleapis.com/envoy.extensions.filters.listener.proxy_protocol.v3.ProxyProtocol
                allow_requests_without_proxy_protocol: true
```

### HTTPRoute

서비스별 라우팅은 `HTTPRoute`로 정의한다. 아래는 외부에 여는 API의 route다. 도메인은 `example.com`으로 바꾸고 annotations와 status 등은 뺐다.

```yaml title="httproute.yaml"
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api-external
  namespace: my-app
spec:
  hostnames:
    - api.example.com
  parentRefs:
    - name: external-gateway
      namespace: istio-gateway
  rules:
    - matches:
        - path: { type: PathPrefix, value: / }
      filters:
        - type: CORS
          cors:
            allowOrigins: ["https://app.example.com"]
            allowMethods: [GET, POST, PUT, PATCH, DELETE, OPTIONS]
            allowHeaders: ["*"]
            allowCredentials: false
            maxAge: 5
      backendRefs:
        - name: my-server
          port: 80
```

## mesh에 넣고 확인하기

namespace에 label을 붙이면 mesh에 들어간다.

```yaml title="namespace.yaml"
metadata:
  labels:
    istio.io/dataplane-mode: ambient
```

아래는 이 글을 쓰는 시점의 클러스터 화면이다. istio-cni, ztunnel, istiod가 각각 2개씩 떠 있고 재시작은 없다. 함께 보이는 Kiali는 이 글에서 다루지 않는다.

![istio-system namespace의 Pod 목록: istio-cni 2개, istiod 2개, kiali 1개, ztunnel 2개, 재시작 0](/images/posts/contents/install-istio-ambient/istio-system-pods.png "istio-system의 Pod")

`istio-gateway`에는 `external-gateway`의 Pod 2개가 떠 있다.

![istio-gateway namespace의 Pod 목록: external-gateway-istio 2개, 재시작 0](/images/posts/contents/install-istio-ambient/istio-gateway-pods.png "istio-gateway의 Pod")

위의 HTTPRoute는 status에서 `Accepted=True`, `ResolvedRefs=True`를 확인했다.

이 route로 들어온 요청은 ztunnel access log에 아래처럼 남았다. IP와 이름은 바꾸고 일부 필드는 생략했다. 원본은 한 줄이고 보기 좋게 줄만 나눴다.

```text title="ztunnel access log"
info access connection complete
  src.workload="external-gateway-istio-<hash>" src.namespace="istio-gateway"
  src.identity="spiffe://cluster.local/ns/istio-gateway/sa/external-gateway-istio"
  dst.addr=<pod IP>:15008 dst.hbone_addr=<pod IP>:8080
  dst.service="my-server.my-app.svc.cluster.local"
  dst.identity="spiffe://cluster.local/ns/my-app/sa/my-server"
  direction="inbound"
```

- `src.identity`와 `dst.identity`가 모두 있고 `dst.addr`의 포트가 15008(HBONE)이다. Gateway에서 앱으로 가는 구간이 mTLS라는 뜻이다
- `dst.hbone_addr`의 8080은 터널 안의 앱 포트다. HTTPRoute의 `port: 80`은 Service 포트다

이 로그로 확인한 것은 Gateway에서 앱까지의 구간뿐이다.

## 걸렸던 것: bpf.masquerade

[Istio 문서](https://istio.io/latest/docs/ambient/install/platform-prerequisites/)는 Cilium의 `bpf.masquerade=true`를 ambient에서 **지원하지 않으며** Pod health check가 동작하지 않는다고 안내한다.

내 클러스터는 이 값이 `true`인데 ambient Pod의 probe는 정상이었다. `ip-masq-agent`를 함께 켜 둔 것과 관련이 있어 보인다.

values에는 `nonMasqueradeCIDRs`에 VPC 대역만 적었다. 그런데 실제 목록에는 link-local 대역도 있다.

```bash title="ip-masq-agent 확인"
cilium-dbg status --verbose | grep Masquerading   # BPF (ip-masq-agent)
cilium-dbg bpf ipmasq list
# <VPC CIDR>
# 169.254.0.0/16     <- 적지 않았는데 들어 있다
```

`masqLinkLocal`을 지정하지 않거나 `false`로 두면 Cilium이 `169.254.0.0/16`을 제외 대역에 자동으로 추가하기 때문이다([Cilium 문서](https://docs.cilium.io/en/v1.20/network/concepts/masquerading/)).

probe는 `169.254.7.127`에서 들어오고 Pod는 그 주소로 응답한다. 이 주소가 제외 대역에 있어 응답이 masquerade되지 않는 것으로 보인다. 설정을 바꿔 가며 확인한 것은 아니다. 같은 이유로 `masqLinkLocal: true`는 켜지 않는 것이 좋다.

문서가 지원한다고 하지 않는 조합이므로, 새로 설치하고 egress gateway가 필요 없다면 기본값(`false`)을 권한다.

## 남은 것

Gateway에서 앱으로 가는 구간이 HBONE(mTLS)인 것은 확인했다. 다만 아직 하지 않은 것이 있다.

- `PeerAuthentication`을 `STRICT`로 두지 않아 평문 요청도 받는다
- `AuthorizationPolicy`가 없어 서비스 간 호출을 제한하지 않는다
- waypoint를 두지 않아 mesh 내부의 L7 정책은 쓰지 않는다
- Cilium이 `policyAuditMode: true`라 정책 위반을 기록만 하고 차단하지 않는다

## 참고

- [Istio Platform Prerequisites](https://istio.io/latest/docs/ambient/install/platform-prerequisites/)
- [Cilium: Integration with Istio](https://docs.cilium.io/en/v1.20/network/servicemesh/istio/)
- [Cilium Masquerading](https://docs.cilium.io/en/v1.20/network/concepts/masquerading/)
