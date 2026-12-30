"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import { SearchButton } from "./search/SearchButton";
import ThemeToggle from "./ThemeToggle";

// aria-current 값: 그 쪽이면 "page", 하위 구역(시리즈·태그는 글의 구역)이면 "true"
const NAV_ITEMS = [
  {
    href: "/",
    label: "posts",
    current: (path: string) => {
      if (path === "/" || path.startsWith("/posts")) return "page" as const;
      if (/^\/(series|tags)(\/|$)/.test(path)) return "true" as const;
    },
  },
  {
    href: "/about",
    label: "about",
    current: (path: string) => (path.startsWith("/about") ? ("page" as const) : undefined),
  },
];

const hashTarget = () => {
  try {
    return document.getElementById(decodeURIComponent(location.hash.slice(1)));
  } catch {
    return null; // 잘못 인코딩된 해시
  }
};

// 큰 글자에서는 헤더 줄 수에 따라 높이가 달라져 CSS 조건으로 알 수 없으므로, 고정 헤더의 실제 높이를 --header-h에 넣는다(디자인 44번 6장)
const useHeaderHeight = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    const root = document.documentElement;
    const isSticky = () => getComputedStyle(header).position === "sticky";
    const sync = () => {
      // clientHeight는 아래 테두리를 빼므로 16px에서 CSS의 64px과 같다. 고정이 풀리면 CSS의 0px이 적용된다
      if (isSticky()) root.style.setProperty("--header-h", `${header.clientHeight}px`);
      else root.style.removeProperty("--header-h");
    };
    // CSS 값(64px 또는 고정 해제 0px). 브라우저는 #앵커 위치를 이 값으로 잡았다
    const cssHeight = parseFloat(getComputedStyle(root).getPropertyValue("--header-h")) || 0;
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(header);
    // 창 높이만 바뀌면 헤더 크기는 그대로인 채 고정 여부가 바뀐다
    window.addEventListener("resize", sync);

    // #앵커로 바로 들어오면 브라우저가 CSS 값 기준으로 이미 스크롤했다. 가려졌을 때만 다시 맞춘다.
    // 새로고침·뒤로 가기(위치 복원)나 그사이 사용자가 움직인 경우에는 읽던 위치를 건드리지 않는다
    let moved = false;
    const markMoved = () => (moved = true);
    const INPUTS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    INPUTS.forEach((type) => window.addEventListener(type, markMoved, { once: true, passive: true }));
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    void document.fonts.ready.then(() => {
      const target = hashTarget();
      if (!target || !isSticky() || moved || navigation?.type !== "navigate") return;
      // 실제 높이가 CSS 값과 같으면(16px) 브라우저가 잡은 위치가 이미 맞다
      if (header.clientHeight === cssHeight) return;
      const { top } = target.getBoundingClientRect();
      if (top >= 0 && top < header.clientHeight) target.scrollIntoView();
    });

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sync);
      INPUTS.forEach((type) => window.removeEventListener(type, markMoved));
    };
  }, []);

  return ref;
};

export const Header: React.FC = () => {
  const pathname = usePathname();
  const ref = useHeaderHeight();

  return (
    <header ref={ref} className="site-header sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur">
      <Container className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 font-mono text-sm">
        <Link
          href="/"
          className="relative font-bold tracking-tight text-fg after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']"
        >
          ~/<span className="max-[479px]:sr-only">comstering</span>
          <span className="text-accent">_</span>
        </Link>
        <nav aria-label="주요 메뉴" className="flex flex-wrap items-center gap-x-5 gap-y-1 text-meta">
          {NAV_ITEMS.map(({ href, label, current }) => {
            const active = current(pathname);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active}
                className={cn(
                  "relative transition-colors after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] hover:text-fg",
                  // 현재 위치 밑줄은 ::before (::after는 터치 영역)
                  active
                    ? "text-fg before:absolute before:inset-x-0 before:-bottom-1.5 before:h-0.5 before:rounded-full before:bg-accent"
                    : "text-mute",
                )}
              >
                {label}
              </Link>
            );
          })}
          <div className="flex items-center gap-2">
            <SearchButton />
            <ThemeToggle />
          </div>
        </nav>
      </Container>
    </header>
  );
};
