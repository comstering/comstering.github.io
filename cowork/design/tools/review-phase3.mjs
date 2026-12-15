// Phase 3 구현(빌드한 out/)을 시안과 대조하는 측정·스크린샷 스크립트. 디자인 41번용.
//   구현: yarn build 후 out/을 정적 서버로 띄운다(예: python3 -m http.server 4100 --directory out)
//   시안: 저장소(체크아웃) 루트에서 python3 -m http.server 4200 (시안이 ../../../public 이미지를 참조한다)
//   PLAYWRIGHT=<경로>/node_modules/playwright/index.mjs IMPL=http://localhost:4100 MOCK=http://localhost:4200/cowork/design/site \
//     node cowork/design/tools/review-phase3.mjs <스크린샷 폴더>
// 환경: Playwright Chromium. 360px은 실제 Chrome 창 최소폭(406px) 때문에 Chromium으로 잰다.
import fs from 'node:fs';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const IMPL = process.env.IMPL || 'http://localhost:4100';
const MOCK = process.env.MOCK || 'http://localhost:4200/cowork/design/site';
const shots = process.argv[2]; if (shots) fs.mkdirSync(shots, { recursive: true });
// [이름, 시안 파일, 구현 경로]
const pairs = [
  ['tags', 'tags.html', '/tags'],
  ['tag-kubernetes', 'tag.html', '/tags/kubernetes'],
  ['tag-single', 'tag-single.html', '/tags/unmanaged-pod-watcher'],
  ['series-index', 'series-index.html', '/series'],
  ['series-eks', 'series.html', '/series/eks-from-scratch'],
  ['series-cilium', 'series-cilium.html', '/series/cilium-on-eks'],
  ['home', 'index.html', '/'],
  ['post', 'post.html', '/posts/custom-networking-karpenter-eni-troubleshooting'],
];
const measure = () => {
  const r = (e) => { const b = e.getBoundingClientRect(); return `${Math.round(b.width)}×${Math.round(b.height)}`; };
  const txt = (e) => e?.textContent.replace(/\s+/g, ' ').trim().slice(0, 90) ?? null;
  const main = document.querySelector('main');
  const tagLinks = [...main.querySelectorAll('a[href*="/tags/"], a[href$="tag.html"], a[href*="tag-single"]')].filter((a) => /^#/.test(a.textContent.trim()) || a.classList.contains('tag'));
  const small = [...document.querySelectorAll('main a, main button')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height < 44 && getComputedStyle(e).display !== 'inline' && !e.closest('.sr-only') && !e.classList.contains('anchor'); }).map((e) => `${txt(e)?.slice(0, 24)} ${r(e)}`);
  return {
    overflow: document.documentElement.scrollWidth - innerWidth, pageH: document.documentElement.scrollHeight,
    h1: [...document.querySelectorAll('h1')].map(txt), h2: [...main.querySelectorAll('h2')].map(txt),
    path: txt(document.querySelector('nav[aria-label="현재 위치"]')), lead: txt(main.querySelector('h1 ~ p, header p')),
    postItems: main.querySelectorAll('article, .post-item').length,
    tagLinkHeights: [...new Set(tagLinks.map(r))].slice(0, 5), tagLinkCount: tagLinks.length,
    smallTargets: small.slice(0, 8), smallCount: small.length,
    mainText: main.innerText.replace(/\s+/g, ' ').slice(0, 260),
  };
};
const b = await chromium.launch();
for (const [w, h] of [[1280, 800], [360, 640]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { localStorage.setItem('theme', 'dark'); } catch (e) {} });
  for (const [name, mock, impl] of pairs) {
    for (const [kind, url] of [['mock', `${MOCK}/${mock}`], ['impl', IMPL + impl]]) {
      const page = await ctx.newPage();
      const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 80)); });
      const res = await page.goto(url, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(700);
      const m = await page.evaluate(measure);
      console.log(`## ${w} ${name} ${kind} status=${res?.status()} errs=${errs.length}`); console.log(JSON.stringify(m));
      if (shots) await page.screenshot({ path: `${shots}/${name}-${kind}-${w}.png`, fullPage: true });
      await page.close();
    }
  }
  await ctx.close();
}
await b.close();
