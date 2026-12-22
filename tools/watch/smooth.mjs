/**
 * How smooth is it? Plays the same little scenes with keys and writes down every single picture.
 *
 *   node tools/watch/smooth.mjs path <UNLIT.html or address> [--fps 60,120,30] [--scenes run,turn] [--out file.json]
 *   node tools/watch/smooth.mjs time <UNLIT.html or address> [--slow 4] [--size 1366x768] [--scenes run,turn] [--out file.json]
 *   node tools/watch/smooth.mjs why  <UNLIT.html or address> [--slow 4] [--scenes start,run] [--over 25]
 *   node tools/watch/smooth.mjs table <UNLIT.html or address> [--slow 4] [--rung 0] [--at 65-names] [--part up,move,code] [--why]
 *   node tools/watch/smooth.mjs whole <UNLIT.html or address> [--slow 4] [--houses 10] [--title 10]
 *   node tools/watch/smooth.mjs film <UNLIT.html or address> --scenes jump --out folder/name [--from 0] [--to 9] [--each 4] [--cols 5] [--box 0.3,0.2,0.7,1]
 *
 * path: the clock of the game stands and gets pushed one picture at a time (?film). So it says exactly what the camera does, on a busy
 *       Mac too: how fast, how hard that changes, how suddenly that changes (jerk), where she is in the picture, how many pictures after a key she moves.
 * time: the real clock, real keys, every picture drawn (&full). It says how long pictures take, what every slow one was busy with, and how long a key takes.
 *       Only true in a quiet minute: node ~/Developer/unlit/tools/turnstile.mjs quiet smooth 3, and `loud` afterwards.
 *
 * why:  who holds the pictures up. The processor gets looked at 4,000 times a second, so every slow picture says which of our functions it was in, and
 *       after that: what an ordinary picture is spent on, and who makes how much rubbish that has to be swept up. The scene `start` is the first ten
 *       seconds after the title. With --built all houses stand first. Names are only readable in a build without shortening: vite build --minify false && node tools/pack.mjs.
 *
 * whole: a completely new game from the first line of the page: the title, Enter, the opening with the ride on the lift, then the whole street along ten houses with the
 *       arrow key held down. With --why every long picture says what it was busy with. The order is at least 50 pictures a second and none over 50 ms, on a processor four times slower. Every part says what it was.
 *
 * table: one line for each thing somebody does: standing, running, a house going up, falling, a lift, the coding screen, a light that goes on. The way it's written into
 *       docs/research/real/smooth-to-play.md. --rung 0 draws as coarsely as it gets, like on a laptop with an old Intel card.
 *
 * film: the same scene as one sheet of pictures, 15 a second, with the numbers written in each. box is the part of the picture to keep (left, top, right, bottom).
 *
 * What the numbers should be is in docs/research/real/camera.md and docs/research/real/smooth-to-play.md.
 */
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const [how = 'path', where = 'dist/UNLIT.html', ...rest] = process.argv.slice(2)
const flag = (n, or) => { const i = rest.indexOf(`--${n}`); return i < 0 ? or : rest[i + 1] }
const page0 = /^https?:|^file:/.test(where) ? where : `file://${resolve(where)}`
const [width, height] = flag('size', '1366x768').split('x').map(Number), slow = Number(flag('slow', 1)), only = flag('scenes', '').split(',').filter(Boolean)
const wait = ms => new Promise(r => setTimeout(r, ms)), until = t => wait(Math.max(0, t - Date.now()))
/** --built: every house of the island stands before anything is measured, so it's about playing and not about building */
const allBuilt = p => p.waitForFunction(() => window.game.world.places.every(Boolean) && !(window.game.world.ink.warm?.left > 0), null, { timeout: 400_000, polling: 500 })

// ---------------------------------------------------------------- the scenes. `do`: [second, 'down' | 'up', key]. A scene starts with both feet on the ground.
const RIGHT = 'ArrowRight', LEFT = 'ArrowLeft', UP = 'Space'
const hold = (key, from, to) => [[from, 'down', key], [to, 'up', key]]
const SCENES = {
  run: { says: 'run right, stop, run left, stop', at: 'street', seconds: 6, do: [...hold(RIGHT, 0.3, 2.1), ...hold(LEFT, 3.1, 4.9)] },
  turn: { says: 'run, then turn round ten times', at: 'street', seconds: 6.6, do: [...hold(RIGHT, 0.3, 1.5), ...Array.from({ length: 10 }, (_, i) => hold(i % 2 ? RIGHT : LEFT, 1.5 + i * 0.38, 1.88 + i * 0.38)).flat()] },
  jump: { says: 'tap, hold, then two jumps while running', at: 'plain', seconds: 6, do: [...hold(UP, 0.4, 0.46), ...hold(UP, 1.6, 2.1), ...hold(RIGHT, 3, 5), ...hold(UP, 3.4, 3.8), ...hold(UP, 4.4, 4.8)] },
  fall: { says: 'run off a roof', at: 'roof', seconds: 4, do: hold(RIGHT, 0.4, 1.6) },
  lift: { says: 'ride a lift up and jump off', at: 'lift', seconds: 7.5, do: [...hold(UP, 5.6, 5.9)] },
  climb: { says: 'up a lit house, one jump after the other', at: 'climb', seconds: 6, bot: 'climb', do: [] },
  door: { says: 'walk to a door, open the program, look, close it, walk off', at: 'door', seconds: 9, do: [...hold(RIGHT, 0.3, 0.9), [1.6, 'press', 'Enter'], [5.4, 'press', 'Escape'], ...hold(RIGHT, 7.2, 8.4)] },
  // (only when it's named) five houses and the walls between them: --scenes way --at 65-conditions
  way: { says: 'along five houses and back, a jump every second', at: 'way', long: true, seconds: 27, do: [...hold(RIGHT, 0.3, 13), ...hold(LEFT, 13.8, 26.5), ...Array.from({ length: 12 }, (_, i) => [...hold(UP, 0.9 + i, 1.3 + i), ...hold(UP, 14.4 + i, 14.8 + i)]).flat()] },
}

// ---------------------------------------------------------------- what runs inside the page
/** before anything of the game: every picture and everything that can hold one up gets timed */
function ears() {
  const S = (window.smooth = { pics: [], frames: [], keys: [], on: false, busy: {}, n: 0, waiting: null, longs: [] })
  const spent = (name, ms, n = 1) => { const b = (S.busy[name] ??= { ms: 0, n: 0 }); b.ms += ms; b.n += n }
  S.spent = spent
  S.wrap = (o, k, name = k) => { const f = o?.[k]; if (typeof f !== 'function' || f.timed) return; const g = function (...a) { const t = performance.now(); try { return f.apply(this, a) } finally { spent(name, performance.now() - t) } }; g.timed = true; try { o[k] = g } catch { /* not ours to change */ } }
  const raf = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = f => raf(t => {
    const a = performance.now(); f(t); const b = performance.now()
    if (!S.on) { S.busy = {}; return }
    const last = S.frames[S.frames.length - 1]
    if (last && last.t === t) { last.work += b - a; return }
    S.frames.push({ t, work: b - a, busy: S.busy, heap: performance.memory?.usedJSHeapSize ?? 0 }); S.busy = {}
  })
  const gl = WebGL2RenderingContext.prototype
  for (const k of ['compileShader', 'linkProgram', 'getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'texImage2D', 'texSubImage2D', 'texImage3D', 'texSubImage3D', 'texStorage2D', 'texStorage3D', 'generateMipmap', 'bufferData', 'bufferSubData', 'readPixels', 'finish', 'checkFramebufferStatus']) S.wrap(gl, k)
  for (const k of ['getImageData', 'putImageData', 'drawImage']) S.wrap(CanvasRenderingContext2D.prototype, k, `2d ${k}`)
  // the first time a program is drawn with is when a driver really builds it
  const use = gl.useProgram, drawn = new WeakSet(); let now = null
  gl.useProgram = function (p) { now = p; return use.call(this, p) }
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'multiDrawElementsWEBGL']) { const f = gl[k]; if (f) gl[k] = function (...a) { if (!now || drawn.has(now)) return f.apply(this, a); drawn.add(now); const t = performance.now(); f.apply(this, a); spent('first draw of a shader', performance.now() - t) } }
  addEventListener('keydown', e => { if (!S.on || e.repeat || !S.here) return; const h = S.here(); S.waiting = { code: e.code, at: e.timeStamp, x: h.x, y: h.y, pictures: 0 } }, true)
}
/** once the game is up */
function eyes() {
  const S = window.smooth, g = window.game, w = g.world, dot = () => 2 * w.camera.position.distanceTo(w.now.look) * Math.tan((w.camera.fov * Math.PI) / 360) / innerHeight
  S.here = () => ({ ...w.body.drawn() })
  for (const [o, k] of [[w, 'buildSome'], [w, 'raiseLot'], [w, 'show'], [w, 'crowd'], [w, 'lights'], [w, 'settle'], [w, 'aim'], [w.ink, 'render'], [w.ink, 'setLevel'], [w.ink, 'castInto'], [w.ink, 'shadows'], [w.ink, 'build'], [g, 'wake'], [g, 'hang'], [w.paint?.own, 'send'], [w.moths, 'update'], [w.kid, 'update'], [w.body, 'move']]) S.wrap(o, k, `our ${k}`)
  g.each(dt => {
    if (!S.on) return
    const b = w.body, d = b.drawn(), n = w.now, k = w.kid.group.position, feet = w.project([k.x, k.y, k.z]), head = w.project([k.x, k.y + 1.25, k.z])
    S.pics.push({ dt, x: d.x, y: d.y, eye: n.eye.toArray(), look: n.look.toArray(), px: feet.x / innerWidth, feet: feet.y / innerHeight, head: head.y / innerHeight, on: !!b.on, vx: b.vx, vy: b.vy, shot: w.shot.k, level: w.ink.level })
    const q = S.waiting
    if (q) { q.pictures++; if (Math.abs(d.x - q.x) > dot() || Math.abs(d.y - q.y) > dot()) { S.keys.push({ code: q.code, pictures: q.pictures, ms: performance.now() - q.at }); S.waiting = null } else if (q.pictures > 60) S.waiting = null }
  })
  // where the scenes play
  const strip = w.island.strip, all = i => w.ledgeSets[i] ?? []
  S.places = {
    street: () => { const l = w.lot(0); w.put(l.s - 2); return 'the quay' },
    // the longest piece of street with nothing to stand on above it
    plain: () => { let best = [0, 0], from = null; const end = strip.lots[Math.min(strip.lots.length, w.places.filter(Boolean).length) - 1].s1; for (let x = strip.lots[0].s0; x < end; x += 0.5) { const over = w.ground.ledges(x, 1).some(l => !l.stone && l.lit && x > l.x0 - 1 && x < l.x1 + 1); if (over) from = null; else { from ??= x; if (x - from > best[1] - best[0]) best = [from, x] } } w.put(best[0] + 0.8); return `${(best[1] - best[0]).toFixed(0)} m of plain street at ${best[0].toFixed(0)}` },
    roof: () => {
      let best = null
      for (let i = 0; i < Math.min(6, w.places.length); i++) for (const l of all(i)) if ((l.lit || l.stone) && !l.bounce) { const h = l.y - strip.ground(l.x1 + 1); if (h > 7 && h < 15 && (!best || h > best.h)) best = { l, h } }
      if (!best) return null
      w.put(Math.max(best.l.x0 + 0.2, best.l.x1 - 2), best.l.y); return `${best.h.toFixed(1)} m up`
    },
    lift: () => { const p = w.places.find(q => q?.lift); if (!p) return null; const l = p.lift.ledge; l.lit = true; w.put((l.x0 + l.x1) / 2, l.y); return `at ${w.island.lots[p.i].id}` },
    climb: () => { const i = w.island.lots.findIndex((l, j) => l.kind === 'house' && w.level(j) >= 5 && w.places[j]); const j = i < 0 ? S.home : i; const l = w.lot(j); w.put(l.s - 2.5); return `at ${w.island.lots[j].id}` },
    door: () => { w.raiseLot(S.home); const o = w.places[S.home]?.owner; w.put((o ? o.along : w.lot(S.home).s) - 5.5); return `at ${w.island.lots[S.home].id}` },
  }
  S.places.way = () => { const i = w.island.lots.findIndex(l => l.kind === 'house'); w.put(w.lot(i).s0 + 1); return `from ${w.island.lots[i].id}` }
  S.home = Math.max(0, w.island.lots.findIndex((l, i) => l.kind === 'house' && w.level(i) < 5))
  // somebody who climbs: the next thing above that a jump reaches, under it, up
  const fire = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }))
  S.fire = fire; const has = new Set(), want = (code, yes) => { if (yes === has.has(code)) return; yes ? has.add(code) : has.delete(code); fire(yes ? 'keydown' : 'keyup', code) }
  // from here to the highest thing there is, in the smallest jumps: the first thing on that way
  const gapOf = (a, c) => Math.max(0, c.x0 - a.x1, a.x0 - c.x1)
  const way = (on, all) => {
    const cost = new Map([[on, 0]]), back = new Map(), open = new Set([on]), done = new Set()
    while (open.size) {
      const a = [...open].sort((p, q) => cost.get(p) - cost.get(q))[0]; open.delete(a); done.add(a)
      for (const c of all) { const up = c.y - a.y, gap = gapOf(a, c); if (done.has(c) || c === a || up > 2.7 || up < -2 || gap > 2.4 || (Math.abs(up) < 0.4 && gap < 0.3 && !c.stone)) continue; const k = cost.get(a) + 1 + Math.max(0, up) ** 3 + gap * gap; if (k < (cost.get(c) ?? 1e9)) { cost.set(c, k); back.set(c, a); open.add(c) } }
    }
    let to = [...cost.keys()].sort((p, q) => q.y - p.y)[0]; if (!to || to.y < on.y + 0.5) return null
    while (back.get(to) !== on) to = back.get(to); return to
  }
  // a program has to be fetched before the camera sets off. The stopped clock waits for that
  S.opens = async code => { if (code === 'Enter') for (let k = 0; k < 1500 && g.busy && w.shot.k !== 'stage'; k++) await new Promise(r => setTimeout(r, 10)) }
  let next = null, held = 0, stood = 0; const never = new Set(), into = (x, a, c) => Math.max(Math.min(a, c), Math.min(Math.max(a, c), x))
  S.bots = { climb: dt => {
    const b = w.body, on = b.on; held -= dt; let go = 0
    if (on) {
      stood += dt
      if (next?.from !== on) { const to = way(on, w.ground.ledges(b.x, 6).filter(l => (l.lit || l.stone) && !l.bounce && !never.has(l))); next = { from: on, to, gap: to ? gapOf(on, to) : 0 }; stood = 0 }
      const { to, from, gap } = next; if (!to) { S.bots.none(); return }
      if (stood > 2.5) { never.add(to); next = null; return }
      // jump from right under it, or from the edge that's nearest to it
      const off = (gap > 0 ? (to.x0 > from.x1 ? from.x1 - 0.15 : from.x0 + 0.15) : into(b.x, Math.max(to.x0, from.x0) + 0.3, Math.min(to.x1, from.x1) - 0.3)) - b.x
      if (Math.abs(off) < 0.3 && stood > 0.15) { held = 0.35; go = gap > 0 ? Math.sign(to.x0 - from.x1) : 0 } else if (Math.abs(off) > 0.12) go = Math.sign(off)
    } else if (next?.to) { const off = into(b.x, next.to.x0 + 0.35, next.to.x1 - 0.35) - b.x; if (Math.abs(off) > 0.12) go = Math.sign(off) }
    want('ArrowRight', go > 0); want('ArrowLeft', go < 0); want('Space', held > 0)
  }, none: () => { for (const c of [...has]) want(c, false) } }
  return { home: w.island.lots[S.home].id, level: w.ink.level }
}

// ---------------------------------------------------------------- what comes out
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), less = (a, b, by) => a.map((v, i) => (v - b[i]) / by)
const pick = (list, q) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0 }
const f = (n, d = 1) => (n ?? 0).toFixed(d)
/** the camera from picture to picture: how fast, how hard that changes, how suddenly that changes */
function camera(pics) {
  const m = { fast: 0, hard: 0, jerk: 0, when: 0, left: 1, right: 0, low: 0, high: 1, out: 0 }
  let t = 0
  for (const at of ['eye', 'look']) {
    let v = null, a = null; t = 0
    for (let i = 1; i < pics.length; i++) {
      const dt = pics[i].dt; t += dt
      const nv = less(pics[i][at], pics[i - 1][at], dt); m.fast = Math.max(m.fast, Math.hypot(...nv))
      if (v) { const na = less(nv, v, dt); m.hard = Math.max(m.hard, Math.hypot(...na)); if (a) { const j = Math.hypot(...less(na, a, dt)); if (j > m.jerk) { m.jerk = j; m.when = t } } a = na }
      v = nv
    }
  }
  for (const p of pics) { m.left = Math.min(m.left, p.px); m.right = Math.max(m.right, p.px); m.low = Math.max(m.low, p.feet); m.high = Math.min(m.high, p.head); if (p.px < 0.12 || p.px > 0.88 || p.feet > 0.97 || p.head < 0.03) m.out++ }
  return m
}
function pictures(frames) {
  const gaps = frames.slice(1).map((x, i) => x.t - frames[i].t), work = frames.map(x => x.work), late = []
  frames.forEach((x, i) => {
    const gap = i ? x.t - frames[i - 1].t : 0, was = i ? frames[i - 1] : x // a gap is what the picture before took
    if (gap <= 20) return
    const why = Object.entries(was.busy).filter(([, b]) => b.ms > 1).sort((a, b) => b[1].ms - a[1].ms).slice(0, 4).map(([k, b]) => `${k} ${f(b.ms)}${b.n > 1 ? ` (${b.n} times)` : ''}`)
    const swept = was.heap && x.heap < was.heap - 1e6 ? `sweeping up ${f((was.heap - x.heap) / 1e6)} MB` : ''
    late.push({ at: x.t - frames[0].t, gap, work: was.work, why: [...why, swept].filter(Boolean).join(', ') || (was.work < 12 ? 'not us: the card or the Mac' : 'our own work') })
  })
  const swept = frames.filter((x, i) => i && x.heap < frames[i - 1].heap - 1e6).length
  return { n: frames.length, middle: pick(gaps, 0.5), worst: pick(gaps, 0.99), longest: Math.max(0, ...gaps), work: pick(work, 0.5), work99: pick(work, 0.99), late, swept }
}

/** plays something and says what every long picture was busy with. waste: also who makes how much rubbish (that costs a little itself) */
const watcher = (p, c, over, waste = true) => async (name, play) => {
  await p.evaluate(() => { const S = window.smooth; S.frames = []; S.busy = {}; S.on = true }); await c.send('Profiler.start'); if (waste) await c.send('HeapProfiler.startSampling', { samplingInterval: 16384, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true })
  await c.send('Performance.enable', { timeDomain: 'timeTicks' }); const begun = (await c.send('Performance.getMetrics')).metrics.find(q => q.name === 'NavigationStart').value * 1e6 // (the profiler counts in the same clock as the page, only from another moment)
  await play(); const frames = await p.evaluate(() => { const S = window.smooth; S.on = false; return S.frames })
  const { profile } = await c.send('Profiler.stop'), heap = waste ? (await c.send('HeapProfiler.stopSampling')).profile : null
  const by = new Map(profile.nodes.map(n => [n.id, n])), up = new Map(); for (const n of profile.nodes) for (const k of n.children ?? []) up.set(k, n.id)
  let t = profile.startTime; const seen = profile.samples.map((id, i) => ({ id, at: (t += profile.timeDeltas[i]), ms: (profile.timeDeltas[i + 1] ?? 0) / 1000 }))
  const says = n => `${n.callFrame.functionName || '(no name)'}${n.callFrame.url ? `:${n.callFrame.lineNumber + 1}` : ''}`, clock = s => (s.at - begun) / 1000
  const list = seen.map(s => ({ ...s, t: clock(s) }))
  const inside = (a, b) => { const all = new Map(); for (const s of list) if (s.t >= a && s.t < b) for (let id = s.id; id; id = up.get(id)) all.set(id, (all.get(id) ?? 0) + s.ms); return all }
  const path = (a, b) => { const all = inside(a, b); let n = profile.nodes[0]; const out = []; for (;;) { const next = (n.children ?? []).map(k => [k, all.get(k) ?? 0]).sort((x, y) => y[1] - x[1])[0]; if (!next || next[1] < Math.max(2, (b - a) * 0.22)) break; n = by.get(next[0]); out.push(`${says(n)} ${f(next[1], 0)}`) } return out.slice(-7).join(' > ') }
  const slowest = frames.filter(q => q.work > over).sort((a, b) => b.work - a.work).slice(0, Number(flag('most', 14)))
  console.log(`\n${name}: ${frames.length} pictures, ${frames.filter(q => q.work > over).length} took us more than ${over} ms`)
  for (const q of slowest) console.log(`  ${f(q.work, 0).padStart(5)} ms at ${f((q.t - frames[0].t) / 1000, 2)} s: ${path(q.t, q.t + q.work + 6)}`)
  // between pictures: what else was going on for a long time
  const gaps = []; for (let i = 1; i < frames.length; i++) { const a = frames[i - 1].t + frames[i - 1].work + 6, b = frames[i].t; if (b - a > over) gaps.push([b - a, a, b]) }
  for (const [ms, a, b] of gaps.sort((x, y) => y[0] - x[0]).slice(0, 6)) console.log(`  ${f(ms, 0).padStart(5)} ms between two pictures at ${f((a - frames[0].t) / 1000, 2)} s: ${path(a, b)}`)
  const self = new Map(); for (const s of list) if (s.t > frames[0]?.t) { const k = says(by.get(s.id)); self.set(k, (self.get(k) ?? 0) + s.ms) }
  console.log(`  an ordinary picture, ms by function: ${[...self].filter(([k]) => !/^\((idle|program)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 18).map(([k, ms]) => `${k} ${f(ms / frames.length, 2)}`).join(', ')}`)
  if (!heap) return
  const thrown = new Map(); let sum = 0; const walk = n => { if (n.selfSize) { const k = says(n); thrown.set(k, (thrown.get(k) ?? 0) + n.selfSize); sum += n.selfSize } for (const q of n.children) walk(q) }; walk(heap.head)
  console.log(`  new memory in a picture: ${f(sum / frames.length / 1e3, 0)} KB, ${[...thrown].sort((a, b) => b[1] - a[1]).slice(0, 18).map(([k, n]) => `${k} ${f(n / frames.length / 1e3, 0)}`).join(', ')}`)
}

const errors = []
/** Draw calls the card threw away. Something is missing in the picture then, and only the console says so. */
const lost = new Map()
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] })
const out = { how, where, size: [width, height], slow, when: new Date().toISOString(), scenes: {} }
async function page() {
  const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 }); p.on('pageerror', e => errors.push(e.message.slice(0, 200)))
  p.on('console', m => { const t = m.text().replace(/^\[\.WebGL-0x\w+\] ?/, '').slice(0, 170); if (/GL_(INVALID|OUT_OF)_|WebGL: (INVALID|OUT_OF|CONTEXT_LOST|too many)/.test(t)) lost.set(t, (lost.get(t) ?? 0) + 1) }); return p
}
async function open(flags) {
  const p = await page()
  await p.addInitScript(ears)
  await p.goto(`${page0}?${flags}`, { waitUntil: 'load', timeout: 180000 })
  await p.waitForFunction(() => window.ready && window.game?.world?.island && window.game.world.paint !== undefined, null, { timeout: 180000 })
  return p
}
const list = Object.entries(SCENES).filter(([k, s]) => (only.length ? only.includes(k) : !s.long))

if (how === 'path') {
  const p = await open(`at=${flag('at', '65-names')}&film`)
  await p.waitForFunction(() => window.tick, null, { timeout: 180000 }); await wait(1500)
  await p.evaluate(() => { window.game.world.every = 1e9; for (let i = 0; i < 120; i++) window.tick(1 / 60) })
  const at = await p.evaluate(eyes); console.log(`${where}, the program is ${at.home}\n`)
  for (const fps of flag('fps', '60').split(',').map(Number)) {
    console.log(`${fps} pictures a second`)
    for (const [name, s] of list) {
      const got = await p.evaluate(async ({ s, fps, at }) => {
        const S = window.smooth, where = S.places[at]; const spot = where(); if (spot === null) return null
        for (let i = 0; i < 90; i++) window.tick(1 / 60)
        const todo = [...s.do].sort((a, b) => a[0] - b[0]); S.pics = []; S.keys = []; S.on = true
        for (let n = 0; n < s.seconds * fps; n++) {
          while (todo.length && todo[0][0] <= n / fps + 1e-9) { const [, what, code] = todo.shift(); if (what !== 'up') S.fire('keydown', code); if (what !== 'down') S.fire('keyup', code); await S.opens(code) }
          S.bots[s.bot ?? 'none'](1 / fps); window.tick(1 / fps)
          if (n % 20 === 0) await new Promise(r => setTimeout(r)) // promises of the game get their turn
        }
        S.on = false; S.bots.none(); const pics = S.pics, keys = S.keys; S.pics = []
        return { spot, pics, keys }
      }, { s, fps, at: s.at })
      if (!got) { console.log(`  ${name.padEnd(6)} nowhere to play it here`); continue }
      const m = camera(got.pics), pic = got.keys.map(k => k.pictures)
      ;(out.scenes[name] ??= {})[fps] = { ...m, spot: got.spot, keys: got.keys, pics: rest.includes('--all') ? got.pics : undefined }
      console.log(`  ${name.padEnd(6)} camera ${f(m.fast).padStart(5)} m/s, changes by ${f(m.hard, 0).padStart(4)} m/s², jerk ${f(m.jerk, 0).padStart(6)} at ${f(m.when, 2)} s | she is at ${f(m.left * 100, 0)} to ${f(m.right * 100, 0)}% across, feet down to ${f(m.low * 100, 0)}%, head up to ${f(m.high * 100, 0)}%${m.out ? `, NOT WELL IN THE PICTURE in ${m.out}` : ''} | moves in picture ${[...new Set(pic)].join(', ') || '-'} after a key  (${s.says}, ${got.spot})`)
    }
  }
} else if (how === 'film') {
  const p = await open(`at=${flag('at', '65-names')}&film`)
  await p.waitForFunction(() => window.tick, null, { timeout: 180000 }); await wait(1500)
  await p.evaluate(() => { window.game.world.every = 1e9; for (let i = 0; i < 240; i++) window.tick(1 / 60) }); await wait(500); await p.evaluate(eyes)
  const [from, to, each, cols] = ['from', 'to', 'each', 'cols'].map((k, i) => Number(flag(k, [0, 9, 4, 5][i]))), box = flag('box', '0,0,1,1').split(',').map(Number)
  for (const [name, s] of list) {
    const sheet = await p.evaluate(async ({ s, from, to, each, cols, box }) => {
      const S = window.smooth, g = window.game, w = g.world, screen = w.ink.gl.domElement, spot = S.places[s.at](); if (spot === null) return null
      for (let i = 0; i < 90; i++) window.tick(1 / 60)
      const todo = [...s.do].sort((a, b) => a[0] - b[0]), end = Math.min(to, s.seconds), n = Math.floor(((end - from) * 60) / each), W = Math.round(1366 * (box[2] - box[0])), H = Math.round(768 * (box[3] - box[1])), k = Math.min(1, 2400 / cols / W)
      const sheet = document.createElement('canvas'); sheet.width = Math.round(W * k) * cols; sheet.height = Math.round(H * k) * Math.ceil(n / cols); const c = sheet.getContext('2d'); let at = 0, was = null
      for (let i = 0; i < end * 60; i++) {
        while (todo.length && todo[0][0] <= i / 60 + 1e-9) { const [, what, code] = todo.shift(); if (what !== 'up') S.fire('keydown', code); if (what !== 'down') S.fire('keyup', code); await S.opens(code) }
        S.bots[s.bot ?? 'none'](1 / 60); const take = i >= from * 60 - 1e-9 && Math.round(i - from * 60) % each === 0 && at < n; if (take) w.drawn = 0
        window.tick(1 / 60); if (i % 20 === 0) await new Promise(r => setTimeout(r))
        const e = w.now.eye, b = w.body, d = b.drawn(), v = was ? Math.hypot(e.x - was[0], e.y - was[1], e.z - was[2]) * 60 : 0; was = [e.x, e.y, e.z]
        if (!take) continue
        const x = (at % cols) * Math.round(W * k), y = Math.floor(at / cols) * Math.round(H * k), q = screen.width / 1366; at++
        c.drawImage(screen, box[0] * screen.width, box[1] * screen.height, W * q, H * q, x, y, Math.round(W * k) - 2, Math.round(H * k) - 2)
        c.font = '600 15px monospace'; const says = `${(i / 60).toFixed(2)} s  her ${d.y.toFixed(2)} m ${b.vx.toFixed(1)} ${b.vy.toFixed(1)}  camera ${v.toFixed(1)}`; c.fillStyle = '#000a'; c.fillRect(x, y, c.measureText(says).width + 12, 22); c.fillStyle = '#fff'; c.fillText(says, x + 6, y + 16)
      }
      S.bots.none(); return { spot, jpg: sheet.toDataURL('image/jpeg', 0.86) }
    }, { s, from, to, each, cols, box })
    if (!sheet) { console.log(`${name}: nowhere to play it here`); continue }
    const file = `${resolve(flag('out', '.cache/smooth/film'))}-${name}.jpg`; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, Buffer.from(sheet.jpg.split(',')[1], 'base64')); console.log(`${file}  (${s.says}, ${sheet.spot})`)
  }
} else if (how === 'why') {
  const p = await page(), c = await p.context().newCDPSession(p), over = Number(flag('over', 25))
  await p.addInitScript(ears)
  if (slow > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: slow })
  await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 250 })
  const watch = watcher(p, c, over)
  const flags = `at=${flag('at', '65-names')}&full`, go = async (flags, until) => { await p.goto(`${page0}?${flags}`, { waitUntil: 'commit', timeout: 180000 }); await p.waitForFunction(until, null, { timeout: 180000, polling: 50 }) }
  if (!only.length || only.includes('start')) { await go('full', () => window.smooth && document.body); await watch('start, from the first line of the page', () => wait(Number(flag('seconds', 14)) * 1000)) }
  if (list.length && !(only.length === 1 && only[0] === 'start')) {
    const built = rest.includes('--built'); if (built) await c.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    await go(flags, () => window.ready && window.game?.world?.island && window.game.world.paint !== undefined)
    if (built) { await allBuilt(p); if (slow > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: slow }) } else await wait(6000 * Math.min(slow, 2))
    await p.evaluate(eyes)
    for (const [name, s] of list) {
      if (await p.evaluate(at => window.smooth.places[at](), s.at) === null) continue; await wait(900)
      await watch(`${name} (${s.says})`, async () => { if (s.bot) await p.evaluate(bot => { const S = window.smooth; S.off = window.game.each(dt => S.bots[bot](dt)) }, s.bot); const from = Date.now(); for (const [t, what, code] of [...s.do].sort((a, b) => a[0] - b[0])) { await until(from + t * 1000); await p.keyboard[what](code) } await until(from + s.seconds * 1000); await p.evaluate(() => { const S = window.smooth; S.off?.(); S.off = null; S.bots.none() }) })
    }
  }
} else if (how === 'table') {
  const rung = flag('rung', ''), rows = [], over = (m, ms) => m.late.filter(l => l.gap > ms).length
  const fresh = async flags => {
    const p = await page(), c = await p.context().newCDPSession(p); await p.addInitScript(ears)
    await p.goto(`${page0}?${flags}&full`, { waitUntil: 'commit', timeout: 180000 }); await p.waitForFunction(() => window.ready && window.game?.world?.island && document.body.style.visibility === '', null, { timeout: 180000, polling: 50 })
    if (rung) await p.evaluate(n => { const g = window.game; g.pace.tick = () => {}; g.world.ink.setLevel(...[[0, 1], [1, 0.86], [1, 1], [2, 0.85], [2, 1], [3, 1], [4, 1], [5, 1]][n]) }, Number(rung))
    return { p, slower: () => slow > 1 ? c.send('Emulation.setCPUThrottlingRate', { rate: slow }) : null }
  }
  // plays, and says how it went, or with --why what every long picture was busy with
  const whys = rest.includes('--why'), line = async (p, name, play) => {
    if (whys) { const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 250 }); await watcher(p, c, Number(flag('over', 30)), false)(name, play); await c.detach(); return }
    await p.evaluate(() => { const S = window.smooth; S.frames = []; S.busy = {}; S.on = true }); await play()
    const got = await p.evaluate(() => { const S = window.smooth, w = window.game.world; S.on = false; return { frames: S.frames, level: `${w.ink.level}${w.ink.part && w.ink.part !== 1 ? ` x ${w.ink.part}` : ''}` } }), took = (got.frames.at(-1).t - got.frames[0].t) / 1000, m = pictures(got.frames), worst = [...m.late].sort((a, b) => b.gap - a.gap)[0]
    const up = got.frames.slice(1).map((q, i) => (got.frames[i].busy.raiseLot ? q.t - got.frames[i].t : 0)).filter(Boolean); if (up.length > 4) { const text = `| … the pictures in which a house goes up (${up.length}) | ${f(1000 / pick(up, 0.5), 0)} | ${f(pick(up, 0.9), 0)} | ${f(Math.max(...up), 0)} | ${up.filter(q => q > 50).length} | | | |`; rows.push(text); console.log(text) }
    rows.push(`| ${name} | ${f(m.n / took, 0)} | ${f(m.worst, 0)} | ${f(m.longest, 0)} | ${over(m, 50)} | ${f(m.work)} | ${got.level} | ${worst && worst.gap > 34 ? `${f(worst.gap, 0)} ms at ${f(worst.at / 1000, 1)} s, we worked ${f(worst.work, 0)}: ${worst.why.slice(0, 150)}` : ''} |`); console.log(rows.at(-1)); out.scenes[name] = { ...m, seconds: took }
    return got
  }
  const at = flag('at', '65-names'), part = flag('part', ''), does = k => !part || part.split(',').includes(k)
  console.log('| what she does | pictures a second | worst 1 % (ms) | longest (ms) | over 50 ms | our own work (ms) | drawn at | the longest one |\n|---|---|---|---|---|---|---|---|')
  if (does('up')) { // a street that isn't there yet: she runs into it right after the first picture
    const { p, slower } = await fresh('at=65-strings'); await slower(); await wait(700); await p.evaluate(eyes); await p.keyboard.down(RIGHT)
    await line(p, 'running while the street goes up', () => wait(11_000)); await p.keyboard.up(RIGHT); await p.close()
  }
  if (does('move')) {
    const { p, slower } = await fresh(`at=${at}`); await allBuilt(p); await slower(); await p.evaluate(eyes); await wait(2500)
    await line(p, 'standing', () => wait(5000))
    for (const [name, says] of [['run', 'running and turning'], ['jump', 'jumping'], ['fall', 'falling from a roof'], ['lift', 'on a lift'], ['climb', 'climbing up a house']]) {
      const s = SCENES[name], spot = await p.evaluate(at => window.smooth.places[at](), s.at); if (spot === null) { console.log(`${name}: nowhere to do that here`); continue } await wait(900)
      await line(p, says, async () => { await p.evaluate(bot => { const S = window.smooth; S.off = bot ? window.game.each(dt => S.bots[bot](dt)) : null }, s.bot); const from = Date.now(); for (const [t, what, code] of [...s.do].sort((a, b) => a[0] - b[0])) { await until(from + t * 1000); await p.keyboard[what](code) } await until(from + s.seconds * 1000); await p.evaluate(() => { const S = window.smooth; S.off?.(); S.off = null; S.bots.none() }) })
    }
    await p.close()
  }
  if (does('code')) { // the first program of the game, with the keys somebody would press: open it, close it, open it again, write the right answer, and the light comes on
    const { p, slower } = await fresh('at=65-strings'); await allBuilt(p); await slower(); await p.evaluate(eyes)
    await p.evaluate(() => { const w = window.game.world, i = w.island.lots.findIndex(l => l.id === '65-strings'), o = w.places[i].owner; w.put(o ? o.along - 0.8 : w.lot(i).s) }); await wait(2500)
    await line(p, 'the coding screen opens', async () => { await p.keyboard.press('Enter'); await wait(3000) }); await line(p, 'and closes', async () => { await p.keyboard.press('Escape'); await wait(2500) })
    await p.keyboard.press('Enter'); await wait(2500); const keys = () => p.evaluate(() => window.game.stage.el.querySelector('.keys')?.textContent ?? ''), upTo = async (says, key) => { for (let k = 0; k < 14 && !says.test(await keys()); k++) { if (key) await p.keyboard.press(key); await wait(1300) } return says.test(await keys()) }
    if (!(await upTo(/Light it/, 'Enter'))) console.log('it never got to the writing:', await keys())
    else {
      await line(p, 'writing', () => p.keyboard.type('HELLO', { delay: 160 })); await line(p, 'the right answer runs, a light goes on', async () => { await p.keyboard.press('Enter'); await upTo(/Climb it/); await wait(800) })
      await line(p, 'back to the street, the owner climbs', async () => { await p.keyboard.press('Enter'); await wait(6000) })
    }
    if (rest.includes('--see')) await p.screenshot({ path: '.cache/smooth/table-end.png' }); await p.close()
  }
} else if (how === 'whole') {
  const p = await page(), c = await p.context().newCDPSession(p), houses = Number(flag('houses', 10)); await p.addInitScript(ears)
  if (slow > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: slow }); const whys = rest.includes('--why') ? watcher(p, c, Number(flag('over', 34)), false) : null; if (whys) { await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 250 }) }
  const from = Date.now(); await p.goto(`${page0}?full`, { waitUntil: 'commit', timeout: 180000 }); await p.waitForFunction(() => window.ready && window.game?.world?.island && document.body.style.visibility === '', null, { timeout: 180000, polling: 50 })
  console.log(`${where}, ${width} x ${height}, processor ${slow > 1 ? `${slow} times slower` : 'as it is'}. The first picture after ${f((Date.now() - from) / 1000)} s\n`)
  const part = async (name, play) => {
    if (whys) { await whys(name, play); return p.evaluate(() => ({ x: window.game.world.body.x })) }
    await p.evaluate(() => { const S = window.smooth; S.frames = []; S.busy = {}; S.on = true }); await play()
    const got = await p.evaluate(() => { const S = window.smooth, w = window.game.world; S.on = false; return { frames: S.frames, x: w.body.x, level: `${w.ink.level}${w.ink.part && w.ink.part !== 1 ? ` x ${w.ink.part}` : ''}`, built: w.places.filter(Boolean).length } })
    const m = pictures(got.frames), took = (got.frames.at(-1).t - got.frames[0].t) / 1000, over = ms => m.late.filter(l => l.gap > ms).length
    out.scenes[name] = { ...m, seconds: took }; console.log(`  ${name.padEnd(9)} ${f(m.n / took, 0)} a second (${m.n} in ${f(took)} s): middle ${f(m.middle)} ms, worst 1% ${f(m.worst)}, longest ${f(m.longest, 0)}, over 50 ms: ${over(50)}, over 34: ${over(34)} | our own work ${f(m.work)}, worst 1% ${f(m.work99)} | level ${got.level}, ${got.built} houses stand, she's at ${f(got.x, 0)}`)
    for (const l of [...m.late].sort((a, b) => b.gap - a.gap).filter(l => l.gap > 34).slice(0, 5)) console.log(`            ${f(l.gap, 0)} ms at ${f(l.at / 1000, 2)} s (we worked ${f(l.work)}): ${l.why.slice(0, 230)}`)
    return got
  }
  await part('title', () => wait(Number(flag('title', 10)) * 1000)); await p.evaluate(eyes)
  await part('opening', async () => { await p.keyboard.press('Enter'); await wait(1500); await p.keyboard.down(RIGHT)
    await p.waitForFunction(() => { const w = window.game.world, l = w.places[w.island.lots.findIndex(l => l.id === 'pier-5')]?.lift?.ledge; return l && w.body.x > (l.x0 + l.x1) / 2 - 0.5 }, null, { timeout: 60_000, polling: 30 }).catch(() => console.log('            she never got to the lift')); await p.keyboard.up(RIGHT)
    await p.waitForFunction(() => { const w = window.game.world, i = w.island.lots.findIndex(l => l.id === 'pier-5'); return w.level(i) === 0 && w.body.on && w.shot.k === 'walk' }, null, { timeout: 90_000 }).catch(() => console.log('            the opening never ended')); await wait(2500) })
  await p.keyboard.down(RIGHT)
  const lots = await p.evaluate(n => { const w = window.game.world; return w.island.lots.map((l, i) => ({ id: l.id, kind: l.kind, s: w.lot(i).s })).filter(l => l.kind === 'house').slice(0, n) }, houses)
  for (const l of lots) { const got = await part(l.id.replace(/^\d+-/, ''), () => p.waitForFunction(s => window.game.world.body.x > s, l.s, { timeout: 25_000, polling: 100 }).catch(() => {})); if (got.x < l.s) { console.log(`            she never got past ${l.id}`); await p.screenshot({ path: '.cache/smooth/whole-stuck.png' }); break } }
  await p.keyboard.up(RIGHT)
  if (rest.includes('--map')) { await p.evaluate(() => window.game.book.see('name')); await wait(1500); await part('map', async () => { await p.keyboard.press('KeyM'); await wait(6000); for (let k = 0; k < 3; k++) { await p.keyboard.press(RIGHT); await wait(1200) } await p.screenshot({ path: '.cache/smooth/whole-map.png' }); await p.keyboard.press('Escape'); await wait(2500) }) }
} else {
  const p = await open(`at=${flag('at', '65-names')}&full`)
  if (rest.includes('--built')) await allBuilt(p)
  if (slow > 1) { const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: slow }) }
  await wait(slow > 1 ? 6000 : 3500)
  const at = await p.evaluate(eyes); console.log(`${where}, ${width} x ${height}, processor ${slow > 1 ? `${slow} times slower` : 'as it is'}, drawn at level ${at.level}, the program is ${at.home}\n`)
  for (const [name, s] of list) {
    const spot = await p.evaluate(at => window.smooth.places[at](), s.at); if (spot === null) { console.log(`  ${name.padEnd(6)} nowhere to play it here`); continue }
    await wait(900)
    await p.evaluate(bot => { const S = window.smooth; S.frames = []; S.pics = []; S.keys = []; S.busy = {}; S.on = true; S.off = bot ? window.game.each(dt => S.bots[bot](dt)) : null }, s.bot)
    const from = Date.now(); for (const [t, what, code] of [...s.do].sort((a, b) => a[0] - b[0])) { await until(from + t * 1000); await p.keyboard[what](code) }
    await until(from + s.seconds * 1000)
    const got = await p.evaluate(() => { const S = window.smooth; S.on = false; S.off?.(); S.bots.none(); return { frames: S.frames, pics: S.pics, keys: S.keys } })
    const m = pictures(got.frames), c = camera(got.pics.filter(q => q.dt > 0)), lv = [...new Set(got.pics.map(q => q.level))]
    out.scenes[name] = { ...m, camera: c, keys: got.keys, levels: lv, frames: rest.includes('--all') ? got.frames : undefined }
    console.log(`  ${name.padEnd(6)} ${m.n} pictures: middle ${f(m.middle)} ms, worst 1% ${f(m.worst)}, longest ${f(m.longest)} | our own work ${f(m.work)}, worst 1% ${f(m.work99)} | over 20 ms: ${m.late.length} | level ${lv.join(' ')} | swept up ${m.swept} times | keys ${got.keys.map(k => `${f(k.ms, 0)} ms/${k.pictures}`).join(' ')}`)
    for (const l of [...m.late].sort((a, b) => b.gap - a.gap).slice(0, 6)) console.log(`         ${f(l.gap, 0)} ms at ${f(l.at / 1000, 2)} s (we worked ${f(l.work)}): ${l.why}`)
  }
}
if (errors.length) console.log(`\nerrors: ${[...new Set(errors)].join(' | ')}`)
console.log(`\nthrown away by the card: ${[...lost].map(([t, n]) => `${n} times ${t}`).join(' | ') || 'nothing'}`)
const file = flag('out', ''); if (file && how !== 'film') { mkdirSync(dirname(resolve(file)), { recursive: true }); writeFileSync(file, JSON.stringify(out)) }
await browser.close()
