"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

declare global {
  interface Window {
    goatcounter?: {
      count?: (vars: { path: string; referrer: string }) => void;
    };
  }
}

const TITLE_DELAY_MS = 100;

// GoatCounter 조회 집계. 첫 로드는 count.js가 스스로 보내고, next/link 이동은 전체 로드가 아니라서 여기서 보낸다.
// 경로(pathname)가 바뀔 때만 센다: ?category= 필터와 해시 이동은 같은 페이지다.
export const Analytics = () => {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const counted = useRef<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    const path = window.location.pathname;
    const previous = counted.current;
    counted.current = path;
    // previous가 null이면 count.js가 방금 로드하면서 센 페이지다
    if (previous === null || previous === path) return;
    // document.referrer는 처음 들어온 곳에 머물러 있어, 전체 로드처럼 직전 페이지를 넘긴다
    const referrer = window.location.origin + previous;
    // 이동 직후에는 <title>이 잠깐 비어 있어(count.js가 document.title을 읽는다) 조금 뒤에 보낸다.
    // 타이머를 취소하지 않으므로 빨리 다음 페이지로 가도 지나온 페이지가 빠지지 않는다
    setTimeout(() => window.goatcounter?.count?.({ path, referrer }), TITLE_DELAY_MS);
  }, [ready, pathname]);

  return (
    <Script
      src="//gc.zgo.at/count.js"
      data-goatcounter="https://comstering.goatcounter.com/count"
      strategy="lazyOnload"
      onReady={() => setReady(true)}
    />
  );
};
