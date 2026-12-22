// where the time goes when a house is built and drawn, without a picture
import { createServer } from 'vite'
import { Session } from 'node:inspector/promises'
const s = await createServer({ configFile: false, root: process.cwd(), cacheDir: '.cache/vite-count', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' })
const I = await s.ssrLoadModule('/src/world/island.ts'), S = await s.ssrLoadModule('/src/world/islands/' + (process.argv[2] ?? 'saltwick') + '.ts'), K = await s.ssrLoadModule('/src/world/fronts/index.ts').catch(e => (console.log(e), {}))
const isl = Object.values(S).find(v => v && typeof v === 'object' && 'lots' in v) ?? (typeof Object.values(S)[0] === 'function' ? Object.values(S)[0]() : undefined); if (!isl) { console.log(Object.keys(S)); process.exit(1) }
await K.loadFronts?.()
const list = isl.lots.map((l, i) => i).filter(i => isl.lots[i].kind === 'house' && isl.lots[i].id !== '65-strings').slice(0, +(process.argv[3] ?? 8))
I.build(isl, list[0], true); I.build(isl, list[1], true)
const c = new Session(); c.connect(); await c.post('Profiler.enable'); await c.post('Profiler.start')
for (const i of list) { const a = process.cpuUsage(), t = performance.now(), b = I.build(isl, i, true), u = process.cpuUsage(a); console.log(isl.lots[i].id.padEnd(18), 'cpu ms', ((u.user + u.system) / 1000).toFixed(0), 'wall', (performance.now() - t).toFixed(0), 'tris', b.paint ? b.paint.count ?? b.paint.i.length / 3 : 0) }
const { profile } = await c.post('Profiler.stop'), self = new Map(), dt = profile.timeDeltas, by = new Map(profile.nodes.map(n => [n.id, n]))
profile.samples.forEach((id, i) => { const n = by.get(id), k = `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`; self.set(k, (self.get(k) ?? 0) + dt[i] / 1000) })
const all = [...self.values()].reduce((a, b) => a + b, 0); for (const [k, v] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 24)) console.log(`${(v / list.length).toFixed(1).padStart(7)} ms a house ${(100 * v / all).toFixed(0).padStart(3)}%  ${k}`)
await s.close(); process.exit(0)
