"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { lockScroll, unlockScroll } from "@/lib/scroll-lock";
import {
  normalize,
  searchEntries,
  searchTags,
  splitMatch,
  type SearchIndex,
} from "@/lib/search";

interface SearchPaletteProps {
  open: boolean;
  onClose: () => void;
  /** 처음 열 때 채울 검색어(홈 사이드바 태그) */
  initialQuery?: string;
}

// 인덱스는 팔레트를 처음 열 때 한 번만 내려받는다(PRD-004 5.7). 실패하면 다음에 다시 시도한다.
let indexPromise: Promise<SearchIndex> | null = null;
const loadIndex = (): Promise<SearchIndex> => {
  indexPromise ??= fetch("/search-index.json")
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json() as Promise<SearchIndex>;
    })
    .catch((error) => {
      indexPromise = null;
      throw error;
    });
  return indexPromise;
};

const Marked = ({ text, query }: { text: string; query: string }) => {
  const [before, match, after] = splitMatch(text, query);
  return (
    <>
      {before}
      {match && <mark>{match}</mark>}
      {after}
    </>
  );
};

// 헤더 검색 팔레트: 네이티브 <dialog>(포커스 가두기·Esc·배경 비활성은 브라우저가 한다) + combobox/listbox.
const SearchPalette = ({
  open,
  onClose,
  initialQuery = "",
}: SearchPaletteProps) => {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      lockScroll();
      loadIndex().then(
        (entries) => {
          setIndex(entries);
          setFailed(false);
        },
        () => setFailed(true),
      );
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // 닫힐 때(Esc·배경 클릭·결과 선택) 스크롤 잠금을 풀고 입력을 비운다. 포커스는 <dialog>가 열기 전 자리로 돌려준다.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onDialogClose = () => {
      unlockScroll();
      setQuery("");
      setSelected(0);
      onClose();
    };
    dialog.addEventListener("close", onDialogClose);
    return () => {
      dialog.removeEventListener("close", onDialogClose);
      if (dialog.open) {
        dialog.close();
        unlockScroll();
      }
    };
  }, [onClose]);

  // 입력이 있으면 태그(최대 3개)가 글 위에 나온다(디자인 39번 D-18). 선택은 태그·글 전체 행 기준이다.
  const q = query.trim();
  // `-`처럼 구분 문자만 쳤으면 입력이 없는 것과 같다(최근 글)
  const searching = normalize(q) !== "";
  const { tagHits, tagTotal, hits } = useMemo(() => {
    if (!index) return { tagHits: [], tagTotal: 0, hits: [] };
    const found = searching ? searchTags(index.tags, q) : { hits: [], total: 0 };
    return {
      tagHits: found.hits,
      tagTotal: found.total,
      hits: searchEntries(index.posts, q, index.tags),
    };
  }, [index, q, searching]);
  const rowCount = tagHits.length + hits.length;
  const active = Math.min(selected, Math.max(rowCount - 1, 0));

  const go = (href: string) => {
    router.push(href);
    onClose();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!rowCount) return;
      const next =
        (active + (event.key === "ArrowDown" ? 1 : -1) + rowCount) % rowCount;
      setSelected(next);
      document
        .getElementById(`${listId}-${next}`)
        ?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      const href =
        active < tagHits.length
          ? `/tags/${tagHits[active].tag.n}`
          : hits[active - tagHits.length]?.entry.u;
      if (href) {
        event.preventDefault();
        go(href);
      }
    } else if (event.key === "Tab") {
      event.preventDefault();
      inputRef.current?.focus();
    }
  };

  let status = "";
  if (failed) status = "검색 목록을 불러오지 못했습니다";
  else if (!index) status = "검색 목록을 불러오는 중…";
  else if (!rowCount) status = "검색 결과 없음";
  else if (!searching) status = `최근 글 ${hits.length}편`;
  else status = `${tagTotal ? `태그 ${tagTotal}개, ` : ""}글 ${hits.length}개`;

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label="사이트 검색"
      onClick={(event) => {
        // ::backdrop을 누르면 대상이 dialog 자신이다
        if (event.target === dialogRef.current) onClose();
      }}
      onKeyDown={onKeyDown}
    >
      <div className="palette__input-wrap">
        <Search aria-hidden size={18} />
        <input
          ref={inputRef}
          className="palette__input"
          type="text"
          role="combobox"
          aria-expanded={rowCount > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            rowCount ? `${listId}-${active}` : undefined
          }
          aria-label="글 검색"
          placeholder="제목, 태그, 소제목으로 글 검색…"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(0);
          }}
        />
        {/* 터치 기기에는 Esc가 없어 닫기 버튼을 겸한다(보이는 글자 esc를 이름에 포함) */}
        <button
          type="button"
          className="kbd palette__close"
          aria-label="esc 닫기"
          onClick={onClose}
        >
          <span className="palette__close-key">esc</span>
          <span className="palette__close-label">닫기</span>
        </button>
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        {status}
      </div>

      <div
        id={listId}
        className="palette__results"
        role="listbox"
        aria-label="검색 결과"
      >
        {failed && (
          <div className="palette__empty">
            검색 목록을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.
          </div>
        )}
        {!failed && index && !rowCount && (
          <div className="palette__empty">
            ‘{query}’에 대한 글이나 태그가 없습니다.
            <br />
            <span className="font-sans text-meta">
              {/^[ㄱ-ㅎ]$/.test(normalize(q))
                ? "초성은 두 글자 이상 입력해 주세요(예: ㅋㅍㅌ)."
                : "제목, 태그, 소제목으로 찾습니다. 한글 이름(카펜터)이나 초성(ㅋㅍㅌ)으로도 찾을 수 있습니다."}
            </span>
          </div>
        )}
        {tagHits.length > 0 && (
          <div className="palette__group" role="presentation">
            tags {tagTotal}
          </div>
        )}
        {tagHits.map(({ tag, alias }, i) => (
          <a
            key={tag.n}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            href={`/tags/${tag.n}`}
            className="palette__item palette__item--tag"
            onClick={(event) => {
              event.preventDefault();
              go(`/tags/${tag.n}`);
            }}
            onMouseMove={() => i !== active && setSelected(i)}
          >
            <span className="palette__item-main">
              <span className="palette__item-title">
                #<Marked text={tag.n} query={q} />
              </span>
              {alias && (
                <span className="palette__item-sub">
                  <Marked text={alias} query={q} /> → {tag.n}
                </span>
              )}
            </span>
            <span className="palette__item-meta">{tag.c}편</span>
          </a>
        ))}
        {hits.length > 0 && (
          <div className="palette__group" role="presentation">
            {searching ? `posts ${hits.length}` : "recent"}
          </div>
        )}
        {hits.map(({ entry, heading }, j) => {
          const i = tagHits.length + j;
          return (
            <a
              key={entry.u}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              href={entry.u}
              className="palette__item"
              onClick={(event) => {
                event.preventDefault();
                go(entry.u);
              }}
              onMouseMove={() => i !== active && setSelected(i)}
            >
              <span className="palette__item-main">
                <span className="palette__item-title">
                  <Marked text={entry.t} query={q} />
                </span>
                {heading && (
                  <span className="palette__item-sub">
                    # <Marked text={heading} query={q} />
                  </span>
                )}
              </span>
              <span className="palette__item-meta">
                {entry.d} · {entry.c.join(", ")}
              </span>
            </a>
          );
        })}
      </div>

      <div className="palette__foot" aria-hidden>
        <span>
          <span className="kbd">↑</span>
          <span className="kbd">↓</span> 이동
        </span>
        <span>
          <span className="kbd">↵</span> 열기
        </span>
        <span>
          <span className="kbd">esc</span> 닫기
        </span>
      </div>
    </dialog>
  );
};

export default SearchPalette;
