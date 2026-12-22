// Does the game get heavier the longer somebody plays? She walks from house 1 to house 10 and back, opens and closes the program at each, and after
// every round everything nobody needs anymore is swept up and what's left is counted: shapes, pictures and programs on the card, the memory of the page,
// and how much memory the browser really takes. Whatever grows in every round is something somebody forgot to throw away.
//   node tools/watch/memory.mjs <UNLIT.html or address> [--rounds 3] [--houses 10] [--from 65-types] [--rung 0] [--what] [--out file.json]
// --what: also how many of each kind of thing there are, so the one that grows has a name.
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { chromium } from 'playwright'
const [where = 'dist/UNLIT.html', ...rest] = process.argv.slice(2), flag = (name, or) => { const i = rest.indexOf('--' + name); return i < 0 ? or : rest[i + 1] }
const page0 = /^https?:/.test(where) ? where : `file://${resolve(where)}`, wait = ms => new Promise(r => setTimeout(r, ms)), f = (n, d = 0) => n.toFixed(d), rounds = Number(flag('rounds', 3)), houses = Number(flag('houses', 10)), errors = []

/** before anything of the game: how many bytes lie on the card, and who counts them */
function scales() {
  const S = (window.scales = { buffers: 0, pictures: 0, surfaces: 0 }), size = new WeakMap(), gl = WebGL2RenderingContext.prototype
  const kinds = { [gl.ARRAY_BUFFER]: gl.ARRAY_BUFFER_BINDING, [gl.ELEMENT_ARRAY_BUFFER]: gl.ELEMENT_ARRAY_BUFFER_BINDING, [gl.UNIFORM_BUFFER]: gl.UNIFORM_BUFFER_BINDING, [gl.PIXEL_PACK_BUFFER]: gl.PIXEL_PACK_BUFFER_BINDING }
  const flat = { [gl.TEXTURE_2D]: gl.TEXTURE_BINDING_2D, [gl.TEXTURE_3D]: gl.TEXTURE_BINDING_3D, [gl.TEXTURE_2D_ARRAY]: gl.TEXTURE_BINDING_2D_ARRAY }, per = { [gl.R8]: 1, [gl.RG8]: 2, [gl.RGBA8]: 4, [gl.SRGB8_ALPHA8]: 4, [gl.R16F]: 2, [gl.RG16F]: 4, [gl.RGBA16F]: 8, [gl.R32F]: 4, [gl.RGBA32F]: 16, [gl.R11F_G11F_B10F]: 4, [gl.DEPTH_COMPONENT16]: 2, [gl.DEPTH_COMPONENT24]: 4, [gl.DEPTH_COMPONENT32F]: 4, [gl.DEPTH24_STENCIL8]: 4, [gl.RGB10_A2]: 4, [gl.RGBA]: 4, [gl.RGB8]: 3, [gl.RGBA8UI]: 4, [gl.R8UI]: 1, [gl.R32UI]: 4 }
  const put = (kind, o, bytes) => { if (!o) return; S[kind] += bytes - (size.get(o) ?? 0); size.set(o, bytes) }, away = (kind, o) => { if (o && size.has(o)) { S[kind] -= size.get(o); size.delete(o) } }
  const wrap = (name, then) => { const was = gl[name]; gl[name] = function (...a) { then(this, a); return was.apply(this, a) } }
  wrap('bufferData', (g, [to, data]) => put('buffers', g.getParameter(kinds[to] ?? gl.ARRAY_BUFFER_BINDING), typeof data === 'number' ? data : data?.byteLength ?? 0)); wrap('deleteBuffer', (g, [o]) => away('buffers', o))
  const mips = n => { let k = 0, s = 1; for (let i = 0; i < n; i++, s /= 4) k += s; return k }
  wrap('texStorage2D', (g, [to, n, form, w, h]) => put('pictures', g.getParameter(flat[to] ?? gl.TEXTURE_BINDING_CUBE_MAP), w * h * (per[form] ?? 4) * mips(n))); wrap('texStorage3D', (g, [to, n, form, w, h, d]) => put('pictures', g.getParameter(flat[to]), w * h * d * (per[form] ?? 4) * mips(n)))
  wrap('texImage2D', (g, a) => { if (a[1] === 0 && flat[a[0]]) { const pic = a[a.length - 1], [w, h] = a.length > 6 ? [a[3], a[4]] : [pic?.width ?? 0, pic?.height ?? 0]; put('pictures', g.getParameter(flat[a[0]]), w * h * (per[a[2]] ?? 4)) } }); wrap('deleteTexture', (g, [o]) => away('pictures', o))
  wrap('renderbufferStorage', (g, [, form, w, h]) => put('surfaces', g.getParameter(gl.RENDERBUFFER_BINDING), w * h * (per[form] ?? 4))); wrap('renderbufferStorageMultisample', (g, [, n, form, w, h]) => put('surfaces', g.getParameter(gl.RENDERBUFFER_BINDING), w * h * (per[form] ?? 4) * Math.max(1, n))); wrap('deleteRenderbuffer', (g, [o]) => away('surfaces', o))
}

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] })
const p = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 }), c = await p.context().newCDPSession(p), root = await browser.newBrowserCDPSession(); p.on('pageerror', e => errors.push(e.message.slice(0, 200))); await p.addInitScript(scales)
await p.goto(`${page0}?at=${flag('from', '65-types')}`, { waitUntil: 'commit', timeout: 240000 }); await p.waitForFunction(() => window.ready && window.game?.world?.island && document.body.style.visibility === '', null, { timeout: 240000, polling: 100 })
await p.waitForFunction(() => window.game.world.places.every(Boolean) && !(window.game.world.ink.warm?.left > 0), null, { timeout: 400_000, polling: 500 })
const rung = flag('rung', ''); if (rung) await p.evaluate(n => { const g = window.game; g.pace.tick = () => {}; g.world.ink.setLevel(...[[0, 1], [1, 0.86], [1, 1], [2, 0.85], [2, 1], [3, 1], [4, 1], [5, 1]][n]) }, Number(rung))

/** what the browser really takes, in MB: the page, and the card's own program */
const taken = async () => {
  const { processInfo } = await root.send('SystemInfo.getProcessInfo'), rss = Object.fromEntries(execFileSync('ps', ['-axo', 'pid=,rss=']).toString().trim().split('\n').map(l => l.trim().split(/\s+/).map(Number)))
  const of = type => processInfo.filter(q => q.type === type).reduce((n, q) => n + (rss[q.id] ?? 0) / 1024, 0); return { page: of('renderer'), card: of('GPU') }
}
const what = rest.includes('--what'), all = []
/** sweep up, then count */
async function count(name) {
  await wait(1500); for (let k = 0; k < 3; k++) { await c.send('HeapProfiler.collectGarbage'); await wait(300) }
  const heap = await c.send('Runtime.getHeapUsage'), dom = await c.send('Memory.getDOMCounters'), card = await p.evaluate(() => { const g = window.game.world.ink.gl, i = g.info; return { shapes: i.memory.geometries, pictures: i.memory.textures, programs: i.programs?.length ?? 0, ...Object.fromEntries(Object.entries(window.scales).map(([k, n]) => [`${k}MB`, n / 1e6])) } })
  const row = { name, heap: heap.usedSize / 1e6, beside: (heap.backingStorageSize ?? 0) / 1e6, nodes: dom.nodes, ears: dom.jsEventListeners, ...card, ...(await taken()) }
  if (what) {
    const kinds = await p.evaluate(() => { const seen = new Map(), look = o => { for (let q = Object.getPrototypeOf(o); q && q !== Object.prototype && q !== EventTarget.prototype; q = Object.getPrototypeOf(q)) if (!seen.has(q)) seen.set(q, q.constructor.name); }; const w = window.game.world; w.scene.traverse(o => { look(o); if (o.geometry) { look(o.geometry); for (const a of Object.values(o.geometry.attributes)) { look(a); look(a.array) } } for (const m of [o.material].flat().filter(Boolean)) { look(m); for (const u of Object.values(m.uniforms ?? {})) if (u?.value && typeof u.value === 'object') look(u.value) } }); for (const o of [document.createElement('canvas'), document.createElement('div'), []]) look(o); window.kinds = [...seen.keys()]; return window.kinds.map(k => k.constructor.name) })
    row.kinds = {}
    for (const [i, k] of kinds.entries()) { const proto = await c.send('Runtime.evaluate', { expression: `window.kinds[${i}]`, objectGroup: 'count' }), got = await c.send('Runtime.queryObjects', { prototypeObjectId: proto.result.objectId, objectGroup: 'count' }), n = await c.send('Runtime.callFunctionOn', { objectId: got.objects.objectId, functionDeclaration: 'function () { return this.length }', returnByValue: true }); row.kinds[k] = Math.max(row.kinds[k] ?? 0, n.result.value); await c.send('Runtime.releaseObjectGroup', { objectGroup: 'count' }) }
  }
  all.push(row); const was = all.at(-2)
  console.log(`| ${name} | ${row.shapes} | ${row.pictures} | ${row.programs} | ${f(row.heap)} + ${f(row.beside)} | ${f(row.buffersMB)} + ${f(row.picturesMB + row.surfacesMB)} | ${row.nodes} | ${row.ears} | ${f(row.page)} + ${f(row.card)} |`)
  if (what && was) console.log(`    more of: ${Object.entries(row.kinds).map(([k, n]) => [k, n - (was.kinds[k] ?? 0)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => `${k} +${n}`).join(', ') || 'nothing'}`)
}
console.log('| when | shapes | pictures | programs | page: things + their numbers (MB) | card: shapes + pictures (MB) | page parts | listeners | the browser takes: page + card (MB) |\n|---|---|---|---|---|---|---|---|---|'); await count('all houses stand')
const spots = await p.evaluate(n => { const w = window.game.world; return w.island.lots.map((l, i) => ({ id: l.id, i, kind: l.kind, s: w.lot(i).s })).filter(l => l.kind === 'house').slice(0, n) }, houses)
/** nothing goes on from here: say where she is, take a picture, and stop */
async function stuck(why) {
  console.log(`STUCK: ${why}, ${JSON.stringify(await p.evaluate(() => { const g = window.game, w = g.world; return { x: +w.body.x.toFixed(1), y: +w.body.y.toFixed(1), busy: g.busy, shot: w.shot.k, at: g.at()?.i, keys: g.stage?.el?.querySelector('.keys')?.textContent ?? '', says: document.body.innerText.slice(0, 200).replace(/\s+/g, ' ') } }))}`)
  mkdirSync('.cache/smooth', { recursive: true }); await p.screenshot({ path: '.cache/smooth/memory-stuck.png' }); await browser.close(); process.exit(1)
}
/** hold an arrow until she's at `s` */
const walk = async s => { const key = (await p.evaluate(s => window.game.world.body.x < s, s)) ? 'ArrowRight' : 'ArrowLeft'; await p.keyboard.down(key); await p.waitForFunction(([s, right]) => (window.game.world.body.x < s) !== right, [s, key === 'ArrowRight'], { timeout: 60_000, polling: 30 }).catch(() => stuck(`she never got to ${f(s)}`)); await p.keyboard.up(key); await wait(500) }
// ?at= counts every house before it as done, and then nothing opens on its ground floor. For this walk nobody has written anything yet
await p.evaluate(() => { const b = window.game.book, mine = b.mine.bind(b); b.mine = () => mine('nobody') })
let opened = 0
for (let n = 1; n <= rounds; n++) {
  const from = Date.now(); await walk(spots[0].s - 3)
  for (const l of spots) {
    // somewhere in front of this house Enter opens a program: she goes along it until the game says so
    let here = false; for (const d of [-2, -1, 0, 1, 2, 3, 4]) { await walk(l.s + d); if (await p.evaluate(i => window.game.at()?.i === i, l.i)) { here = true; break } }
    if (!here) { errors.push(`no door at ${l.id}`); console.log(`    round ${n}: no door at ${l.id}`); continue }
    await p.keyboard.press('Enter'); if (!(await p.waitForFunction(() => window.game.world.shot.k === 'stage', null, { timeout: 8000 }).catch(() => null))) { errors.push(`${l.id} didn't open`); console.log(`    round ${n}: ${l.id} didn't open`); continue }
    opened++; await wait(2500); for (let k = 0; k < 6 && (await p.evaluate(() => window.game.busy)); k++) { await p.keyboard.press('Escape'); await wait(900) } if (await p.evaluate(() => window.game.busy)) await stuck(`${l.id} didn't close in round ${n}`)
  }
  await walk(spots[0].s - 3); await count(`round ${n}, ${f((Date.now() - from) / 60000, 1)} min`)
}
console.log(`\nopened and closed ${opened} programs in ${rounds} rounds along ${spots.length} houses`)
const [a, z] = [all[Math.min(1, all.length - 1)], all.at(-1)], grows = ['shapes', 'pictures', 'programs', 'heap', 'beside', 'nodes', 'ears', 'buffersMB', 'picturesMB'].filter(k => all.slice(2).every((q, i) => q[k] > all[i + 1][k] * 1.002 + 0.5))
console.log(rounds > 1 ? (grows.length ? `grows in every round: ${grows.map(k => `${k} ${f(a[k])} -> ${f(z[k])}`).join(', ')}` : 'nothing grows in every round') : '')
if (errors.length) console.log(`errors: ${[...new Set(errors)].slice(0, 8).join(' | ')}`)
const file = flag('out', ''); if (file) { mkdirSync(dirname(resolve(file)), { recursive: true }); writeFileSync(file, JSON.stringify(all)) }
await browser.close()
