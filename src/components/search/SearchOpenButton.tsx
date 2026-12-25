"use client";

import { useEffect } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SEARCH_OPEN_EVENT } from "@/lib/search";

// 본문 안의 `검색 ⌘K` 버튼(404). 팔레트는 헤더의 SearchButton이 연다.
export const SearchOpenButton = () => {
  // 404는 검색이 다음 행동이라 팔레트 코드를 미리 받는다. 누른 직후 친 글자가 사라지지 않게 하는 예외이고,
  // 다른 페이지는 처음 열 때 받는다(PRD-004 5.7). 검색 인덱스는 여기서도 처음 열 때 받는다.
  useEffect(() => {
    // 실패하면 누를 때 SearchButton이 다시 받는다
    import("./SearchPalette").catch(() => {});
  }, []);

  return (
    <Button
      variant="secondary"
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new CustomEvent(SEARCH_OPEN_EVENT))}
    >
      <Search aria-hidden size={15} />
      검색
      <span className="kbd ml-1" aria-hidden>
        ⌘K
      </span>
    </Button>
  );
};
