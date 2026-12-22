import { readFileSync } from 'node:fs'
const RATE = 48000, read = f => { const raw = readFileSync(f), at = raw.indexOf('data') + 8, x = new Float32Array(raw.buffer.slice(raw.byteOffset + at, raw.byteOffset + at + Math.floor((raw.length - at) / 8) * 8)); return x }
const back = read('.cache/film/one-work/back.wav'), src = read('.cache/film/one-work/sound.wav')
// how far the sound inside the mp4 lies from the sound that was put in: try every shift up to 3000 samples
let best = [0, -1]; const a = 7.6 * RATE | 0, n = 24000
for (let lag = -3000; lag <= 3000; lag++) { let s = 0, e = 0; for (let i = 0; i < n; i += 3) { const x = src[(a + i) * 2], y = back[(a + i + lag) * 2]; s += x * y; e += y * y } const c = s / Math.sqrt(e + 1e-12); if (c > best[1]) best = [lag, c] }
console.log('the sound in the mp4 lies', (best[0] / 48).toFixed(2), 'ms from where it was put')
const t = JSON.parse(readFileSync('.cache/film/one-work/quay.json')), from = 5.4
for (const play of ['step', 'jump', 'land']) for (const c of t.cues.filter(c => c.play === play).slice(0, 3)) {
  const p = Math.floor(c.at * 30 + 1e-6) / 30, s0 = from + p, M = 48, e = []
  for (let k = -40; k < 80; k++) { let sum = 0; for (let j = 0; j < M; j++) { const i = Math.round(s0 * RATE) + k * M + j, d = src[i * 2] - 1.6 * src[i * 2 - 2] + 0.64 * src[i * 2 - 4]; sum += d * d } e.push(10 * Math.log10(sum / M + 1e-12)) }
  let w = 0, r = 0; for (let k = 5; k < 110; k++) { const b = (e[k - 5] + e[k - 4] + e[k - 3] + e[k - 2]) / 4, x = Math.max(e[k], e[k + 1]) - b; if (x > r) { r = x; w = k - 40 } }
  const near = t.cues.filter(q => q.play && q !== c && Math.abs(q.at - c.at) < 0.09).map(q => `${q.play} ${((q.at - p) * 1000).toFixed(0)} ms`)
  console.log(play, 'picture at', s0.toFixed(3), 'asked', ((c.at - p) * 1000).toFixed(0), 'ms, strongest rise', w, 'ms,', r.toFixed(0), 'dB; others near:', near.join(', '))
}
