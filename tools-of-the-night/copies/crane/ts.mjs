// lets plain node read the game's own files: finds them without their ending, and takes the types out. No type check, no bundling.
import { registerHooks } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
const { transformSync } = await import(createRequire(import.meta.url).resolve('rolldown/experimental').replace(/^/, 'file://')).catch(() => ({}))
registerHooks({
  resolve(spec, ctx, next) {
    if (/\?(worker|url|raw|inline)|\.css$/.test(spec)) return { url: 'data:text/javascript,export default class { postMessage() {} terminate() {} addEventListener() {} }', shortCircuit: true }
    if (/^\.\.?\//.test(spec) && ctx.parentURL?.startsWith('file:')) { const base = fileURLToPath(new URL(spec, ctx.parentURL)); for (const e of ['', '.ts', '/index.ts', '.mts']) if (existsSync(base + e) && !(e === '' && !/\.\w+$/.test(base))) return { url: pathToFileURL(base + e).href, shortCircuit: true } }
    return next(spec, ctx)
  },
  load(url, ctx, next) {
    if (!/\.m?ts$/.test(url)) return next(url, ctx)
    const f = fileURLToPath(url), code = readFileSync(f, 'utf8').replaceAll('import.meta.env', '({})').replaceAll('import.meta.glob', '(() => ({}))')
    const out = transformSync(f, code, { lang: 'ts', sourceType: 'module' }); return { format: 'module', source: out.code, shortCircuit: true }
  },
})
