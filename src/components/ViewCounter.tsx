"use client";

import { useEffect, useState } from "react";

interface ViewCounterProps {
  path: string;
}

export const ViewCounter = ({ path }: ViewCounterProps) => {
  // null은 받는 중, "unavailable"은 차단·404 등으로 받지 못함
  const [views, setViews] = useState<number | "unavailable" | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchViews = async () => {
      try {
        // GoatCounter public API: { count: string } (아직 집계가 없으면 404)
        const response = await fetch(
          `https://comstering.goatcounter.com/counter${path}.json`,
          { signal: controller.signal },
        );
        if (response.ok) {
          const data = await response.json();
          setViews(Number(String(data.count).replace(/\s/g, "")) || 0);
        } else {
          setViews("unavailable");
        }
      } catch {
        if (!controller.signal.aborted) setViews("unavailable");
      }
    };

    fetchViews();
    return () => controller.abort();
  }, [path]);

  // 받는 중과 받지 못한 때 모두 같은 폭을 차지해 레이아웃이 흔들리지 않게 한다. 받지 못하면 숨긴다
  if (typeof views !== "number") {
    return (
      <span className={views === "unavailable" ? "invisible tabular-nums" : "tabular-nums"}>
        - views
      </span>
    );
  }

  return (
    <span className="tabular-nums">
      {views.toLocaleString()} {views === 1 ? "view" : "views"}
    </span>
  );
};
