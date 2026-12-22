// which rule paints which piece of the tower
import { pieces, matOf } from '../../../tower/tower/src/kit.ts'
import '../../../tower/tower/src/tower.ts'
import { readFileSync } from 'node:fs'
const src = readFileSync(new URL('../../dev/paint-tower.ts', import.meta.url), 'utf8'), keys = [...src.slice(src.indexOf('RULES'), src.indexOf('export function')).matchAll(/(?:^|[{,\s])('([^']+)'|(\w+)): (?=\['|')/g)].map(m => m[2] ?? m[3]!).sort((a, b) => b.length - a.length), by: Record<string, Set<string>> = {}
for (const q of pieces) { const of = matOf.get(q.name) ?? '?', k = keys.find(k => q.name === k) ?? keys.find(k => k === q.name.replace(/\d+$/, '#')) ?? keys.find(k => !k.endsWith('#') && (k.startsWith('*') ? q.name.endsWith(k.slice(1)) : q.name.startsWith(k))); (by[k ? `${k}` : `= ${of}`] ??= new Set()).add(q.name.replace(/\d+/g, '#') + (k ? ` (${of})` : '')) }
for (const [k, l] of Object.entries(by)) console.log(k.padEnd(20), [...l].join(' ').slice(0, 900))
