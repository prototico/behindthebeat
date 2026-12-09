// Copia as fontes (woff2, subconjuntos latin e latin-ext) dos pacotes @fontsource para renderer/fonts
// e gera renderer/fonts.css. Roda sozinho depois do "npm install" (postinstall) e antes de start/dist.
// Se algum pacote faltar, só avisa: o app usa as fontes de reserva do Windows.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const outDir = path.join(root, 'renderer', 'fonts');
const { FONTS } = require(path.join(root, 'renderer', 'fonts.js'));

const RANGES = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
};

fs.mkdirSync(outDir, { recursive: true });
let css = '/* Gerado por scripts/copy-fonts.js — não edite. */\n';
const missing = [];
let count = 0;

for (const [id, f] of Object.entries(FONTS)) {
  const dir = path.join(root, 'node_modules', '@fontsource', id, 'files');
  if (!fs.existsSync(dir)) { missing.push(id); continue; }
  const files = fs.readdirSync(dir);
  for (const subset of Object.keys(RANGES)) {
    const avail = files
      .map((n) => n.match(new RegExp(`^${id}-${subset}-(\\d+)-normal\\.woff2$`)))
      .filter(Boolean)
      .map((m) => ({ w: Number(m[1]), name: m[0] }));
    if (!avail.length) continue;
    const chosen = new Map();
    for (const want of f.w) {
      const pick = [...avail].sort((a, b) => Math.abs(a.w - want) - Math.abs(b.w - want))[0];
      chosen.set(pick.w, pick);
    }
    for (const { w, name } of chosen.values()) {
      fs.copyFileSync(path.join(dir, name), path.join(outDir, name));
      css += `@font-face{font-family:"${f.family}";font-style:normal;font-weight:${w};font-display:swap;` +
             `src:url("fonts/${name}") format("woff2");unicode-range:${RANGES[subset]}}\n`;
      count++;
    }
  }
}

fs.writeFileSync(path.join(root, 'renderer', 'fonts.css'), css);
console.log(`[fontes] ${count} arquivos copiados.` + (missing.length ? ` Pacotes ausentes (usará fontes de reserva): ${missing.join(', ')}` : ''));
