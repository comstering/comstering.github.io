"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { PostHeading } from "@/lib/posts";
import { hasToc } from "@/lib/toc";

interface PostTocProps {
  headings: PostHeading[];
  /** sticky: 1280px 이상 오른쪽 목차 / inline: 1280px 미만 접이식 목차 */
  variant: "sticky" | "inline";
}

const useActiveHeading = (headings: PostHeading[]) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const elements = headings
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    // 헤더 고정이 풀리면 --header-h가 0이고 앵커로 온 제목은 화면 위 24px에 있다(디자인 44번)
    const headerHeight = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--header-h"),
    ) || 0;
    // 띠(헤더 아래 ~ 화면 위 35%)의 맨 위 제목이 현재다. 띠가 비면 지나간 마지막 제목이다(디자인 46번 V3).
    // 관찰자는 상태가 바뀐 항목만 알려 주므로 두 집합을 들고 있어야 한 번에 건너뛴 뒤에도 맞다
    const inBand = new Set<Element>();
    const passed = new Set<Element>();
    const observe = (set: Set<Element>, top: number) => {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting } of entries) {
            if (isIntersecting) set.add(target);
            else set.delete(target);
          }
          const current =
            elements.find((el) => inBand.has(el)) ??
            elements.findLast((el) => passed.has(el));
          setActiveId(current?.id ?? null);
        },
        { rootMargin: `${top}px 0px -65% 0px` },
      );
      elements.forEach((el) => observer.observe(el));
      return observer;
    };
    const observers = [observe(inBand, -(headerHeight + 16)), observe(passed, 100000)];
    return () => observers.forEach((observer) => observer.disconnect());
  }, [headings]);

  return activeId;
};

export const PostToc = ({ headings, variant }: PostTocProps) => {
  const activeId = useActiveHeading(headings);
  const [open, setOpen] = useState(false);

  if (!hasToc(headings)) return null;

  const list = (
    <ol className="toc__list">
      {headings.map(({ id, text, depth }) => (
        <li key={id} className={depth === 3 ? "lvl-3" : "lvl-2"}>
          <a
            href={`#${id}`}
            aria-current={activeId === id ? "true" : undefined}
            onClick={() => setOpen(false)}
          >
            {text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (variant === "inline") {
    return (
      <details
        className="toc-inline"
        open={open}
        onToggle={(event) => setOpen(event.currentTarget.open)}
      >
        <summary>
          <span>
            <span className="toc-inline__long">on this page</span>
            <span className="toc-inline__short">contents</span>{" "}
            <span className="num text-mute">{headings.length}</span>
          </span>
          <ChevronDown aria-hidden />
        </summary>
        <nav className="toc" aria-label="목차">
          {list}
        </nav>
      </details>
    );
  }

  return (
    <nav aria-label="목차" className="toc">
      <p className="toc__label">on this page</p>
      {list}
      <p className="toc__top">
        <a href="#top" className="font-mono text-cap text-mute hover:text-fg">
          ↑ 맨 위로
        </a>
      </p>
    </nav>
  );
};
