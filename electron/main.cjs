const { app, BrowserWindow, ipcMain, Menu, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');
const crypto = require('crypto');
const { mergeStates } = require('./merge.cjs');

let mainWindow = null;
let DATA_DIR = null;
let DATA_FILE = null;
let prefsFile = null;
let currentState = null; // last state written by renderer (used by sync server)
let server = null;
let syncCode = null;
let lastBackup = null;

function isWritable(dir) {
  try { const p = path.join(dir, '.os-write-test'); fs.writeFileSync(p, 'x'); fs.unlinkSync(p); return true; } catch (e) { return false; }
}

function resolveDataDir() {
  const envDir = process.env.PORTABLE_EXECUTABLE_DIR;
  if (envDir) {
    const d = path.join(envDir, 'OpenShifting-data');
    try { fs.mkdirSync(d, { recursive: true }); return d; } catch (e) {}
  }
  if (app.isPackaged) {
    const dir = path.dirname(app.getPath('exe'));
    const lower = dir.toLowerCase();
    const isSystem = lower.includes('program files') || lower.includes('\\programs') || lower.includes('appdata');
    if (!isSystem && isWritable(dir)) {
      const d = path.join(dir, 'OpenShifting-data');
      try { fs.mkdirSync(d, { recursive: true }); return d; } catch (e) {}
    }
  }
  return path.join(app.getPath('userData'), 'data');
}

function initPaths() {
  DATA_DIR = resolveDataDir();
  fs.mkdirSync(DATA_DIR, { recursive: true });
  DATA_FILE = path.join(DATA_DIR, 'openshifting-data.json');
  prefsFile = path.join(DATA_DIR, 'prefs.json');
}

function readData() {
  try {
    if (fs.existsSync(DATA_FILE)) return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) { console.error('readData failed', e.message); }
  return null;
}

function writeData(obj) {
  try {
    const tmp = DATA_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
    fs.renameSync(tmp, DATA_FILE);
    return true;
  } catch (e) { console.error('writeData failed', e.message); return false; }
}

function backupData(obj) {
  try {
    const dir = path.join(DATA_DIR, 'backups');
    fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, 'openshifting-backup-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json');
    fs.writeFileSync(f, JSON.stringify(obj, null, 2), 'utf8');
    return f;
  } catch (e) { return null; }
}

app.setName('OpenShifting');
// portable build keeps the browser storage next to the exe, not in the shared AppData profile
{ const d = resolveDataDir(); if (d.endsWith('OpenShifting-data')) app.setPath('userData', path.join(d, 'profile')); }

function createWindow() {
  const iconPath = path.join(__dirname, '..', 'build', 'icon.ico');
  mainWindow = new BrowserWindow({
    width: 1180, height: 800, minWidth: 760, minHeight: 560,
    backgroundColor: '#0b1020',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    title: 'OpenShifting',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      spellcheck: true
    }
  });
  Menu.setApplicationMenu(null);
  mainWindow.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => { if (/^(https?|mailto):/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  mainWindow.webContents.on('will-navigate', (e, u) => { if (u !== mainWindow.webContents.getURL()) e.preventDefault(); });
  mainWindow.on('closed', () => { mainWindow = null; });
}

/* ---------------- sync server ---------------- */
function lanAddresses() {
  const out = [];
  const ifs = os.networkInterfaces();
  Object.keys(ifs).forEach(name => {
    (ifs[name] || []).forEach(i => {
      if (i.family === 'IPv4' && !i.internal) out.push(i.address);
    });
  });
  return out;
}

function makeQr(text) {
  try {
    const QRCode = require('qrcode');
    return QRCode.toDataURL(text, { width: 340, margin: 1 });
  } catch (e) { return null; }
}

async function syncInfoPayload() {
  const port = server ? server.address().port : 0;
  const addrs = lanAddresses();
  const host = addrs[0] || '127.0.0.1';
  return {
    port, addresses: addrs, code: syncCode,
    qr: syncCode && port ? await makeQr(JSON.stringify({ t: 'openshifting-sync', host, port, code: syncCode })) : null
  };
}

function startSyncServer(port) {
  return new Promise((resolve, reject) => {
    if (server) { syncInfoPayload().then(resolve, reject); return; }
    let fails = 0;
    syncCode = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
    server = http.createServer((req, res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
      if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
      if (req.method === 'GET' && req.url === '/ping') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, app: 'OpenShifting' }));
        return;
      }
      if (req.method === 'POST' && req.url === '/sync') {
        let body = '';
        req.on('data', c => { body += c; if (body.length > 20 * 1024 * 1024) req.destroy(); });
        req.on('end', () => {
          try {
            const msg = JSON.parse(body || '{}');
            if (fails >= 5 || String(msg.code) !== syncCode) { fails++; res.writeHead(403, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: 'bad code' })); return; }
            const disk = readData();
            let base = currentState || (disk && disk.state) || null;
            if (!base) { res.writeHead(500, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: 'desktop locked' })); return; }
            const merged = mergeStates(base, msg.state || {});
            currentState = merged;
            // write to disk while preserving vault/prefs shape if any
            if (disk && disk.vault) { /* locked: keep vault, store plaintext only in memory? avoid writing plaintext on locked vault */ }
            else writeData({ state: merged, prefs: (disk && disk.prefs) || {} });
            if (mainWindow && mainWindow.webContents) mainWindow.webContents.send('os:syncEvent', { type: 'synced', state: merged });
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: true, state: merged }));
          } catch (e) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: false, error: e.message }));
          }
        });
        return;
      }
      res.writeHead(404); res.end('OpenShifting sync server');
    });
    server.on('error', (err) => { server = null; reject(err); });
    server.listen(port || 43777, '0.0.0.0', async () => {
      try { resolve(await syncInfoPayload()); } catch (e) { resolve({ port, addresses: lanAddresses(), code: syncCode, qr: null }); }
    });
  });
}

function stopSyncServer() {
  return new Promise((resolve) => {
    if (!server) return resolve(true);
    const s = server; server = null; syncCode = null;
    s.close(() => resolve(true));
    setTimeout(() => resolve(true), 800);
  });
}

/* ---------------- ipc ---------------- */
// AI requests go through the main process: no CORS limits
ipcMain.handle('os:ai', async (_e, url, key, body) => {
  try {
    if (!/^https:\/\//.test(url)) return { error: 'Адрес должен начинаться с https://' };
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify(body), signal: AbortSignal.timeout(180000) });
    if (!r.ok) return { error: 'Ошибка сервиса: HTTP ' + r.status };
    const j = await r.json();
    const text = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    return text ? { text: text.replace(/<think>[\s\S]*?<\/think>/g, '').trim() } : { error: 'Пустой ответ' };
  } catch (e) { return { error: e.message }; }
});
// voice input: Grok API or local whisper.cpp (official downloads only)
async function download(url, to) {
  if (fs.existsSync(to)) return;
  const r = await fetch(url);
  if (!r.ok) throw new Error('Не удалось скачать: HTTP ' + r.status);
  await require('stream/promises').pipeline(require('stream').Readable.fromWeb(r.body), fs.createWriteStream(to + '.part'));
  fs.renameSync(to + '.part', to);
}
const findFile = (dir, name) => fs.readdirSync(dir, { recursive: true }).map(String).find(f => path.basename(f) === name);
async function whisper(wav) {
  if (process.platform !== 'win32') throw new Error('Локальный Whisper пока только для Windows');
  const run = require('util').promisify(require('child_process').execFile);
  const dir = path.join(app.getPath('userData'), 'whisper');
  fs.mkdirSync(dir, { recursive: true });
  if (!findFile(dir, 'whisper-cli.exe')) {
    const rel = await (await fetch('https://api.github.com/repos/ggml-org/whisper.cpp/releases?per_page=15')).json();
    const asset = Array.isArray(rel) && rel.flatMap(x => x.assets).find(a => a.name === 'whisper-bin-x64.zip');
    if (!asset) throw new Error('Не нашёл сборку Whisper на GitHub, попробуйте позже');
    const zip = path.join(dir, 'bin.zip');
    await download(asset.browser_download_url, zip);
    if (asset.digest) {
      const sum = 'sha256:' + require('crypto').createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
      if (sum !== asset.digest) { fs.unlinkSync(zip); throw new Error('Файл скачался повреждённым'); }
    }
    await run(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-xf', zip, '-C', dir]);
  }
  const name = require('os').totalmem() > 6e9 ? 'ggml-small.bin' : 'ggml-base.bin';
  const model = path.join(dir, name);
  await download('https://huggingface.co/ggerganov/whisper.cpp/resolve/main/' + name, model);
  const input = path.join(dir, 'voice.wav');
  fs.writeFileSync(input, Buffer.from(wav));
  try {
    const out = await run(path.join(dir, findFile(dir, 'whisper-cli.exe')), ['-m', model, '-f', input, '-l', 'auto', '-nt', '-np'], { maxBuffer: 1e7, timeout: 600000 });
    return out.stdout.trim();
  } finally { fs.unlinkSync(input); }
}
ipcMain.handle('os:stt', async (_e, prov, key, wav) => {
  try {
    if (prov !== 'grok') return { text: await whisper(wav) };
    if (!key) return { error: 'Добавьте ключ xAI в настройках' };
    const form = new FormData();
    form.append('model', 'grok-voice-transcribe-2.0');
    form.append('file', new Blob([wav], { type: 'audio/wav' }), 'voice.wav');
    const r = await fetch('https://api.x.ai/v1/stt', { method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: form });
    if (!r.ok) return { error: 'Ошибка Grok: HTTP ' + r.status };
    return { text: (await r.json()).text || '' };
  } catch (e) { return { error: e.message }; }
});
ipcMain.handle('os:readData', () => readData());
ipcMain.handle('os:writeData', (_e, obj) => {
  if (obj && obj.state) currentState = obj.state;
  return writeData(obj);
});
ipcMain.handle('os:backupData', (_e, obj) => backupData(obj));
ipcMain.handle('os:syncStart', async (_e, port, state) => {
  if (state) currentState = state;
  return startSyncServer(port);
});
ipcMain.handle('os:syncStop', async () => { await stopSyncServer(); return true; });
ipcMain.handle('os:syncInfo', async () => server ? syncInfoPayload() : null);

app.whenReady().then(() => {
  initPaths();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { stopSyncServer(); if (process.platform !== 'darwin') app.quit(); });
app.on('before-quit', () => { stopSyncServer(); });
