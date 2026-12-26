"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search } from "lucide-react";
import { SEARCH_OPEN_EVENT } from "@/lib/search";

// 팔레트 코드는 처음 열 때(또는 버튼에 마우스·포커스가 올 때) 불러온다(초기 JS·TBT에 영향 없음, PRD-004 5.7).
// next/dynamic(Suspense)은 코드가 바로 와도 화면에 그리기를 약 300ms 미뤄 그동안 친 글자가 사라졌다(QA-11).
const importPalette = () => import("./SearchPalette");
type Palette = Awaited<ReturnType<typeof importPalette>>["default"];

const isTyping = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  return (
    !!el &&
    (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
  );
};

// autoFocus는 문서를 스크롤할 수 있다
const focusWithoutScroll = (input: HTMLInputElement | null) =>
  input?.focus({ preventScroll: true });

// 헤더 `search ⌘K` 버튼과 전역 단축키(Cmd/Ctrl+K, 입력란 밖에서 `/`).
export const SearchButton = () => {
  const [open, setOpen] = useState(false);
  const [SearchPalette, setSearchPalette] = useState<Palette | null>(null);
  // 열 때마다 새로 그려(session) 입력란을 비우거나 미리 채운다
  const [session, setSession] = useState({ id: 0, query: "" });

  // 코드가 오기 전에 연 경우, 입력란을 대신하기 전의 포커스 자리(닫을 때 돌려준다)
  const opener = useRef<HTMLElement | null>(null);

  const load = useCallback(() => {
    importPalette().then(
      (module) => setSearchPalette(() => module.default),
      // 내려받기에 실패하면 닫힌 상태로 돌려 다음에 다시 시도한다
      () => setOpen(false),
    );
  }, []);

  const show = useCallback((query = "") => {
    load();
    if (!SearchPalette) opener.current ??= document.activeElement as HTMLElement;
    setSession((prev) => ({ id: prev.id + 1, query }));
    setOpen(true);
  }, [load, SearchPalette]);
  const close = useCallback(() => setOpen(false), []);

  const pending = open && !SearchPalette;
  // 자식(<dialog>)이 먼저 닫힌 뒤 실행된다
  useEffect(() => {
    if (open) return;
    // <dialog>가 포커스를 돌려줄 때처럼 스크롤하지 않는다
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) setOpen(false);
        else show();
      } else if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isTyping(event.target)
      ) {
        event.preventDefault();
        show();
      }
    };
    const onOpenRequest = (event: Event) =>
      show((event as CustomEvent<{ query?: string }>).detail?.query ?? "");
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener(SEARCH_OPEN_EVENT, onOpenRequest);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(SEARCH_OPEN_EVENT, onOpenRequest);
    };
  }, [open, show]);

  return (
    <>
      <button
        type="button"
        className="search-trigger"
        aria-label="검색 (search)"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => show()}
        onPointerEnter={load}
        onFocus={load}
      >
        <Search aria-hidden size={15} />
        <span className="search-trigger__label">search</span>
        <span className="kbd" aria-hidden>
          ⌘K
        </span>
      </button>
      {/* 팔레트 코드가 오는 동안 친 글자를 받아 둔다(선로딩 없음). 화면에는 보이지 않고, 조합 입력과 모바일 키보드를 위해 실제 입력란이다 */}
      {pending &&
        // 헤더의 backdrop-filter 안에서는 fixed가 헤더 기준이 돼 칠 때마다 문서가 스크롤된다
        createPortal(
          <input
            ref={focusWithoutScroll}
            className="fixed top-1/2 left-0 h-px w-px text-body opacity-0"
            aria-label="글 검색"
            autoComplete="off"
            spellCheck={false}
            value={session.query}
            onChange={(event) => {
              const query = event.target.value;
              setSession((prev) => ({ ...prev, query }));
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") close();
              else if (event.key === "Tab") event.preventDefault();
            }}
          />,
          document.body,
        )}
      {SearchPalette && session.id > 0 && (
        <SearchPalette
          key={session.id}
          open={open}
          onClose={close}
          initialQuery={session.query}
        />
      )}
    </>
  );
};
