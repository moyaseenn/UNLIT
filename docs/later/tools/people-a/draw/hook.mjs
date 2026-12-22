// lets node read the game's own .ts files, with the real body.ts. Only the painted sheets are replaced (paper-stub.ts), and vitest by three lines (vi.mjs)
import { registerHooks } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { transformSync } from '/Users/yaseenmo/Developer/unlit/node_modules/rolldown/dist/utils-index.mjs'
const here = new URL('.', import.meta.url).href
registerHooks({
  resolve(spec, ctx, next) { if (spec === 'vitest') return { url: here + 'vi.mjs', shortCircuit: true, format: 'module' }; if (spec === '../paper') return { url: here + 'paper-stub.ts', shortCircuit: true, format: 'module' }; if (spec.startsWith('.') && ctx.parentURL && !/\.\w+$/.test(spec)) { const u = new URL(spec + '.ts', ctx.parentURL); if (existsSync(fileURLToPath(u))) return { url: u.href, shortCircuit: true, format: 'module' } } return next(spec, ctx) },
  load(url, ctx, next) { if (!url.endsWith('.ts')) return next(url, ctx); const f = fileURLToPath(url); return { format: 'module', source: transformSync(f, readFileSync(f, 'utf8')).code.replaceAll('import.meta.glob(', '((..._) => ({}))('), shortCircuit: true } },
})
