// `yarn build` 뒤에 실행(postbuild). 본문 이미지 원본은 변환본(/_img)으로 대체돼 쓰이지 않으므로
// 배포 산출물(out/, 광고 라이브 빌드는 NEXT_DIST_DIR)에서만 뺀다. 저장소의 원본은 그대로 둔다. (썸네일은 og:image라 남긴다)
import fs from "node:fs";
import path from "node:path";
import { findUnusedImages } from "./unused-images.mjs";

const outDir = path.resolve(process.env.NEXT_DIST_DIR ?? "out");
const target = path.join(outDir, "images", "posts", "contents");
if (fs.existsSync(target)) {
  fs.rmSync(target, { recursive: true });
  console.log("out/images/posts/contents 제거 (변환본 /_img 사용)");
}

// 글이 쓰지 않는 변환본(안 쓰는 원본, draft 글 전용)과 manifest.json도 뺀다
const unused = findUnusedImages(outDir);
for (const file of unused) fs.rmSync(file);
if (unused.length > 0) console.log(`out/_img에서 쓰지 않는 파일 ${unused.length}개 제거`);
