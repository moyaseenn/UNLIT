/**
 * The second half of tools/watch/talkie.mjs: plays each take's list of sounds with the game's own engine into a file, joins
 * them, puts them under the pictures, and then opens the finished film again and checks it with numbers: does each first
 * step, key and lamp start within one picture of what one sees, and does anything clip.
 *   node tools/watch/talkie-sound.mjs <work folder> <out.mp4> <fps> <take,take,…>
 */
import { execFileSync } from 'node:child_process'
import { existsSync, linkSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { cache, load, loudness, open, wav } from '../../tests/audio/rig.ts'

const [work, out, fpsText, names] = process.argv.slice(2), fps = Number(fpsText), RATE = 48000
const takes = names.split(',').map(name => ({ name, ...JSON.parse(readFileSync(join(work, name + '.json'), 'utf8')) }))
const rig = await open()
// a take that was filmed again gets its sound again. The others keep theirs
const when = f => (existsSync(f) ? statSync(f).mtimeMs : 0)
for (const t of takes) if (when(join(cache, `film/${t.name}.wav`)) < when(join(work, t.name + '.json'))) await rig.record(`film/${t.name}.wav`, t.cues, t.seconds, 3)
await rig.close()

// one after the other. Each one comes in and goes out softly, together with the picture
const total = takes.reduce((n, t) => n + t.pictures, 0), left = new Float32Array(Math.round((total / fps) * RATE)), right = new Float32Array(left.length), IN = 0.12, OUT = 0.3
let from = 0
for (const t of takes) {
  t.from = from / fps; const w = load(join(cache, `film/${t.name}.wav`)), a = Math.round(t.from * RATE), n = Math.min(w.left.length, Math.round(t.seconds * RATE))
  for (let i = 0; i < n && a + i < left.length; i++) { const s = i / RATE, g = Math.min(1, t === takes[0] ? 1 : s / IN) * Math.min(1, Math.max(0, (n / RATE - s) / OUT)); left[a + i] += w.left[i] * g; right[a + i] += w.right[i] * g }
  from += t.pictures
}
const whole = join(work, 'sound.wav'); wav(whole, { rate: RATE, left, right })
const l = await loudness(whole), gain = Math.min(9, -1.2 - l.peak), k = 10 ** (gain / 20); for (let i = 0; i < left.length; i++) { left[i] *= k; right[i] *= k } wav(whole, { rate: RATE, left, right })
console.log(`the game itself: ${l.whole.toFixed(1)} LUFS, true peak ${l.peak.toFixed(1)} dB. The whole film is ${gain.toFixed(1)} dB louder than that, nothing else is changed`)

const all = join(work, 'all'); rmSync(all, { recursive: true, force: true }); mkdirSync(all)
let n = 0; for (const t of takes) for (let i = 0; i < t.pictures; i++) linkSync(join(work, t.name, String(i).padStart(5, '0') + '.jpg'), join(all, String(n++).padStart(6, '0') + '.jpg'))
const cuts = takes.flatMap((t, i) => { const end = t.from + t.seconds; return [...(i ? [`fade=t=in:st=${t.from}:d=0.2:enable='between(t,${t.from},${t.from + 0.2})'`] : []), `fade=t=out:st=${end - 0.27}:d=0.25:enable='between(t,${end - 0.27},${end})'`] }).join(',')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(all, '%06d.jpg'), '-i', whole, '-vf', cuts, '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-maxrate', '3000k', '-bufsize', '6000k', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '224k', '-movflags', '+faststart', '-shortest', out])

// ------------------------------------------------------------------ and now the finished film, opened again
const back = join(work, 'back.wav'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', out, '-vn', '-c:a', 'pcm_f32le', '-ar', String(RATE), '-ac', '2', back])
const raw = readFileSync(back), at0 = raw.indexOf('data') + 8, sound = new Float32Array(raw.buffer.slice(raw.byteOffset + at0, raw.byteOffset + at0 + Math.floor((raw.length - at0) / 8) * 8)), end = await loudness(back)
let clipped = 0; for (const x of sound) if (Math.abs(x) >= 0.999) clipped++
console.log(`the film: ${(total / fps).toFixed(1)} s, ${total} pictures, ${end.whole.toFixed(1)} LUFS, loudest 400 ms ${end.moment.toFixed(1)}, true peak ${end.peak.toFixed(1)} dB, samples at the edge: ${clipped}`)
/** When a sound really begins after picture s: the steepest rise of its energy, in steps of 1 ms, in the first 60 ms after it was asked for (ask: ms after the picture), so a lantern that ticks a moment before isn't taken for it. Only what is bright counts, or the sea would hide it. */
const begins = (s, ask) => {
  const a = Math.round((s - 0.12) * RATE), M = 48, e = []; let p = 0, q = 0
  for (let i = 0; i < 0.3 * RATE; i += M) { let sum = 0; for (let j = 0; j < M; j++) { const x = (sound[(a + i + j) * 2] ?? 0) + (sound[(a + i + j) * 2 + 1] ?? 0), d = x - 1.6 * p + 0.64 * q; q = p; p = x; sum += d * d } e.push(Math.log10(sum / M + 1e-12)) }
  let best = 0, where = 0; for (let i = Math.max(6, Math.round(112 + ask)); i < Math.min(e.length - 3, 180 + ask); i++) { const before = (e[i - 6] + e[i - 5] + e[i - 4] + e[i - 3] + e[i - 2]) / 5, after = Math.max(e[i], e[i + 1], e[i + 2]), rise = after - before; if (rise > best) { best = rise; where = i } }
  return { late: where - 120, db: best * 10 }
}
const FIRST = { step: ['a boot touches', 'step'], jump: ['jumps', 'jump'], landing: ['comes down', 'land'], key: ['the code on the sign', 'key'], lamp: ['a lamp comes on', 'lamp'] }
for (const [what, [seen, play]] of Object.entries(FIRST)) for (const t of takes) {
  const c = t.cues.find(c => c.play === play && c.at > 0.15 && t.seen.some(s => s.what === seen && Math.abs(s.at - c.at) < 0.1)); if (!c) continue
  const s = t.seen.filter(s => s.what === seen).sort((a, b) => Math.abs(a.at - c.at) - Math.abs(b.at - c.at))[0], picture = Math.floor(s.at * fps + 1e-6) / fps, b = begins(t.from + picture, (c.at - picture) * 1000)
  console.log(`first ${what} (${t.name}): seen in the picture at ${(t.from + picture).toFixed(3)} s, asked for ${((c.at - picture) * 1000).toFixed(0)} ms after it, heard ${b.late} ms after it (${b.db.toFixed(0)} dB louder in that moment)`); break
}
