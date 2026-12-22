// builds every house of an island without drawing it: errors, triangles, milliseconds.  node .cache/count.mjs [saltwick] [first] [last]
import { createServer } from 'vite'
const s = await createServer({ configFile: false, root: process.cwd(), cacheDir: '.cache/vite-count', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' })
const [isl = 'saltwick', a = 0, z = 999] = process.argv.slice(2)
const I = await s.ssrLoadModule('/src/world/fronts/kit/build.ts'), D = await s.ssrLoadModule('/src/world/fronts/kit/designs.ts')
let i = 0; for (const [id, d] of Object.entries(D.DESIGNS)) { if (i++ < +a || i > +z) continue; const t = performance.now(); try { const h = I.whole(id, 'A Name For It', d), n = h.list.reduce((q, p) => q + p.S.p.length / 3, 0); console.log(id.padEnd(18), 'pieces', String(h.list.length).padStart(4), 'tris', String(n).padStart(6), 'ms', (performance.now() - t).toFixed(0), 'lamps', h.lamps.length) } catch (e) { console.log(id, 'ERROR', e.stack.split('\n').slice(0, 4).join(' | ')) } }
await s.close(); process.exit(0)
