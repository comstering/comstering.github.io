// 배포물의 /_img 중 어느 HTML·XML·JSON·JS·CSS도 가리키지 않는 파일. prune-output이 지우고 check-build-output이 다시 확인한다.
import fs from "node:fs";
import path from "node:path";

const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)],
    );

// 주소의 한글·공백은 %xx로 들어가므로 풀고, 파일 시스템의 NFD 이름에 대비해 NFC로 맞춘다
const decode = (text) =>
  text
    .replace(/(%[0-9a-f]{2})+/gi, (run) => {
      try {
        return decodeURIComponent(run);
      } catch {
        return run;
      }
    })
    .replaceAll("&amp;", "&")
    .replaceAll("&#x27;", "'")
    .normalize("NFC");

export const findUnusedImages = (outDir) => {
  const imageDir = path.join(outDir, "_img");
  if (!fs.existsSync(imageDir)) return [];
  const text = walk(outDir)
    .filter((file) => !file.startsWith(imageDir + path.sep) && /\.(html|xml|json|js|css|txt)$/.test(file))
    .map((file) => decode(fs.readFileSync(file, "utf8")))
    .join("\n");
  return walk(imageDir).filter((file) => {
    const url = `/${path.relative(outDir, file).split(path.sep).join("/")}`.normalize("NFC");
    return !text.includes(url);
  });
};
