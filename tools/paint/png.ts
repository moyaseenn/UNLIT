// Writes a png without any package: gray (1), colour (3) or colour with cover (4).
import { deflateSync } from 'node:zlib'
const T = Int32Array.from({ length: 256 }, (_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; return c }), crc = (b: Uint8Array) => { let c = -1; for (const x of b) c = T[(c ^ x) & 255]! ^ (c >>> 8); return (c ^ -1) >>> 0 }
export function png(w: number, h: number, d: Uint8Array, ch: 1 | 3 | 4): Buffer {
  const raw = Buffer.alloc((w * ch + 1) * h); for (let y = 0; y < h; y++) raw.set(d.subarray(y * w * ch, (y + 1) * w * ch), y * (w * ch + 1) + 1)
  const chunk = (t: string, b: Buffer) => { const x = Buffer.concat([Buffer.from(t), b]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(b.length); c.writeUInt32BE(crc(x)); return Buffer.concat([l, x, c]) }, head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = ch === 1 ? 0 : ch === 3 ? 2 : 6
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 4 })), chunk('IEND', Buffer.alloc(0))])
}
