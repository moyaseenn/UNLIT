// A doorstep of hewn blocks, hollow where people step, for the Radio Tower:   node ~/Developer/unlit-try/paint-stone/for-tower/apply.mjs ~/Developer/unlit-try/tower/tower/src
// Tops stay where they were (.23 and .40), so the light that falls out of the door still lies on them. Looks at every place first, writes nothing if one is missing. Twice does no harm.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const to = process.argv[2]; if (!to) { console.error('which folder?'); process.exit(1) }
const block = (n, a, b, y, high, deep, more) => `  part('${n}', 'stone', plank([${a[0]}, ${y}, ${a[1]}], [${b[0]}, ${y}, ${b[1]}], ${high}, ${deep}, [0, 0, 1], { seed: '${n}', edge: .022, chip: .03, crooked: .01, ${more} }))`
const steps = ['  // hewn blocks: an even front, a worn upper edge, real corners. The upper one is 2 cm lower in its middle, where feet go', block('door-step-a', [2.14, .5], [3.2, .52], .105, .25, 1.36, 'n: 4'), block('door-step-b', [3.2, .5], [4.18, .47], .1, .25, 1.36, 'n: 4'), block('door-step-two', [2.42, .45], [3.94, .44], .3, .2, .76, 'n: 6, bow: t => [0, .022 * (2 * t - 1) ** 2, 0]')].join('\n')
const T = join(to, 'tower.ts'), P = join(to, 'paint.ts'); let t = readFileSync(T, 'utf8'), p = readFileSync(P, 'utf8'); const missing = []
if (!t.includes("part('door-step-a'")) { const old = /^ *part\('door-step', 'stone', loaf\(.*\n *part\('door-step-two', 'stone', loaf\(.*$/m; if (old.test(t)) t = t.replace(old, () => steps); else missing.push('tower.ts: the two loafs door-step and door-step-two') }
if (!/\bplank\b/.test(t.split('\n').filter(l => l.startsWith('import')).join(' '))) missing.push('tower.ts: plank is not imported')
if (!p.includes("stone: ['stone stone'")) { const old = /\bstone: \['#8f8465 stone', \{[^}]*\}\]/; if (old.test(p)) p = p.replace(old, "stone: ['stone stone', { ink: 1.5, wear: .7 }]"); else missing.push('paint.ts: stone') }
if (!p.includes("'door-step-a'")) { const at = '  // ---- one clear, bright blue-green'; if (p.includes(at)) p = p.replace(at, "  'door-step-a': ['stone stone', { ink: 1.5, wear: .7, seed: 3 }], 'door-step-b': ['stone stone', { ink: 1.5, wear: .7, seed: 26 }], 'door-step-two': ['stone stone', { ink: 1.5, wear: .7, seed: 46 }], // wear is moss\n" + at); else missing.push('paint.ts: the place before the boards') }
if (missing.length) { console.error('nothing written, these places are gone:\n' + missing.join('\n')); process.exit(1) }
writeFileSync(T, t); writeFileSync(P, p); console.log('the doorstep is in')
