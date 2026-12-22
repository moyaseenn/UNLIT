// How a recording is spread over the octaves, next to what popular records from 1960 to 2000 do on average: the density falls about 6 dB an octave from 100 Hz to 10 kHz (DAGA 2014), so an octave holds 3 dB less than the one below it.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const N = 8192
function fft(re, im) { for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]] } } for (let l = 2; l <= N; l <<= 1) { const a = (-2 * Math.PI) / l, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < N; i += l) { let r = 1, m = 0; for (let k = 0; k < l / 2; k++) { const u = i + k, v = u + l / 2, xr = re[v] * r - im[v] * m, xi = re[v] * m + im[v] * r; re[v] = re[u] - xr; im[v] = im[u] - xi; re[u] += xr; im[u] += xi; const nr = r * wr - m * wi; m = r * wi + m * wr; r = nr } } } }
const bands = [63, 125, 250, 500, 1000, 2000, 4000, 8000]
console.log('                            ' + bands.map(b => String(b).padStart(7)).join('') + '   (dB against an ordinary record, 250 to 2000 as the middle)')
for (const f of process.argv.slice(2)) {
  const raw = readFileSync(f), at = raw.indexOf('data') + 8, rate = raw.readUInt32LE(24), x = new Float32Array(raw.buffer.slice(raw.byteOffset + at, raw.byteOffset + at + Math.floor((raw.length - at) / 8) * 8)), n = x.length / 2, sum = new Float64Array(N / 2), re = new Float64Array(N), im = new Float64Array(N)
  let k = 0; for (let s = rate * 6; s + N < n; s += N * 3, k++) { for (let i = 0; i < N; i++) { const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N); re[i] = ((x[(s + i) * 2] + x[(s + i) * 2 + 1]) / 2) * w; im[i] = 0 } fft(re, im); for (let i = 0; i < N / 2; i++) sum[i] += re[i] ** 2 + im[i] ** 2 }
  const level = bands.map(b => { let e = 0; for (let i = Math.ceil((b / Math.SQRT2 / rate) * N); i < (b * Math.SQRT2 / rate) * N; i++) e += sum[i]; return 10 * Math.log10(e / k + 1e-20) }), rel = level.map((l, i) => l + 3 * i), mid = (rel[2] + rel[3] + rel[4] + rel[5]) / 4
  console.log(f.split('/').slice(-1)[0].replace('.wav', '').padEnd(28) + rel.map(r => (r - mid).toFixed(1).padStart(7)).join(''))
}
