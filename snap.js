// Geometria do encaixe nas bordas, no estilo do Windows 11. Não depende do Electron (dá para testar com node).
//
//   borda de cima ............ maximiza
//   borda esquerda/direita ... metade da tela
//   cantos ................... um quarto da tela (perto do canto, em qualquer uma das duas bordas)
//   menu de layouts .......... aparece no alto, no centro, ao arrastar a janela para lá; solte sobre uma área
//
// Todas as coordenadas são de tela (DIP), como em screen.getCursorScreenPoint() e display.bounds/workArea.

const EDGE_PX = 6;        // distância da borda do monitor que conta como "encostou"
const CORNER_MAX = 120;   // tamanho máximo da área de canto (px)

// Layouts do menu (frações da área de trabalho: [x, y, largura, altura])
const LAYOUTS = [
  [[0, 0, 1 / 2, 1], [1 / 2, 0, 1 / 2, 1]],
  [[0, 0, 2 / 3, 1], [2 / 3, 0, 1 / 3, 1]],
  [[0, 0, 1 / 3, 1], [1 / 3, 0, 1 / 3, 1], [2 / 3, 0, 1 / 3, 1]],
  [[0, 0, 1 / 2, 1], [1 / 2, 0, 1 / 2, 1 / 2], [1 / 2, 1 / 2, 1 / 2, 1 / 2]],
  [[0, 0, 1 / 2, 1 / 2], [1 / 2, 0, 1 / 2, 1 / 2], [0, 1 / 2, 1 / 2, 1 / 2], [1 / 2, 1 / 2, 1 / 2, 1 / 2]],
];

// Fração → retângulo. Arredonda as bordas (não a largura) para áreas vizinhas não terem fresta nem sobreposição.
function fracRect(wa, [fx, fy, fw, fh]) {
  const l = Math.round(wa.x + fx * wa.width), r = Math.round(wa.x + (fx + fw) * wa.width);
  const t = Math.round(wa.y + fy * wa.height), b = Math.round(wa.y + (fy + fh) * wa.height);
  return { x: l, y: t, width: r - l, height: b - t };
}

const FIXED = {
  topo: [0, 0, 1, 1],
  esquerda: [0, 0, 1 / 2, 1], direita: [1 / 2, 0, 1 / 2, 1],
  'sup-esq': [0, 0, 1 / 2, 1 / 2], 'sup-dir': [1 / 2, 0, 1 / 2, 1 / 2],
  'inf-esq': [0, 1 / 2, 1 / 2, 1 / 2], 'inf-dir': [1 / 2, 1 / 2, 1 / 2, 1 / 2],
};

// Encaixe pelas bordas/cantos (sem o menu)
function edgeZone(p, d) {
  const full = d.bounds, wa = d.workArea;
  const atL = p.x <= full.x + EDGE_PX, atR = p.x >= full.x + full.width - EDGE_PX - 1, atT = p.y <= full.y + EDGE_PX;
  const cy = Math.min(CORNER_MAX, Math.round(wa.height * 0.15)), cx = Math.min(CORNER_MAX, Math.round(wa.width * 0.1));
  const nearT = p.y <= wa.y + cy, nearB = p.y >= wa.y + wa.height - cy;
  const nearL = p.x <= wa.x + cx, nearR = p.x >= wa.x + wa.width - cx;
  let kind = null;
  if (atL || atR) {
    const side = atL ? 'esq' : 'dir';
    kind = nearT ? `sup-${side}` : nearB ? `inf-${side}` : atL ? 'esquerda' : 'direita';
  } else if (atT) {
    kind = nearL ? 'sup-esq' : nearR ? 'sup-dir' : 'topo';
  }
  return kind ? { kind, rect: fracRect(wa, FIXED[kind]), display: d } : null;
}

// Posição do menu de layouts no monitor e de cada área clicável dentro dele
const M = { pad: 10, gap: 10, thumbW: 76, cellGap: 3, top: 8 };
function menuGeometry(d) {
  const wa = d.workArea;
  const thumbH = Math.max(36, Math.min(60, Math.round(M.thumbW * wa.height / wa.width)));
  const width = M.pad * 2 + LAYOUTS.length * M.thumbW + (LAYOUTS.length - 1) * M.gap;
  const height = M.pad * 2 + thumbH;
  const rect = { x: Math.round(wa.x + (wa.width - width) / 2), y: wa.y + M.top, width, height };
  const cells = [];
  LAYOUTS.forEach((layout, li) => {
    const thumb = { x: rect.x + M.pad + li * (M.thumbW + M.gap), y: rect.y + M.pad, width: M.thumbW, height: thumbH };
    layout.forEach((f, ci) => {
      const r = fracRect(thumb, f), g = M.cellGap / 2;
      cells.push({ li, ci, f, rect: { x: r.x + g, y: r.y + g, width: r.width - 2 * g, height: r.height - 2 * g } });
    });
  });
  return { rect, thumbH, cells };
}

const inside = (p, r, m = 0) => p.x >= r.x - m && p.x < r.x + r.width + m && p.y >= r.y - m && p.y < r.y + r.height + m;

// Decide o que mostrar para o cursor em p:
//   menuOpen = se o menu já estava aberto (para não piscar na borda dele)
// Retorna { zone, menu, hover }:
//   zone  = { kind, rect, display } para onde a janela vai se soltar agora (ou null)
//   menu  = geometria do menu se ele deve ficar visível (ou null)
//   hover = área do menu sob o cursor { li, ci } (ou null)
function pick(p, d, menuOpen = false) {
  const g = menuGeometry(d);
  // o menu abre quando o cursor chega perto do topo, na faixa central; fica aberto enquanto o cursor estiver perto dele
  const trigger = { x: g.rect.x - 40, y: d.bounds.y, width: g.rect.width + 80, height: g.rect.y + g.rect.height - d.bounds.y + 24 };
  const showMenu = menuOpen ? inside(p, g.rect, 40) || inside(p, trigger) : inside(p, trigger);
  if (showMenu) {
    const hit = g.cells.find((c) => inside(p, c.rect, 1));
    if (hit) {
      return { zone: { kind: `layout ${hit.li + 1}.${hit.ci + 1}`, rect: fracRect(d.workArea, hit.f), display: d }, menu: g, hover: { li: hit.li, ci: hit.ci } };
    }
    return { zone: edgeZone(p, d), menu: g, hover: null };   // encostou no topo fora de uma área: maximiza, como no Windows
  }
  return { zone: edgeZone(p, d), menu: null, hover: null };
}

module.exports = { EDGE_PX, LAYOUTS, fracRect, edgeZone, menuGeometry, pick };
