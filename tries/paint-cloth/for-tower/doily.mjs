// Puts the new doily into the tower:   node ~/Developer/unlit-try/paint-cloth/for-tower/doily.mjs ~/Developer/unlit-try/tower/tower
// Shape (doily.txt, section 19 of src/tower.ts) and two rules in src/paint.ts. The paint is the layer `lace`, so engine's folder needs paint-cloth/for-engine/apply.mjs first. Running it twice does no harm.
import { readFileSync, writeFileSync } from 'node:fs'
const to = process.argv[2]; if (!to) { console.error('which folder?'); process.exit(1) }
const T = to + '/src/tower.ts', P = to + '/src/paint.ts', shape = readFileSync(new URL('doily.txt', import.meta.url), 'utf8'), line = n => `// ------------------------------------------------------------------ ${n}.`
const t = readFileSync(T, 'utf8'), p = readFileSync(P, 'utf8'), a = t.indexOf(line(19) + ' a doily'), b = t.indexOf(line(20)), rule = "doily: { own: true, holds: 'lit' }", now = "doily: ['cloth lace', { holds: 'lit' }], 'doily-top': ['cloth lace', { ink: 0 }]"
if (a < 0 || b < a || !(p.includes(rule) || p.includes(now))) { console.error('nothing written: section 19 or the rule for the doily has moved'); process.exit(1) }
writeFileSync(T, t.slice(0, a) + shape + t.slice(b)); writeFileSync(P, p.replace(rule, now)); console.log('the doily is in')
