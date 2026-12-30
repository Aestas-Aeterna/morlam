#!/usr/bin/env node
// morlam command
//   morlam                 open the Morlam studio (local, offline)
//   morlam studio [--port 8080] [--no-open]
//   morlam play <file>     play a .morlam file you write in another editor (VS Code, Cursor, JetBrains …), again on every save
//   morlam check <file>    check a .morlam file: errors, warnings, and what it plays
//   morlam code <file>     convert a .morlam file to plain Strudel code
//   morlam sounds          show where the sound pack is and what it contains
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const [cmd = 'studio', ...rest] = process.argv.slice(2);
const flag = (k) => rest.includes(k);
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
const soundsDir = path.resolve(opt('--sounds', process.env.MORLAM_SOUNDS ?? path.join(ROOT, 'sounds')));

function openBrowser(url) {
  const [c, a] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  const p = spawn(c, a, { stdio: 'ignore', detached: true });
  p.on('error', () => console.log('  No browser opened by itself. Open the address above.'));   // for example on a server or in a container
  p.unref();
}

async function studio() {
  const { startStudio } = await import('../server.mjs');
  const { url } = await startStudio({ port: +opt('--port', 0) || 0, soundsDir });
  console.log(`Morlam ${pkg.version} studio: ${url}`);
  if (!fs.existsSync(path.join(soundsDir, 'strudel.json'))) console.log('(no sound pack found, synths only)');
  console.log('Press Ctrl+C to stop. Chrome, Edge or Firefox recommended.');
  if (!flag('--no-open')) openBrowser(url);
}

// the file is written in the person's own editor; the studio page plays it, because sound needs a browser
async function play() {
  const given = rest.find((x, i) => !x.startsWith('--') && !['--port', '--sounds'].includes(rest[i - 1])), file = given && path.resolve(given);
  if (!file) { console.error('Give a file: morlam play my-song.morlam'); process.exit(2); }
  if (!/\.morlam$/i.test(file)) { console.error(`✗ Morlam only plays .morlam files (got ${given})`); process.exit(2); }
  if (!fs.existsSync(file)) { console.error(`✗ ${given} does not exist yet. Save it in your editor first.`); process.exit(1); }
  const { startStudio } = await import('../server.mjs');
  const clean = (t) => String(t).replace(/[\x00-\x08\x0b-\x1f\x7f]/g, ''), now = () => new Date().toLocaleTimeString('en-GB');
  const onPlayed = ({ ok, text, line, wait, note }) => {
    if (wait) console.log('  Click once in the page to hear it. Browsers need that before they make sound.');
    else if (ok) console.log(`▶ ${now()} playing ${given}${note ? '\n  ' + clean(note) : ''}`);
    else console.error(`✗ ${now()} ${given}${+line ? ':' + +line : ''}  ${clean(text)}`);
  };
  const { url } = await startStudio({ port: +opt('--port', 0) || 0, soundsDir, playFile: file, onPlayed });
  console.log(`Morlam ${pkg.version} plays ${given}: ${url}?play\nSave the file in your editor to hear the change. Press Ctrl+C here to stop.`);
  if (!flag('--no-open')) openBrowser(url + '?play');
}

async function check(asCode) {
  const file = rest.find((x) => !x.startsWith('--'));
  if (!file) { console.error('Give a file: morlam ' + (asCode ? 'code' : 'check') + ' my-song.morlam'); process.exit(2); }
  const log = console.log, warn = console.warn; console.log = console.warn = () => {}; // hide Strudel's loading messages
  const { runMorlam } = await import('../src/node-run.mjs');
  console.log = log; console.warn = warn;
  const r = runMorlam(fs.readFileSync(file, 'utf8'), { synthsFile: path.join(soundsDir, 'morlam-synths.js') });
  if (!r.ok) { console.error('✗ ' + r.error); process.exit(1); }
  if (asCode) { console.log(r.code()); return; }
  console.log(r.explain());
  for (const p of r.prints) console.log(String(p));
  console.log('✓ no errors');
}

function sounds() {
  const j = path.join(soundsDir, 'strudel.json');
  if (!fs.existsSync(j)) { console.log('No sound pack at ' + soundsDir); process.exit(1); }
  const names = Object.keys(JSON.parse(fs.readFileSync(j, 'utf8')));
  console.log(`Sound pack: ${soundsDir}\n${names.length} sample names: ${names.join(', ')}`);
}

const cmds = { studio, play, check: () => check(false), code: () => check(true), sounds, '--version': () => console.log(pkg.version), help: () => console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 9).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')) };
cmds['-h'] = cmds['--help'] = cmds.help;
if (!cmds[cmd]) { console.error(`Unknown command "${cmd}". Commands: studio, play, check, code, sounds, help`); process.exit(2); }
await cmds[cmd]();
