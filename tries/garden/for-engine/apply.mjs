// Puts the plants into a copy of the renderer:   node ~/Developer/unlit-try/garden/for-engine/apply.mjs ~/Developer/unlit-try/engine
// It looks at every place first. If one is missing nothing is written and it says which. Running it twice does no harm. Then, in that folder:   node tools/paint/run.ts leaf && node tools/paint/pack.ts 80
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { files, places } from './places.mjs'
const to = process.argv[2], from = new URL('../game/', import.meta.url).pathname; if (!to) { console.error('which folder?'); process.exit(1) }
const text = {}, missing = []
for (const [f, a, b] of places) { const s = (text[f] ??= readFileSync(join(to, f), 'utf8')); if (s.includes(b)) continue; if (!s.includes(a)) missing.push(f + ': ' + a.trim().slice(0, 100)); else text[f] = s.replace(a, () => b) }
if (missing.length) { console.error('nothing written, these places are gone:\n' + missing.join('\n')); process.exit(1) }
for (const [f, s] of Object.entries(text)) writeFileSync(join(to, f), s)
for (const f of files) if (join(to, f) !== join(from, f)) copyFileSync(join(from, f), join(to, f))
console.log('plants are in:', Object.keys(text).length, 'files changed,', files.length, 'new')
