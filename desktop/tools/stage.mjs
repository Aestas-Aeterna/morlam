// Copies what the app ships into app-res/: the language, the studio, Strudel and the sound pack, all from this repository.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DESK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ROOT = path.dirname(DESK), OUT = path.join(DESK, 'app-res'), LANG = path.join(OUT, 'morlam-lang');
const web = path.join(ROOT, 'node_modules/@strudel/web');
if (!fs.existsSync(path.join(web, 'dist/index.js'))) throw new Error('Strudel is missing: run "npm install" in the main folder first');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(LANG, { recursive: true });
for (const f of ['src', 'studio', 'server.mjs', 'package.json', 'LICENSE', 'CREDITS.md']) fs.cpSync(path.join(ROOT, f), path.join(LANG, f), { recursive: true });
fs.cpSync(path.join(ROOT, 'sounds'), path.join(OUT, 'sounds'), { recursive: true });
for (const f of ['package.json', 'LICENSE', 'dist/index.js']) fs.cpSync(path.join(web, f), path.join(LANG, 'node_modules/@strudel/web', f));
console.log('staged', OUT);
