// Draws the extension icon (orange rounded square with a white up-arrow) as PNGs.
// Usage: node tools/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function icon(size) {
  const px = Buffer.alloc(size * (size * 4 + 1));
  const r = size * 0.22;
  for (let y = 0; y < size; y++) {
    px[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size, v = (y + 0.5) / size;
      // rounded square mask
      const dx = Math.max(r - (x + 0.5), 0, x + 0.5 - (size - r)), dy = Math.max(r - (y + 0.5), 0, y + 0.5 - (size - r));
      const inside = dx * dx + dy * dy <= r * r;
      // up arrow: triangle head + stem
      const head = v >= 0.2 && v <= 0.52 && Math.abs(u - 0.5) <= (v - 0.2) * 0.9;
      const stem = v > 0.5 && v <= 0.8 && Math.abs(u - 0.5) <= 0.09;
      const o = y * (size * 4 + 1) + 1 + x * 4;
      if (!inside) { px[o + 3] = 0; continue; }
      const grad = v; // orange → blue-ish blend top to bottom
      const [cr, cg, cb] = head || stem ? [255, 255, 255] : [Math.round(248 - 165 * grad * 0.35), Math.round(152 - 22 * grad), Math.round(32 + 129 * grad * 0.35)];
      px[o] = cr; px[o + 1] = cg; px[o + 2] = cb; px[o + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(px)), chunk('IEND', Buffer.alloc(0))]);
}

mkdirSync(new URL('../icons/', import.meta.url), { recursive: true });
for (const s of [16, 32, 48, 128]) writeFileSync(new URL(`../icons/icon${s}.png`, import.meta.url), icon(s));
console.log('icons written');
