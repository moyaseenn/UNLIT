// The Radio Tower's blocks (its own copy: unlit-try/tower, read only) painted by our renderer. ?idea=idea-a shows one of the rough ones instead, ?bare leaves the marks away, ?without=^gull or ?only=^(bulb|pad) shows only some pieces.
import { pieces, matOf, own } from '../../tower/tower/src/kit.ts' // never by import(): it has a word called `then`, and a page waiting for it waits for ever
import { Make } from '../src/world/make'
import type { FootName } from '../src/render/paint/names'
import type { Rule } from '../src/world/pieces'
import type { Pen } from '../src/world/pen'
import { towerPlants } from '../../tower/tower/src/plants.ts'

const q = new URLSearchParams(location.search), idea = q.get('idea')
let ON: Record<string, [number, number, number, number]> = {}
if (idea) (await import('../../tower/tower/src/ideas.ts') as { idea: (s: string) => void }).idea(idea); else ON = (await import('../../tower/tower/src/tower.ts')).ON

/** How the Radio Tower is painted stands in the tower's own copy (tower/src/paint.ts: RULES, MARKS, LAMPS). What stands here is only for the case that it's gone. */
interface Theirs { PLANTS?: (m: Make) => void; RULES?: Record<string, Rule>; LAMPS?: { at: [number, number, number]; reach: number; /** lights only from here to there along the street */ only?: [number, number] }[]; TINTS?: Parameters<Make['tint']>[]; BEAMS?: { c: [number, number, number]; a: [number, number, number]; b: [number, number, number]; narrow?: number; k?: number }[]; MARKS?: (['mark', string, [number, number], object?] | ['foot', FootName, [number, number], [number, number], object?])[] }
const PLAN = '/@fs/Users/yaseenmo/Developer/unlit-try/garden/tower/tower/src/paint.ts', theirs: Theirs = idea ? {} : await fetch(PLAN, { method: 'HEAD' }).then(r => (r.ok && !/html/.test(r.headers.get('content-type') ?? '') ? import(/* @vite-ignore */ PLAN) as Promise<Theirs> : {}))
/** First what things are made of, then what is special about some of them. */
export const RULES: Record<string, Rule> = {
  'painted plank': 'sea board', 'bare wood': 'wood post', iron: ['iron metal', { wear: 0.8 }], brass: ['brass metal', { wear: 0.5 }], glass: ['glass skin', { lines: 0 }], 'clear glass': 'glass clear', cloth: 'rust cloth', rope: 'hemp rope',
  feather: ['bone skin', { lines: 0.5 }], paper: 'bone plank', porcelain: 'bone skin', plaster: 'cream plaster', stone: 'stone stone', ivory: ['bone skin', { wear: 0 }], leather: 'copper leather',
  'speaker-c': ['hemp weave', { lay: 'front' }], doily: ['cloth weave', { lay: 'above' }], '*-heater': 'glass plain', '*-bar': ['brass skin', { lines: 0.5 }], 'key-letter': ['brass metal', { wear: 0, ink: 0.7 }], 'book-low-': 'sea cloth', 'port-leaf': 'leaf skin',
  // ledges
  sill: { holds: 'lit' }, 'key#': { holds: 'lit' }, 'lid-front': { holds: 'lit' }, 'pad#': { holds: 'lit' },
  // rust runs down from these
  'cuff-left-low-a': { under: ['rust', 0.75] }, 'cuff-left-high-b': { under: ['rust2', 0.7] }, 'cuff-right-high-a': { under: ['rust', 0.8] }, 'cuff-right-low-a': { under: ['rust2', 0.7] }, 'patch-nail': { under: ['rust2', 0.35] }, 'sill-strap-bolt': { under: ['rust', 0.3] }, 'port-hinge': { under: ['rust', 0.6] }, 'plate-screw': { under: ['rust2', 0.4] },
}
export function tower(p: Pen): { lamps: ([number, number, number, number] | [number, number, number, number, number, number])[]; veils: Make['veils'] } {
  const m = new Make(p, 3).own('tower', { days: [0.02, 0.02, 0.52, 0.26], turn: [3.56, 0.06, 0.5, 0.44], ...ON }), rules = { ...(theirs.RULES ?? RULES) }; for (const name of own) { const r = rules[name]; rules[name] = !r ? { own: true } : typeof r === 'string' ? [r, { own: true }] : Array.isArray(r) ? [r[0], { ...r[1], own: true }] : { ...r, own: true } } // these carry paper that already is their place on the tower's own sheet
  for (const [k, r] of Object.entries(rules)) if (['leather', 'cushion', 'pad'].some(w => k.startsWith(w))) { if (typeof r === 'string') rules[k] = r.replace(' skin', ' leather'); else if (Array.isArray(r)) rules[k] = [r[0].replace(' skin', ' leather'), r[1]] } // leather has strokes of its own since 8:30 PM; can go once the tower's list says so itself
  m.ground(-24, 24, -6, 4, { seed: 3, near: [[-3.2, 0.9, 2.4], [3.4, 1, 2.6]] })
  const without = q.has('without') ? new RegExp(q.get('without')!) : undefined, only = q.has('only') ? new RegExp(q.get('only')!) : undefined; m.pieces(pieces.map(x => ({ ...x, of: matOf.get(x.name) })).filter(x => !without?.test(x.name) && (!only || only.test(x.name))), rules); m.under(0, 0, 0.2, 11, 5)
  // what is laid on by hand: two numbers, x and y, the mark finds the wood by itself
  if (theirs.MARKS && !q.has('bare')) for (const x of theirs.MARKS) { if (x[0] === 'mark') m.mark(x[1], x[2], x[3]); else m.foot(x[1], x[2], x[3], x[4]) }
  else if (!q.has('bare')) {
    m.foot('tide', [-2.4, 1.13], [2.5, 1.13], { high: 1.8 }); m.foot('moss', [-4.3, 0], [-2.1, 0], { high: 0.9 }); m.foot('moss', [2.3, 0], [4.4, 0], { high: 0.8 }); m.foot('dirt', [-1.9, 0.62], [1.1, 0.62], { high: 1 })
    m.mark('sill', [-1.9, 6.82], { size: 1.5, k: 0.9 }); m.mark('sill', [0.9, 6.82], { size: 1.5, k: 0.9, flip: true }); m.mark('sill', [3.2, 2.75], { size: 1.4, k: 0.9 })
    m.mark('stain', [1.7, 2.1], { size: 1.2, k: 0.8 }); m.mark('split', [0.35, 4.9], { size: 0.8, turn: 88 }); m.mark('soot', [-0.6, 13.5], { size: 0.5, k: 0.6 }); m.mark('days', [-2.45, 8.4], { size: 1.6, turn: 3 }); m.mark('turn', [1.93, 1.78], { size: 0.8, turn: -6 })
  }
  if (!q.has('bare')) for (const t of theirs.TINTS ?? []) m.tint(...t)
  if (!q.has('bare')) for (const b of theirs.BEAMS ?? []) m.beam(b.c, b.a, b.b, b.narrow, b.k)
  // what every plant costs and how far it reaches, for the numbers in the tower's file
  const k = p.paint ?? p.sink, l = p.marks ?? k, list: [string, number, ...number[]][] = [], count = <T extends 'tuft' | 'crack' | 'vine' | 'bush' | 'mark'>(name: T) => { const was = (m[name] as (...a: unknown[]) => void).bind(m); Object.assign(m, { [name]: (...a: unknown[]) => { const t0 = k.tris, l0 = l.tris, v = k.count; was(...a); const P = k.p.slice(v * 3), box = [0, 1, 2].flatMap(d => { let lo = 1e9, hi = -1e9; for (let i = d; i < P.length; i += 3) { lo = Math.min(lo, P[i]!); hi = Math.max(hi, P[i]!) } return [+lo.toFixed(2), +hi.toFixed(2)] }); list.push([name + ' ' + JSON.stringify(a[0]).slice(0, 26), k.tris - t0 + l.tris - l0, ...(P.length ? box : []), ...(name === 'vine' ? [Math.min(...P.filter((_, i) => i % 3 === 0 && P[i + 1]! > 3.4 && P[i + 1]! < 5.4)), Math.min(...P.filter((_, i) => i % 3 === 0 && P[i + 1]! >= 5.4))] : [])]) } }) }
  if (!q.has('noplants')) { for (const n of ['tuft', 'crack', 'vine', 'bush', 'mark'] as const) count(n); const t = performance.now(); towerPlants(m); Object.assign(window, { planted: (performance.now() - t).toFixed(1) + ' ms' }) } Object.assign(window, { prices: list })
  return { lamps: theirs.LAMPS?.map(l => [...l.at, l.reach, ...(l.only ?? [])] as [number, number, number, number]) ?? [[0, 15.9, 0.6, 7.5], [-1.5, 4.0, 1.6, 4.6], [3.2, 3.2, 1.8, 4.2], [0, 8.2, 1.6, 4.8], [-4.6, 2.2, 1.9, 4]], veils: m.veils }
}
