"use client";

import { useEffect, useState } from "react";

// 브라우저 주소창 색을 지금 테마의 --canvas에 맞춘다(디자인 46번 V18).
// 테마가 OS가 아니라 사이트 토글이라 media 쿼리 값으로는 어긋난다. <html>의 class가 바뀔 때마다 다시 읽는다.
export const ThemeColor = () => {
  const [color, setColor] = useState("");

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setColor(getComputedStyle(root).getPropertyValue("--canvas").trim());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // React가 <head>로 올린다
  return color ? <meta name="theme-color" content={color} /> : null;
};
