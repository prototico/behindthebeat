const { app, BrowserWindow, ipcMain, screen, safeStorage, Tray, Menu, nativeImage } = require('electron');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const lyrics = require('./lyrics');
const translate = require('./translate');

let win, ps;
let quitting = false;
let pinned = false;
let mini = false;                  // modo "só a linha atual"
let tray = null;
let restoreBounds = null;          // tamanho/posição antes de maximizar ou encaixar
const MIN_W = 360, MIN_H = 360;
const MINI_MIN_W = 260, MINI_MIN_H = 64;   // tamanho mínimo no modo "só a linha atual"
const SNAP_PX = 6;                 // distância da borda do monitor para encaixar ao soltar a janela

// ── Log (userData/behindthebeat.log) — ajuda a entender bugs de detecção ──
let logFile = null;
const lastLogAt = {};
function log(msg, key = msg, everyMs = 0) {
  try {
    if (everyMs && Date.now() - (lastLogAt[key] || 0) < everyMs) return;
    lastLogAt[key] = Date.now();
    if (!logFile) logFile = path.join(app.getPath('userData'), 'behindthebeat.log');
    try { if (fs.statSync(logFile).size > 200 * 1024) fs.unlinkSync(logFile); } catch {}
    fs.appendFileSync(logFile, `${new Date().toISOString()} ${msg}\n`);
  } catch {}
}

// ── Leitor de mídia do Windows (smtc.ps1) ──
function parseMedia(line) {
  try { return JSON.parse(line); } catch {}
  try { return JSON.parse(line.replace(/^﻿/, '').replace(/:\s*(?:NaN|-?Infinity)/g, ':0')); }
  catch { log(`JSON inválido do leitor de mídia: ${line.slice(0, 200)}`, 'badjson', 10000); return null; }
}

let lastTrackLog = '';
function startMediaWatcher() {
  ps = spawn('powershell.exe', [
    '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'smtc.ps1').replace('app.asar', 'app.asar.unpacked'),
  ], { windowsHide: true });
  let buf = '';
  ps.stdout.setEncoding('utf8');
  ps.stdout.on('data', (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line || !win || win.isDestroyed()) continue;
      const m = parseMedia(line);
      if (!m) continue;
      const t = `${m.app || ''} | ${m.artist || ''} - ${m.title || ''} | ${m.duration || 0}s`;
      if (m.active && t !== lastTrackLog) { lastTrackLog = t; log(`[faixa] ${t} [${(m.sessions || []).join('; ')}]`); }
      if (m.error) log(`[leitor] ${m.error}`, `err:${m.error}`, 30000);
      win.webContents.send('media', m);
    }
  });
  ps.stderr.on('data', (d) => { console.error('[smtc]', String(d)); log(`[smtc stderr] ${String(d).slice(0, 300)}`, 'stderr', 10000); });
  ps.on('error', (e) => log(`[smtc] não foi possível iniciar o PowerShell: ${e.message}`));
  ps.on('exit', (code) => {
    log(`[smtc] leitor encerrou (código ${code})`);
    if (quitting) return;
    if (win && !win.isDestroyed()) win.webContents.send('media', { active: false, error: 'Leitor de mídia reiniciando…' });
    setTimeout(() => { if (!quitting) startMediaWatcher(); }, 1500);   // se o leitor cair, volta sozinho
  });
}

// ── Tamanho da janela ──
// A janela é transparente (para o gradiente) e, no Windows, janelas transparentes não maximizam, não
// redimensionam e não "encaixam" nas bordas sozinhas. Por isso tudo isso é feito aqui, via setBounds.
function rects() {
  const d = screen.getDisplayMatching(win.getBounds());
  return { max: d.workArea, full: d.bounds };
}
function sameRect(a, b) {
  return Math.abs(a.x - b.x) <= 2 && Math.abs(a.y - b.y) <= 2 && Math.abs(a.width - b.width) <= 2 && Math.abs(a.height - b.height) <= 2;
}
function sizeState() {
  const r = rects(), b = win.getBounds();
  return sameRect(b, r.full) ? 'full' : sameRect(b, r.max) ? 'max' : 'normal';
}
function sendState() {
  if (win && !win.isDestroyed()) win.webContents.send('win:state', sizeState());
}
function applyTop(full) {
  if (full) win.setAlwaysOnTop(true, 'screen-saver');
  else if (pinned || mini) win.setAlwaysOnTop(true, 'floating');     // o modo mini fica sempre por cima
  else win.setAlwaysOnTop(false, 'normal');
}

// ── Ajustes guardados (cache.json): posição/tamanho, modo mini, bandeja ──
const gs = (k, d) => { const v = lyrics.getSettings()[k]; return v === undefined ? d : v; };
function pushSettings() { if (win && !win.isDestroyed()) win.webContents.send('settings:changed', lyrics.getSettings()); }
function setSetting(patch) { lyrics.setSettings(patch); pushSettings(); updateTray(); }

// Só aceita posição/tamanho salvos se ainda couberem em algum monitor (monitor desligado, resolução mudou…)
function validBounds(b, minW, minH) {
  if (!b || ![b.x, b.y, b.width, b.height].every(Number.isFinite)) return null;
  if (b.width < minW || b.height < minH) return null;
  for (const d of screen.getAllDisplays()) {
    const w = d.workArea;
    const ox = Math.min(b.x + b.width, w.x + w.width) - Math.max(b.x, w.x);
    const oy = Math.min(b.y + b.height, w.y + w.height) - Math.max(b.y, w.y);
    if (ox >= 120 && oy >= 40) {
      return { x: Math.round(b.x), y: Math.round(b.y), width: Math.min(Math.round(b.width), w.width), height: Math.min(Math.round(b.height), w.height) };
    }
  }
  return null;
}
function defaultMiniBounds() {
  const wa = screen.getPrimaryDisplay().workArea, w = Math.min(780, wa.width - 40), h = 120;
  return { x: wa.x + Math.round((wa.width - w) / 2), y: wa.y + wa.height - h - 60, width: w, height: h };
}
let boundsTimer = null;
function persistBounds() {
  clearTimeout(boundsTimer);
  boundsTimer = setTimeout(() => {
    if (!win || win.isDestroyed() || !win.isVisible() && win.isMinimized()) return;
    if (mini) lyrics.setSettings({ miniBounds: win.getBounds() });
    else lyrics.setSettings({ bounds: restoreBounds || win.getBounds() });   // encaixada/maximizada: guarda o tamanho de antes
  }, 500);
}

function setMini(on) {
  on = !!on;
  if (on === mini || !win || win.isDestroyed()) return;
  markProgrammatic();
  if (on) {
    lyrics.setSettings({ bounds: restoreBounds || win.getBounds() });
    restoreBounds = null;
    mini = true;
    win.setBounds(validBounds(gs('miniBounds'), MINI_MIN_W, MINI_MIN_H) || defaultMiniBounds());
  } else {
    lyrics.setSettings({ miniBounds: win.getBounds() });
    mini = false;
    win.setBounds(validBounds(gs('bounds'), MIN_W, MIN_H) || { x: win.getBounds().x, y: win.getBounds().y, width: 640, height: 820 });
  }
  applyTop(false);
  setSetting({ mini });
  setTimeout(sendState, 60);
}

function showWin() { if (!win || win.isDestroyed()) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
function toggleVisible() { if (win.isVisible() && !win.isMinimized()) win.hide(); else showWin(); }
function setPinned(on) { pinned = !!on; if (sizeState() !== 'full') applyTop(false); setSetting({ pinned }); }

// ── Ícone na bandeja do sistema ──
function updateTray() {
  if (!tray || tray.isDestroyed()) return;
  const visible = !!win && !win.isDestroyed() && win.isVisible() && !win.isMinimized();
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: visible ? 'Esconder' : 'Mostrar', click: toggleVisible },
    { type: 'separator' },
    { label: 'Sempre no topo', type: 'checkbox', checked: pinned, click: (i) => setPinned(i.checked) },
    { label: 'Modo "só a linha atual"', type: 'checkbox', checked: mini, click: (i) => setMini(i.checked) },
    { label: 'Fechar (X) manda para a bandeja', type: 'checkbox', checked: !!gs('closeToTray', false), click: (i) => setSetting({ closeToTray: i.checked }) },
    { label: 'Iniciar com o Windows', type: 'checkbox', checked: loginEnabled(), enabled: app.isPackaged, click: (i) => { try { app.setLoginItemSettings({ openAtLogin: i.checked }); } catch {} updateTray(); } },
    { type: 'separator' },
    { label: 'Sair', click: () => { quitting = true; app.quit(); } },
  ]));
}
function loginEnabled() { try { return app.isPackaged && app.getLoginItemSettings().openAtLogin; } catch { return false; } }
function buildTray() {
  try {
    tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'assets', 'tray.png')));
    tray.setToolTip('BehindTheBeat');
    tray.on('click', toggleVisible);
    updateTray();
  } catch (e) { log(`[bandeja] não foi possível criar o ícone: ${e && e.message}`); }
}
function toggleSize(mode) {
  if (mini) return;
  markProgrammatic();
  const st = sizeState();
  if (st === mode) {
    if (restoreBounds) win.setBounds(restoreBounds);
    restoreBounds = null;
    applyTop(false);
  } else {
    if (!restoreBounds) restoreBounds = win.getBounds();
    win.setBounds(rects()[mode]);
    applyTop(mode === 'full');
  }
  persistBounds();
  setTimeout(sendState, 60);
}

// Encaixe nas bordas (como o Aero Snap), com pré-visualização enquanto você arrasta:
//   topo → maximiza · esquerda/direita → metade da tela. Solte para encaixar.
// Arrastar uma janela maximizada/encaixada para longe volta ao tamanho de antes.
let ignoreMoveUntil = 0;           // ignora eventos de "move" causados por nós mesmos (setBounds)
function markProgrammatic() { ignoreMoveUntil = Date.now() + 400; }

function snapZone(p) {
  const d = screen.getDisplayNearestPoint(p);
  const full = d.bounds, wa = d.workArea;
  const half = Math.round(wa.width / 2);
  if (p.y <= full.y + SNAP_PX) return { kind: 'topo', rect: { ...wa }, display: d };
  if (p.x <= full.x + SNAP_PX) return { kind: 'esquerda', rect: { x: wa.x, y: wa.y, width: half, height: wa.height }, display: d };
  if (p.x >= full.x + full.width - SNAP_PX - 1) return { kind: 'direita', rect: { x: wa.x + half, y: wa.y, width: wa.width - half, height: wa.height }, display: d };
  return null;
}

// Janela-fantasma transparente e "atravessável" que desenha o retângulo de pré-visualização
const PREVIEW_INSET = 6;
const OVERLAY_HTML = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:transparent;overflow:hidden">
<div id="z" style="position:fixed;left:0;top:0;width:0;height:0;opacity:0;box-sizing:border-box;border-radius:10px;
border:1px solid rgba(255,255,255,.6);background:rgba(255,255,255,.16);box-shadow:0 0 0 1px rgba(0,0,0,.28),0 8px 30px rgba(0,0,0,.25);
transition:left .16s cubic-bezier(.2,.8,.2,1),top .16s cubic-bezier(.2,.8,.2,1),width .16s cubic-bezier(.2,.8,.2,1),height .16s cubic-bezier(.2,.8,.2,1),opacity .14s"></div>
<script>window.setZone=function(x,y,w,h,v){var z=document.getElementById('z');z.style.left=x+'px';z.style.top=y+'px';z.style.width=w+'px';z.style.height=h+'px';z.style.opacity=v?1:0;};</script>`;
let overlay = null, overlayReady = false, overlayShown = false, overlayZone = null, overlayKey = '';

function overlayAlive() { return overlay && !overlay.isDestroyed(); }
function ensureOverlay(display) {
  if (!overlayAlive()) {
    overlayReady = false;
    overlay = new BrowserWindow({
      x: display.bounds.x, y: display.bounds.y, width: display.bounds.width, height: display.bounds.height,
      frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false, resizable: false, movable: false,
      focusable: false, skipTaskbar: true, show: false, fullscreenable: false,
      webPreferences: { sandbox: true, contextIsolation: true },
    });
    overlay.setIgnoreMouseEvents(true);
    overlay.on('closed', () => { overlay = null; overlayReady = false; overlayShown = false; });
    overlay.webContents.once('did-finish-load', () => { overlayReady = true; applyOverlayZone(); });
    overlay.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(OVERLAY_HTML));
  } else {
    const b = overlay.getBounds(), d = display.bounds;
    if (b.x !== d.x || b.y !== d.y || b.width !== d.width || b.height !== d.height) overlay.setBounds(d);
  }
}
function applyOverlayZone() {
  if (!overlayAlive() || !overlayReady) return;
  let js = 'window.setZone(0,0,0,0,false)';
  if (overlayZone) {
    const r = overlayZone.rect, o = overlayZone.display.bounds, i = PREVIEW_INSET;
    js = `window.setZone(${r.x - o.x + i},${r.y - o.y + i},${r.width - 2 * i},${r.height - 2 * i},true)`;
  }
  overlay.webContents.executeJavaScript(js).catch(() => {});
}
function showPreview(zone) {
  const key = `${zone.kind}|${zone.display.id}`;
  if (overlayShown && key === overlayKey) return;
  overlayKey = key; overlayZone = zone;
  ensureOverlay(zone.display);
  applyOverlayZone();
  if (!overlayShown) {
    overlayShown = true;
    overlay.showInactive();
    try { win.moveTop(); } catch {}          // a janela que você arrasta fica por cima da pré-visualização
  }
}
function hidePreview() {
  if (!overlayShown) return;
  overlayShown = false; overlayZone = null; overlayKey = '';
  applyOverlayZone();
  setTimeout(() => { if (!overlayShown && overlayAlive()) overlay.hide(); }, 220);
}

// durante o arrasto (evento "move" dispara continuamente): mostra para onde a janela vai encaixar
function onWindowMoving() {
  if (mini || Date.now() < ignoreMoveUntil) return;
  const zone = snapZone(screen.getCursorScreenPoint());
  if (zone) showPreview(zone); else hidePreview();
}

// ao soltar (evento "moved"): encaixa de verdade
function onWindowMoved() {
  hidePreview();
  if (!win || win.isDestroyed()) return;
  if (mini) { persistBounds(); return; }
  const p = screen.getCursorScreenPoint();
  const wa = screen.getDisplayNearestPoint(p).workArea;
  const b = win.getBounds();
  const zone = snapZone(p);

  if (zone) {
    if (!restoreBounds) restoreBounds = b;
    markProgrammatic();
    win.setBounds(zone.rect);
    log(`[janela] encaixou (${zone.kind})`);
  } else if (restoreBounds && b.height >= wa.height - 4 && (b.width >= wa.width - 4 || Math.abs(b.width - wa.width / 2) <= 4)) {
    // estava encaixada/maximizada e foi arrastada para o meio: volta ao tamanho original sob o cursor
    const rb = restoreBounds;
    restoreBounds = null;
    markProgrammatic();
    win.setBounds({
      x: Math.min(Math.max(p.x - Math.round(rb.width / 2), wa.x), wa.x + wa.width - rb.width),
      y: Math.max(p.y - 14, wa.y), width: rb.width, height: rb.height,
    });
    applyTop(false);
  }
  persistBounds();
  setTimeout(sendState, 60);
}

// ── Chave da API de tradução: guardada criptografada (DPAPI do Windows) quando possível ──
function saveKey(k) {
  k = String(k || '').trim();
  if (!k) return lyrics.setSecret('deepl', null);
  if (safeStorage.isEncryptionAvailable()) lyrics.setSecret('deepl', { enc: safeStorage.encryptString(k).toString('base64') });
  else lyrics.setSecret('deepl', { plain: k });
}
function loadKey() {
  const s = lyrics.getSecret('deepl');
  if (!s) return '';
  try { return s.enc ? safeStorage.decryptString(Buffer.from(s.enc, 'base64')) : (s.plain || ''); } catch { return ''; }
}

const gotLock = app.requestSingleInstanceLock();      // só uma cópia do app por vez
if (!gotLock) app.quit();
app.on('second-instance', () => showWin());

if (gotLock) app.whenReady().then(() => {
  const appData = app.getPath('appData');
  lyrics.initCache(app.getPath('userData'), [path.join(appData, 'lyrics-overlay'), path.join(appData, 'Lyrics Overlay')]);
  log('[app] iniciado');

  mini = !!gs('mini', false);
  pinned = !!gs('pinned', false);
  const saved = mini ? validBounds(gs('miniBounds'), MINI_MIN_W, MINI_MIN_H) || defaultMiniBounds() : validBounds(gs('bounds'), MIN_W, MIN_H);
  win = new BrowserWindow({
    title: 'BehindTheBeat', icon: path.join(__dirname, 'assets', 'icon.png'),
    width: 640, height: 820, ...(saved || {}),
    frame: false, transparent: true, backgroundColor: '#00000000',
    resizable: false, hasShadow: false, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true },
  });
  win.once('ready-to-show', () => { win.show(); applyTop(false); updateTray(); });
  win.loadFile('renderer/index.html');
  startMediaWatcher();

  let t = null;
  win.on('move', () => { clearTimeout(t); t = setTimeout(sendState, 120); });
  win.on('move', onWindowMoving);
  win.on('moved', onWindowMoved);
  win.on('closed', () => { if (overlayAlive()) overlay.destroy(); });
  win.on('close', (e) => { if (!quitting && gs('closeToTray', false) && tray) { e.preventDefault(); win.hide(); } });
  win.on('show', updateTray); win.on('hide', updateTray); win.on('minimize', updateTray); win.on('restore', updateTray);
  win.on('resized', persistBounds);
  buildTray();

  // Toda busca de letra termina com uma resposta (nunca fica "buscando" para sempre, nem sem botão de tentar de novo)
  ipcMain.handle('lyrics:find', async (_, meta, force) => {
    try {
      const r = await Promise.race([
        lyrics.findLyrics(meta || {}, !!force),
        new Promise((res) => setTimeout(() => res({ ok: false, retryable: true, reason: 'A busca demorou demais. Tente de novo.' }), 40000)),
      ]);
      const mm = meta || {};
      log(`[letra] ${mm.artist} - ${mm.title} (${Math.round(mm.duration || 0)}s)${force ? ' [forçado]' : ''}: ok=${r.ok} sincronizada=${!!r.synced} linhas=${r.lines ? r.lines.length : 0}` +
          `${r.diff != null ? ' dif=' + Number(r.diff).toFixed(1) + 's' : ''}${r.reason ? ' motivo=' + r.reason : ''}`);
      return r;
    } catch (e) {
      log(`[letra] erro: ${e && e.stack || e}`);
      return { ok: false, retryable: true, reason: `Erro ao buscar a letra (${e && e.message || 'desconhecido'}).` };
    }
  });
  ipcMain.handle('genres:get', async (_, artist) => { try { return await lyrics.getGenres(artist); } catch { return []; } });
  ipcMain.handle('offsets:get', () => lyrics.getOffsets());
  ipcMain.on('offset:set', (_, key, ms) => lyrics.setOffset(key, ms));
  ipcMain.handle('settings:get', () => lyrics.getSettings());
  ipcMain.on('settings:set', (_, patch) => lyrics.setSettings(patch));

  // Tradução
  ipcMain.handle('translate:info', () => ({ hasKey: !!loadKey(), langs: translate.LANGS }));
  ipcMain.handle('translate:setKey', async (_, key) => {
    key = String(key || '').trim();
    if (!key) { saveKey(''); return { ok: true, hasKey: false }; }
    const test = await translate.translateLines({ lines: [{ text: 'Hello' }], target: 'PT-BR', key });   // valida a chave
    if (!test.ok) return { ok: false, hasKey: !!loadKey(), reason: test.reason };
    saveKey(key);
    return { ok: true, hasKey: true };
  });
  ipcMain.handle('translate:run', async (_, { lines, target } = {}) => {
    try {
      if (!Array.isArray(lines)) return { ok: false, reason: 'Pedido inválido.' };
      return await translate.translateLines({
        lines: lines.slice(0, 400).map((l) => ({ text: String((l && l.text) || '').slice(0, 500) })),
        target, key: loadKey(),
        getCache: lyrics.getTranslation, setCache: lyrics.setTranslation,
      });
    } catch (e) { log(`[tradução] erro: ${e && e.message}`); return { ok: false, reason: 'Falha na tradução.' }; }
  });
  ipcMain.handle('log:path', () => logFile || path.join(app.getPath('userData'), 'behindthebeat.log'));

  ipcMain.on('win:pin', (_, on) => setPinned(on));
  ipcMain.on('win:mini', (_, on) => setMini(on));
  ipcMain.handle('cover:find', async (_, meta) => { try { return await lyrics.findCover(meta || {}); } catch { return null; } });
  ipcMain.on('win:min', () => win.minimize());
  ipcMain.on('win:close', () => win.close());
  ipcMain.on('win:toggleMax', () => toggleSize('max'));
  ipcMain.on('win:toggleFull', () => toggleSize('full'));
  ipcMain.handle('win:getBounds', () => win.getBounds());
  ipcMain.on('win:setBounds', (_, b) => {
    if (!win || win.isDestroyed() || !b) return;
    restoreBounds = null;                                  // redimensionou à mão: o "tamanho anterior" não vale mais
    markProgrammatic();
    win.setBounds({
      x: Math.round(b.x), y: Math.round(b.y),
      width: Math.max(mini ? MINI_MIN_W : MIN_W, Math.round(b.width)), height: Math.max(mini ? MINI_MIN_H : MIN_H, Math.round(b.height)),
    });
    persistBounds();
  });
  ipcMain.handle('win:getState', () => sizeState());
});

app.on('before-quit', () => { quitting = true; if (win && !win.isDestroyed() && win.isVisible()) { lyrics.setSettings({ [mini ? 'miniBounds' : 'bounds']: mini ? win.getBounds() : (restoreBounds || win.getBounds()) }); } lyrics.flushCache(); if (overlayAlive()) overlay.destroy(); });
app.on('window-all-closed', () => { quitting = true; if (ps) ps.kill(); if (tray && !tray.isDestroyed()) tray.destroy(); app.quit(); });
