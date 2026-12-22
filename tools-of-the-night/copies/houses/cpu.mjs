// What eats a picture's time on a slow processor, by function.   node .cache/cpu.mjs <address or file://…> <at> <times slower> <stand|run|start> <seconds> [out.txt]    start: from opening the page until so many seconds after the first picture, times in all and not for one picture
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const [url = 'http://127.0.0.1:4175/', at = '65-names', slow = '4', how = 'run', sec = '10', out] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), c = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await c.newPage(), s = await c.newCDPSession(p); p.setDefaultTimeout(300000); let n0 = [0, 0, 0, 0]
p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 400)))
if (how === 'start') await s.send('Emulation.setCPUThrottlingRate', { rate: Number(slow) }).then(() => s.send('Profiler.enable')).then(() => s.send('Profiler.setSamplingInterval', { interval: 1000 })).then(() => s.send('Profiler.start'))
if (how === 'start') { const t0 = Date.now(); await p.goto(url); await p.waitForFunction(() => window.game?.titling && game.world?.places?.filter(x => x).length > 5, null, { polling: 100 }); console.log('first picture after', ((Date.now() - t0) / 1000).toFixed(1), 's'); await p.waitForTimeout(Number(sec) * 1000) }
else {
await p.goto(`${url}?at=${at}&go`); await p.waitForFunction(() => window.game?.world?.places?.filter(x => x).length > 3)
await p.waitForTimeout(15000) // the neighbours are up, the levels have settled
await s.send('Emulation.setCPUThrottlingRate', { rate: Number(slow) }); await p.waitForTimeout(4000)
await s.send('Profiler.enable'); await s.send('Profiler.setSamplingInterval', { interval: 500 })
n0 = await p.evaluate(() => [game.frames, performance.now(), game.world.ink.level, game.world.places.filter(x => x).length])
await s.send('Profiler.start') }
const n0b = 0; if (how === 'run') await p.keyboard.down('ArrowRight'); if (how !== 'start') await p.waitForTimeout(Number(sec) * 1000); if (how === 'run') await p.keyboard.up('ArrowRight')
const { profile } = await s.send('Profiler.stop'), n1 = await p.evaluate(() => [game.frames, performance.now(), game.world.ink.level, game.world.places.filter(x => x).length])
await b.close()
const frames = how === 'start' ? 1 : n1[0] - n0[0], self = new Map(), all = new Map(), node = new Map(profile.nodes.map(n => [n.id, n])), up = new Map(); for (const n of profile.nodes) for (const k of n.children ?? []) up.set(k, n.id)
const name = n => `${n.callFrame.functionName || '(nameless)'} ${n.callFrame.url.split('/').pop().split('?')[0]}:${n.callFrame.lineNumber + 1}`
profile.samples.forEach((id, i) => { const dt = profile.timeDeltas[i] / 1000, seen = new Set(); let n = node.get(id); const k0 = name(n); self.set(k0, (self.get(k0) ?? 0) + dt); for (let q = id; q !== undefined; q = up.get(q)) { const k = name(node.get(q)); if (!seen.has(k)) { seen.add(k); all.set(k, (all.get(k) ?? 0) + dt) } } })
const list = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${(v / frames).toFixed(2).padStart(7)} ms a picture  ${k}`).join('\n')
// ---- every stretch of work without a rest that is longer than 45 ms: when, how long, and on what
const spans = []; let t = 0, span = null; profile.samples.forEach((id, i) => { const dt = profile.timeDeltas[i] / 1000, rest = node.get(id).callFrame.functionName === '(idle)'; if (rest) { if (span && span.ms > 45) spans.push(span); span = null } else { span ??= { at: t, ms: 0, all: new Map(), self: new Map() }; span.ms += dt; const k0 = name(node.get(id)); span.self.set(k0, (span.self.get(k0) ?? 0) + dt); const seen = new Set(); for (let q = id; q !== undefined; q = up.get(q)) { const k = name(node.get(q)); if (!seen.has(k)) { seen.add(k); span.all.set(k, (span.all.get(k) ?? 0) + dt) } } } t += dt })
const short = (m, n, no = /^\((root|program)/) => [...m].filter(([k]) => !no.test(k)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', ')
const longs = spans.sort((a, b) => b.ms - a.ms).slice(0, 24).map(q => `${q.ms.toFixed(0).padStart(6)} ms at ${(q.at / 1000).toFixed(2)} s   ${short(q.all, 9, /^\((root)|^loop game|^step game/)}\n              itself: ${short(q.self, 5, /^\(root/)}`).join('\n')
const text = `${at} ${how}, ${slow} times slower: ${frames} pictures in ${((n1[1] - n0[1]) / 1000).toFixed(1)} s, level ${n0[2]} > ${n1[2]}, places ${n0[3]} > ${n1[3]}\n\nby themselves\n${list(self, 45)}\n\nlonger than 45 ms without a rest: ${spans.length}\n${longs}\n\nwith all they call\n${list(all, 70)}\n`
if (out) writeFileSync(out, text); console.log(text.slice(0, out ? 200 : 9e9))
