// Gera assets/icon.png (256px) e assets/tray.png (32px): barras de equalizador sobre fundo escuro arredondado.
const fs = require('fs'), zlib = require('zlib'), path = require('path');
function crc32(buf) { let c, crc = ~0; for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; crc = (crc >>> 8) ^ c; } return ~crc >>> 0; }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); }
function png(size, pix) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; pix.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function inRR(x, y, x0, y0, x1, y1, r) { const cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r); return (x - cx) ** 2 + (y - cy) ** 2 <= r * r && x >= x0 && x <= x1 && y >= y0 && y <= y1; }
function render(size, bg) {
  const SS = 4, pix = Buffer.alloc(size * size * 4);
  const bars = [[.2, .5], [.38, .78], [.56, .62], [.74, .4]];   // [x, altura] em proporção
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const u = (x + (sx + .5) / SS) / size, v = (y + (sy + .5) / SS) / size;
      let c = null;
      if (bg) { if (inRR(u, v, 0, 0, 1, 1, .22)) c = [28 + 18 * v, 22 + 10 * v, 40 + 30 * v]; }
      if (!bg || c) for (const [bx, h] of bars) if (inRR(u, v, bx, .5 - h / 2 + .02, bx + .12, .5 + h / 2 + .02, .06)) c = [255, 106 - 30 * (1 - h), 26];
      if (c) { r += c[0]; g += c[1]; b += c[2]; a += 1; }
    }
    const n = SS * SS, i = (y * size + x) * 4;
    if (a) { pix[i] = r / a; pix[i + 1] = g / a; pix[i + 2] = b / a; pix[i + 3] = Math.round(255 * a / n); }
  }
  return png(size, pix);
}
const out = path.join(__dirname, '..', 'assets'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'icon.png'), render(256, true));
fs.writeFileSync(path.join(out, 'tray.png'), render(32, false));
console.log('ícones gerados em', out);
