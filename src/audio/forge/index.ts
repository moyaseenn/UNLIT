/**
 * The forge: every sound in the game starts here as a line of plain data and
 * comes back as samples. There are no recordings anywhere.
 */
import { line, type LineNote, type LineVoice } from './breath'
import type { Buf } from './dsp'
import { loop, type LoopVoice } from './loops'
import { room, type RoomName } from './room'
import { pluck, type PluckVoice } from './strings'
import { bar, skin, type BarVoice, type SkinVoice } from './struck'
import { thing, type ThingName } from './things'

export type { Buf, BarVoice, LineNote, LineVoice, LoopVoice, PluckVoice, RoomName, SkinVoice, ThingName }

export type Spec =
  | { make: 'pluck'; voice: PluckVoice; hz: number; take: number }
  | { make: 'bar'; voice: BarVoice; hz: number; third: number }
  | { make: 'skin'; voice: SkinVoice; hz: number; take: number }
  | { make: 'loop'; voice: LoopVoice; hz: number }
  | { make: 'line'; voice: LineVoice; notes: readonly LineNote[] }
  | { make: 'room'; name: RoomName }
  | { make: 'thing'; name: ThingName; hz: number; seconds: number; take: number }

/**
 * Tones have nothing to say near the top of hearing, so they are kept with fewer
 * samples a second. It saves a third of the memory, half for the long ones, and
 * nobody can tell.
 */
const share: Record<Spec['make'], number> = { pluck: 2 / 3, bar: 2 / 3, line: 2 / 3, loop: 1 / 2, skin: 1, thing: 1, room: 1 }

/** The sample rate a sound comes back in, for a sound card that runs at `rate`. */
export const rateFor = (spec: Spec, rate: number): number => Math.round(rate * share[spec.make])

export function forge(spec: Spec, rate: number): Buf[] {
  const own = rateFor(spec, rate)
  switch (spec.make) {
    case 'pluck':
      return pluck(spec.voice, spec.hz, spec.take, own)
    case 'bar':
      return bar(spec.voice, spec.hz, spec.third, own)
    case 'skin':
      return skin(spec.voice, spec.hz, spec.take, own)
    case 'loop':
      return loop(spec.voice, spec.hz, own)
    case 'line':
      return line(spec.voice, spec.notes, own)
    case 'room':
      return room(spec.name, own)
    case 'thing':
      return thing(spec.name, spec.hz, spec.seconds, spec.take, own)
  }
}
