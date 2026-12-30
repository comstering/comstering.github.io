// CI가 Lighthouse를 나눠 돌릴 때 이번 작업이 잴 URL만 남긴 설정 파일을 만든다. 측정 조건과 차단선은 lighthouserc.json 그대로다.
//   node scripts/lighthouse-shard.mjs <번호 1..N> <N> <출력 파일>
import fs from "node:fs";

const [index, total] = process.argv.slice(2, 4).map(Number);
const output = process.argv[4];
if (!Number.isInteger(index) || !Number.isInteger(total) || index < 1 || index > total || !output) {
  console.error("사용법: node scripts/lighthouse-shard.mjs <번호 1..N> <N> <출력 파일>");
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync("lighthouserc.json", "utf8"));
const urls = config.ci.collect.url.filter((_, i) => i % total === index - 1);
// URL이 작업 수보다 적으면 lhci가 staticDistDir의 페이지를 임의로 고르므로 실패시킨다
if (urls.length === 0) {
  console.error(`${index}/${total}번 작업이 잴 URL이 없습니다. 작업 수를 줄여 주세요.`);
  process.exit(1);
}
config.ci.collect.url = urls;
fs.writeFileSync(output, JSON.stringify(config, null, 2));
console.log(urls.join("\n"));
