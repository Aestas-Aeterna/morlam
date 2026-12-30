// Morlam desktop: starts the same offline studio server as `npx morlam`, then shows it in a window.
const { app, BrowserWindow, ipcMain, dialog, Menu, shell, protocol, net } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const RES = app.isPackaged ? path.join(process.resourcesPath, 'app-res') : path.join(__dirname, 'app-res');
let win = null;
let pendingFile = null;
let docDir = null;   // folder of the open .morlam file: samples('…', 'vocals/') reads relative paths from here

// morlam-doc://doc/<path> serves audio files from the open file's folder (and below it) to the studio page
protocol.registerSchemesAsPrivileged([
  { scheme: 'morlam-doc', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
  { scheme: 'morlam-voice', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);
const AUDIO = { '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.flac': 'audio/flac', '.m4a': 'audio/mp4', '.json': 'application/json' };
function serveDocFile(req) {
  const notFound = (why) => new Response(why, { status: 404, headers: { 'access-control-allow-origin': '*' } });
  if (!docDir) return notFound('no .morlam file is open');
  const rel = decodeURIComponent(new URL(req.url).pathname).replace(/^\/+/, '');
  const full = path.resolve(docDir, rel), type = AUDIO[path.extname(full).toLowerCase()];
  if (!full.startsWith(docDir + path.sep)) return notFound('outside the folder of the .morlam file');
  if (!type) return notFound('only audio files (wav, mp3, ogg, flac, m4a) and .json sample maps');
  if (!fs.existsSync(full)) return notFound('not found: ' + rel);
  return new Response(fs.readFileSync(full), { headers: { 'content-type': type, 'access-control-allow-origin': '*' } });
}

const fileArg = (argv) => argv.slice(1).find((a) => /\.morlam$/i.test(a) && fs.existsSync(a));
const readFile = (p) => { if (!/\.morlam$/i.test(p)) throw new Error('Morlam only opens .morlam files'); return { path: p, name: path.basename(p), text: fs.readFileSync(p, 'utf8') }; };

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', (_e, argv) => {
  const f = fileArg(argv);
  if (win) { if (win.isMinimized()) win.restore(); win.focus(); if (f) win.webContents.send('open-file', readFile(f)); }
});

async function startServer() {
  // the language package's own server, so the app and `npx morlam` behave the same
  const mod = await import(pathToFileURL(path.join(RES, 'morlam-lang', 'server.mjs')).href);
  const r = await mod.startStudio({ port: 0, host: '127.0.0.1', soundsDir: path.join(RES, 'sounds'), root: RES });
  return typeof r === 'string' ? r : r.url;
}

ipcMain.handle('open', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Morlam', extensions: ['morlam'] }] });
  return r.canceled ? null : readFile(r.filePaths[0]);
});
ipcMain.handle('save', async (_e, p, text) => { if (!/\.morlam$/i.test(p)) throw new Error('only .morlam files'); fs.writeFileSync(p, text, 'utf8'); return p; });
ipcMain.handle('saveAs', async (_e, text, name) => {
  const r = await dialog.showSaveDialog(win, { defaultPath: name || 'untitled.morlam', filters: [{ name: 'Morlam', extensions: ['morlam'] }] });
  if (r.canceled || !r.filePath) return null;
  if (!/\.morlam$/i.test(r.filePath)) r.filePath += '.morlam';
  fs.writeFileSync(r.filePath, text, 'utf8');
  return r.filePath;
});
ipcMain.on('version', (e) => { e.returnValue = app.getVersion(); });
// ── singing: one voicebank, never shipped in the app. `voice install` says where to download it on its author's own
// site and why (the author's terms); the person downloads the zip there and types `voice import` (no buttons) ──
// morlam-voice://f/<name> = a voicebank file, morlam-voice://sung/<key>.wav = a rendered line
// VOICE says where the voice comes from and what its author allows; the studio shows it before anything is downloaded.
// sha256 (when known) is checked on the whole zip, so a changed or broken file is never installed.
const VOICE = {
  id: 'leona', name: 'LEONA', author: 'Lotte V (lottev.moe)',
  credit: 'Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by Lotte V, CC BY 4.0. Vocoder meowcoder, CC BY-NC-SA 4.0. Files used unmodified.',
  page: 'https://github.com/lottev1991/LotteV-Voicebank-Update-Repo/releases/tag/v0.0.1b-leona',
  license: 'https://creativecommons.org/licenses/by/4.0/ (the voice), https://creativecommons.org/licenses/by-nc-sa/4.0/ (the vocoder)',
  limits: "Don't claim the voice as your own; no political, hateful or illegal use; warn before R-18 works; no pitchloids; don't sell or re-upload the files; songs made with this vocoder are non-commercial.",
  why: 'Lotte V asks that LEONA is not re-uploaded anywhere, so Morlam cannot ship it',
  file: 'LEONA.-Ubasti-.AI.for.DiffSinger.BETA.zip', size: 535539404,
  sha256: '29cf0dd46164c7e71785af1cccad5bef2dea3d4a8003fe751f342aa652ff6446',
  format: 'old',   // diffsinger.js: phoneme ids by line, no language ids, diffusion by speedup
  map: {   // path in the zip (under its top folder) → the name diffsinger.js loads
    'dsmain/phonemes.txt': 'phonemes.txt', 'dsmain/linguistic.onnx': 'linguistic-dur.onnx', 'dsdur/dur.onnx': 'dur.onnx',
    'dspitch/linguistic.onnx': 'linguistic-pitch.onnx', 'dspitch/pitch.onnx': 'pitch.onnx', 'dsmain/acoustic.onnx': 'acoustic.onnx',
    'dsvocoder/meowcoder.onnx': 'vocoder.onnx', 'dsmain/embeds/variance/variance_Core.emb': 'dur.emb',
    'dsmain/embeds/acoustic/acoustic_Core.emb': 'acoustic.emb', 'readme.txt': 'terms.txt',
  },
};
const VOICE_DIR = () => path.join(app.getPath('userData'), 'voice', VOICE.id);
const SUNG_DIR = () => path.join(app.getPath('userData'), 'sung', VOICE.id);   // lines sung by another voice are never reused
// voices from earlier versions (voice/<id> other than VOICE.id) and their sung lines: kept until `voice remove old`
const OLD_DIRS = () => ['voice', 'sung'].flatMap((top) => {
  const d = path.join(app.getPath('userData'), top);
  try { return fs.readdirSync(d).filter((n) => n !== VOICE.id).map((n) => path.join(d, n)); } catch (e) { return []; }
});
const dirMB = (d) => { let b = 0; const walk = (x) => { const st = fs.statSync(x); if (st.isDirectory()) for (const n of fs.readdirSync(x)) walk(path.join(x, n)); else b += st.size; }; try { walk(d); } catch (e) {} return Math.round(b / 1e6); };
const CMU_URL = 'https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict';
const VOICE_FILES = [...Object.values(VOICE.map), 'cmudict.dict'];
const voiceMissing = () => VOICE_FILES.filter((n) => !fs.existsSync(path.join(VOICE_DIR(), n)));
const sungFile = (key) => path.join(SUNG_DIR(), String(key).replace(/[^\w-]/g, '') + '.wav');
function serveVoice(req) {
  const u = new URL(req.url), name = decodeURIComponent(u.pathname).replace(/^\/+/, '');
  const head = { 'access-control-allow-origin': '*' };
  let full = null, type = 'application/octet-stream';
  if (u.host === 'f' && VOICE_FILES.includes(name)) full = path.join(VOICE_DIR(), name);
  if (u.host === 'sung' && /^[\w-]+\.wav$/.test(name)) { full = path.join(SUNG_DIR(), name); type = 'audio/wav'; }
  if (!full || !fs.existsSync(full)) return new Response('not found', { status: 404, headers: head });
  return new Response(fs.readFileSync(full), { headers: { ...head, 'content-type': type } });
}
// a fetch that says in plain words what went wrong
async function fetchOrSay(url, what) {
  let r;
  try { r = await net.fetch(url); } catch (e) { throw new Error(`${what} could not be reached (${e.message}): check the internet connection and type voice import again`); }
  if (!r.ok) throw new Error(`${what} answered HTTP ${r.status}: try voice import again later`);
  return r;
}
let installing = null;
// zipFile: the zip the person downloaded from VOICE.page
async function installVoice(send, zipFile) {
  const { Unzip, UnzipInflate } = require('fflate');
  const dir = VOICE_DIR(); fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(path.join(dir, 'cmudict.dict'))) {
    send({ stage: 'dictionary' });
    const r = await fetchOrSay(CMU_URL, 'the pronunciation dictionary (github.com/cmusphinx)');
    fs.writeFileSync(path.join(dir, 'cmudict.dict'), Buffer.from(await r.arrayBuffer()));
  }
  if (!voiceMissing().length) return;
  const total = fs.statSync(zipFile).size;
  if (total < VOICE.size * 0.9) throw new Error(`${path.basename(zipFile)} is ${Math.round(total / 1e6)} MB, the ${VOICE.name} zip is about ${Math.round(VOICE.size / 1e6)} MB: the download is not finished, or it is another file`);
  const it = fs.createReadStream(zipFile, { highWaterMark: 1 << 20 })[Symbol.asyncIterator]();
  const reader = { read: async () => { const n = await it.next(); return n.done ? { done: true } : { done: false, value: new Uint8Array(n.value) }; } };
  const hash = require('node:crypto').createHash('sha256');
  const writes = [], parts = [];
  const uz = new Unzip(); uz.register(UnzipInflate);
  uz.onfile = (f) => {
    const rel = f.name.replace(/^[^/]+\//, '');
    const name = VOICE.map[rel];
    if (!name) return;
    const tmp = path.join(dir, name + '.part'), out = fs.createWriteStream(tmp);
    parts.push([tmp, path.join(dir, name)]);
    writes.push(new Promise((ok, bad) => {
      f.ondata = (err, chunk, final) => { if (err) return bad(err); out.write(Buffer.from(chunk)); if (final) out.end(ok); };
    }));
    f.start();
  };
  const clean = () => { for (const [tmp] of parts) try { fs.rmSync(tmp, { force: true }); } catch (e) {} };
  let got = 0, last = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      got += value.length; hash.update(value); uz.push(value, false);
      if (got - last > 4e6) { last = got; send({ stage: 'import', f: got / total, mb: Math.round(got / 1e6), of: Math.round(total / 1e6) }); }
    }
    uz.push(new Uint8Array(0), true);
    await Promise.all(writes);
  } catch (e) { clean(); throw new Error(`${path.basename(zipFile)} is not a whole zip (${e.message}): download it again from ${VOICE.page}`); }
  const sum = hash.digest('hex');
  if (VOICE.sha256 && sum !== VOICE.sha256) { clean(); throw new Error(`that is not the ${VOICE.name} file Morlam expects (checksum differs): download it again from ${VOICE.page}`); }
  for (const [tmp, final] of parts) fs.renameSync(tmp, final);   // only now: a broken or wrong zip leaves nothing half-installed
  const miss = voiceMissing(); if (miss.length) throw new Error(`that zip is not the ${VOICE.name} voice: it has no ` + miss.join(', '));
}
const voiceJob = (e, zipFile) => {
  const send = (m) => { try { e.sender.send('voice-progress', m); } catch (er) {} };
  installing ??= installVoice(send, zipFile).finally(() => { installing = null; });
  return installing.then(() => ({ ok: true }), (err) => ({ ok: false, error: String(err.message || err) }));
};
// `about` in the command line: the credits and license that ship with the app (one list, CREDITS.md, kept by the repo)
ipcMain.handle('about', () => {
  const read = (n) => { try { return fs.readFileSync(path.join(RES, 'morlam-lang', n), 'utf8'); } catch (e) { return null; } };
  const lic = read('LICENSE');
  return { credits: read('CREDITS.md'), license: lic ? lic.split('\n').find((l) => l.trim()) : null };
});
ipcMain.handle('voice-status', () => {
  const { map, ...info } = VOICE;
  const old = OLD_DIRS();
  return { missing: voiceMissing(), dir: VOICE_DIR(), ...info, mb: Math.round(VOICE.size / 1e6), oldMB: old.reduce((a, d) => a + dirMB(d), 0), old: old.length };
});
// sung lines from before an update: their names start with the old REV (voice.js: r<hash>-<key>.wav), and the newest
// file always carries the current one, because every line sung since the update uses it
function staleSung() {
  const d = SUNG_DIR(); let fs_ = [];
  try { fs_ = fs.readdirSync(d).filter((n) => /^r[0-9a-f]+-.*\.wav$/.test(n)).map((n) => ({ n, t: fs.statSync(path.join(d, n)).mtimeMs })); } catch (e) { return []; }
  if (!fs_.length) return [];
  const rev = fs_.reduce((a, b) => (b.t > a.t ? b : a)).n.split('-')[0];
  return fs_.filter((f) => f.n.split('-')[0] !== rev).map((f) => path.join(d, f.n));
}
ipcMain.handle('voice-remove-old', () => {
  const old = [...OLD_DIRS(), ...staleSung()], mb = old.reduce((a, d) => a + dirMB(d), 0);
  for (const d of old) fs.rmSync(d, { recursive: true, force: true });
  return { removed: old.length, mb };
});
// voice import [path]: the typed path, or else the zip in Downloads (MORLAM_VOICE_ZIP: a local copy, for testing)
ipcMain.handle('voice-import', (e, typed) => {
  const tries = [typed, process.env.MORLAM_VOICE_ZIP, path.join(app.getPath('downloads'), VOICE.file)].filter(Boolean);
  const zip = tries.find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
  if (!zip) return { ok: false, error: typed ? `there is no file at ${typed}` : `${VOICE.file} is not in ${app.getPath('downloads')}: download it from ${VOICE.page}, or type voice import followed by where the zip is` };
  return voiceJob(e, zip);
});
ipcMain.handle('voice-page', () => shell.openExternal(VOICE.page).then(() => VOICE.page));
ipcMain.handle('sung-has', (_e, key) => fs.existsSync(sungFile(key)));
ipcMain.handle('sung-put', (_e, key, bytes) => { fs.mkdirSync(SUNG_DIR(), { recursive: true }); fs.writeFileSync(sungFile(key), Buffer.from(bytes)); return true; });
ipcMain.on('title', (_e, t) => win?.setTitle(t));
ipcMain.on('docpath', (_e, p) => { docDir = p && /\.morlam$/i.test(p) ? path.dirname(path.resolve(p)) : null; });
ipcMain.on('ready', () => { if (pendingFile) { win.webContents.send('open-file', readFile(pendingFile)); pendingFile = null; } });

// Windows: make double-clicking a .morlam file open this app (per user, no admin rights needed).
function registerFileType() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  const exe = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
  const { execFile } = require('node:child_process');
  const reg = (args) => new Promise((res) => execFile('reg', args, { windowsHide: true }, () => res()));
  const K = 'HKCU\\Software\\Classes';
  Promise.resolve()
    .then(() => reg(['add', K + '\\.morlam', '/ve', '/d', 'Morlam.File', '/f']))
    .then(() => reg(['add', K + '\\Morlam.File', '/ve', '/d', 'Morlam code', '/f']))
    .then(() => reg(['add', K + '\\Morlam.File\\DefaultIcon', '/ve', '/d', `"${exe}",0`, '/f']))
    .then(() => reg(['add', K + '\\Morlam.File\\shell\\open\\command', '/ve', '/d', `"${exe}" "%1"`, '/f']));
}

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  protocol.handle('morlam-doc', serveDocFile);
  protocol.handle('morlam-voice', serveVoice);
  registerFileType();
  pendingFile = fileArg(process.argv) || null;
  const url = await startServer();
  win = new BrowserWindow({
    width: 1280, height: 820, backgroundColor: '#1430d6', title: 'morlam', autoHideMenuBar: true, icon: path.join(__dirname, 'icon.png'),   // Windows takes the .exe's icon
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false, autoplayPolicy: 'no-user-gesture-required', spellcheck: false },
  });
  win.webContents.setWindowOpenHandler(({ url: u }) => { if (/^https:/.test(u)) shell.openExternal(u); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith(url)) e.preventDefault(); });
  // DevTools only on Ctrl+Shift+I, for debugging
  win.webContents.on('before-input-event', (e, i) => { if (i.control && i.shift && i.key.toLowerCase() === 'i') win.webContents.toggleDevTools(); });
  await win.loadURL(new URL('/studio/', url).href);
});
app.on('window-all-closed', () => app.quit());
