// Fontes disponíveis para as letras. Todas são de alta legibilidade (nada de fontes ilegíveis/góticas).
// As fontes são baixadas pelo pacote @fontsource no "npm install" e copiadas para renderer/fonts/
// (scripts/copy-fonts.js). Se alguma faltar, o app usa a fonte de reserva (fb), que já vem no Windows.
//   w     = pesos usados
//   scale = ajuste de tamanho (fontes estreitas ficam maiores, fontes largas ficam menores)
//   fb    = fontes de reserva; inclui as do sistema para japonês/coreano/chinês

const CJK = '"Yu Gothic UI", "Malgun Gothic", "Microsoft YaHei UI"';

const FONTS = {
  'inter':            { label: 'Inter',            family: 'Inter',            fb: `"Segoe UI", ${CJK}, sans-serif`, w: [400, 700, 800], scale: 1 },
  'montserrat':       { label: 'Montserrat',       family: 'Montserrat',       fb: `"Segoe UI", ${CJK}, sans-serif`, w: [400, 700, 800], scale: 0.96 },
  'poppins':          { label: 'Poppins',          family: 'Poppins',          fb: `"Segoe UI", ${CJK}, sans-serif`, w: [400, 700], scale: 0.96 },
  'nunito':           { label: 'Nunito',           family: 'Nunito',           fb: `"Segoe UI", ${CJK}, sans-serif`, w: [400, 700, 800], scale: 1 },
  'quicksand':        { label: 'Quicksand',        family: 'Quicksand',        fb: `"Segoe UI", ${CJK}, sans-serif`, w: [400, 700], scale: 1 },
  'fredoka':          { label: 'Fredoka',          family: 'Fredoka',          fb: `"Segoe UI", ${CJK}, sans-serif`, w: [400, 700], scale: 1 },
  'rubik':            { label: 'Rubik',            family: 'Rubik',            fb: `"Segoe UI", ${CJK}, sans-serif`, w: [400, 700, 800], scale: 1 },
  'space-grotesk':    { label: 'Space Grotesk',    family: 'Space Grotesk',    fb: `"Segoe UI", ${CJK}, sans-serif`, w: [400, 700], scale: 1 },
  'oswald':           { label: 'Oswald',           family: 'Oswald',           fb: `Impact, ${CJK}, sans-serif`, w: [400, 700], scale: 1.1 },
  'anton':            { label: 'Anton',            family: 'Anton',            fb: `Impact, ${CJK}, sans-serif`, w: [400], scale: 1.08 },
  'bebas-neue':       { label: 'Bebas Neue',       family: 'Bebas Neue',       fb: `Impact, ${CJK}, sans-serif`, w: [400], scale: 1.25 },
  'teko':             { label: 'Teko',             family: 'Teko',             fb: `Impact, ${CJK}, sans-serif`, w: [400, 700], scale: 1.2 },
  'barlow-condensed': { label: 'Barlow Condensed', family: 'Barlow Condensed', fb: `"Arial Narrow", ${CJK}, sans-serif`, w: [400, 700], scale: 1.12 },
  'staatliches':      { label: 'Staatliches',      family: 'Staatliches',      fb: `Impact, ${CJK}, sans-serif`, w: [400], scale: 1.1 },
  'archivo-black':    { label: 'Archivo Black',    family: 'Archivo Black',    fb: `"Arial Black", ${CJK}, sans-serif`, w: [400], scale: 0.94 },
  'russo-one':        { label: 'Russo One',        family: 'Russo One',        fb: `"Arial Black", ${CJK}, sans-serif`, w: [400], scale: 0.94 },
  'allerta-stencil':  { label: 'Allerta Stencil',  family: 'Allerta Stencil',  fb: `Impact, ${CJK}, sans-serif`, w: [400], scale: 0.94 },
  'special-elite':    { label: 'Special Elite',    family: 'Special Elite',    fb: `"Courier New", ${CJK}, monospace`, w: [400], scale: 0.94 },
  'courier-prime':    { label: 'Courier Prime',    family: 'Courier Prime',    fb: `"Courier New", ${CJK}, monospace`, w: [400, 700], scale: 0.94 },
  'permanent-marker': { label: 'Permanent Marker', family: 'Permanent Marker', fb: `"Segoe Print", ${CJK}, cursive`, w: [400], scale: 0.9 },
  'playfair-display': { label: 'Playfair Display', family: 'Playfair Display', fb: `Georgia, ${CJK}, serif`, w: [400, 700], scale: 1 },
  'lora':             { label: 'Lora',             family: 'Lora',             fb: `Georgia, ${CJK}, serif`, w: [400, 700], scale: 1 },
  'cinzel':           { label: 'Cinzel',           family: 'Cinzel',           fb: `Georgia, ${CJK}, serif`, w: [400, 700], scale: 0.92 },
  'alfa-slab-one':    { label: 'Alfa Slab One',    family: 'Alfa Slab One',    fb: `"Rockwell", Georgia, ${CJK}, serif`, w: [400], scale: 0.88 },
  'orbitron':         { label: 'Orbitron',         family: 'Orbitron',         fb: `Consolas, ${CJK}, sans-serif`, w: [400, 700], scale: 0.8 },
  'share-tech-mono':  { label: 'Share Tech Mono',  family: 'Share Tech Mono',  fb: `Consolas, ${CJK}, monospace`, w: [400], scale: 0.92 },
  'righteous':        { label: 'Righteous',        family: 'Righteous',        fb: `"Segoe UI", ${CJK}, sans-serif`, w: [400], scale: 0.96 },
};

function fontStack(id) {
  const f = FONTS[id] || FONTS.inter;
  return `"${f.family}", ${f.fb}`;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { FONTS, fontStack };
