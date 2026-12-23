// 광고 자리 규칙(PRD-006 3.1·4.1, 서버·E2E 공용 순수 모듈).
// 정적 export라 광고 여부는 빌드 때 정해진다. 환경 변수 `NEXT_PUBLIC_ADS_LIVE`:
//   `1`   live: 실제 광고(`<ins class="adsbygoogle">`)와 지연 로드 스크립트. 배포 워크플로(deploy.yaml)만 이 값을 쓴다
//   `0`   off : 광고 자리도 없음(배포하되 광고는 아직 안 낼 때). 개발용 점선 자리가 공개 사이트에 나오지 않게 한다
//   없음  dev : 같은 크기의 점선 자리 표시만(로컬·CI·미리보기). `ins`·스크립트 없음
export type AdsMode = "live" | "dev" | "off";

export const getAdsMode = (env: string | undefined): AdsMode =>
  env === "1" ? "live" : env === "0" ? "off" : "dev";

/** 글 상세에 광고 자리를 렌더할지. 설정 끔·draft·`ads: false` 글·off 모드는 통째로 렌더하지 않는다. */
export const shouldRenderAd = (input: {
  mode: AdsMode;
  enabled: boolean;
  draft: boolean;
  postAds: boolean | undefined;
}): boolean =>
  input.mode !== "off" &&
  input.enabled &&
  !input.draft &&
  input.postAds !== false;

export const ADS_SCRIPT_URL =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";
/** 광고 스크립트를 부르는 시점: 자리가 화면 아래 1 화면 높이 안에 들어올 때 */
export const ADS_LOAD_MARGIN = "100% 0px";
export const ADS_DEV_NOTE = "광고 자리 · 개발 환경에서는 광고를 불러오지 않습니다";
export const ADS_EMPTY_NOTE = "표시할 광고가 없습니다";
