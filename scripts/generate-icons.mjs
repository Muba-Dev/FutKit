// Generates FUTKIT PWA PNG icons from the brand geometry in public/futkit.svg.
// Pure Node (no native/image dependencies): run with `node scripts/generate-icons.mjs`.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const publicDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const NAVY = [30, 27, 75, 255]; // #1e1b4b
const GOLD = [245, 158, 11, 255]; // #f59e0b
const SS = 2; // 2x supersampling for clean edges

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, rgba) {
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function pixelColor(x, y, size, scale) {
  const cx = size / 2;
  const cy = size / 2;
  const s = size * scale;
  const stroke = Math.max(1.5, s * 0.032);

  // Diamond mortarboard outline (matches futkit.svg).
  const dx = (x - cx) / (s * 0.30);
  const dy = (y - (cy - s * 0.055)) / (s * 0.145);
  const diamond = Math.abs(dx) + Math.abs(dy);
  const diamondDist = Math.abs(diamond - 1) * s * 0.16;
  if (diamondDist < stroke / 2) return GOLD;

  // Cap band + lower curve.
  const left = cx - s * 0.21;
  const right = cx + s * 0.21;
  const top = cy + s * 0.035;
  const bottom = cy + s * 0.185;
  if (y >= top && y <= bottom && x >= left && x <= right) {
    const nearLeft = Math.abs(x - left) < stroke / 2;
    const nearRight = Math.abs(x - right) < stroke / 2;
    const nearBottom = Math.abs(y - bottom) < stroke / 2;
    const arcY = bottom + Math.sin(((x - left) / (right - left)) * Math.PI) * s * 0.055;
    if (nearLeft || nearRight || Math.abs(y - arcY) < stroke / 2) return GOLD;
  }

  // Tassel.
  const tasselX = cx + s * 0.30;
  if (x >= tasselX - stroke / 2 && x <= tasselX + stroke / 2 && y >= cy - s * 0.055 && y <= cy + s * 0.15) return GOLD;
  const tasselDist = Math.hypot(x - tasselX, y - (cy + s * 0.175));
  if (tasselDist < stroke * 0.85) return GOLD;

  return NAVY;
}

function renderIcon(size, scale) {
  const hi = size * SS;
  const rgba = Buffer.alloc(hi * hi * 4);
  for (let y = 0; y < hi; y++) {
    for (let x = 0; x < hi; x++) {
      const [r, g, b, a] = pixelColor(x + 0.5, y + 0.5, hi, scale);
      const i = (y * hi + x) * 4;
      rgba[i] = r; rgba[i + 1] = g; rgba[i + 2] = b; rgba[i + 3] = a;
    }
  }
  const out = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const i = ((y * SS + sy) * hi + (x * SS + sx)) * 4;
          r += rgba[i]; g += rgba[i + 1]; b += rgba[i + 2]; a += rgba[i + 3];
        }
      }
      const n = SS * SS;
      const o = (y * size + x) * 4;
      out[o] = Math.round(r / n);
      out[o + 1] = Math.round(g / n);
      out[o + 2] = Math.round(b / n);
      out[o + 3] = Math.round(a / n);
    }
  }
  return encodePng(size, out);
}

const targets = [
  { file: 'icon-180.png', size: 180, scale: 0.92 },
  { file: 'icon-192.png', size: 192, scale: 0.92 },
  { file: 'icon-512.png', size: 512, scale: 0.92 },
  { file: 'icon-maskable-512.png', size: 512, scale: 0.68 }, // keeps mark inside the 80% safe zone
];

for (const target of targets) {
  writeFileSync(join(publicDir, target.file), renderIcon(target.size, target.scale));
  console.log(`wrote public/${target.file}`);
}
