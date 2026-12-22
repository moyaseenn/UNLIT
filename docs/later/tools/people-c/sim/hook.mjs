// lets node read the game's own .ts files: finds them without an ending and takes the types out
import { registerHooks } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { transformSync } from '/Users/yaseenmo/Developer/unlit/node_modules/rolldown/dist/utils-index.mjs'
const swap = { '/render/paint/body': 'stub-body.ts', '/paper': 'stub-paper.ts' }, here = new URL('.', import.meta.url).href
registerHooks({
  resolve(spec, ctx, next) { for (const [k, v] of Object.entries(swap)) if (process.env.STUB && spec.endsWith(k) && !(k === '/paper' && spec === './paper')) return { url: here + v, shortCircuit: true, format: 'module' }; if (spec.startsWith('.') && ctx.parentURL && !/\.\w+$/.test(spec)) { const u = new URL(spec + '.ts', ctx.parentURL); if (existsSync(fileURLToPath(u))) return { url: u.href, shortCircuit: true, format: 'module' } } return next(spec, ctx) },
  load(url, ctx, next) { if (!url.endsWith('.ts')) return next(url, ctx); const f = fileURLToPath(url); return { format: 'module', source: transformSync(f, readFileSync(f, 'utf8')).code.replaceAll('import.meta.glob(', '((..._) => ({}))('), shortCircuit: true } },
})
