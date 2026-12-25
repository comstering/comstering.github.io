"use client";

import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SEARCH_OPEN_EVENT } from "@/lib/search";

// 본문 안의 `검색 ⌘K` 버튼(404). 팔레트는 헤더의 SearchButton이 연다.
export const SearchOpenButton = () => (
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
