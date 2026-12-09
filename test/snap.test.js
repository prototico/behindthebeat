// Testes da geometria do encaixe: node --test test/
const test = require('node:test');
const assert = require('node:assert');
const { pick, menuGeometry, edgeZone } = require('../snap');

const d = { id: 1, bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workArea: { x: 0, y: 0, width: 1920, height: 1040 } };
const R = (x, y, width, height) => ({ x, y, width, height });
const kind = (x, y, open) => { const z = pick({ x, y }, d, open).zone; return z && z.kind; };

test('bordas: topo maximiza, laterais dão metade', () => {
  assert.deepStrictEqual(pick({ x: 400, y: 0 }, d).zone.rect, R(0, 0, 1920, 1040));
  assert.deepStrictEqual(pick({ x: 0, y: 500 }, d).zone.rect, R(0, 0, 960, 1040));
  assert.deepStrictEqual(pick({ x: 1919, y: 500 }, d).zone.rect, R(960, 0, 960, 1040));
  assert.strictEqual(kind(500, 500), null);
});

test('cantos dão um quarto, pelas duas bordas', () => {
  assert.strictEqual(kind(0, 10), 'sup-esq');
  assert.strictEqual(kind(30, 0), 'sup-esq');
  assert.strictEqual(kind(1919, 1030), 'inf-dir');
  assert.strictEqual(kind(1919, 1079), 'inf-dir');      // cursor em cima da barra de tarefas
  assert.strictEqual(kind(1900, 0), 'sup-dir');
  assert.deepStrictEqual(pick({ x: 0, y: 1060 }, d).zone.rect, R(0, 520, 960, 520));
});

test('áreas vizinhas não têm fresta nem sobreposição (tela ímpar)', () => {
  const odd = { id: 2, bounds: R(0, 0, 1366, 768), workArea: R(0, 0, 1365, 727) };
  const l = edgeZone({ x: 0, y: 300 }, odd).rect, r = edgeZone({ x: 1365, y: 300 }, odd).rect;
  assert.strictEqual(l.x + l.width, r.x);
  assert.strictEqual(l.width + r.width, 1365);
});

test('menu de layouts: abre no alto ao centro e escolhe a área sob o cursor', () => {
  const g = menuGeometry(d);
  assert.ok(g.rect.x > 600 && g.rect.x + g.rect.width < 1320, 'menu centralizado');
  const r = pick({ x: 960, y: 40 }, d);
  assert.ok(r.menu, 'menu aberto perto do topo, no centro');
  // terceira área do layout de terços
  const c = g.cells.find((x) => x.li === 2 && x.ci === 2);
  const hit = pick({ x: c.rect.x + 5, y: c.rect.y + 5 }, d, true);
  assert.deepStrictEqual(hit.hover, { li: 2, ci: 2 });
  assert.deepStrictEqual(hit.zone.rect, R(1280, 0, 640, 1040));
  // longe do centro: sem menu
  assert.strictEqual(pick({ x: 200, y: 40 }, d).menu, null);
  // no topo, dentro da faixa do menu mas fora de uma área: maximiza
  assert.strictEqual(pick({ x: 960, y: 0 }, d, true).zone.kind, 'topo');
  // aberto, continua aberto um pouco abaixo dele; fechado, não abre ali
  const below = g.rect.y + g.rect.height + 30;
  assert.ok(pick({ x: 960, y: below }, d, true).menu);
  assert.strictEqual(pick({ x: 960, y: below + 30 }, d, false).menu, null);
});

test('monitor secundário com coordenadas negativas', () => {
  const d2 = { id: 3, bounds: R(-1280, -200, 1280, 1024), workArea: R(-1280, -200, 1280, 984) };
  assert.deepStrictEqual(edgeZone({ x: -1280, y: 300 }, d2).rect, R(-1280, -200, 640, 984));
  assert.strictEqual(edgeZone({ x: -1, y: -200 }, d2).kind, 'sup-dir');
});
