/**
 * The Radio Tower: a giant old valve radio, three floors high, that people live in. It wears grandmother's headphones and listens to itself.
 * The keys are the low ledge, the long sill is the high one, the lid is the roof, and on the headphones stands the big bulb that is the beacon.
 *
 * What it looks like stands in the folder beside this file: tower/tower.ts is its shape piece by piece, tower/paint.ts what each piece is painted with and where its lamps are,
 * tower/plants.ts what grows on it. Its own picture (dial, sunrise, letters, lace) is public/assets/paint/tower.webp.
 * It is only made for the painted look. Without the paint a plain house stands here, so that nobody loses the ledges.
 */
import type { Front } from '../front'
import { Make } from '../make'
import type { Rule } from '../pieces'
import { plain } from './_plain'
import { holds, passes } from '../holds'
import { matOf, own, pieces } from './tower/kit'
import { BEAMS, LAMPS, MARKS, PLANTS, RULES } from './tower/paint'
import { ON } from './tower/tower'

/** Pieces that carry a place on the tower's own picture say so here, on top of whatever their rule is. */
const rules: Record<string, Rule> = { ...RULES }
for (const name of own) { const r = rules[name]; rules[name] = !r ? { own: true } : typeof r === 'string' ? [r, { own: true }] : Array.isArray(r) ? [r[0], { ...r[1], own: true }] : { ...r, own: true } }

const list = pieces.map(q => ({ ...q, of: matOf.get(q.name) }))
const bare = plain('65-strings')
/** the word on the keys and the lamp over the door: whoever talks here leaves them free */
const CLEAR = [['key0', 'key1', 'key2', 'key3', 'key4'], ['door-lamp', 'door-lamp-bulb']].map(names => {
  const all = pieces.filter(q => names.includes(q.name)).flatMap(q => q.S.p), side = [0, 1, 2].map(i => [Math.min(...all.map(p => p[i]!)), Math.max(...all.map(p => p[i]!))] as const), z = side[2]![1]
  return side[0]!.flatMap(x => side[1]!.map(y => [x, y, z] as const))
})

export default {
  draw(k, name) {
    if (!k.p.paint) return bare.draw(k, name)
    const m = new Make(k.p, 3).own('tower', ON)
    m.pieces(list, rules)
    m.under(0, 0, 0.2, 11, 5)
    // what is laid on by hand: two numbers, x and y, the mark finds the wood by itself
    for (const x of MARKS) if (x[0] === 'mark') m.mark(x[1], x[2], x[3]); else m.foot(x[1] as Parameters<Make['foot']>[0], x[2], x[3], x[4])
    for (const b of BEAMS) m.beam(b.c, b.a, b.b, b.narrow, b.k)
    PLANTS(m) // last of all, so that no mark lands on a leaf
    k.words(3.68, 2.62, 1.262, name, 0.29, { mat: 'bone' }); passes(k, 2.24, 5.12, 2.45, 3.08)
    for (const l of LAMPS) k.lamp(...l.at, l.reach, 0, 0, l.only)
    k.n.veils.push(...m.veils); k.n.clear.push(...CLEAR.map(c => c.map(q => k.p.world(...q))))
    // whatever looks like a ledge is one: the long sill is one board all the way across, the beam over the books, the ends of the pad on the headphones
    holds(k, -1.7, 2.85, 7.2); holds(k, -3.2, 2.05, 1.05)
    for (const s of [-1, 1]) { holds(k, s, s * 1.8, 14.3); holds(k, s * 1.8, s * 2.5, 14.16) }
  },
} satisfies Front
