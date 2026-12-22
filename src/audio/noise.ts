/**
 * The one call for everybody who makes something that can be seen:
 *
 *   noise('flap', { at: gull.at })     in the same picture in which the wing comes down, from where the gull is
 *   noise('page')                      without a place it is right here
 *
 * `at` is a place in the world, { x, y, z } or [x, y, z]. How far left or right it is and how much of it arrives is
 * worked out here. Call it once for every time it happens. It never throws, and where there is no sound (a test, a bench
 * page, before the first key) it does nothing. This file pulls nothing else in, so anything in the world may use it.
 */
import type { EffectName, EffectOptions } from './effects'

export type Spot = { readonly x: number; readonly y: number; readonly z: number } | readonly [x: number, y: number, z: number]
export interface Noise extends EffectOptions { at?: Spot }
/** From where we listen: how far left or right a place is, -1 to 1 at the edges of the picture, and how many metres away. */
export type Ear = (x: number, y: number, z: number) => { side: number; metres: number }

/** Up to here everything is as loud as it is. From there on it loses 6 dB each time it is twice as far, like in the open air. */
const NEAR = 6
/** What `far: 1` takes away, in dB: it also gets duller and rings longer, as things across a harbour do. */
const FAR = 15
/** Farther than this nobody hears a wing or a step, but still a horn, a bell and a house that lights up. */
const GONE = 48
const CARRIES: ReadonlySet<EffectName> = new Set<EffectName>(['ferry', 'bell', 'beacon', 'floor', 'wing', 'roar', 'lamp'])

let mouth: ((name: EffectName, options: EffectOptions) => void) | null = null
let ear: Ear | null = null

/** The sound itself plugs in here (audio/index.ts). */
export function connect(play: typeof mouth): void { mouth = play }
/** The game says from where we listen, once. */
export function listen(from: Ear | null): void { ear = from }

/** Where a place is for our ears: left or right, near or far, or null when it is too far away to be heard. */
export function placed(at: Spot, carries = false): Pick<EffectOptions, 'pan' | 'far' | 'gain'> | null {
  if (!ear) return {}
  const [x, y, z] = 'x' in at ? [at.x, at.y, at.z] : at
  const { side, metres } = ear(x, y, z)
  if (!Number.isFinite(metres) || (metres > GONE && !carries)) return null
  const less = Math.max(0, 20 * Math.log10(Math.max(NEAR, metres) / NEAR)), far = Math.min(1, less / FAR)
  return { pan: Math.max(-0.85, Math.min(0.85, side * 0.7)), far, gain: 10 ** ((far * FAR - less) / 20) }
}

export function noise(name: EffectName, options: Noise = {}): void {
  if (!mouth) return
  try {
    const { at, ...rest } = options
    if (!at) return mouth(name, rest)
    const here = placed(at, CARRIES.has(name)); if (!here) return
    mouth(name, { ...here, ...rest, gain: (here.gain ?? 1) * (rest.gain ?? 1) })
  } catch (e) { console.error('noise:', e) }
}
