"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// 한글 주소는 풀어서 보여 주고, 잘못 인코딩된 주소는 원문 그대로 둔다
const readPath = () => {
  try {
    return decodeURIComponent(location.pathname);
  } catch {
    return location.pathname;
  }
};

/** 방문자가 연 경로(디자인 47번 H). 정적 404.html은 빌드 때 경로를 몰라 서버 렌더와 JS를 끈 화면에는 중립 문구를 보인다. */
export const RequestedPath = () =>
  useSyncExternalStore(subscribe, readPath, () => "<요청한 주소>");
