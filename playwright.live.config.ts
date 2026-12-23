import { defineConfig } from "@playwright/test";

const PORT = 4180;

// 광고 라이브 빌드(`yarn build:live` → out-live/)를 띄워 광고 전용 테스트만 돈다(PRD-006 4.1 AD-1·AD-2).
// 광고 스크립트(pagead2.googlesyndication.com)는 테스트가 route로 모의한다. 실제 광고는 불러오지 않는다.
export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/ads-live.spec.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"]] : "list",
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 720 } } },
    { name: "mobile", use: { viewport: { width: 360, height: 640 } } },
  ],
  webServer: {
    command: `yarn serve out-live -l ${PORT} --no-clipboard`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
});
