// `morlam play file`: a file written in another editor plays in the studio page, again after every save, and the terminal says how it went
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const BIN = fileURLToPath(new URL('../bin/morlam.mjs', import.meta.url)), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'morlam-play-')), FILE = path.join(dir, 'my song.morlam');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fail = 0, log = '';
const check = (name, ok, more = '') => { if (!ok) fail++; console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ': ' + more}`); };
const until = async (test, ms = 8000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(50)) if (await test()) return true; return false; };
fs.writeFileSync(FILE, "setcpm(130/4)\ntune: phin.play('1 2 3 5')\n");
const child = spawn(process.execPath, [BIN, 'play', 'my song.morlam', '--no-open'], { cwd: dir });
child.stdout.on('data', (d) => (log += d)); child.stderr.on('data', (d) => (log += d));
await until(() => /http:\S+/.test(log));
const url = log.match(/http:\S+/)[0];
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.goto(url);
const peak = () => page.evaluate(async () => { const l = window.__limiter; if (!l) return 0; const a = l.context.createAnalyser(); a.fftSize = 8192; l.connect(a); const d = new Float32Array(8192); let m = 0; for (let i = 0; i < 25; i++) { a.getFloatTimeDomainData(d); for (const v of d) m = Math.max(m, Math.abs(v)); await new Promise((r) => setTimeout(r, 60)); } return m; });
const plays = () => (log.match(/▶/g) ?? []).length;

check('before a click the terminal asks for one', await until(() => /Click once/.test(log)), log);
await page.mouse.click(600, 400);
check('after the click it plays', await until(() => plays() === 1) && (await peak()) > .01, log);
fs.writeFileSync(FILE + '.tmp', "setcpm(130/4)\nbeat: kick.groove('four')\n"); fs.renameSync(FILE + '.tmp', FILE);   // many editors save like this
check('a save plays the new version', await until(() => plays() === 2) && /kick/.test(await page.evaluate(() => window.__studio.editor.get())), log);
fs.writeFileSync(FILE, "setcpm(130/4)\nbeat: kik.groove('four')\n");
check('a mistake names file, line and word in the terminal', await until(() => /✗ .*my song\.morlam:2 .*kick/.test(log)), log);
check('and the last good version keeps playing', (await peak()) > .01);
fs.writeFileSync(FILE, "setcpm(130/4)\nbeat: kick.groove('four')\nk: khaen.play('6 _ 5 3')\n");
check('the corrected file plays', await until(() => plays() === 3), log);
check('other web pages cannot read the file', (await fetch(new URL('/play', url), { headers: { origin: 'http://example.com' } })).status === 403);
check('the page did not write to the file', /khaen/.test(fs.readFileSync(FILE, 'utf8')));
child.kill('SIGINT');
await wait(3500);
check('ending the command stops the sound', (await peak()) < .001);
for (const [args, want] of [[['play'], /Give a file/], [['play', 'song.txt'], /only plays \.morlam/], [['play', 'none.morlam'], /does not exist/]]) {
  const said = await new Promise((r) => { let s = ''; const c = spawn(process.execPath, [BIN, ...args], { cwd: dir }); c.stderr.on('data', (d) => (s += d)); c.on('close', () => r(s)); });
  check('morlam ' + args.join(' '), want.test(said), said);
}
await browser.close(); fs.rmSync(dir, { recursive: true });
console.log(fail ? `${fail} failed` : 'morlam play: all good');
process.exit(fail ? 1 : 0);
