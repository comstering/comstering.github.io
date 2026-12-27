import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // App Router 프로젝트를 정적 export 모드로 전환
  output: "export",
  // 빌드 때 Mermaid를 그리는 패키지는 번들하지 않는다(Playwright와 상대 경로 자원을 쓴다)
  serverExternalPackages: ["mermaid-isomorphic"],
  // 광고 라이브 빌드(`yarn build:live`)는 기본 산출물(out/)과 섞이지 않게 다른 폴더로 낸다. 정적 export 결과가 이 폴더에 생긴다.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  // 동적 라우트도 슬래시 붙여 정적파일로 생성
  trailingSlash: false,
  images: {
    unoptimized: true, // ⚠️ 정적 내보내기 모드에서 이미지 최적화 비활성화
  },
};

export default nextConfig;
