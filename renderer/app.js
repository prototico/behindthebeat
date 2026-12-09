// BehindTheBeat — lógica da interface: mídia do Windows, letras sincronizadas, temas, fontes e janela.
const $ = (id) => document.getElementById(id);
const linesEl = $('lines'), viewport = $('viewport');

// ───────── estado ─────────
let trackKey = null;
let lastMeta = null;
let lyrics = null;          // [{t, text}]
let synced = false;
let lineEls = [];
let activeIdx = -2;
let offsets = {};           // ms por faixa (salvo em disco)
let curOffsetMs = 0;
let loadToken = 0;
let autoTheme = themeById('default');   // tema escolhido automaticamente para a faixa atual
let settings = {
  theme: 'auto', font: 'auto', gradient: true, translate: false, lang: 'PT-BR',
  gradStrength: 100, bgOpacity: 100, border: true, showCover: true, coverAuto: true, customThemes: [], mini: false, pinned: false,
};
let coverData = null;       // capa da faixa atual (data URL)
let coverTheme = null;      // tema gerado a partir das cores da capa
const preview = { theme: null, font: null };   // pré-visualização ao passar o mouse / editar tema próprio
let statusBase = '';
let trInfo = { hasKey: false, langs: {} };   // estado da tradução (a chave nunca chega aqui, só "hasKey")
let trNote = '';                             // aviso de tradução mostrado na barra de status
let trToken = 0;
let lastMedia = null;                        // última leitura do Windows (para o diagnóstico)
let lyricsInfo = '';                         // resumo da última busca de letra (diagnóstico)
function refreshStatus() {
  const t = `tema: ${currentTheme().label}`;
  let base = statusBase === '' ? '' : statusBase === null ? t : `${statusBase} · ${t}`;
  if (base && trNote) base += ` · ${trNote}`;
  $('status').textContent = base;
}
function setStatus(base) { statusBase = base; refreshStatus(); }

// ───────── relógio sincronizado ─────────
// O Windows manda a posição a cada ~250 ms; entre uma mensagem e outra o relógio avança sozinho a cada frame.
const clock = { pos: 0, at: performance.now(), playing: false };
const LEAD = 0.12;  // a linha acende um pouco antes de ser cantada (compensa o atraso do render)

function now() { return clock.playing ? clock.pos + (performance.now() - clock.at) / 1000 : clock.pos; }
function feedClock(m) {
  const predicted = now();
  const jump = Math.abs(m.position - predicted);
  clock.pos = (!m.playing || jump > 0.3) ? m.position : predicted + (m.position - predicted) * 0.25;
  clock.at = performance.now();
  clock.playing = m.playing;
}

// ───────── tema e fonte ─────────
// Tema automático: banda/gênero; se não houver nenhum (tema padrão), usa as cores da capa quando existirem
function baseAuto() { return autoTheme.source === 'padrão' && coverTheme && settings.coverAuto !== false ? coverTheme : autoTheme; }
function hexRgba(hex, a) { const n = parseInt(String(hex).replace('#', ''), 16) || 0; return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function buildCustom(c) {
  return { id: c.id, label: c.label, source: 'próprio', bg: `linear-gradient(160deg,${c.c1},${c.c2})`, fg: c.fg, dim: hexRgba(c.fg, 0.32), accent: c.ac,
    font: FONTS[c.font] ? c.font : 'inter', weight: 700, transform: 'none', effect: 'none' };
}
function resolveTheme(id) {
  if (id === 'auto') return baseAuto();
  if (id === 'cover') return coverTheme || baseAuto();
  if (THEMES[id]) return themeById(id);
  const c = (settings.customThemes || []).find((x) => x.id === id);
  return c ? buildCustom(c) : null;
}
function currentTheme() {
  if (preview.theme) { const t = typeof preview.theme === 'object' ? preview.theme : resolveTheme(preview.theme); if (t) return t; }
  return resolveTheme(settings.theme) || baseAuto();
}
function currentFontId(theme) { const f = preview.font || settings.font; return f === 'auto' ? theme.font : f; }

// Cores da capa → tema (cor dominante "viva" da imagem)
function paletteTheme(img) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 32;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0, 32, 32);
  const d = cx.getImageData(0, 0, 32, 32).data, B = 12, bk = Array.from({ length: B }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
  let lum = 0;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn;
    lum += mx;
    if (mx < 0.18 || c < 0.12) continue;
    let h = mx === r ? ((g - b) / c + 6) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4;
    const k = Math.floor(h / 6 * B) % B, w = c * mx, o = bk[k];
    o.w += w; o.r += d[i] * w; o.g += d[i + 1] * w; o.b += d[i + 2] * w;
  }
  const best = bk.reduce((a, b) => (b.w > a.w ? b : a));
  let h = 220, s = 0.08;
  if (best.w > 0) {
    const r = best.r / best.w / 255, g = best.g / best.w / 255, b = best.b / best.w / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn;
    h = 60 * (mx === r ? ((g - b) / c + 6) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4);
    s = Math.min(0.75, Math.max(0.35, c / (mx || 1)));
  } else if (lum / (d.length / 4) > 0.6) { s = 0.04; }
  const hsl = (hh, ss, ll) => `hsl(${Math.round(hh)},${Math.round(ss * 100)}%,${Math.round(ll * 100)}%)`;
  return {
    id: 'cover', label: 'Cores da capa', source: 'capa',
    bg: `linear-gradient(160deg,${hsl(h, s, 0.2)},${hsl(h + 12, s * 0.8, 0.06)})`,
    fg: '#ffffff', dim: 'rgba(255,255,255,.32)', accent: hsl(h, Math.max(s, best.w > 0 ? 0.8 : 0.1), 0.66),
    font: 'inter', weight: 700, transform: 'none', effect: 'none',
  };
}
function coverToTheme(dataUrl) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => { try { res(paletteTheme(img)); } catch { res(null); } };
    img.onerror = () => res(null);
    img.src = dataUrl;
  });
}
function setCover(data) {
  coverData = data || null;
  const el = $('cover');
  if (coverData && settings.showCover !== false) { el.src = coverData; el.hidden = false; } else { el.hidden = true; el.removeAttribute('src'); }
}

function applyLook() {
  const t = currentTheme();
  const fid = FONTS[currentFontId(t)] ? currentFontId(t) : 'inter';
  const r = document.documentElement.style;
  r.setProperty('--bg', t.bg); r.setProperty('--fg', t.fg); r.setProperty('--dim', t.dim);
  r.setProperty('--accent', t.accent); r.setProperty('--font', fontStack(fid));
  r.setProperty('--weight', t.weight); r.setProperty('--transform', t.transform);
  r.setProperty('--fscale', FONTS[fid].scale);
  document.body.classList.remove('fx-glow', 'fx-shake', 'fx-grain');
  if (t.effect && t.effect !== 'none') document.body.classList.add(`fx-${t.effect}`);
  document.body.classList.toggle('grad', !!settings.gradient);
  document.body.classList.toggle('border', settings.border !== false);
  const gs = Math.min(1, Math.max(0, (settings.gradStrength ?? 100) / 100));
  r.setProperty('--mask', `linear-gradient(to right,${[[0, .97], [36, .92], [68, .55], [100, 0]].map(([p, a]) => `rgba(0,0,0,${(1 - gs * (1 - a)).toFixed(3)}) ${p}%`).join(',')})`);
  r.setProperty('--bgop', String(Math.min(1, Math.max(0.2, (settings.bgOpacity ?? 100) / 100))));
  if (lyrics && synced) { activeIdx = -2; }   // recalcula a rolagem com o novo tamanho de fonte
  updatePanelSelection();
  refreshStatus();
}

function saveSettings() {
  window.api.setSettings({
    theme: settings.theme, font: settings.font, gradient: settings.gradient, translate: settings.translate, lang: settings.lang,
    gradStrength: settings.gradStrength, bgOpacity: settings.bgOpacity, border: settings.border, showCover: settings.showCover,
    coverAuto: settings.coverAuto, customThemes: settings.customThemes,
  });
}

// ───────── painel ⚙ ─────────
function buildPanel() {
  const tl = $('themeList'), fl = $('fontList');
  const mkTheme = (id, label, t, sub) => {
    const b = document.createElement('button');
    b.className = 'item'; b.dataset.theme = id;
    b.innerHTML = `<span class="sw"></span><span class="lb"></span><span class="sub"></span>`;
    b.querySelector('.lb').textContent = label;
    if (sub) b.querySelector('.sub').textContent = sub;
    if (t) { const sw = b.querySelector('.sw'); sw.style.background = t.bg; sw.style.borderColor = t.accent; }
    b.onclick = () => { preview.theme = null; settings.theme = id; applyLook(); saveSettings(); loadEditorFrom(id); };
    b.onmouseenter = () => { preview.theme = id; applyLook(); };     // pré-visualiza ao passar o mouse
    tl.appendChild(b);
    return b;
  };
  tl.onmouseleave = () => { if (preview.theme && typeof preview.theme === 'string') { preview.theme = null; applyLook(); } };
  mkTheme('auto', 'Automático', null, '');
  mkTheme('cover', 'Cores da capa', null, '');
  for (const [id, t] of Object.entries(THEMES)) mkTheme(id, t.label, t, FONTS[t.font]?.label || '');
  renderCustomItems = () => {
    tl.querySelectorAll('[data-custom]').forEach((e) => e.remove());
    for (const c of settings.customThemes || []) { const b = mkTheme(c.id, c.label, buildCustom(c), 'meu tema'); b.dataset.custom = '1'; }
    updatePanelSelection();
  };
  renderCustomItems();

  const mkFont = (id, label, fam) => {
    const b = document.createElement('button');
    b.className = 'item fitem'; b.dataset.font = id;
    b.innerHTML = `<span class="lb"></span><small></small>`;
    b.querySelector('.lb').textContent = label;
    if (fam) b.querySelector('.lb').style.fontFamily = fam;
    b.onclick = () => { preview.font = null; settings.font = id; applyLook(); saveSettings(); };
    b.onmouseenter = () => { preview.font = id; applyLook(); };
    fl.appendChild(b);
    return b;
  };
  fl.onmouseleave = () => { if (preview.font) { preview.font = null; applyLook(); } };
  mkFont('auto', 'Automática (combina com o tema)', null);
  for (const [id, f] of Object.entries(FONTS)) mkFont(id, f.label, fontStack(id));

  $('chkGrad').onchange = (e) => { settings.gradient = e.target.checked; applyLook(); saveSettings(); };
  $('rngGrad').oninput = (e) => { settings.gradStrength = +e.target.value; $('outGrad').textContent = `${e.target.value}%`; applyLook(); };
  $('rngBg').oninput = (e) => { settings.bgOpacity = +e.target.value; $('outBg').textContent = `${e.target.value}%`; applyLook(); };
  $('rngGrad').onchange = $('rngBg').onchange = saveSettings;
  $('chkBorder').onchange = (e) => { settings.border = e.target.checked; applyLook(); saveSettings(); };
  $('chkCover').onchange = (e) => { settings.showCover = e.target.checked; setCover(coverData); saveSettings(); };
  $('chkCoverAuto').onchange = (e) => { settings.coverAuto = e.target.checked; applyLook(); saveSettings(); };
  buildEditor();
}

// ── tema próprio ──
let renderCustomItems = () => {};
let editingId = null;
function editorValues() {
  return { id: editingId || `c_${Date.now().toString(36)}`, label: $('ctName').value.trim() || 'Meu tema', c1: $('ctC1').value, c2: $('ctC2').value, fg: $('ctFg').value, ac: $('ctAc').value, font: $('ctFont').value };
}
function editorPreview() { preview.theme = buildCustom(editorValues()); applyLook(); }
function loadEditorFrom(id) {
  const c = (settings.customThemes || []).find((x) => x.id === id);
  editingId = c ? c.id : null;
  $('ctDel').hidden = !c;
  if (c) { $('ctName').value = c.label; $('ctC1').value = c.c1; $('ctC2').value = c.c2; $('ctFg').value = c.fg; $('ctAc').value = c.ac; $('ctFont').value = c.font; }
  $('ctSave').textContent = c ? 'Atualizar tema' : 'Salvar tema';
}
function buildEditor() {
  const f = $('ctFont');
  for (const [id, fo] of Object.entries(FONTS)) { const o = document.createElement('option'); o.value = id; o.textContent = `Fonte: ${fo.label}`; f.appendChild(o); }
  f.value = 'inter';
  ['ctC1', 'ctC2', 'ctFg', 'ctAc', 'ctFont'].forEach((id) => { $(id).oninput = editorPreview; });
  $('ctName').oninput = () => {};
  $('ctSave').onclick = () => {
    const v = editorValues();
    const list = settings.customThemes || (settings.customThemes = []);
    const i = list.findIndex((x) => x.id === v.id);
    if (i >= 0) list[i] = v; else list.push(v);
    editingId = v.id; preview.theme = null; settings.theme = v.id;
    renderCustomItems(); applyLook(); saveSettings(); loadEditorFrom(v.id);
    $('ctMsg').textContent = `Tema "${v.label}" salvo e aplicado ✓`;
  };
  $('ctDel').onclick = () => {
    settings.customThemes = (settings.customThemes || []).filter((x) => x.id !== editingId);
    if (settings.theme === editingId) settings.theme = 'auto';
    editingId = null; preview.theme = null; $('ctDel').hidden = true; $('ctSave').textContent = 'Salvar tema';
    renderCustomItems(); applyLook(); saveSettings();
    $('ctMsg').textContent = 'Tema excluído.';
  };
}

function buildTranslationControls() {
  const sel = $('selLang');
  sel.innerHTML = '';
  for (const [code, name] of Object.entries(trInfo.langs)) { const o = document.createElement('option'); o.value = code; o.textContent = name; sel.appendChild(o); }
  $('chkTr').onchange = (e) => { settings.translate = e.target.checked; saveSettings(); maybeTranslate(); };
  sel.onchange = (e) => { settings.lang = e.target.value; saveSettings(); maybeTranslate(); };
  $('btnKey').onclick = async () => {
    const key = $('inKey').value.trim();
    const help = $('keyMsg');
    $('btnKey').disabled = true; help.className = 'help'; help.textContent = key ? 'Validando a chave…' : 'Removendo a chave…';
    const r = await window.api.translateSetKey(key);
    $('btnKey').disabled = false;
    trInfo.hasKey = !!r.hasKey;
    if (r.ok) { $('inKey').value = ''; help.className = 'help ok'; help.textContent = r.hasKey ? 'Chave salva e validada ✓' : 'Chave removida.'; maybeTranslate(); }
    else { help.className = 'help err'; help.textContent = r.reason || 'Não foi possível validar a chave.'; }
    updatePanelSelection();
  };
}

function updateDiag() {
  const m = lastMedia;
  const lines = [];
  if (!m) lines.push('Nenhuma leitura recebida do Windows ainda.');
  else {
    lines.push(`Ativo: ${m.active ? 'sim' : 'não'}${m.playing ? ' (tocando)' : ''}`);
    lines.push(`App: ${m.app || '—'}`);
    lines.push(`Título: ${m.title || '—'}`);
    lines.push(`Artista: ${m.artist || '—'}`);
    lines.push(`Duração: ${m.duration ? m.duration.toFixed(1) + ' s' : '—'}`);
    if (m.error) lines.push(`Erro do leitor: ${m.error}`);
    if (m.sessions && m.sessions.length) lines.push(`Sessões de mídia: ${m.sessions.join('; ')}`);
  }
  if (lyricsInfo) lines.push(`Letra: ${lyricsInfo}`);
  $('diag').textContent = lines.join('\n');
}

function updatePanelSelection() {
  const t = currentTheme();
  document.querySelectorAll('#themeList .item').forEach((el) => {
    const sel = el.dataset.theme === settings.theme;
    el.classList.toggle('sel', sel);
    if (el.dataset.theme === 'auto') {
      el.querySelector('.lb').textContent = 'Automático';
      el.querySelector('.sub').textContent = `agora: ${baseAuto().label}`;
    }
    if (el.dataset.theme === 'cover') el.querySelector('.sub').textContent = coverTheme ? 'da capa atual' : 'sem capa';
  });
  document.querySelectorAll('#fontList .item').forEach((el) => {
    el.classList.toggle('sel', el.dataset.font === settings.font);
    if (el.dataset.font === 'auto') el.querySelector('small').textContent = FONTS[t.font]?.label || '';
  });
  $('chkGrad').checked = !!settings.gradient;
  $('rngGrad').value = settings.gradStrength; $('outGrad').textContent = `${settings.gradStrength}%`;
  $('rngBg').value = settings.bgOpacity; $('outBg').textContent = `${settings.bgOpacity}%`;
  $('chkBorder').checked = settings.border !== false;
  $('chkCover').checked = settings.showCover !== false;
  $('chkCoverAuto').checked = settings.coverAuto !== false;
  $('chkTr').checked = !!settings.translate;
  $('selLang').value = settings.lang;
  const km = $('keyMsg');
  if (!km.classList.contains('err') && !km.classList.contains('ok') && km.textContent.indexOf('…') < 0) {
    km.textContent = trInfo.hasKey ? 'Chave do DeepL já salva neste computador. Cole outra para trocar (vazio + Salvar remove).' : 'Cole aqui a sua chave do DeepL e clique em Salvar.';
  }
}

const panel = $('panel');
const scrim = $('scrim');
function togglePanel(show) {
  panel.hidden = show === undefined ? !panel.hidden : !show;
  scrim.hidden = panel.hidden;
  if (panel.hidden && (preview.theme || preview.font)) { preview.theme = null; preview.font = null; applyLook(); }
  if (!panel.hidden) {
    const sel = panel.querySelector('#themeList .sel');
    if (sel) sel.scrollIntoView({ block: 'nearest' });
    updateDiag();
    window.api.logPath().then((p) => { $('logPath').textContent = p; });
  }
}
$('btnSet').onclick = (e) => { e.stopPropagation(); togglePanel(); };
scrim.addEventListener('pointerdown', (e) => { e.preventDefault(); togglePanel(false); });
window.addEventListener('blur', () => togglePanel(false));          // clicou em outro app: fecha também
document.addEventListener('mousedown', (e) => {
  if (!panel.hidden && !panel.contains(e.target) && !$('btnSet').contains(e.target)) togglePanel(false);
});

// ───────── letras ─────────
function clearBanner() { const b = $('banner'); if (b) b.remove(); }

function showMessage(text, actions = []) {
  document.body.classList.remove('static-lyrics');
  linesEl.innerHTML = '';
  const box = document.createElement('div');
  box.id = 'msg';
  const p = document.createElement('div'); p.textContent = text; box.appendChild(p);
  if (actions.length) {
    const row = document.createElement('div'); row.className = 'actions';
    for (const a of actions) { const b = document.createElement('button'); b.textContent = a.label; b.onclick = a.run; row.appendChild(b); }
    box.appendChild(row);
  }
  linesEl.appendChild(box);
  linesEl.style.transform = 'translateY(40px)';
  lyrics = null; lineEls = []; activeIdx = -2; synced = false;
}

function renderLyrics(lines, isSynced, banner) {
  synced = isSynced;
  lyrics = lines;
  document.body.classList.toggle('static-lyrics', !isSynced);
  linesEl.innerHTML = '';
  if (banner) {
    const b = document.createElement('div'); b.id = 'banner';
    b.appendChild(document.createTextNode(banner.text));
    if (banner.action) { const btn = document.createElement('button'); btn.textContent = banner.action.label; btn.onclick = banner.action.run; b.appendChild(btn); }
    linesEl.appendChild(b);
  }
  lineEls = lines.map((l) => {
    const d = document.createElement('div');
    d.className = 'line' + (l.text ? '' : ' empty');
    const o = document.createElement('span'); o.className = 'orig'; o.textContent = l.text || '';
    d.appendChild(o);
    linesEl.appendChild(d);
    return d;
  });
  activeIdx = -2;
  if (!isSynced) { viewport.scrollTop = 0; linesEl.style.transform = 'none'; }
  maybeTranslate();
}

// ───────── tradução (sublinha) ─────────
function clearTranslations() {
  lineEls.forEach((el) => { const t = el.querySelector('.tr'); if (t) t.remove(); });
  activeIdx = -2;
}

async function maybeTranslate() {
  const token = ++trToken;
  trNote = '';
  clearTranslations();
  document.body.classList.remove('has-tr');
  if (!settings.translate || !lyrics) { refreshStatus(); return; }
  if (!trInfo.hasKey) { trNote = 'tradução: falta a chave do DeepL (⚙)'; refreshStatus(); return; }
  const mine = lyrics;
  trNote = 'traduzindo…'; refreshStatus();
  const r = await window.api.translateRun({ lines: mine, target: settings.lang });
  if (token !== trToken || mine !== lyrics) return;        // a letra mudou enquanto traduzia
  if (!r.ok) { trNote = `tradução: ${r.reason || 'falhou'}`; refreshStatus(); return; }
  if (r.same) { trNote = 'a letra já está no idioma escolhido'; refreshStatus(); return; }
  r.translations.forEach((t, i) => {
    if (!t || !lineEls[i]) return;
    const d = document.createElement('span'); d.className = 'tr'; d.textContent = t;
    lineEls[i].appendChild(d);
  });
  document.body.classList.add('has-tr');
  trNote = 'tradução: DeepL'; refreshStatus();
  activeIdx = -2;                                           // recalcula a rolagem (as linhas ficaram mais altas)
}

// Busca binária: última linha com t <= tempo atual
function indexAt(time) {
  let lo = 0, hi = lyrics.length - 1, ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lyrics[mid].t <= time) { ans = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return ans;
}

function setActive(idx) {
  if (idx === activeIdx) return;
  activeIdx = idx;
  lineEls.forEach((el, i) => { el.classList.toggle('active', i === idx); el.classList.toggle('past', i < idx); });
  const el = lineEls[Math.max(idx, 0)];
  if (el) {
    const center = viewport.clientHeight * 0.4;
    linesEl.style.transform = `translateY(${center - el.offsetTop - el.offsetHeight / 2}px)`;
  }
}

function frame() {
  if (lyrics && synced) setActive(indexAt(now() + curOffsetMs / 1000 + LEAD));
  requestAnimationFrame(frame);
}

function updateOffsetLabel() {
  $('offset').textContent = curOffsetMs ? `ajuste: ${curOffsetMs > 0 ? '+' : ''}${(curOffsetMs / 1000).toFixed(1)}s` : '';
}

function showResult(res, meta) {
  const retry = { label: 'Tentar de novo', run: () => loadTrack(meta, true) };
  clearBanner();
  const hasText = (ls) => Array.isArray(ls) && ls.some((l) => l && l.text);
  if (res && res.ok && !hasText(res.lines)) {                     // resposta "ok" mas sem texto: nunca deixar a tela em branco
    res = { ok: false, reason: 'A letra encontrada veio vazia. Tente de novo (a busca ignora a versão guardada).' };
  }
  lyricsInfo = !res ? 'sem resposta'
    : res.ok ? `${res.source || '?'} · ${res.synced ? 'sincronizada' : 'sem sincronia'} · ${res.lines.length} linhas`
    : `não exibida · ${res.reason || ''}`;
  if (res.ok && res.synced) {
    renderLyrics(res.lines, true);
    setStatus(`${res.source}${res.verified === false ? ' · duração não verificada' : ''}`);
  } else if (res.ok) {
    const banner = { text: 'Letra sem sincronia (rolagem manual).' };
    if (res.near) {
      banner.action = { label: `Usar versão sincronizada (${res.near.diff.toFixed(1)}s de diferença)`, run: () => {
        renderLyrics(res.near.lines, true);
        setStatus(`${res.source} · sincronia aproximada — ajuste com [ ]`);
      } };
    }
    renderLyrics(res.lines, false, banner);
    setStatus(`${res.source} · sem sincronia`);
  } else {
    const actions = [];
    if (res.near) actions.push({ label: 'Usar mesmo assim (pode dessincronizar)', run: () => {
      renderLyrics(res.near.lines, true);
      setStatus('sincronia aproximada — ajuste com [ ]');
    } });
    actions.push(retry);
    showMessage(res.reason, actions);
    setStatus(null);
  }
}

async function loadTrack(m, force = false) {
  const token = ++loadToken;
  lastMeta = m;
  $('title').textContent = m.title || 'Sem título';
  $('artist').textContent = m.artist || '';
  statusBase = ''; $('status').textContent = 'buscando letra…';
  showMessage('Buscando letra…');
  curOffsetMs = offsets[trackKey] || 0;
  updateOffsetLabel();

  // 1) tema pela banda (instantâneo); 2) se a banda não é conhecida, refina pelos gêneros
  autoTheme = pickTheme(m.artist, []);
  coverTheme = null; setCover(null);
  applyLook();
  window.api.findCover({ title: m.title, artist: m.artist }).then(async (data) => {      // capa + cores da capa (não atrasa a letra)
    if (token !== loadToken || !data) return;
    setCover(data);
    const t = await coverToTheme(data);
    if (token !== loadToken) return;
    coverTheme = t; applyLook();
  }).catch(() => {});
  const lyricsP = Promise.race([
    window.api.findLyrics({ title: m.title, artist: m.artist, album: m.album, duration: m.duration }, force),
    new Promise((res) => setTimeout(() => res({ ok: false, reason: 'A busca demorou demais. Tente de novo.' }), 45000)),
  ]).catch((e) => ({ ok: false, reason: `Erro ao buscar a letra (${(e && e.message) || 'desconhecido'}).` }));
  if (autoTheme.source !== 'banda') {
    window.api.getGenres(m.artist).then((tags) => {
      if (token !== loadToken) return;
      autoTheme = pickTheme(m.artist, tags);
      applyLook();
    }).catch(() => {});
  }
  const res = await lyricsP;
  if (token !== loadToken) return;      // a faixa mudou enquanto buscava
  showResult(res, m);
}

let noTrackMsg = null;
function onNoTrack(m = {}, noTitle = false) {
  clock.playing = false;
  let msg = '';
  if (noTitle) msg = `O player (${m.app || 'desconhecido'}) está ${m.playing ? 'tocando' : 'ativo'}, mas não informou o título da música ao Windows — sem título não dá para buscar a letra. Abra o ⚙ para ver o diagnóstico.`;
  else if (m.error) msg = m.error;
  if (trackKey !== null) {
    trackKey = null; loadToken++; noTrackMsg = null;
    setStatus('');
    autoTheme = themeById('default'); coverTheme = null; setCover(null); applyLook();
  }
  if (msg !== noTrackMsg) {
    noTrackMsg = msg;
    $('title').textContent = 'Nada tocando';
    $('artist').textContent = 'Toque algo no Spotify, YouTube Music, SoundCloud…';
    showMessage(msg);
  }
}

window.api.onMedia((m) => {
  lastMedia = m;
  if (!panel.hidden) updateDiag();
  if (!m.active) return onNoTrack(m);
  if (!m.title) return onNoTrack(m, true);
  const key = `${m.artist}|${m.title}|${Math.round(m.duration || 0)}`.toLowerCase();
  feedClock(m);
  if (key !== trackKey) {
    trackKey = key; noTrackMsg = null;
    clock.pos = m.position; clock.at = performance.now(); clock.playing = m.playing;
    loadTrack(m).catch((e) => {
      showMessage(`Erro ao carregar a música (${(e && e.message) || 'desconhecido'}).`, [{ label: 'Tentar de novo', run: () => loadTrack(m, true) }]);
    });
  }
});

// ───────── atalhos ─────────
document.addEventListener('keydown', (e) => {
  if (e.key === 'F11') { e.preventDefault(); return window.api.toggleFull(); }
  if (e.key === 'Escape') return togglePanel(false);
  if (!trackKey) return;
  const step = e.shiftKey ? 500 : 100;
  if (e.key === '[' || e.key === '{') curOffsetMs -= step;      // ] adianta a letra (aparece mais cedo), [ atrasa
  else if (e.key === ']' || e.key === '}') curOffsetMs += step;
  else if (e.key === '0') curOffsetMs = 0;
  else return;
  offsets[trackKey] = curOffsetMs;
  window.api.setOffset(trackKey, curOffsetMs);
  updateOffsetLabel();
});

// ───────── janela: pin, min/max/fechar, redimensionar ─────────
$('btnPin').onclick = () => window.api.pin(!settings.pinned);          // o estado vem de volta pelo evento de ajustes
$('btnMini').onclick = () => window.api.setMini(!settings.mini);
function applyWindowMode() {
  document.body.classList.toggle('mini', !!settings.mini);
  $('btnPin').classList.toggle('on', !!settings.pinned);
  $('btnMini').title = settings.mini ? 'Voltar ao modo normal' : 'Modo só a linha atual';
  if (settings.mini) togglePanel(false);
  // No Electron, o "não arrastar" dos botões só vale se o elemento vier DEPOIS da área de arrastar no HTML.
  // No modo mini a letra inteira é área de arrastar, então a barra de botões vai para o fim.
  const app = $('app'), bar = $('bar');
  if (settings.mini) app.appendChild(bar); else if (app.firstElementChild !== bar) app.insertBefore(bar, app.firstElementChild);
  activeIdx = -2;
}
window.api.onSettings((st) => {                 // mudou na bandeja ou no botão: aplica
  if (!st) return;
  settings.mini = !!st.mini; settings.pinned = !!st.pinned;
  applyWindowMode();
});
$('btnMin').onclick = () => window.api.minimize();
$('btnMax').onclick = () => window.api.toggleMax();
$('btnClose').onclick = () => window.api.close();

function setWinState(s) {
  const maxed = s === 'max' || s === 'full';
  document.body.classList.toggle('maxed', maxed);
  $('icoMax').style.display = maxed ? 'none' : '';
  $('icoRestore').style.display = maxed ? '' : 'none';
  $('btnMax').title = maxed ? 'Restaurar' : 'Maximizar';
  $('btnMax').setAttribute('aria-label', $('btnMax').title);
}
window.api.onWinState(setWinState);
window.api.getWinState().then(setWinState);

const minSize = () => (document.body.classList.contains('mini') ? { w: 260, h: 64 } : { w: 360, h: 360 });
['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach((edge) => {
  const h = document.createElement('div');
  h.className = `rz rz-${edge}`;
  document.body.appendChild(h);
  h.addEventListener('pointerdown', async (ev) => {
    ev.preventDefault();
    h.setPointerCapture(ev.pointerId);
    const sx = ev.screenX, sy = ev.screenY;
    const start = await window.api.getBounds();
    let raf = 0, next = null;
    const move = (m) => {
      const dx = m.screenX - sx, dy = m.screenY - sy;
      let { x, y, width, height } = start;
      if (edge.includes('e')) width = start.width + dx;
      if (edge.includes('s')) height = start.height + dy;
      if (edge.includes('w')) width = start.width - dx;
      if (edge.includes('n')) height = start.height - dy;
      const mn = minSize(); width = Math.max(mn.w, width); height = Math.max(mn.h, height);
      if (edge.includes('w')) x = start.x + start.width - width;
      if (edge.includes('n')) y = start.y + start.height - height;
      next = { x, y, width, height };
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; window.api.setBounds(next); });
    };
    const up = () => {
      h.removeEventListener('pointermove', move);
      h.removeEventListener('pointerup', up);
      h.removeEventListener('pointercancel', up);
    };
    h.addEventListener('pointermove', move);
    h.addEventListener('pointerup', up);
    h.addEventListener('pointercancel', up);
  });
});

// ───────── início ─────────
buildPanel();
applyLook();
Promise.all([window.api.getOffsets(), window.api.getSettings(), window.api.translateInfo()]).then(([o, s, tr]) => {
  offsets = o || {};
  trInfo = tr || trInfo;
  settings = { ...settings, ...(s || {}) };
  if (!Array.isArray(settings.customThemes)) settings.customThemes = [];
  if (settings.theme !== 'auto' && settings.theme !== 'cover' && !THEMES[settings.theme] && !settings.customThemes.some((c) => c.id === settings.theme)) settings.theme = 'auto';
  if (settings.font !== 'auto' && !FONTS[settings.font]) settings.font = 'auto';
  if (!trInfo.langs[settings.lang]) settings.lang = 'PT-BR';
  buildTranslationControls();
  renderCustomItems();
  applyWindowMode();
  applyLook();
});
requestAnimationFrame(frame);
