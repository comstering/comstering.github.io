// 클라이언트 컴포넌트도 가져다 쓴다. zod 같은 검증 라이브러리를 import하지 않는다(점검 A1).
export const CATEGORIES = ["infra", "backend", "frontend", "oss", "note"] as const;
export type Category = (typeof CATEGORIES)[number];
