/**
 * Is any shader built while somebody plays? None should be, they're all built while the title is up (src/render/warm.ts).
 *
 *   node tools/watch/shaders.mjs <UNLIT.html or address> [--at 65-loops] [--slow 4] [--all]
 *
 * It opens the game, waits until the title's background work is done, starts, runs through the town and then draws in every way there is, one after the other.
 * It says how many shaders were built and when the last of them was drawn with, how long the title needed for them, every one that came too late, and how long the longest
 * picture was at each change. --all lists every shader. What comes too late is a material nobody knew about at the title: make one of its kind where the world is set up.
 */
import { chromium } from 'playwright'
import { resolve } from 'node:path'

const [where = 'dist/UNLIT.html', ...rest] = process.argv.slice(2), flag = (n, or) => { const i = rest.indexOf(`--${n}`); return i < 0 ? or : rest[i + 1] }
const page0 = /^https?:|^file:/.test(where) ? where : `file://${resolve(where)}`, at = flag('at', ''), slow = Number(flag('slow', 1)), wait = ms => new Promise(r => setTimeout(r, ms))
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await browser.newPage({ viewport: { width: 1366, height: 768 } }); p.on('pageerror', e => console.log('error', e.message.slice(0, 300)))
await p.addInitScript(() => {
  const L = (window.shaders = []), gl = WebGL2RenderingContext.prototype, src = new WeakMap(), of = new WeakMap(), info = new WeakMap(); let now = null
  const wrap = (k, f) => { const was = gl[k]; gl[k] = function (...a) { return f.call(this, was, a) } }
  wrap('shaderSource', function (was, [s, t]) { src.set(s, t); return was.call(this, s, t) })
  wrap('attachShader', function (was, [q, s]) { of.set(q, (of.get(q) ?? '') + (src.get(s) ?? '')); return was.call(this, q, s) })
  wrap('linkProgram', function (was, [q]) {
    const t = of.get(q) ?? '', i = { made: performance.now(), drawn: null, ms: 0, size: t.length, defs: [...new Set([...t.matchAll(/^#define ([A-Z]+) 1$/gm)].map(m => m[1]))].join(' '), says: (t.match(/uniform \w+ (\w+)/g) ?? []).slice(-3).map(x => x.split(' ').pop()).join(' ') }
    info.set(q, i); L.push(i); return was.call(this, q)
  })
  wrap('useProgram', function (was, [q]) { now = q; return was.call(this, q) })
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) wrap(k, function (was, a) { const i = now && info.get(now); if (!i || i.drawn !== null) return was.apply(this, a); const t = performance.now(); was.apply(this, a); i.drawn = t; i.ms = performance.now() - t })
})
await p.goto(`${page0}?full${at ? `&at=${at}` : ''}`, { waitUntil: 'load', timeout: 240_000 })
if (slow > 1) { const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: slow }) }
await p.waitForFunction(() => window.ready && window.game.world?.island && document.body.style.visibility === '', null, { timeout: 240_000 })
const first = await p.evaluate(() => performance.now()); await p.waitForFunction(() => window.game.world.ink.warm.open && !window.game.world.ink.warm.left, null, { timeout: 120_000 }).catch(() => console.log('the background work never ended'))
const warm = await p.evaluate(() => performance.now()), line = i => `  ${(i.made / 1000).toFixed(2)} s, first drawn ${i.drawn === null ? 'never' : `${(i.drawn / 1000).toFixed(2)} s`}, ${i.size} letters [${i.defs}] ${i.says}`
const early = await p.evaluate(() => window.shaders.length), rung = await p.evaluate(() => [window.game.pace.rung, window.game.world.ink.level, window.game.world.ink.warm.way].join(' '))
console.log(`first picture at ${(first / 1000).toFixed(1)} s. ${early} shaders, all built and drawn with ${((warm - first) / 1000).toFixed(1)} s later. It draws at rung, level, way: ${rung}`)
if (rest.includes('--all')) for (const i of await p.evaluate(() => window.shaders)) console.log(line(i))
if (!at) { await p.keyboard.press('Enter'); await wait(7000) }
await p.keyboard.down('ArrowRight'); await wait(9000); await p.keyboard.up('ArrowRight'); await wait(500)
const ways = await p.evaluate(async () => {
  const { ink } = window.game.world, out = []; window.game.pace.tick = () => {}
  for (const n of [3, 2, 1, 0, 2, 5, 0, 3]) {
    const gaps = []; let last = performance.now(), on = true; const f = () => { const t = performance.now(); gaps.push(t - last); last = t; if (on) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise(r => setTimeout(r, 500))
    const before = Math.max(...gaps.slice(1)); gaps.length = 0; const t = performance.now(); ink.setLevel(n); const set = performance.now() - t; await new Promise(r => setTimeout(r, 700)); on = false; out.push(`to level ${n} (${ink.warm.way}): ${set.toFixed(1)} ms for the change, longest picture ${Math.max(...gaps).toFixed(0)} ms (before it ${before.toFixed(0)})`)
  }
  return out
})
const all = await p.evaluate(() => window.shaders), late = all.slice(early); for (const w of ways) console.log(w)
console.log(late.length ? `${late.length} SHADERS CAME TOO LATE:` : 'no shader was built after that'); for (const i of late) console.log(line(i))
const slowly = all.slice(0, early).filter(i => i.drawn !== null && i.drawn > warm + 100); if (slowly.length) { console.log(`${slowly.length} were drawn with too late:`); for (const i of slowly) console.log(line(i)) }
await browser.close(); process.exit(late.length ? 1 : 0)
