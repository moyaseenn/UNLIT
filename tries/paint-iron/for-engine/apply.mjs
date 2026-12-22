// Metal for a copy of the renderer:   node ~/Developer/unlit-try/paint-iron/for-engine/apply.mjs ~/Developer/unlit-try/engine
// Looks at every place first. If one is missing nothing is written and it says which. Twice does no harm. Then, in that folder:   node tools/paint/run.ts metal endMetal edge && node tools/paint/pack.ts 80
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { colours, fresh, gone, metals, mine, places } from './places.mjs'
const to = process.argv[2], from = new URL('../', import.meta.url).pathname; if (!to) { console.error('which folder?'); process.exit(1) }
const text = {}, missing = [], read = f => (text[f] ??= readFileSync(join(to, f), 'utf8'))
for (const [f, a, b] of places) { const s = read(f); if (s.includes(b)) continue; if (s.split(a).length !== 2) missing.push(`${f}: ${a.trim().slice(0, 100)}`); else text[f] = s.replace(a, () => b) }
for (const [f, a, b] of gone) { const s = read(f), i = s.indexOf(a); if (i < 0) continue; const j = s.indexOf(b, i); if (j < 0) missing.push(`${f}: the end of ${a.trim().slice(0, 80)}`); else text[f] = s.slice(0, i) + s.slice(j + b.length) }
{ let s = read(colours); for (const [n, six] of Object.entries(metals)) { const line = `  ${n}: [${six.map(c => `'${c}'`).join(', ')}],`, was = new RegExp(`^  ${n}: \\[[^\\]]*\\],`, 'm'); if (was.test(s)) s = s.replace(was, line); else if (/^ {2}iron: \[/m.test(s)) s = s.replace(/^ {2}iron: \[/m, m => line + '\n' + m); else missing.push(`${colours}: iron`) } text[colours] = s }
if (missing.length) { console.error('nothing written, these places are gone:\n' + missing.join('\n')); process.exit(1) }
for (const [f, s] of Object.entries(text)) writeFileSync(join(to, f), s)
for (const f of fresh) copyFileSync(new URL('./' + f, import.meta.url).pathname, join(to, f))
if (join(to, '.') !== join(from, '.')) for (const f of mine) copyFileSync(join(from, f), join(to, f))
console.log('metal is in: ' + Object.keys(text).length + ' files changed, ' + mine.join(', '))
