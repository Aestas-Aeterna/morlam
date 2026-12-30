// 驗證 dist/morlam-for-strudel.js: 在只有 @strudel/web 的頁面上 (像 strudel.cc), 
// 把 bundle＋每堂課 (改用單引號)一起交給 Strudel 的 evaluate(), 確認能執行、有聲音事件
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { LESSONS } from '../src/lessons.mjs';
import { preprocess } from '../src/glue.mjs';
const bundle = fs.readFileSync('dist/morlam-for-strudel.js', 'utf8');
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage(), PAGE = 'http://localhost/strudel-cc-sim.html';
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (u.includes('unpkg.com/@strudel/web')) return r.respond({ status: 200, contentType: 'application/javascript', body: fs.readFileSync('node_modules/@strudel/web/dist/index.js') }); if (u === PAGE) return r.respond({ status: 200, contentType: 'text/html', body: fs.readFileSync('test/strudel-cc-sim.html') }); return r.abort(); });
await page.goto(PAGE);
await page.waitForFunction('window.__ready === true', { timeout: 60000 });
let fail = 0;
for (const L of LESSONS) {
  const src = bundle + '\n' + preprocess(L.code);
  const r = await page.evaluate(async (src) => {
    window.__err = null;
    try { const p = await evaluate(src); hush(); if (window.__err) return 'ERR ' + window.__err.message; return p ? p.queryArc(0, 4).filter((h) => h.hasOnset()).length : 'no pattern'; } catch (e) { return 'ERR ' + e.message; }
  }, src);
  const ok = typeof r === 'number' && r > 0;
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${L.title}：${r}`);
}
await browser.close();
process.exit(fail ? 1 : 0);
