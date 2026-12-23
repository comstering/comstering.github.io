import "./ad-slot.css";
import { AdSlotLive } from "@/components/post/AdSlotLive";
import {
  ADS_DEV_NOTE,
  getAdsMode,
  shouldRenderAd,
} from "@/lib/ads";
import type { AdsConfig } from "@/lib/content/profile-schema";

interface AdSlotProps {
  ads: AdsConfig;
  draft: boolean;
  /** 글 frontmatter `ads` */
  postAds: boolean | undefined;
}

// 글 상세 광고 자리(PRD-006 8.2, 디자인 40번). `section[aria-label="광고"]`(aside가 아닌 region: main 안의 aside는 axe landmark-complementary-is-top-level, 디자인 40번 부록 B)·프레임·높이는 서버 렌더 HTML에 이미 있다(CLS 0).
// 렌더 여부와 모드(live·dev·off)는 빌드 때 정해진다(`@/lib/ads`).
export const AdSlot = ({ ads, draft, postAds }: AdSlotProps) => {
  const mode = getAdsMode(process.env.NEXT_PUBLIC_ADS_LIVE);
  if (!shouldRenderAd({ mode, enabled: ads.enabled, draft, postAds })) {
    return null;
  }

  if (mode === "live") {
    return <AdSlotLive client={ads.client} slot={ads.slots.postBottom} />;
  }

  return (
    <section className="ad-slot ad-slot--dev" aria-label="광고">
      <p className="ad-slot__label" aria-hidden="true">
        광고
      </p>
      <div className="ad-slot__box">
        <p className="ad-slot__note">{ADS_DEV_NOTE}</p>
      </div>
    </section>
  );
};
