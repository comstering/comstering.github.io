"use client";

import { useEffect, useRef } from "react";
import { ADS_EMPTY_NOTE, ADS_LOAD_MARGIN, ADS_SCRIPT_URL } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotLiveProps {
  client: string;
  slot: string;
}

// 라이브 빌드의 광고 자리. 프레임·높이·`ins`는 서버 렌더 HTML에 있고, 이 컴포넌트는 스크립트를 자리가 가까워질 때 한 번만 불러
// `push({})`하고 unfilled를 처리한다(PRD-006 3.1·3.2). 첫 화면에서는 광고 스크립트를 요청하지 않는다.
export const AdSlotLive = ({ client, slot }: AdSlotLiveProps) => {
  const slotRef = useRef<HTMLElement>(null);
  const insRef = useRef<HTMLModElement>(null);
  const noteRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const section = slotRef.current;
    const ins = insRef.current;
    if (!section || !ins) return;

    // unfilled(또는 스크립트 로드 실패): 접으면 아래가 끌려 올라와 CLS가 되므로 화면 아래에 있을 때만 접고,
    // 보고 있거나 지나쳤으면 안내만 둔다
    const collapse = () => {
      if (section.getBoundingClientRect().top > window.innerHeight) {
        section.hidden = true;
      } else {
        section.classList.add("ad-slot--empty");
        ins.style.display = "none";
        if (noteRef.current) noteRef.current.textContent = ADS_EMPTY_NOTE;
      }
    };
    const onStatus = () => {
      if (ins.getAttribute("data-ad-status") === "unfilled") collapse();
    };
    const mutations = new MutationObserver(onStatus);
    mutations.observe(ins, {
      attributes: true,
      attributeFilter: ["data-ad-status"],
    });

    const load = () => {
      if (!document.querySelector("script[data-ads-loader]")) {
        const script = document.createElement("script");
        script.async = true;
        script.crossOrigin = "anonymous";
        script.src = `${ADS_SCRIPT_URL}?client=${encodeURIComponent(client)}`;
        script.dataset.adsLoader = "";
        // 광고 차단 등으로 스크립트를 못 받으면 data-ad-status가 오지 않으니 같은 방식으로 빈 칸을 정리한다
        script.onerror = collapse;
        document.head.append(script);
      }
      if (!ins.dataset.adPushed) {
        ins.dataset.adPushed = "1";
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch {
          // 광고 차단 등으로 실패해도 페이지는 그대로 둔다
        }
      }
    };

    const intersections = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        intersections.disconnect();
        load();
      },
      { rootMargin: ADS_LOAD_MARGIN },
    );
    intersections.observe(section);

    return () => {
      mutations.disconnect();
      intersections.disconnect();
    };
  }, [client]);

  return (
    <section ref={slotRef} className="ad-slot" aria-label="광고">
      <p className="ad-slot__label" aria-hidden="true">
        광고
      </p>
      <div className="ad-slot__box">
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={client}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
        <p ref={noteRef} className="ad-slot__note" />
      </div>
    </section>
  );
};
