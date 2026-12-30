"use client";

import { useSyncExternalStore } from "react";

const PLACEHOLDER = "<요청한 주소>";
const subscribe = () => () => {};

// 한글 주소는 풀어서 보여 주고, 잘못 인코딩된 주소는 원문 그대로 둔다
const readPath = () => {
  try {
    return decodeURIComponent(location.pathname);
  } catch {
    return location.pathname;
  }
};

/**
 * 방문자가 연 경로(디자인 47번 H). 정적 404.html은 빌드 때 경로를 몰라 서버 렌더와 JS를 끈 화면에는 중립 문구를 보인다.
 * 첫 그리기 전에는 RequestedPathScript가 채운다(디자인 52번). 그 글자는 서버 렌더와 달라 하이드레이션 경고를 끈다.
 * 이 컴포넌트는 사이트 안 이동으로 404가 뜨는 때(인라인 스크립트가 돌지 않는다)를 맡는다.
 */
export const RequestedPath = () => {
  const path = useSyncExternalStore(subscribe, readPath, () => PLACEHOLDER);
  return (
    <span data-requested-path suppressHydrationWarning>
      {path}
    </span>
  );
};
