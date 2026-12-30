// 驗證 dist/morlam-playing.js: 只貼演奏規格時, 一般 Strudel 程式也能用 .xxxstyle()
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { preprocess } from '../src/glue.mjs';
const bundle = fs.readFileSync('dist/morlam-playing.js', 'utf8');
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage(), PAGE = 'http://localhost/strudel-cc-sim.html';
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (u.includes('unpkg.com/@strudel/web')) return r.respond({ status: 200, contentType: 'application/javascript', body: fs.readFileSync('node_modules/@strudel/web/dist/index.js') }); if (u === PAGE) return r.respond({ status: 200, contentType: 'text/html', body: fs.readFileSync('test/strudel-cc-sim.html') }); return r.abort(); });
await page.goto(PAGE);
await page.waitForFunction('window.__ready === true', { timeout: 60000 });
let fail = 0;
for (const L of [{title:'fade (what code() writes)',code:'note("a3 c4 d4 e4").s("phin_rs").phinstyle(.7).fade(2).fadeOut(4, 8)'},{title:'phin',code:'note("a3 c4 d4 e4").s("phin_rs").phinstyle(.7)'},{title:'khaen',code:'note("a4 c5 d5 g5").s("khaen").clip(1).khaenstyle(.5, { avoid: "grace" })'},{title:'ranat',code:'note("a4 ~ c5 d5").s("ranat").ranatstyle(.6).art("auto ~ roll auto")'}]) {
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
