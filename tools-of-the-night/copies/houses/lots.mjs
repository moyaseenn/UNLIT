// every place of an island in walking order: which way round it stands, what's in the gap after it, what hangs in front.   node .cache/lots.mjs [saltwick]
import { createServer } from 'vite'
const s = await createServer({ configFile: false, root: process.cwd(), cacheDir: '.cache/vite-count', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error' }), isl = process.argv[2] ?? 'saltwick'
const m = await s.ssrLoadModule(`/src/world/islands/${isl}.ts`), I = Object.values(m).find(v => v && v.lots && v.strip) ?? Object.values(m).find(v => typeof v === 'function')?.()
for (const [i, l] of I.lots.entries()) { const a = I.strip.lots?.[i] ?? I.strip.lot?.(i); console.log(i, l.kind.padEnd(5), l.id.padEnd(18), l.flip < 0 ? 'mirrored' : '        ', 'gap after:', String(l.fill).padEnd(7), 'near:', String(l.near).padEnd(8), 'edge:', l.edge, l.rest ?? '', a ? `y ${a.y?.toFixed(2)}` : '') }
await s.close(); process.exit(0)
