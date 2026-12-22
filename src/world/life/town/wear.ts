// How everybody in town is built and what they wear: a few numbers for the body (person/frame.ts), a cut, cloth and colours. clothes.ts sews it, tools/paint/life/clothes.ts paints it.
// It comes from the same few words as their head (OwnerLook in content/town.ts) and a number. Whoever we meet first is written down by hand in OWN_WEAR.
import type { OwnerLook } from '../../../content/town'
import type { Build } from '../person/frame'
import { HIGH } from './head'
import type { Features } from './looks'

export type Cut = 'bodice' | 'coat' | 'jacket' | 'sweater' | 'shirt' | 'bib'
export type Pocket = 'sweets' | 'spoons' | 'scissors' | 'brushes' | 'carrots' | 'cloth' | 'spanner' | 'letters'
export type Weave = 'plain' | 'stripes' | 'checks' | 'dots' | 'flowers' | 'quilt' | 'knit'
export interface Wear {
  build: Build
  /** bodice: a dress. coat: long, open in front, buttoned. jacket, sweater, shirt and bib (dungarees over a sweater) go with trousers */
  cut: Cut
  /** how far a skirt or a coat comes down, 0 the hips .. 1 the ground, how much wider it gets on the way, how deep its folds are and how many there are */
  hem: number; flare: number; deep: number; folds: number; /** where they start round the body, so nobody has the same */ way: number
  sleeve: 'plain' | 'puff' | 'rolled' | 'wide'
  neck: 'scarf' | 'big' | 'collar' | 'shawl' | 'roll' | 'kerchief'
  apron?: 'bib' | 'half'; /** what sticks out of its pocket */ pocket: Pocket; bag?: boolean; tools?: boolean; /** headphones round the neck */ phones?: boolean
  weave: Weave; weave2: Weave; buttons: 0 | 1 | 2; patch?: boolean
  shoe: 'boot' | 'clog' | 'shoe'
  /** colours, by their names in people.ts (DYES): what's on top, below, what trims it, the scarf, the shoes, the buttons */
  top: string; low: string; trim: string; wrap: string; leather: string; knob: string
  /** the hat, and the band round it, if they don't just go with the rest (a book has the band's colour too) */
  hat?: string; band?: string
  /** trousers under a long coat, in this colour. Without them there are striped stockings */
  trousers?: string
}
/** does something hang down round their legs */
export const skirted = (w: Wear): boolean => w.cut === 'bodice' || w.cut === 'coat'

const chance = (n: number, k: number): number => { const x = Math.sin(n * 91.7 + k * 173.3 + 5.1) * 43758.5453; return x - Math.floor(x) }
export function wearOf(look: OwnerLook, seed: number, q: Features, c: { top: string; low: string; trim: string; shoe: string }): Wear {
  let k = 0; const r = (a = 0, b = 1): number => a + (b - a) * chance(seed, ++k), pick = <T>(...l: T[]): T => l[Math.floor(r() * l.length) % l.length]!, b = look.build, x = look.extra, h = look.head
  const [tall, weight, shoulders, hips, legs, age] = { small: [r(1.31, 1.42), r(0.25, 0.55), r(0.92, 1), r(1.02, 1.22), r(0.56, 0.6), r(26, 58)], tall: [r(1.64, 1.78), r(0.08, 0.32), r(0.98, 1.12), r(0.95, 1.08), r(0.61, 0.65), r(24, 60)], round: [r(1.36, 1.5), r(0.82, 1), r(1.02, 1.16), r(1.12, 1.3), r(0.5, 0.55), r(30, 62)], broad: [r(1.5, 1.62), r(0.48, 0.72), r(1.2, 1.36), r(1, 1.12), r(0.55, 0.59), r(28, 58)], child: [r(0.98, 1.12), r(0.25, 0.4), r(0.95, 1.05), r(0.95, 1.05), r(0.55, 0.59), r(5, 10)], old: [r(1.27, 1.4), r(0.2, 0.65), r(0.92, 1.05), r(1, 1.15), r(0.55, 0.59), r(70, 86)] }[b]!
  const build: Build = { tall: tall!, weight: weight!, shoulders: shoulders!, hips: hips!, legs: legs!, age: age!, stoop: b === 'old' ? r(9, 24) : b === 'tall' ? r(0, 7) : 0, heads: tall! / (2 * HIGH * q.size * q.high) }
  const dress = b !== 'child' && (h === 'bun' || h === 'braid' || h === 'headscarf' || (h === 'curls' && r() < 0.5)) && r() < 0.82, long = !dress && b !== 'child' && x !== 'toolbelt' && x !== 'apron' && r() < (h === 'turban' ? 0.9 : b === 'tall' || b === 'old' ? 0.55 : 0.22)
  const cut: Cut = dress ? (r() < 0.24 ? 'coat' : 'bodice') : long ? 'coat' : x === 'toolbelt' ? pick('shirt', 'bib') : b === 'child' ? pick('bib', 'sweater', 'bib') : x === 'apron' ? pick('shirt', 'sweater') : pick('jacket', 'sweater', 'shirt', 'jacket', 'bib')
  const coat = cut === 'coat', man = coat && (x === 'beard' || x === 'moustache' || h === 'bald'), o: Wear = {
    build, cut, hem: coat ? r(0.58, 0.8) : r(0.7, 0.86), flare: coat ? r(1.18, 1.36) : r(1.36, 1.72), deep: coat ? r(0.05, 0.08) : r(0.08, 0.12), folds: coat ? pick(7, 8, 9) : pick(9, 10, 11), way: r(0, 6.28),
    sleeve: cut === 'bodice' ? pick('puff', 'rolled', 'plain') : cut === 'shirt' || cut === 'bib' ? pick('rolled', 'rolled', 'plain') : coat ? pick('wide', 'plain') : 'plain',
    neck: x === 'shawl' ? 'shawl' : coat ? pick('scarf', 'collar', 'big') : cut === 'bodice' ? (b === 'old' && r() < 0.5 ? 'shawl' : pick('collar', 'scarf', 'kerchief')) : cut === 'jacket' ? pick('collar', 'scarf') : cut === 'sweater' ? pick('roll', 'scarf', 'roll') : pick('kerchief', 'collar'),
    apron: x === 'apron' ? (r() < 0.7 ? 'bib' : 'half') : undefined, bag: x === 'bag', tools: x === 'toolbelt',
    weave: coat ? pick('plain', 'quilt', 'checks', 'plain') : cut === 'sweater' ? 'knit' : cut === 'bodice' ? pick('dots', 'plain', 'flowers', 'stripes') : cut === 'jacket' ? 'plain' : pick('stripes', 'checks', 'plain'), weave2: cut === 'bodice' ? pick('plain', 'dots', 'flowers', 'plain') : pick('plain', 'plain', 'stripes', 'checks'),
    buttons: coat ? pick(1, 2) : cut === 'jacket' ? pick(2, 1) : cut === 'bodice' || cut === 'shirt' ? 1 : 0, patch: r() < 0.45, shoe: b === 'child' || cut === 'jacket' ? 'boot' : pick('boot', 'shoe', 'clog', 'boot'),
    top: c.top, low: c.low, trim: c.trim, wrap: c.trim, leather: c.shoe === 'navy' ? 'wood' : c.shoe, knob: pick('mustard', 'bone', 'silver', 'mustard'), pocket: pick('spoons', 'scissors', 'brushes', 'carrots', 'cloth', 'spanner', 'letters'),
  }
  // a man's coat ends over his knees and hangs nearly straight, with trousers below: longer and wider it's a dress
  return man ? { ...o, hem: o.hem * 0.9 - 0.16, flare: 1 + (o.flare - 1) * 0.45, deep: o.deep * 0.65, folds: 6 + (seed % 2), trousers: ['navy', 'pants', 'wood', 'iron'].filter(t => t !== c.low && t !== c.top)[seed % 3]! } : o
}
/** The ones we meet first, and what makes them themselves */
export const OWN_WEAR: Record<string, Partial<Wear>> = {
  // the crane's driver: a red cloth round her hair, so nothing gets into the winch
  '65-variables': { hat: '#b8432f', band: 'bone' },
  // the ferry master: as round as a barrel in a sea-green uniform coat, two rows of brass buttons, and a cap to match
  '65-names': { cut: 'coat', hem: 0.36, flare: 1.1, deep: 0.03, folds: 6, trousers: '#2c4154', sleeve: 'plain', neck: 'collar', weave: 'plain', weave2: 'plain', buttons: 2, patch: false, shoe: 'boot', top: '#25666a', low: '#25666a', trim: 'mustard', wrap: 'bone', leather: 'wood', knob: '#e8b44a', hat: '#1f5560', band: 'mustard' },
  // the inspector: a long thin question mark in plum, buttoned up to the chin twice, a gold band round his hat and a green book full of no
  '65-booleans': { cut: 'coat', hem: 0.48, flare: 1.12, deep: 0.035, folds: 6, trousers: '#3d3350', sleeve: 'plain', neck: 'collar', weave: 'plain', weave2: 'plain', buttons: 2, patch: false, shoe: 'shoe', top: '#6b3f63', low: '#6b3f63', trim: 'mustard', wrap: 'bone', leather: 'wood', knob: '#e8b44a', hat: '#4d2f4c', band: 'mustard' },
  // three scoops of ice cream: bun, head, skirt. Her apron is where the sweets are
  '65-first': { build: { tall: 1.31, weight: 0.86, shoulders: 0.94, hips: 1.26, legs: 0.545, age: 71, stoop: 7, heads: 3.8 }, cut: 'bodice', hem: 0.84, flare: 1.42, deep: 0.1, folds: 11, sleeve: 'puff', neck: 'kerchief', apron: 'bib', pocket: 'sweets', weave: 'dots', weave2: 'flowers', buttons: 1, shoe: 'clog', top: 'mustard', low: 'teal', trim: 'mint', wrap: 'mint', leather: 'wood', knob: 'bone' },
  // the Radio Tower's operator: a comma in a long quilted coat, deep in a scarf, headphones round her neck
  '65-strings': { build: { tall: 1.36, weight: 0.34, shoulders: 0.98, hips: 1.08, legs: 0.575, age: 76, stoop: 17, heads: 4 }, cut: 'coat', hem: 0.8, flare: 1.4, deep: 0.055, folds: 8, sleeve: 'wide', neck: 'big', phones: true, weave: 'quilt', weave2: 'quilt', buttons: 1, shoe: 'boot', top: 'coral', low: 'coral', trim: 'cream', wrap: 'teal', leather: 'wood', knob: 'mustard' },
}
