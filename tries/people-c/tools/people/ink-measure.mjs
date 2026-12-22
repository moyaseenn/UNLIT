// Numbers for the ink test: how much black, how much of it hangs on the outline, how often a point changes its mind while the lamp walks round once.
// node tools/people/ink-measure.mjs [shape ...]
import { chromium } from 'playwright'
const shapes = process.argv.slice(2).length ? process.argv.slice(2) : ['ball', 'arm', 'coat', 'man'], names = ['today', 'computed', 'skin', 'drawn']
const b = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] }), p = await b.newPage({ viewport: { width: 900, height: 900 } })
p.on('pageerror', e => console.log('ERROR', e.message.slice(0, 500)))
/** one lap of the lamp with a swinging hand: counts for every dot of the body how often it turns from black to colour or back */
const lap = ({ shape, way, still, fps }) => {
  const W = 400, H = shape === 'ball' || shape === 'arm' ? 400 : 560; window.set([{ shape, way, rect: [0, 0, W, H] }], W, H); window.shared.uShow.value = 1; window.still(still); window.go(0)
  const gl = window.gl.getContext(), px = new Uint8Array(W * H * 4), was = new Int8Array(W * H).fill(-1), flips = new Uint16Array(W * H), last = new Int32Array(W * H).fill(-99), seen = new Uint16Array(W * H); let quick = 0, moved = 0, dots = 0, share = [], hang = [], pieces = [], frames = fps * 8, big = []
  for (let f = 0; f < frames; f++) {
    window.step(1 / fps); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); const now = new Int8Array(W * H).fill(-1); let body = 0, black = 0, change = 0
    // red = outline, white = black inside, blue = colour, everything else is the room
    for (let i = 0; i < W * H; i++) { const r = px[i * 4], g = px[i * 4 + 1], bl = px[i * 4 + 2]; if (r > 200 && g < 60 && bl < 60) now[i] = 2; else if (bl > 200 && r > 128 && g > 128) now[i] = 1; else if (bl > 200 && r < 128) now[i] = 0; if (now[i] >= 0) body++; if (now[i] === 1) black++ }
    for (let i = 0; i < W * H; i++) { const a = was[i], c = now[i]; if (a === 0 && c === 1 || a === 1 && c === 0) { change++; flips[i]++; if (f - last[i] <= fps * 0.4) quick++; last[i] = f } if (c === 0 || c === 1) seen[i]++; was[i] = c }
    share.push(black / body); if (f) { moved += change / body; dots += change }
    if (f % 6 === 0) { // pieces of black, and which of them touch the outline or the room
      const id = new Int32Array(W * H), stack = []; let sizes = [], touch = []
      for (let i = 0; i < W * H; i++) { if (now[i] !== 1 || id[i]) continue; let n = 0, t = false; id[i] = sizes.length + 1; stack.push(i); while (stack.length) { const q = stack.pop(); n++; for (const d of [1, -1, W, -W]) { const k = q + d; if (k < 0 || k >= W * H) continue; if (now[k] === 1) { if (!id[k]) { id[k] = id[i]; stack.push(k) } } else if (now[k] !== 0) t = true } } sizes.push(n); touch.push(t) }
      const all = sizes.reduce((a, c) => a + c, 0) || 1; hang.push(sizes.reduce((a, c, i) => a + (touch[i] ? c : 0), 0) / all); pieces.push(sizes.filter(n => n > body * 0.004).length); big.push(Math.max(0, ...sizes) / body)
    }
  }
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length; let sum = 0, n = 0; for (let i = 0; i < W * H; i++) if (seen[i] > frames * 0.6 && flips[i]) { sum += flips[i]; n++ }
  window.shared.uShow.value = 0; return { black: mean(share), least: Math.min(...share), most: Math.max(...share), hang: mean(hang), pieces: mean(pieces), big: mean(big), flips: n ? sum / n : 0, quick: quick / frames, moved: moved / frames, dots: dots / frames, redraws: window.views()[0].actors[0].drawings }
}
try {
  await p.goto('http://127.0.0.1:4172/dev/ink.html'); await p.waitForFunction('window.ready', null, { timeout: 120000 })
  const pc = x => (x * 100).toFixed(1).padStart(5) + ' %'
  const heads = [[true, 'BODY STANDS STILL, LAMP WALKS ROUND ONCE (8 s, 30 pictures a second)'], ['skin', 'BODY MOVES TOO, COUNTED ON THE SKIN']]
  for (const [still, head] of heads) { console.log('\n' + head); console.log('shape way        black   least    most   on outline  pieces  biggest  changes a dot  changes back within .4 s (dots a frame)  drawn again')
    for (const shape of shapes) for (const way of [1, 2, 3]) { const r = await p.evaluate(lap, { shape, way, still, fps: 30 }); console.log(shape.padEnd(5), names[way].padEnd(9), pc(r.black), pc(r.least), pc(r.most), pc(r.hang).padStart(10), r.pieces.toFixed(1).padStart(7), pc(r.big), r.flips.toFixed(2).padStart(10), r.quick.toFixed(1).padStart(14), String(r.redraws).padStart(24)) } }
} finally { await b.close() }
