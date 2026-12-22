// Plain node reads our source files: folders, json, pictures, raw texts and import.meta.glob. node --no-warnings --import ./.cache/dirs.mjs <file.mts>
import { createRequire, registerHooks } from 'node:module'
import { existsSync, statSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { transformSync } from '/Users/yaseenmo/Developer/unlit-try/live/words/node_modules/rolldown/dist/utils-index.mjs'
const KEEP = '/Users/yaseenmo/Developer/unlit-try/live/words/.cache/tsjs/'; mkdirSync(KEEP, { recursive: true })
const js = text => { const f = KEEP + createHash('sha1').update(text).digest('hex') + '.mjs'; if (existsSync(f)) return readFileSync(f, 'utf8'); const out = transformSync('a.ts', text, { typescript: { onlyRemoveTypeImports: true } }).code; writeFileSync(f, out); return out }
globalThis.__glob = (url, pattern, o = {}) => {
  const dir = dirname(fileURLToPath(url)), req = createRequire(url), out = {}, list = [pattern].flat(), not = list.filter(p => p[0] === '!').map(p => p.slice(1)), raw = /raw/.test(JSON.stringify(o.query ?? ''))
  const re = p => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\//g, '(?:.*/)?').replace(/\*/g, '[^/]*') + '$')
  for (const p of list.filter(p => p[0] !== '!')) {
    const base = p.split('*')[0].replace(/[^/]*$/, ''), walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))
    for (const f of walk(join(dir, base))) { let r = relative(dir, f); if (r[0] !== '.') r = './' + r; if (!re(p).test(r) || not.some(n => re(n).test(r))) continue; const get = () => { const m = raw ? { default: readFileSync(f, 'utf8') } : req(f); return o.import ? m[o.import] : m }; out[r] = o.eager ? get() : async () => get() }
  }
  return out
}
registerHooks({
  resolve(spec, ctx, next) {
    if (spec === 'vitest') return { url: 'file:///Users/yaseenmo/Developer/unlit-try/live/words/.cache/lite.mjs', shortCircuit: true }
    if (/^\.\.?\//.test(spec) && ctx.parentURL?.startsWith('file:')) {
      const [path, q] = spec.split('?'), u = new URL(path, ctx.parentURL), p = fileURLToPath(u)
      for (const f of [p, p + '.ts', p + '/index.ts']) if (existsSync(f) && statSync(f).isFile()) return { url: pathToFileURL(f).href + (q ? '?' + q : ''), shortCircuit: true }
    }
    return next(spec, ctx)
  },
  load(url, ctx, next) {
    if (/\?raw/.test(url)) return { format: 'module', source: 'export default ' + JSON.stringify(readFileSync(fileURLToPath(url.split('?')[0]), 'utf8')), shortCircuit: true }
    if (/\.(css|webp|png|svg)($|\?)/.test(url) || /\?(url|worker)/.test(url)) return { format: 'module', source: 'export default ""', shortCircuit: true }
    if (/\.json$/.test(url)) return { format: 'module', source: 'export default ' + readFileSync(fileURLToPath(url), 'utf8'), shortCircuit: true }
    if (/\.m?ts$/.test(url)) { const text = readFileSync(fileURLToPath(url), 'utf8'); return { format: 'module', source: (text.includes('import.meta.glob') ? 'import.meta.glob = (p, o) => globalThis.__glob(import.meta.url, p, o);' : '') + js(text), shortCircuit: true } }
    return next(url, ctx)
  },
})
