// How everybody in town looks from the neck up: the skull, the nose, the ears, how old they are, what's on their head. Nobody has the same face twice.
// A person comes from a few words (OwnerLook in content/town.ts) and a number. Whoever we meet first is written down by hand in OWN.
import type { OwnerLook } from '../../../content/town'

export type Nose = 'button' | 'snub' | 'potato' | 'long' | 'hook' | 'sharp' | 'drop'
export type Smile = 'smile' | 'smirk' | 'grin' | 'gap' | 'line' | 'lips' | 'pout' | 'tooth'
export type Top = 'bun' | 'buns' | 'bob' | 'braid' | 'braids' | 'curls' | 'quiff' | 'bowl' | 'spiky' | 'side' | 'bald' | 'headscarf' | 'wrap' | 'knot' | 'peak' | 'flat' | 'beanie' | 'felt' | 'bowler' | 'boater' | 'rain' | 'hood' | 'turban' | 'helmet' | 'goggles'
export interface Features {
  /** 1 = as big as our girl's */ size: number; /** the skull, 1 = as hers */ wide: number; high: number
  /** 0 a pointed chin .. 1 a square jaw */ jaw: number; /** 0 thin .. 1 round cheeks */ cheek: number; /** how far the chin comes out, -1..1 */ chin: number
  nose: Nose; noseSize: number; ear: number
  /** half as wide as an eye, in metres, and how much higher than wide */ eye: number; tall: number; apart: number; /** how far the lid hangs, 0..0.5 */ lid: number; /** the outer corner: 1 up, -1 down */ slant: number; lashes?: boolean; iris?: string
  /** how thick the brows are, in metres, how much they bend, how far they sit above the eyes */ brow: number; bend: number; above: number
  mouth: Smile; wide2: number; tilt: number; lips?: string
  /** 0 a kid .. 1 very old */ old: number; freckles?: boolean; mole?: 1 | -1; stubble?: boolean; blush: number
  top: Top; /** which of its many looks a hair or a hat has */ way: number; /** its colour, if it isn't the one their number gives them */ hair?: string
  beard?: 'full' | 'long' | 'goat'; moustache?: 'walrus' | 'curl' | 'brush'; glasses?: 'round' | 'half' | 'thick'; pin?: 'spoon' | 'needle' | 'pencil'
}

const chance = (n: number, k: number): number => { const x = Math.sin(n * 127.1 + k * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x) }
/** everybody who isn't written down by hand */
export function featuresOf(look: OwnerLook, seed: number): Features {
  let k = 0; const r = (a = 0, b = 1): number => a + (b - a) * chance(seed, ++k), pick = <T>(...l: T[]): T => l[Math.floor(r() * l.length) % l.length]!, b = look.build, old = b === 'old' ? r(0.75, 1) : b === 'child' ? 0 : pick(0.15, 0.25, 0.4, 0.55), kid = b === 'child', x = look.extra
  const TOPS: Record<OwnerLook['head'], Top[]> = { headscarf: b === 'old' ? ['headscarf'] : ['wrap', 'knot', 'headscarf'], cap: kid ? ['beanie', 'flat'] : ['peak', 'flat', 'beanie'], curls: ['curls'], bald: ['bald'], bun: kid ? ['buns'] : ['bun'], hat: ['felt', 'bowler', 'rain', 'boater'], braid: kid ? ['braids'] : ['braid', 'braids'], hood: ['hood'], turban: ['turban'], short: ['quiff', 'bowl', 'spiky', 'side'], helmet: ['helmet'], goggles: ['goggles'] }
  return {
    size: (kid ? 1.02 : b === 'old' ? 0.97 : b === 'broad' || b === 'round' ? 1.04 : 0.98) * r(0.98, 1.04), wide: b === 'round' ? r(1.04, 1.12) : b === 'broad' ? r(1, 1.08) : b === 'tall' ? r(0.84, 0.93) : r(0.9, 1.03), high: b === 'tall' ? r(1.04, 1.14) : b === 'round' ? r(0.93, 1) : r(0.96, 1.06),
    jaw: b === 'broad' ? r(0.65, 1) : b === 'round' ? r(0.5, 0.75) : kid ? r(0.25, 0.45) : r(0.1, 0.75), cheek: b === 'round' ? r(0.8, 1) : kid ? r(0.7, 1) : b === 'old' ? r(0, 0.7) : r(0, 0.6), chin: kid ? -0.3 : r(-0.6, 1),
    nose: kid ? pick<Nose>('button', 'snub') : b === 'old' ? pick<Nose>('hook', 'drop', 'potato', 'long') : b === 'round' ? pick<Nose>('potato', 'button', 'drop') : pick<Nose>('long', 'hook', 'sharp', 'potato', 'snub', 'drop'), noseSize: kid ? r(0.8, 1) : r(0.95, 1.3), ear: kid ? r(0.9, 1.1) : b === 'old' ? r(1.15, 1.45) : r(0.9, 1.25),
    eye: kid ? r(0.023, 0.026) : b === 'old' ? r(0.0165, 0.02) : r(0.0185, 0.0225), tall: r(1.15, 1.4), apart: r(0.054, 0.066), lid: kid ? 0 : b === 'old' ? r(0.1, 0.35) : pick(0, 0, 0.12, 0.25), slant: r(-0.8, 0.8), lashes: r() < 0.4,
    brow: b === 'old' ? r(0.013, 0.024) : kid ? r(0.01, 0.015) : r(0.009, 0.021), bend: r(-0.2, 1), above: r(0.04, 0.052),
    mouth: kid ? pick<Smile>('grin', 'gap', 'smile') : b === 'old' ? pick<Smile>('smile', 'line', 'tooth', 'smirk') : pick<Smile>('smile', 'smirk', 'grin', 'lips', 'line', 'pout'), wide2: r(0.8, 1.2), tilt: pick(-0.12, 0, 0.1, 0.16),
    old, freckles: r() < 0.25, mole: r() < 0.2 ? pick<1 | -1>(1, -1) : undefined, stubble: !kid && (b === 'broad' || b === 'tall') && r() < 0.4 && look.head !== 'headscarf' && look.head !== 'bun', blush: r(0.4, 1), top: pick(...TOPS[look.head]), way: Math.floor(r(0, 997)),
    beard: x === 'beard' ? pick('full', 'long', 'goat') : undefined, moustache: x === 'moustache' ? pick('walrus', 'curl', 'brush') : x === 'beard' ? 'walrus' : undefined, glasses: x === 'glasses' ? pick('round', 'half', 'thick') : undefined, pin: pick('spoon', 'needle', 'pencil'),
  }
}
/** The ones we meet first, and what makes them themselves */
export const OWN: Record<string, Partial<Features>> = {
  // a walrus in uniform: small friendly eyes, a big nose, and a moustache that speaks before he does
  '65-names': { top: 'peak', moustache: 'walrus', nose: 'potato', noseSize: 1.15, eye: 0.0195, tall: 1.3, lid: 0.1, brow: 0.017, bend: 0.8, above: 0.047, old: 0.45, mouth: 'smile', hair: 'white', freckles: false },
  // he looks down his long nose at everybody: heavy lids, one thin moustache, a mouth that enjoys saying no
  '65-booleans': { wide: 0.86, high: 1.12, jaw: 0.4, cheek: 0.05, chin: 0.75, nose: 'long', noseSize: 1.2, eye: 0.0195, tall: 1.18, apart: 0.056, lid: 0.3, slant: 0.5, brow: 0.0145, bend: 1, above: 0.053, mouth: 'smirk', tilt: 0.14, old: 0.45, top: 'felt', moustache: 'curl', stubble: false, freckles: false, mole: 1, hair: 'hair' },
  // she gives sweets away: a round old face, all cheeks, a tiny nose, and a bun nearly as big as her head with a wooden spoon in it
  '65-first': { wide: 1.08, high: 0.96, jaw: 0.55, cheek: 1, chin: -0.3, nose: 'button', noseSize: 1.05, eye: 0.0195, tall: 1.2, apart: 0.058, lid: 0.12, slant: -0.5, brow: 0.0125, bend: 0.9, above: 0.046, mouth: 'smile', wide2: 1.05, tilt: 0.12, old: 0.8, blush: 1, top: 'bun', pin: 'spoon', ear: 1, lashes: false, mole: undefined, freckles: false },
}
