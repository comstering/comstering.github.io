import { createHash } from "node:crypto";

// E2E 정적 서버 설정. 로컬에서는 worktree 경로마다 포트가 달라, 여러 worktree가 동시에 돌려도
// 남의 빌드를 검사하지 않는다. CI는 잡마다 러너가 따로라 고정 포트를 쓴다.
export function staticServer(dir: string, ciPort: number, localBase: number) {
  const offset =
    createHash("sha256").update(__dirname).digest().readUInt32BE(0) % 5000;
  const port = process.env.CI ? ciPort : localBase + offset;
  const url = `http://localhost:${port}`;
  return {
    url,
    webServer: {
      // 떠 있는 서버를 재사용하지 않는다. 해시가 겹치거나 남은 서버가 있으면 Playwright가 시작 전에
      // `already used`로 실패한다. `serve`는 포트가 쓰이면 다른 포트로 옮겨 뜨므로 이 확인에 의존한다.
      command: `yarn serve ${dir} -l ${port} --no-clipboard`,
      url,
      reuseExistingServer: false,
    },
  };
}
