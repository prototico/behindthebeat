// Temas visuais + escolha automática do tema.
// Ordem de decisão no modo "Automático":
//   1) banda/artista conhecido (renderer/artists.js)  — mesmo com participações ("A, B", "A feat. B", "A & B")
//   2) gêneros do MusicBrainz, pontuados (um gênero específico vence um genérico como "rock" ou "pop")
//   3) tema padrão
// Cada tema tem uma fonte própria (id de fonts.js); o usuário pode trocar tema e fonte no painel ⚙.

const _A = (typeof module !== 'undefined' && module.exports) ? require('./artists.js') : { BAND_DB, BAND_STYLES };

// bg, fg (letra ativa), dim (demais letras), accent (título/brilho), font, weight, transform, effect (none|glow|shake|grain)
const THEMES = {
  default:    { label: 'Padrão',                  bg: 'linear-gradient(160deg,#1c1c2b,#0b0b12)', fg: '#ffffff', dim: 'rgba(255,255,255,.35)', accent: '#ffffff', font: 'inter', weight: 700, transform: 'none', effect: 'none' },

  // Metal e pesados
  numetal:    { label: 'Nu Metal',                bg: 'linear-gradient(165deg,#1b1b1d 0%,#0d0d0e 60%,#2a1204 100%)', fg: '#f2f2f2', dim: 'rgba(220,220,220,.28)', accent: '#ff6a1a', font: 'allerta-stencil', weight: 400, transform: 'uppercase', effect: 'grain' },
  metal:      { label: 'Heavy Metal',             bg: 'radial-gradient(circle at 50% 0%,#3a0000,#050505 70%)', fg: '#e8e8e8', dim: 'rgba(200,200,200,.25)', accent: '#ff2a1a', font: 'oswald', weight: 700, transform: 'uppercase', effect: 'glow' },
  extreme:    { label: 'Thrash / Death / Black',  bg: 'linear-gradient(160deg,#1a0000,#050505 60%,#0a0a0a)', fg: '#d9d9d9', dim: 'rgba(217,217,217,.24)', accent: '#c40000', font: 'barlow-condensed', weight: 700, transform: 'uppercase', effect: 'grain' },
  metalcore:  { label: 'Metalcore / Hardcore',    bg: 'linear-gradient(160deg,#10151c,#05070a)', fg: '#e6eef7', dim: 'rgba(230,238,247,.26)', accent: '#4da3ff', font: 'teko', weight: 700, transform: 'uppercase', effect: 'none' },
  industrial: { label: 'Industrial',              bg: 'linear-gradient(160deg,#171a1c,#060707)', fg: '#cfd8dc', dim: 'rgba(207,216,220,.26)', accent: '#ffd600', font: 'russo-one', weight: 400, transform: 'uppercase', effect: 'grain' },
  gothic:     { label: 'Gótico / Darkwave',       bg: 'linear-gradient(160deg,#16091a,#050206)', fg: '#efe3f2', dim: 'rgba(239,227,242,.26)', accent: '#c2185b', font: 'cinzel', weight: 700, transform: 'none', effect: 'glow' },

  // Rock
  rock:       { label: 'Rock',                    bg: 'linear-gradient(160deg,#2b1a0c,#0c0805)', fg: '#ffe9cc', dim: 'rgba(255,233,204,.3)', accent: '#ff9a1f', font: 'archivo-black', weight: 400, transform: 'none', effect: 'none' },
  grunge:     { label: 'Grunge',                  bg: 'linear-gradient(160deg,#2a2a22,#12120e)', fg: '#e6e2d3', dim: 'rgba(230,226,211,.28)', accent: '#c9a227', font: 'special-elite', weight: 400, transform: 'none', effect: 'grain' },
  punk:       { label: 'Punk',                    bg: 'linear-gradient(160deg,#141414,#000)', fg: '#f5f500', dim: 'rgba(245,245,0,.25)', accent: '#ff2d95', font: 'permanent-marker', weight: 400, transform: 'uppercase', effect: 'shake' },
  poppunk:    { label: 'Pop Punk / Emo',          bg: 'linear-gradient(160deg,#1d1030,#0b0618)', fg: '#ffffff', dim: 'rgba(255,255,255,.3)', accent: '#ff4fa3', font: 'rubik', weight: 700, transform: 'none', effect: 'none' },
  indie:      { label: 'Indie / Alternativo',     bg: 'linear-gradient(160deg,#1d2a2a,#0a1112)', fg: '#f1f7f4', dim: 'rgba(241,247,244,.3)', accent: '#7fd1b9', font: 'space-grotesk', weight: 700, transform: 'none', effect: 'none' },
  prog:       { label: 'Progressivo / Psicodélico', bg: 'linear-gradient(160deg,#0a0a2a,#2a0a3a 55%,#00232b)', fg: '#f3eaff', dim: 'rgba(243,234,255,.28)', accent: '#ff7bd5', font: 'lora', weight: 700, transform: 'none', effect: 'glow' },

  // Pop e Ásia
  pop:        { label: 'Pop',                     bg: 'linear-gradient(160deg,#ff6ec7,#7873f5 60%,#2b1a5c)', fg: '#ffffff', dim: 'rgba(255,255,255,.5)', accent: '#fff3a0', font: 'poppins', weight: 700, transform: 'none', effect: 'none' },
  kpop:       { label: 'K-Pop',                   bg: 'linear-gradient(160deg,#3a1c71,#d76d77 60%,#ffaf7b)', fg: '#ffffff', dim: 'rgba(255,255,255,.5)', accent: '#b8f7ff', font: 'quicksand', weight: 700, transform: 'none', effect: 'glow' },
  jpop:       { label: 'J-Pop / Anime',           bg: 'linear-gradient(160deg,#1a2a4a,#0a0f1f)', fg: '#ffffff', dim: 'rgba(255,255,255,.32)', accent: '#ff6b9a', font: 'nunito', weight: 800, transform: 'none', effect: 'none' },

  // Black music, rap e funk
  rnb:        { label: 'R&B / Soul',              bg: 'linear-gradient(160deg,#2a1033,#0b0412)', fg: '#f6e6ff', dim: 'rgba(246,230,255,.3)', accent: '#d99bff', font: 'montserrat', weight: 700, transform: 'none', effect: 'none' },
  disco:      { label: 'Disco / Funk',            bg: 'linear-gradient(160deg,#3b0a4d,#12021a 60%,#4d2a00)', fg: '#fff4d6', dim: 'rgba(255,244,214,.3)', accent: '#ffcc33', font: 'righteous', weight: 400, transform: 'none', effect: 'glow' },
  hiphop:     { label: 'Hip Hop / Rap',           bg: 'linear-gradient(160deg,#1a1a1a,#000 70%)', fg: '#ffd700', dim: 'rgba(255,215,0,.22)', accent: '#ffd700', font: 'archivo-black', weight: 400, transform: 'uppercase', effect: 'none' },
  trap:       { label: 'Trap / Drill / Phonk',    bg: 'linear-gradient(160deg,#120022,#000 70%,#001a12)', fg: '#f4f4ff', dim: 'rgba(244,244,255,.25)', accent: '#9d4dff', font: 'staatliches', weight: 400, transform: 'uppercase', effect: 'glow' },
  funkbr:     { label: 'Funk (Brasil)',           bg: 'linear-gradient(160deg,#0b1f0b,#000 40%,#2a002a)', fg: '#ffffff', dim: 'rgba(255,255,255,.28)', accent: '#c6ff00', font: 'bebas-neue', weight: 400, transform: 'uppercase', effect: 'glow' },

  // Brasil e Latino
  pagode:     { label: 'Pagode / Samba',          bg: 'linear-gradient(160deg,#4a2511,#1a0d05)', fg: '#fff0d9', dim: 'rgba(255,240,217,.3)', accent: '#ffb340', font: 'nunito', weight: 800, transform: 'none', effect: 'none' },
  sertanejo:  { label: 'Sertanejo',               bg: 'linear-gradient(160deg,#3a2210,#120a04)', fg: '#fff1d6', dim: 'rgba(255,241,214,.3)', accent: '#f2b134', font: 'poppins', weight: 700, transform: 'none', effect: 'none' },
  forro:      { label: 'Forró / Piseiro / Axé',   bg: 'linear-gradient(160deg,#5a2a00,#1d0e00 55%,#003a2a)', fg: '#fff7d6', dim: 'rgba(255,247,214,.3)', accent: '#ffd23f', font: 'fredoka', weight: 700, transform: 'none', effect: 'none' },
  mpb:        { label: 'MPB / Bossa Nova',        bg: 'linear-gradient(160deg,#10302a,#050f0d)', fg: '#f2efe0', dim: 'rgba(242,239,224,.3)', accent: '#e8c547', font: 'lora', weight: 700, transform: 'none', effect: 'none' },
  latin:      { label: 'Latino',                  bg: 'linear-gradient(160deg,#6a0f2a,#1a0310 60%,#0a2a3a)', fg: '#ffffff', dim: 'rgba(255,255,255,.3)', accent: '#ffb000', font: 'montserrat', weight: 800, transform: 'none', effect: 'none' },
  reggae:     { label: 'Reggae / Ska / Afrobeats', bg: 'linear-gradient(160deg,#0f3d1e,#3d3a00 55%,#4a0d0d)', fg: '#fff7c2', dim: 'rgba(255,247,194,.3)', accent: '#2bd45a', font: 'rubik', weight: 700, transform: 'none', effect: 'none' },

  // Raízes, jazz e clássica
  country:    { label: 'Country / Folk',          bg: 'linear-gradient(160deg,#1f2d3d,#0b1118)', fg: '#f6ead3', dim: 'rgba(246,234,211,.3)', accent: '#d9a066', font: 'alfa-slab-one', weight: 400, transform: 'none', effect: 'none' },
  jazz:       { label: 'Jazz / Blues',            bg: 'linear-gradient(160deg,#1b1410,#0a0705)', fg: '#f3e2c7', dim: 'rgba(243,226,199,.28)', accent: '#d9a441', font: 'playfair-display', weight: 700, transform: 'none', effect: 'none' },
  classic:    { label: 'Clássica / Trilhas',      bg: 'linear-gradient(160deg,#1f1a2b,#0a0810)', fg: '#efe9ff', dim: 'rgba(239,233,255,.28)', accent: '#b9a4ff', font: 'playfair-display', weight: 400, transform: 'none', effect: 'none' },
  gospel:     { label: 'Gospel / Worship',        bg: 'linear-gradient(160deg,#1a2a4a,#0a1020 60%,#3a2f10)', fg: '#fff8e1', dim: 'rgba(255,248,225,.3)', accent: '#ffd66b', font: 'lora', weight: 700, transform: 'none', effect: 'none' },

  // Eletrônica
  electro:    { label: 'Eletrônica / EDM',        bg: 'linear-gradient(160deg,#001a2b,#02000f)', fg: '#7df9ff', dim: 'rgba(125,249,255,.25)', accent: '#ff00e6', font: 'orbitron', weight: 700, transform: 'uppercase', effect: 'glow' },
  synthwave:  { label: 'Synthwave / New Wave',    bg: 'linear-gradient(180deg,#1a0033,#3b0a5a 55%,#7a1f5c)', fg: '#fff0fb', dim: 'rgba(255,240,251,.3)', accent: '#00f0ff', font: 'share-tech-mono', weight: 400, transform: 'uppercase', effect: 'glow' },
  lofi:       { label: 'Lo-fi / Ambient / Chill', bg: 'linear-gradient(160deg,#2a2438,#15121d)', fg: '#efe6ff', dim: 'rgba(239,230,255,.3)', accent: '#ffb3c7', font: 'quicksand', weight: 700, transform: 'none', effect: 'none' },
};

// ───────── índice de bandas ─────────
// Chave de comparação: sem acento/maiúscula/pontuação/espaço; "&" e " e " viram "and"; ignora "The", VEVO, Topic...
function compactName(s) {
  let t = String(s || '').normalize('NFKD').replace(/\p{M}+/gu, '').toLowerCase()
    .replace(/&|\+/g, ' and ').replace(/\s+e\s+/g, ' and ')
    .replace(/(?<![\p{L}\p{N}])(?:official|oficial|topic)(?![\p{L}\p{N}])/gu, ' ')
    .replace(/^\s*the\s+/, '');
  t = t.replace(/[^\p{L}\p{N}]+/gu, '');
  return t.replace(/(vevo)$/, '');
}

const _BAND_IDX = new Map();
for (const [theme, list] of Object.entries(_A.BAND_DB)) {
  for (const n of list) { const k = compactName(n); if (k && !_BAND_IDX.has(k)) _BAND_IDX.set(k, theme); }
}
const _STYLE_IDX = new Map();
for (const [n, st] of Object.entries(_A.BAND_STYLES)) _STYLE_IDX.set(compactName(n), st);

const _SPLIT = /\s*(?:,|;|\/|\sx\s|\sfeat\.?\s|\sft\.?\s|\sfeaturing\s|\scom\s|\s&\s|\sand\s|\se\s|\s\+\s)\s*/i;

function lookupBand(artistStr) {
  const orig = String(artistStr || '').trim();
  const raw = orig.replace(/\s*[\(\[][^)\]]*[\)\]]/g, '').trim();   // tira "(Official)" etc.
  if (!raw) return null;
  for (const part of [orig, raw, ...raw.split(_SPLIT)]) {
    const k = compactName(part);
    if (!k) continue;
    const st = _STYLE_IDX.get(k);
    if (st) return { theme: st.base, style: st };
    if (_BAND_IDX.has(k)) return { theme: _BAND_IDX.get(k) };
  }
  if (/^\s*mc\s/i.test(raw)) return { theme: 'funkbr' };       // "MC Fulano" -> funk brasileiro
  return null;
}

// ───────── gêneros (tags do MusicBrainz) ─────────
// [regex, tema, peso]. Peso menor = genérico (rock, pop), perde para um gênero mais específico.
const GENRE_RULES = [
  [/nu[\s-]?metal|rap[\s-]?metal|funk[\s-]?metal|alternative metal/, 'numetal', 1.3],
  [/industrial/, 'industrial', 1],
  [/death metal|black metal|thrash|grindcore|speed metal|doom metal|sludge|deathcore|melodic death/, 'extreme', 1],
  [/metalcore|post[\s-]?hardcore|screamo|mathcore|djent|hardcore punk|\bhardcore\b/, 'metalcore', 1],
  [/gothic|darkwave|dark wave|coldwave|\bgoth\b|post[\s-]?punk/, 'gothic', 0.9],
  [/(?:heavy|power|symphonic|progressive|folk|glam|hair|melodic|groove)\s+metal|\bmetal\b/, 'metal', 1],
  [/pop[\s-]?punk|\bemo\b|easycore|skate punk/, 'poppunk', 1],
  [/\bpunk\b|oi!/, 'punk', 1],
  [/grunge/, 'grunge', 1],
  [/progressive rock|prog rock|psychedelic|art rock|krautrock|space rock|\bprog\b/, 'prog', 0.9],
  [/\bindie\b|alternative|shoegaze|dream pop|britpop|art pop|new wave of/, 'indie', 0.7],
  [/hard rock|classic rock|blues rock|southern rock|glam rock|rock and roll|rock'?n'?roll|\brock\b/, 'rock', 0.5],
  [/k-?pop|korean/, 'kpop', 1.3],
  [/j-?pop|j-?rock|japanese|anime|vocaloid|city pop|visual kei/, 'jpop', 1.3],
  [/\btrap\b|\bdrill\b|cloud rap|phonk|mumble rap|plugg|emo rap/, 'trap', 1.1],
  [/brazilian funk|funk carioca|baile funk|funk brasileiro|funk ostenta|brega funk|favela funk|funk paulista|funk melody|mandel[aã]o/, 'funkbr', 1.4],
  [/hip[\s-]?hop|\brap\b|boom bap|gangsta|conscious hip/, 'hiphop', 1],
  [/pagode|\bsamba\b|roda de samba/, 'pagode', 1.2],
  [/sertanejo|modão|breganejo/, 'sertanejo', 1.4],
  [/forr[óo]|piseiro|pisadinha|arrocha|\bax[ée]\b|\bbrega\b|baião|xote|calypso|frevo|carimbó|tecnobrega/, 'forro', 1.2],
  [/\bmpb\b|bossa nova|tropic[aá]lia|samba-jazz/, 'mpb', 1.2],
  [/\bbrazilian\b/, 'mpb', 0.3],
  [/reggaeton|\blatin\b|salsa|bachata|cumbia|merengue|mariachi|ranchera|tango|bolero|corrido|spanish|urbano/, 'latin', 1],
  [/reggae|\bska\b|dancehall|\bdub\b|rocksteady|afrobeat|soca/, 'reggae', 1],
  [/country|bluegrass|americana|honky|outlaw|alt-country/, 'country', 0.9],
  [/\bfolk\b|singer-songwriter/, 'country', 0.6],
  [/jazz|blues|swing|bebop|big band/, 'jazz', 1],
  [/r&b|\brnb\b|rhythm and blues|\bsoul\b|neo-soul|motown|quiet storm/, 'rnb', 1],
  [/disco|\bfunk\b|boogie|nu-disco|italo/, 'disco', 1],
  [/synthwave|vaporwave|retrowave|synth[\s-]?pop|new wave|outrun|darksynth/, 'synthwave', 1],
  [/\bedm\b|electro|\bhouse\b|techno|trance|dubstep|drum and bass|drum & bass|\bdnb\b|electronic|\bdance\b|eurodance|big beat|hardstyle|breakbeat|\bidm\b/, 'electro', 0.9],
  [/lo-?fi|ambient|chill|downtempo|new age|trip[\s-]?hop|chillwave|post-rock/, 'lofi', 1],
  [/classical|orchestral|baroque|opera|soundtrack|film score|\bscore\b|romantic era|neoclassical|\bpiano\b/, 'classic', 1],
  [/gospel|worship|christian|\bccm\b|praise|louvor|religious|evangel/, 'gospel', 1.3],
  [/\bpop\b|dance-pop|teen pop/, 'pop', 0.5],
];

function themeFromTags(tags = []) {
  const score = {};
  for (const t of tags) {
    const name = String(t.name || t).toLowerCase();
    const count = Math.max(1, Number(t.count) || 1);
    for (const [re, theme, w] of GENRE_RULES) if (re.test(name)) score[theme] = (score[theme] || 0) + count * w;
  }
  let best = null, bs = 0;
  for (const [k, v] of Object.entries(score)) if (v > bs) { best = k; bs = v; }
  return best;
}

// Resultado: tema completo + { id, source: 'banda' | 'gênero' | 'padrão' }
function themeById(id) { return { ...THEMES[id] || THEMES.default, id: THEMES[id] ? id : 'default' }; }

function pickTheme(artist, tags = []) {
  const band = lookupBand(artist);
  if (band) {
    const base = themeById(band.theme);
    return band.style ? { ...base, ...band.style, label: base.label, id: base.id, source: 'banda' } : { ...base, source: 'banda' };
  }
  const g = themeFromTags(tags);
  if (g) return { ...themeById(g), source: 'gênero' };
  return { ...themeById('default'), source: 'padrão' };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { THEMES, pickTheme, themeById, lookupBand, themeFromTags, compactName };
