// Busca de letras (LRCLIB) e gênero do artista (MusicBrainz), com cache em disco.
//
// Estratégia de busca (funciona com qualquer idioma/alfabeto):
//  1. Gera variantes do título e do artista (sem "(Official Video)", sem "feat.", "Artista - Título", etc.).
//  2. Consulta o LRCLIB de várias formas e junta todos os candidatos.
//  3. Pontua cada candidato por semelhança de título + artista + duração (comparação sem acentos,
//     maiúsculas ou pontuação, e tolerante a pequenas diferenças de grafia).
//  4. Só mostra letra sincronizada se a duração bater (anti-dessincronização).
//     Sem versão sincronizada, mostra a letra estática; se só houver versão com duração diferente,
//     oferece "usar mesmo assim" (decisão do usuário).
const fs = require('fs');
const path = require('path');

const LRCLIB = 'https://lrclib.net/api';
const HEADERS = { 'User-Agent': 'BehindTheBeat/1.0 (projeto pessoal)' };
const MAX_DIFF = 2.0;                 // segundos de tolerância na duração
const MISS_TTL = 6 * 3600 * 1000;     // não repete buscas sem resultado por 6 h (a menos que o usuário peça)
const GENRE_RETRY = 24 * 3600 * 1000; // repete busca de gênero vazia depois de 24 h

// ---------- cache ----------
let cacheFile = null;
let cache = { lyrics: {}, genres: {}, offsets: {}, misses: {}, settings: {}, translations: {}, secrets: {}, covers: {} };
let saveTimer = null;

function initCache(dir, legacyDirs = []) {
  cacheFile = path.join(dir, 'cache.json');
  let src = cacheFile;
  if (!fs.existsSync(src)) {
    for (const d of legacyDirs) {            // migra ajustes/cache da versão antiga ("Lyrics Overlay")
      const p = path.join(d, 'cache.json');
      if (fs.existsSync(p)) { src = p; break; }
    }
  }
  try { cache = { ...cache, ...JSON.parse(fs.readFileSync(src, 'utf8')) }; } catch {}
  // v3: descarta letras/falhas guardadas por versões antigas (podiam estar vazias e nunca mais seriam buscadas de novo)
  if (cache.v !== 4) { cache.lyrics = {}; cache.misses = {}; cache.v = 4; saveCacheNow(); }   // v4: agora há 2ª fonte; refaz buscas que falharam
  else if (src !== cacheFile) saveCacheNow();
}
function saveCacheNow() {
  try { fs.mkdirSync(path.dirname(cacheFile), { recursive: true }); fs.writeFileSync(cacheFile, JSON.stringify(cache)); } catch {}
}
function saveCache() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveCacheNow, 400);
}
function flushCache() { clearTimeout(saveTimer); if (cacheFile) saveCacheNow(); }

// ---------- texto ----------
// Normaliza para comparação: sem acentos/marcas, minúsculas, só letras/números (qualquer alfabeto).
function norm(s = '') {
  return String(s).normalize('NFKD').replace(/\p{M}+/gu, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

// Semelhança 0..1 entre dois textos
function sim(a, b) {
  a = norm(a); b = norm(b);
  if (!a || !b) return 0;
  if (a === b) return 1;
  const [s, l] = a.length <= b.length ? [a, b] : [b, a];
  if (s.length >= 3 && (' ' + l + ' ').includes(' ' + s + ' ')) return Math.max(0.88, s.length / l.length);
  return 1 - lev(a, b) / Math.max(a.length, b.length);
}

const JUNK = [
  'official', 'oficial', 'video', 'v[ií]deo', 'audio', '[aá]udio', 'lyrics?', 'lyric video', 'letra', 'legendado', 'legenda',
  'tradu[cç][aã]o', 'remaster(?:ed)?', 'remasterizad[oa]', 'live', 'ao vivo', 'visuali[sz]er', 'hd', 'hq', '4k', '8k', 'clipe',
  'm/?v', 'explicit', 'clean', 'subtitulado', 'sub', 'bonus track', 'version', 'vers[aã]o', 'edit', 'mono', 'stereo',
  'full album', 'karaok[eê]', 'topic', 'prod\\.?.*', 'with lyrics', 'com letra',
];
const JUNK_RE = new RegExp(`(?<![\\p{L}\\p{N}])(?:${JUNK.join('|')})(?![\\p{L}\\p{N}])`, 'iu');
const BRACKET_RE = /\s*[\(\[\{（【][^\)\]\}）】]*[\)\]\}）】]/g;

function stripBrackets(s, onlyJunk) {
  return s.replace(BRACKET_RE, (m) => (onlyJunk ? (JUNK_RE.test(m) ? '' : m) : ''));
}

function cleanTitle(t = '') {
  let s = String(t);
  s = stripBrackets(s, true);
  s = s.replace(/\s*[-–—|]\s*(?:remaster(?:ed)?(?:\s*\d{4})?|\d{4}\s*remaster(?:ed)?|live\b.*|ao vivo.*|single version|radio edit|album version|mono|stereo|bonus track|official.*|lyrics?.*|letra.*)\s*$/iu, '');
  s = s.replace(/\s*[\(\[]?\s*(?:feat\.?|ft\.?|featuring)\s+[^\)\]]*[\)\]]?/iu, '');
  return s.replace(/\s+/g, ' ').trim();
}

function cleanArtist(a = '') {
  return String(a)
    .replace(/\s*[-–—]\s*topic$/i, '')
    .replace(/\s*\((?:official|oficial)[^)]*\)/i, '')
    .replace(/(?<=\p{L})vevo$/iu, '')
    .replace(/\s+/g, ' ').trim();
}

const SPLIT_RE = /\s*(?:,|;|\/|\sx\s|\sfeat\.?\s|\sft\.?\s|\sfeaturing\s|\scom\s|\s&\s|\sand\s|\se\s|\s\+\s)\s*/i;

function pushUnique(list, s) {
  s = (s || '').trim();
  if (s && !list.some((o) => norm(o) === norm(s))) list.push(s);
}

// Variantes do título (a primeira é a "melhor aposta")
function titleVariants(rawTitle, rawArtist) {
  const out = [];
  const cleaned = cleanTitle(rawTitle);
  const m = cleaned.match(/^(.+?)\s[-–—]\s(.+)$/);        // "Artista - Título" (comum no YouTube)
  const leftIsArtist = m && sim(m[1], cleanArtist(rawArtist)) >= 0.6;
  if (m && leftIsArtist) pushUnique(out, m[2]);
  pushUnique(out, cleaned);
  pushUnique(out, stripBrackets(cleaned, false));
  if (m) { pushUnique(out, m[2]); pushUnique(out, m[1]); }
  pushUnique(out, String(rawTitle || ''));
  return out.slice(0, 5);
}

function artistVariants(rawArtist, rawTitle) {
  const out = [];
  const base = cleanArtist(rawArtist);
  pushUnique(out, base);
  base.split(SPLIT_RE).forEach((p) => pushUnique(out, p));
  const m = cleanTitle(rawTitle).match(/^(.+?)\s[-–—]\s(.+)$/);
  if (m) pushUnique(out, m[1]);
  return out.slice(0, 5);
}

// ---------- rede ----------
// undefined = falha de rede/servidor; null = não encontrado (404); objeto/array = ok
async function getJSON(url, tries = 2) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(9000) });
      if (r.status === 404) return null;
      if (r.ok) return await r.json();
      if (r.status < 500 && r.status !== 429) return null;
    } catch {}
    await new Promise((res) => setTimeout(res, 400));
  }
  return undefined;
}

function parseLRC(text) {
  const out = [];
  for (const raw of String(text).split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d+):(\d+)(?:[.,:](\d+))?\]/g)];   // aceita [mm:ss], [mm:ss.xx], [mm:ss,xx] e [mm:ss:xx]
    if (!stamps.length) continue;
    const line = raw.replace(/\[[^\]]*\]/g, '').replace(/<\d+:\d+(?:[.,]\d+)?>/g, '').trim();
    for (const m of stamps) {
      const frac = m[3] ? parseInt(m[3], 10) / Math.pow(10, m[3].length) : 0;
      out.push({ t: parseInt(m[1], 10) * 60 + parseInt(m[2], 10) + frac, text: line });
    }
  }
  return out.sort((a, b) => a.t - b.t);
}
// Letra "usável": pelo menos 2 linhas com texto (evita mostrar uma tela vazia)
function usableLines(lines) { return lines.length >= 2 && lines.filter((l) => l.text).length >= 2; }
function stripStamps(text) { return String(text).split(/\r?\n/).map((l) => l.replace(/\[[^\]]*\]/g, '').trim()).join('\n'); }
function parsePlain(text) {
  return String(text).split(/\r?\n/).map((l) => ({ t: null, text: l.trim() }));
}

// ---------- busca de letras ----------
function evaluate(cands, ctx) {
  const { titles, artists, dur } = ctx;
  let hit = null, near = null, plain = null, instrumental = null;
  for (const c of cands.values()) {
    const ts = Math.max(...titles.map((t) => sim(c.trackName || c.name || '', t)));
    const as = Math.max(...artists.map((a) => sim(c.artistName || '', a)), 0);
    const d = dur && c.duration ? Math.abs(c.duration - dur) : null;
    const match =
      (ts >= 0.75 && as >= 0.5) ||
      (ts >= 0.92 && d !== null && d <= 1.5) ||
      (ts >= 0.85 && as >= 0.35 && d !== null && d <= 1);
    if (!match) continue;
    const score = ts * 0.55 + as * 0.3 + (d === null ? 0.05 : Math.max(0, 1 - d / 10)) * 0.15;
    let lines = null;
    if (c.syncedLyrics) { const p = parseLRC(c.syncedLyrics); if (usableLines(p)) lines = p; }
    const item = { c, score, d, lines };
    if (c.instrumental) { if (!instrumental || score > instrumental.score) instrumental = item; continue; }
    if (lines) {
      if (d === null || d <= MAX_DIFF) { if (!hit || score > hit.score) hit = item; }
      else if (!near || score > near.score) near = item;
    } else {
      const txt = c.plainLyrics || (c.syncedLyrics ? stripStamps(c.syncedLyrics) : '');
      if (txt.trim()) { item.plainText = txt; if (!plain || score > plain.score) plain = item; }
    }
  }
  return { hit, near, plain, instrumental };
}

async function findLyrics({ title, artist, album, duration } = {}, force = false) {
  const dur = Number.isFinite(duration) && duration > 5 ? duration : 0;
  const titles = titleVariants(title, artist);
  const artists = artistVariants(artist, title);
  const ctx = { titles, artists, dur };
  const key = `${norm(artists[0] || '')}|${norm(titles[0] || '')}|${Math.round(dur)}`;

  if (!force) {
    const saved = cache.lyrics[key];
    if (saved) {
      const good = Array.isArray(saved.lines) && (saved.synced ? usableLines(saved.lines) : saved.lines.some((l) => l && l.text));
      if (good) return saved;
      delete cache.lyrics[key];                 // entrada vazia/estragada: busca de novo
    }
    const miss = cache.misses[key];
    if (miss && Date.now() - miss.at < MISS_TTL) return miss.result;
  }
  if (!titles.length) return { ok: false, reason: 'Faixa sem título.' };

  const cands = new Map();
  const stat = { ok: 0, fail: 0 };
  const done = new Set();
  const run = async (urls) => {
    urls = urls.filter((u) => !done.has(u));
    urls.forEach((u) => done.add(u));
    await Promise.all(urls.map(async (u) => {
      const r = await getJSON(u);
      if (r === undefined) { stat.fail++; return; }
      stat.ok++;
      for (const c of Array.isArray(r) ? r : r ? [r] : []) if (c && c.id != null) cands.set(c.id, c);
    }));
  };
  const S = (p) => `${LRCLIB}/search?${new URLSearchParams(p)}`;

  // Rodada 1: consultas mais precisas
  const r1 = [];
  for (const t of titles.slice(0, 2)) for (const a of artists.slice(0, 2)) r1.push(S({ track_name: t, artist_name: a }));
  r1.push(S({ q: `${artists[0] || ''} ${titles[0]}`.trim() }));
  if (album && dur && artists[0]) {
    r1.push(`${LRCLIB}/get?${new URLSearchParams({ track_name: titles[0], artist_name: artists[0], album_name: album, duration: String(Math.round(dur)) })}`);
  }
  await run(r1);
  let ev = evaluate(cands, ctx);

  // Rodada 2: consultas mais abertas (outro alfabeto, artista com grafia diferente, etc.)
  if (!ev.hit) {
    const r2 = [];
    for (const t of titles.slice(0, 3)) { r2.push(S({ track_name: t })); r2.push(S({ q: t })); }
    for (const t of titles.slice(2, 4)) for (const a of artists.slice(0, 2)) r2.push(S({ track_name: t, artist_name: a }));
    if (artists[1]) r2.push(S({ q: `${artists[1]} ${titles[0]}` }));
    await run(r2);
    ev = evaluate(cands, ctx);
  }

  // Rodada 3: sem versão sincronizada confiável no LRCLIB → tenta a segunda fonte
  let alt = null;
  if (!ev.hit) {
    try { alt = await neteaseLyrics(ctx); } catch {}
  }

  const lines = (x) => x.lines;
  let result;
  if (alt) {
    result = { ok: true, synced: true, lines: alt.lines, diff: alt.diff, verified: true, source: 'NetEase' };
  } else if (ev.hit) {
    result = { ok: true, synced: true, lines: lines(ev.hit), diff: ev.hit.d, verified: ev.hit.d !== null, source: 'LRCLIB' };
  } else if (ev.plain) {
    result = { ok: true, synced: false, lines: parsePlain(ev.plain.plainText), source: 'LRCLIB' };
    if (ev.near) result.near = { lines: lines(ev.near), diff: ev.near.d };
  } else if (ev.near) {
    result = {
      ok: false,
      reason: `Só encontrei letra de uma versão com duração diferente (${ev.near.d.toFixed(1)} s). Não mostrei para evitar dessincronia.`,
      near: { lines: lines(ev.near), diff: ev.near.d },
    };
  } else if (ev.instrumental) {
    result = { ok: false, reason: 'Esta faixa é instrumental (sem letra).' };
  } else if (stat.ok === 0) {
    return { ok: false, retryable: true, reason: 'Não consegui falar com o servidor de letras. Verifique a internet.' };
  } else {
    result = { ok: false, reason: 'Letra não encontrada para esta faixa.' };
  }

  if (result.ok) { cache.lyrics[key] = result; delete cache.misses[key]; }
  else cache.misses[key] = { at: Date.now(), result };
  saveCache();
  return result;
}

// ---------- segunda fonte de letras: NetEase Cloud Music (não precisa de chave) ----------
// Só é consultada quando o LRCLIB não tem uma versão sincronizada confiável. Mesma regra anti-dessincronia:
// a duração da faixa no NetEase precisa bater com a que o Windows informa (tolerância MAX_DIFF).
const NE_HEADERS = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', Referer: 'https://music.163.com/', Cookie: 'appver=2.0.2; os=pc' };
const CREDIT_RE = /^\s*(?:作词|作曲|编曲|制作人?|监制|混音|母带|词|曲|lyrics?|music|composer|arranger|producer|written by)\s*[:：]/i;

async function neteaseJSON(url, body) {
  try {
    const r = await fetch(url, {
      method: body ? 'POST' : 'GET',
      headers: { ...NE_HEADERS, ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
      body, signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return undefined;
    return await r.json();
  } catch { return undefined; }
}

async function neteaseLyrics(ctx) {
  const { titles, artists, dur } = ctx;
  if (!dur || !titles.length) return null;                       // sem duração não dá para garantir a sincronia
  const queries = [];
  for (const a of artists.slice(0, 2)) queries.push(`${a} ${titles[0]}`.trim());
  queries.push(titles[0]);
  const cands = new Map();
  await Promise.all([...new Set(queries)].slice(0, 3).map(async (q) => {
    const j = await neteaseJSON('https://music.163.com/api/search/get/web?csrf_token=', new URLSearchParams({ s: q, type: '1', offset: '0', limit: '8' }).toString());
    for (const s of (j && j.result && j.result.songs) || []) {
      if (s && s.id != null) cands.set(s.id, { id: s.id, trackName: s.name || '', artistName: (s.artists || s.ar || []).map((x) => x.name).join(', '), duration: (s.duration || s.dt || 0) / 1000 });
    }
  }));
  const ranked = [];
  for (const c of cands.values()) {
    const ts = Math.max(...titles.map((t) => sim(c.trackName, t)));
    const as = Math.max(...artists.map((a) => sim(c.artistName, a)), 0);
    const d = c.duration ? Math.abs(c.duration - dur) : null;
    if (d === null || d > MAX_DIFF) continue;
    if (!((ts >= 0.75 && as >= 0.5) || (ts >= 0.92 && d <= 1.5))) continue;
    ranked.push({ c, d, score: ts * 0.55 + as * 0.3 + Math.max(0, 1 - d / 10) * 0.15 });
  }
  ranked.sort((a, b) => b.score - a.score);
  for (const r of ranked.slice(0, 3)) {
    const j = await neteaseJSON(`https://music.163.com/api/song/lyric?id=${r.c.id}&lv=1&kv=1&tv=-1`);
    const raw = j && j.lrc && j.lrc.lyric;
    if (!raw) continue;
    const lines = parseLRC(raw).filter((l) => !CREDIT_RE.test(l.text));
    if (!usableLines(lines)) continue;
    if (lines[lines.length - 1].t > dur + 3) continue;           // a letra "passa" do fim da música: versão diferente
    return { lines, diff: r.d };
  }
  return null;
}

// ---------- capa do álbum (iTunes Search, sem chave) ----------
const coverMem = new Map();
async function findCover({ title, artist } = {}) {
  const titles = titleVariants(title, artist), artists = artistVariants(artist, title);
  if (!titles.length) return null;
  const key = `${norm(artists[0] || '')}|${norm(titles[0])}`;
  if (coverMem.has(key)) return coverMem.get(key);
  cache.covers = cache.covers || {};
  let url = cache.covers[key];
  if (url === undefined) {
    url = '';
    const j = await getJSON(`https://itunes.apple.com/search?${new URLSearchParams({ term: `${artists[0] || ''} ${titles[0]}`.trim(), media: 'music', entity: 'song', limit: '8' })}`, 1);
    if (j === undefined) return null;                            // falha de rede: tenta de novo depois
    let best = 0;
    for (const r of (j && j.results) || []) {
      const ts = Math.max(...titles.map((t) => sim(r.trackName || '', t)));
      const as = Math.max(...artists.map((a) => sim(r.artistName || '', a)), 0);
      if (ts >= 0.75 && as >= 0.5 && ts + as > best && r.artworkUrl100) { best = ts + as; url = r.artworkUrl100.replace(/\/\d+x\d+bb\./, '/300x300bb.'); }
    }
    const keys = Object.keys(cache.covers);
    if (keys.length > 500) delete cache.covers[keys[0]];
    cache.covers[key] = url; saveCache();
  }
  let data = null;
  if (url && /^https:\/\/[^/]*mzstatic\.com\//.test(url)) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(9000) });
      const buf = r.ok ? Buffer.from(await r.arrayBuffer()) : null;
      if (buf && buf.length > 500 && buf.length < 600 * 1024) data = `data:${r.headers.get('content-type') || 'image/jpeg'};base64,${buf.toString('base64')}`;
    } catch {}
  }
  if (coverMem.size > 30) coverMem.delete(coverMem.keys().next().value);
  coverMem.set(key, data);
  return data;
}

// ---------- gênero (MusicBrainz, máx. 1 requisição/s) ----------
let mbQueue = Promise.resolve();
let lastMB = 0;
function mbGet(url) {
  const p = mbQueue.then(async () => {
    const wait = 1100 - (Date.now() - lastMB);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastMB = Date.now();
    return getJSON(url, 1);
  });
  mbQueue = p.catch(() => {});
  return p;
}

const escLucene = (s) => String(s).replace(/(["\\])/g, '\\$1');

async function genresForOne(name) {
  const k = norm(name);
  if (!k) return [];
  let entry = cache.genres[k];
  if (Array.isArray(entry)) entry = entry.length ? { tags: entry.map((n) => ({ name: n, count: 1 })), at: Date.now() } : null; // formato antigo
  if (entry && (entry.tags.length || Date.now() - entry.at < GENRE_RETRY)) return entry.tags;

  const j = await mbGet(`https://musicbrainz.org/ws/2/artist/?query=${encodeURIComponent(`artist:"${escLucene(name)}"`)}&fmt=json&limit=4`);
  if (j === undefined) return [];                           // falha de rede: tenta de novo depois
  let best = null, bestSim = 0;
  for (const a of j?.artists || []) {
    const s = Math.max(sim(a.name, name), ...(a.aliases || []).map((x) => sim(x.name, name)), 0);
    if (s > bestSim) { best = a; bestSim = s; }
  }
  let tags = [];
  if (best && bestSim >= 0.85) {
    tags = (best.tags || []).map((t) => ({ name: t.name.toLowerCase(), count: t.count || 1 }));
    if (!tags.length && best.id) {
      const d = await mbGet(`https://musicbrainz.org/ws/2/artist/${best.id}?inc=genres+tags&fmt=json`);
      tags = [...(d?.genres || []), ...(d?.tags || [])].map((t) => ({ name: t.name.toLowerCase(), count: t.count || 1 }));
    }
    tags.sort((x, y) => y.count - x.count);
  }
  cache.genres[k] = { tags, at: Date.now() };
  saveCache();
  return tags;
}

// Retorna [{name, count}] do primeiro artista (da lista) que tiver gênero conhecido
async function getGenres(artist) {
  for (const a of artistVariants(artist, '').slice(0, 2)) {
    const tags = await genresForOne(a);
    if (tags.length) return tags;
  }
  return [];
}

// ---------- ajustes e offsets ----------
function getOffsets() { return cache.offsets; }
function setOffset(key, ms) { cache.offsets[key] = ms; saveCache(); }
function getSettings() { return cache.settings || {}; }
function setSettings(patch) { cache.settings = { ...(cache.settings || {}), ...patch }; saveCache(); }

// traduções em cache (chave = alvo + hash do texto) e segredos (chave da API; nunca vão para a interface)
function getTranslation(k) { return (cache.translations || {})[k] || null; }
function setTranslation(k, v) {
  cache.translations = cache.translations || {};
  const keys = Object.keys(cache.translations);
  if (keys.length > 400) delete cache.translations[keys[0]];     // limite simples de tamanho
  cache.translations[k] = v; saveCache();
}
function getSecret(name) { return (cache.secrets || {})[name] || null; }
function setSecret(name, v) {
  cache.secrets = cache.secrets || {};
  if (v == null) delete cache.secrets[name]; else cache.secrets[name] = v;
  saveCacheNow();
}

module.exports = {
  initCache, flushCache, findLyrics, findCover, getGenres, getOffsets, setOffset, getSettings, setSettings,
  getTranslation, setTranslation, getSecret, setSecret,
  // exportados para teste
  _t: { norm, sim, cleanTitle, cleanArtist, titleVariants, artistVariants, parseLRC, evaluate },
};
