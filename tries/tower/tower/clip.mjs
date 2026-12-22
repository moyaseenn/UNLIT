// The Radio Tower waking up, as a film in the game's own renderer: dial, needle, loudspeaker, door, window, three valves, beacon. The gull hops with the loud words.
//   node tower/clip.mjs out.mp4 [size 1080] [frames a second 30] [only these seconds, "2.5,3" writes stills out-2.5.png ... instead]
// How it's done (all of it could be done the same way in the game):
//   - every part that shines has a light zone of its own (the second number of aA), so it wakes when its turn comes. The walls have one zone that grows out of the dial.
//   - what moves are the corners of a few pieces (MOVES), all the rest stands still in one mesh.
// Engine's page isn't changed: only what this one browser loads gets a few words added on the way.
import { chromium } from 'playwright'; import { spawn } from 'node:child_process'; import { writeFileSync } from 'node:fs'
const [out, size = 1080, fps = 30, stills] = process.argv.slice(2), LONG = 12.6
/** name, zone, pieces */
const GROUPS = [['needle', 2, '^needle'], ['dial', 2, '^dial-(glass|moon|hub)'], ['cone', 3, '^(speaker-cone|speaker-roll)'], ['sun', 1, '^sun$'], ['wave0', 1, '^wave0'], ['wave1', 1, '^wave1'], ['door', 4, '^(hall-|door-sleeve|door-lamp-bulb)'], ['window', 5, '^port-glass'],
  ['v3', 6, '^valve-three-(?!cup|cap)'], ['v2', 7, '^valve-two-(?!cup|cap)'], ['v1', 8, '^valve-one-(?!cup|cap)'], ['bulb', 9, '^bulb(-wire|-wire-edge|-fire|-stem)?$'], ['socket', 1, '^bulb-(cup|spring)'], ['lid', 1, '^gull-lid'], ['gull', 1, '^gull'], ['tail', 1, '^cat-tail'], ['cable', 1, '^(cable$|plug)'], ['sock', 1, '^sock'], ['rest', 1, '']]
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: +size, height: +size } }); p.on('pageerror', e => console.log('page error', String(e).slice(0, 300)))
await p.route('**/dev/paint-tower.ts*', async r => { const a = await r.fetch(), t = (await a.text()).replace('m.pieces(pieces.map(', 'window.__split(p, m, pieces, rules, matOf) || m.pieces(pieces.map(').replace('lamps: theirs', 'lamps: window.__lamps = theirs').replace(/for \((const|let) b of theirs\.BEAMS \?\? \[\]\) ?m\.beam\(/, 'p.zone = 4; for ($1 b of theirs.BEAMS ?? []) m.beam(').replace("if (!q.has('noplants'))", "p.zone = 1; if (!q.has('noplants'))"); await r.fulfill({ response: a, body: t }) })
await p.route('**/dev/paint.ts*', async r => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replace('const aimed =', 'const aimed = window.__aimed =') }) })
await p.addInitScript(GROUPS => { window.__split = (p, m, pieces, rules, matOf) => { const left = new Set(pieces), G = window.__G = {}; for (const [name, zone, test] of GROUPS) { const re = new RegExp(test), mine = [...left].filter(x => re.test(x.name)); mine.forEach(x => left.delete(x)); p.zone = zone; const a = p.sink.count; m.pieces(mine.map(x => ({ ...x, of: matOf.get(x.name) })), rules); G[name] = [a, p.sink.count, mine.length] } p.zone = 1; return true } }, GROUPS)
await p.goto('http://127.0.0.1:4187/dev/paint.html?what=tower&light=lit&dpr=1&eye=0,8.6,34.6&look=0,8.6,0&fov=32&w=' + (process.env.LINE ?? .045)); await p.waitForFunction(() => window.ready, null, { timeout: 25000 })
console.log(await p.evaluate(() => {
  const { ink, scene } = window, town = scene.children.find(c => c.type === 'Group'), attrs = [...new Set(town.children.map(m => m.geometry.attributes.position))], rest = attrs.map(a => a.array.slice()), G = window.__G, lamps = window.__lamps, full = lamps.map(l => l[3])
  const D = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = x => { x = clamp(x); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t, settle = (x, wild = 6, calm = 4) => x <= 0 ? 0 : 1 - Math.exp(-calm * x) * Math.cos(wild * x)
  const noise = t => { const n = Math.floor(t), h = k => { const x = Math.sin(k * 127.1) * 43758.5453; return x - Math.floor(x) - .5 }, f = t - n; return mix(h(n), h(n + 1), f * f * (3 - 2 * f)) }
  /** when each part wakes, in seconds */
  const T = { dial: .9, needle1: 1.35, needle2: 2.25, speaker: 2.75, door: 3.65, window: 4.25, v3: 4.95, v2: 5.3, v1: 5.65, bulb: 6.45 }, on = (t, at, flick = 0) => t < at ? 0 : flick && ((t > at + .07 && t < at + .16) || (t > at + .24 && t < at + .3)) ? .0 : 1
  const WORDS = [[2.86, .7], [3.14, .55], [3.4, .9], [4.0, .6], [4.5, .8], [5.0, .55], [5.2, .55], [5.95, .8], [6.5, 2.1], [7.55, .7], [7.8, .6], [8.05, 1], [8.75, .7], [9.0, .7], [9.55, 1.1], [10.2, .6], [10.45, .9]] // the loud words: when, how loud
  const loud = t => WORDS.reduce((s, [w, k]) => s + (t > w ? k * Math.exp(-(t - w) * 7) : 0), 0)
  const hop = t => { for (const [w, k] of WORDS) { const long = .24 + .09 * k, x = (t - w) / long; if (x > 0 && x < 1) return 4 * x * (1 - x) * .36 * k } return 0 }
  const move = (name, f) => { const [a, b] = G[name]; attrs.forEach((at, i) => { const A = at.array, R = rest[i]; for (let k = a * 3; k < b * 3; k += 3) { const q = f(R[k], R[k + 1], R[k + 2]); A[k] = q[0]; A[k + 1] = q[1]; A[k + 2] = q[2] } at.needsUpdate = true }) }
  const turn = (cx, cy, deg) => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return (x, y, z) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c, z] }
  window.__at = t => {
    const lampOn = [on(t, T.dial, 1), on(t, T.dial, 1), on(t, T.dial, 1), 1, 0, 0, 0, 0, 0, 0, 0, 0], grow = (at, long = .5) => soft((t - at) / long) * 1; lampOn[4] = grow(T.speaker, .35) * (1 + .13 * Math.min(1, loud(t))); lampOn[5] = lampOn[6] = grow(T.door, .3); lampOn[7] = grow(T.window, .3); lampOn[8] = grow(T.v3, .4); lampOn[9] = grow(T.v2, .4); lampOn[10] = grow(T.v1, .4); lampOn[11] = on(t, T.bulb, 1) * mix(.6, 1, soft((t - T.bulb) / .9))
    const spread = mix(.3, 1, soft((t - T.dial) / 5.6)); lamps.forEach((l, i) => { l[3] = i === 3 ? full[3] * spread * lampOn[0] + .01 : full[i] * lampOn[i] + .01 })
    // the walls: one light that grows out of the dial, a step further with every part that wakes
    const r = lampOn[0] ? 2.2 + 3.0 * grow(T.speaker, .8) + 2.6 * grow(T.door, .8) + 1.2 * grow(T.v3, .9) + 3.4 * lampOn[11] * grow(T.bulb, .9) : -1 // at the end its edge lies on the street, never across the house
    const zone = (i, q, k) => { ink.zones[i].set(q[0], q[1], q[2], k ? 60 : -1); ink.spans[i].set(-1e4, 1e4, 1e4, 0) }; ink.zones[1].set(.24, 8, .4, r); ink.spans[1].set(-1e4, 1e4, 1e4, 0)
    zone(2, [0, 8, 1], lampOn[0]); ink.zones[3].set(-1.02, 3.2, 1, t < T.speaker ? -1 : .75 + 2.4 * soft((t - T.speaker) / 1.3)); ink.spans[3].set(-1e4, 1e4, 1e4, 0); zone(4, [3, 1.6, 1], on(t, T.door)); zone(5, [2.5, 5.6, 1], on(t, T.window)); zone(6, [2, 12, 0], on(t, T.v3)); zone(7, [1, 12, 0], on(t, T.v2)); zone(8, [-.5, 12.7, 0], on(t, T.v1)); zone(9, [0, 16.5, 0], on(t, T.bulb, 1))
    // the needle: asleep on FOG, looks for a voice, passes MORE FOG and finds GRANDMA
    const say = loud(t), deg = -64 + 41 * settle(t - T.needle1, 9, 6) + 51 * settle(t - T.needle2, 9, 6) + noise(t * 11) * (t < T.speaker ? 3 : .8) + 2.2 * say; move('needle', turn(.24, 7.52, 28 - deg))
    // the sunrise: in the dark the sun lies behind the waves, the first word pulls it up, and the sky gets bright from there. After that it bobs on its sea
    move('cone', (x, y, z) => [x, y, z + .10 * Math.min(1.2, say)]); const up = settle(t - T.speaker, 4.2, 3.4), sink = -.86 * (1 - up) + .035 * Math.sin(t * 1.9) * up + .05 * Math.min(1, say); move('sun', (x, y, z) => [x, y + sink, z]); move('wave0', (x, y, z) => [x + .05 * Math.sin(t * 1.5) * up, y + .02 * Math.sin(t * 2.2), z]); move('wave1', (x, y, z) => [x - .05 * Math.sin(t * 1.5 + .7) * up, y + .02 * Math.sin(t * 2.2 + 1.6), z])
    const h = hop(t), duck = 1 - .14 * clamp(1 - h * 9) * clamp(say * .8); const jump = (x, y, z) => [x - .1 * h, 14.02 + (y - 14.02) * duck + h, z]; move('gull', jump)
    const blink = Math.max(0, 1 - Math.abs(t - 11.62) / .3), shut = clamp(blink * 1.6); move('lid', (x, y, z) => { const q = jump(x, y, z); return [q[0], q[1] - .11 * shut, q[2] + .035 * shut] }) // at the very end it shuts its eyes, slowly. It has heard this programme before
    // the bulb on its spring, the tail of the cat, the plug on its cable
    const lean = 1.1 * Math.sin(t * 2.1) + (t > T.bulb ? 5 * Math.exp(-(t - T.bulb) * 1.5) * Math.sin((t - T.bulb) * 13) : 0) + 1.2 * say * Math.sin(t * 17), sway = (x, y, z) => { const k = clamp((y - 14.42) / .95), q = turn(0, 14.42, -lean * k)(x, y, z); return q }; move('socket', sway); move('bulb', sway)
    move('tail', (x, y, z) => { const k = clamp((4.2 - y) / .55, 0, 1.2); return [x + .11 * k * k * Math.sin(t * 2.6) + .03 * k * say, y + .02 * k * Math.cos(t * 2.6), z] }); move('cable', (x, y, z) => { const k = clamp((6.55 - y) / 2.6, 0, 1.4) * (x < -4.7 ? 1 : 0); return [x + .13 * k * Math.sin(t * 1.55 + .6), y, z] })
    // the wind sock: tied on at its hoop, the wind lifts it, and a slow wave runs down it
    move('sock', (x, y, z) => { const M = [5.4, 16.36, -1.8], d = [-.851, -.073, -.519], s = clamp((x - M[0]) * d[0] + (y - M[1]) * d[1] + (z - M[2]) * d[2], 0, 1.9), k = s / 1.75, g = .55 + .45 * Math.sin(t * .9) ; return [x + .05 * k * Math.sin(t * 3.1 - s * 2), y + k * (.10 * g + .15 * Math.sin(t * 3.7 - s * 2.6)), z + .10 * k * Math.sin(t * 2.9 - s * 2.2 + 1)] })
    // the camera starts at the dial and steps back into the street
    const c = soft((t - 1.7) / 3.1), A = window.__aimed; A.eye = [mix(.24, 0, c), mix(8.75, 8.6, c), mix(16, 34.6, c)]; A.look = [mix(.24, 0, c), mix(8.75, 8.6, c), 0]
    const e = soft((t - 7.9) / 1.9); A.eye = A.eye.map((x, i) => mix(x, [-1.75, 15.1, 10][i], e)); A.look = A.look.map((x, i) => mix(x, [-1.75, 15.1, 0][i], e)) // and at last it looks at who is listening
    ink.shadowAt = 1e9; window.draw(1 / 30)
  }
  window.__shot = t => { window.__at(t); return ink.gl.domElement.toDataURL('image/png').slice(22) }
  return JSON.stringify(Object.fromEntries(Object.entries(G).map(([k, v]) => [k, v[2] + ' pieces ' + (v[1] - v[0])]))) + ' lamps ' + lamps.length
}))
if (stills) for (const t of stills.split(',')) { await p.evaluate(t => { for (let i = 0; i < 3; i++) window.__at(t) }, +t); writeFileSync(out.replace(/\.\w+$/, '') + '-' + t + '.png', Buffer.from(await p.evaluate(t => window.__shot(t), +t), 'base64')) }
else { const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'slow', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] }), n = Math.round(LONG * fps); for (let i = 0; i < n; i++) { const buf = Buffer.from(await p.evaluate(t => window.__shot(t), i / fps), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)) } ff.stdin.end(); await new Promise(r => ff.on('close', r)) }
await b.close()
