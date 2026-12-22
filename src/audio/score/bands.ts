/**
 * Who plays on each island, in the order they wake up.
 *
 * `joins` is how lit the town has to be, from 0 (nothing) to 12 (every light),
 * before a player takes a seat. `needs` is how busy a passage has to be before
 * they lift their instrument, so a full band still leaves room to breathe.
 */
import type { IslandId } from '../../content/town'
import type { BarVoice, LineVoice, LoopVoice, PluckVoice, RoomName } from '../forge'
import { modes, type Mode } from './modes'
import * as tunes from './tunes'
import type { Tune } from './tunes'

export type Role =
  /** the tune itself */
  | 'tune'
  /** fills the silences the tune leaves, with something the tune just said */
  | 'answer'
  /** one long note a bar, moving against the tune */
  | 'counter'
  /** nearest note of the home chord above each note of the tune, like a bell that follows you */
  | 'halo'
  /** the tune again, later and higher */
  | 'canon'
  | 'drone' | 'pad' | 'bass' | 'ripple'
  | 'heart' | 'hand' | 'shake'
  /** marks where phrases begin and end */
  | 'crown'
  /** a music-box cylinder with one pin for every lit building */
  | 'pins'
  /** the one string in the dark, before anything is lit */
  | 'ember'
  /** single soft notes while somebody is thinking */
  | 'drops'

export type Sound =
  | { by: 'pluck'; voice: PluckVoice }
  | { by: 'bar'; voice: BarVoice }
  | { by: 'line'; voice: LineVoice }
  | { by: 'loop'; voice: LoopVoice }
  | { by: 'skin' }

export interface Part {
  id: string
  role: Role
  joins: number
  needs: number
  sound: Sound
  /** octaves above the one tunes are written in */
  octave: number
  /** decibels against the tune */
  db: number
  /** -1 left to 1 right */
  side: number
  /** how much of it is heard off the walls, 0 to 1 */
  room: number
  /** how it plays: rhythm patterns, simplest first */
  ways?: readonly string[]
}

export interface Band {
  island: IslandId
  /** Hz of the first note of the scale, in the octave where tunes are written */
  tonic: number
  mode: Mode
  /** pulses a minute */
  pace: number
  /** how far the second of each pair of pulses leans late, as a share of a pulse */
  lilt: number
  room: RoomName
  /** an echo you could count: how many pulses late, how much of it comes round again, how loud. Only the well has one */
  echo?: readonly [pulses: number, back: number, level: number]
  tunes: readonly Tune[]
  parts: readonly Part[]
  /** the cylinder: sixteen bars (or eight), each a list of pulse:chord-note */
  pins: readonly string[]
  /** buildings on the island, one pin each */
  buildings: number
  /** decibels for the whole band, so that every island is as loud as every other */
  trim: number
}

const pluck = (voice: PluckVoice): Sound => ({ by: 'pluck', voice })
const bar = (voice: BarVoice): Sound => ({ by: 'bar', voice })
const line = (voice: LineVoice): Sound => ({ by: 'line', voice })
const loop = (voice: LoopVoice): Sound => ({ by: 'loop', voice })
const skin: Sound = { by: 'skin' }

const part = (id: string, role: Role, joins: number, needs: number, sound: Sound, octave: number, db: number, side: number, room: number, ways?: readonly string[]): Part =>
  ({ id, role, joins, needs, sound, octave, db, side, room, ...(ways ? { ways } : {}) })

// Rhythm is written on half pulses. Low and high hand: D d (low) T t (rim) k (rim, other hand) s (slap).
// Shakers: r R (jingles) z (little cymbals) x X (tick, tock) c (iron) h (steam).
// Bass and ripple patterns are written with the notes of the chord: 1 root, 2 third, 3 fifth, 4 octave, 5 the third above, 6 the fifth above; w walks to the next chord.

/** Notes that only sound in particular scenes, tuned to the island. */
const always = (low: Sound, soft: Sound, pin: Sound, pinDb: number): Part[] => [
  part('ember', 'ember', 0, 0, low, 0, low.by === 'line' ? -12 : -8, -0.35, 0.95),
  part('drops', 'drops', 0, 0, soft, 1, -9, 0.15, 0.6),
  part('pins', 'pins', 0, 0, pin, 2, pinDb, 0.4, 0.5),
]

export const bands: Record<IslandId, Band> = {
  // D. An oud on a doorstep, then the whole street.
  saltwick: {
    island: 'saltwick', tonic: 146.832, mode: modes.hijaz, pace: 172, lilt: 0.05, room: 'alley', tunes: tunes.saltwick, buildings: 45, trim: -5.5,
    parts: [
      part('oud', 'tune', 1, 0, pluck('oud'), 0, 0, -0.1, 0.24),
      part('drone', 'drone', 2, 0, loop('low'), -1, -9, 0, 0.12),
      part('frame', 'heart', 3, 0.3, skin, 0, -2, 0.05, 0.2, ['D.......d.......', 'D.....d.D.......']),
      part('qanun', 'answer', 4, 0.35, pluck('qanun'), 1, -5, 0.34, 0.32),
      part('bass', 'bass', 5, 0.4, pluck('low'), -1, -2.5, -0.04, 0.08, ['1:4 3:4', '1:3 1 3:2 4:2', '1:3 3 4:2 3 w']),
      part('darbuka', 'hand', 6, 0.5, skin, 0, -4.5, 0.16, 0.16, ['D.T...T.D...T...', 'D.T.k.T.D.k.T.k.', 'D.TkT.T.D.kTT.kk']),
      part('ney', 'counter', 7, 0.45, line('ney'), 1, -7, -0.32, 0.5),
      part('strings', 'pad', 8, 0.4, loop('strings'), 0, -11.5, 0, 0.35),
      part('riq', 'shake', 9, 0.65, skin, 0, -7.5, 0.42, 0.18, ['..r...r...r...r.', 'r.r.R.r.r.r.R.r.', 'r.rrR.r.r.rrR.rr']),
      part('ripple', 'ripple', 10, 0.6, pluck('qanun'), 1, -6.5, 0.3, 0.3, ['1 3 4 5 4 3 4 3', '1 3 4 3 5 4 3 4', '4 3 1 3 4 5 6 5']),
      part('crown', 'crown', 11, 0.55, bar('bell'), 2, -8.5, -0.4, 0.55),
      part('choir', 'pad', 12, 0.8, loop('choir'), 0, -11.5, 0, 0.5),
      ...always(pluck('oud'), pluck('lyre'), bar('chime'), -6),
    ],
    pins: ['0:4 3:3 6:5', '2:4 5:2', '0:3 3:4 6:5', '4:4 6:3 7:2', '0:5 3:4 6:3', '2:4 5:5', '0:4 3:5 6:6', '4:5 6:4 7:3',
      '0:4 3:3 6:5', '2:4 5:2', '0:3 3:4 6:5', '4:4 6:3 7:2', '0:6 3:5 6:4', '2:5 5:4', '0:4 3:3 6:4', '0:4 3:3 6:4 7:5'],
  },
  // C. A reed at the bottom of a well, and everything it says comes back.
  deepwick: {
    island: 'deepwick', tonic: 130.813, mode: modes.kurd, pace: 116, lilt: 0, room: 'well', echo: [3, 0.42, 0.34], tunes: tunes.deepwick, buildings: 34, trim: -5.5,
    parts: [
      part('duduk', 'tune', 1, 0, line('duduk'), 0, -4, 0.08, 0.4),
      part('drone', 'drone', 2, 0, loop('low'), -1, -9.5, 0, 0.2),
      part('roots', 'answer', 3, 0.3, bar('wood'), 1, -5, -0.4, 0.5),
      part('frame', 'heart', 4, 0.3, skin, 0, -4, 0, 0.4, ['D...........', 'D.....d.....', 'D.....d...d.']),
      part('bass', 'bass', 5, 0.35, pluck('low'), -1, -4.5, 0.05, 0.25, ['1:6', '1:3 3:3', '1:3 3:2 w']),
      part('strings', 'pad', 6, 0.35, loop('strings'), 0, -13, 0, 0.45),
      part('lifts', 'ripple', 7, 0.5, bar('wood'), 1, -6, 0.42, 0.45, ['1 3 4 -:3', '1 3 4 5 4 3', '1 3 4 6 4 3']),
      part('fiddle', 'counter', 8, 0.5, line('bow'), 1, -9, -0.25, 0.55),
      part('hand', 'hand', 9, 0.6, skin, 0, -7.5, 0.2, 0.35, ['....k.....k.', 'D...k.T...k.', 'D.k.k.T.k.k.']),
      part('glass', 'crown', 10, 0.45, bar('glass'), 2, -9, 0.45, 0.7),
      part('shake', 'shake', 11, 0.7, skin, 0, -11, -0.4, 0.3, ['..r..r..r..r', 'r.rr.rr.rr.r']),
      part('choir', 'pad', 12, 0.7, loop('choir'), 0, -14, 0, 0.6),
      ...always(line('duduk'), bar('glass'), bar('glass'), -7.5),
    ],
    pins: ['0:4 4:3', '2:5 3:4', '0:3 4:4', '3:4 5:5', '0:5 4:4', '2:4 3:3', '0:4 4:5', '3:5 5:4', '0:4 4:3', '2:5 3:4', '0:3 4:4', '3:4 5:5', '0:6 4:5', '2:5 3:4', '0:4 2:3 4:4', '0:4 3:5 5:6'],
  },
  // E. Clockwork first, and the people come out to dance to it.
  cogwick: {
    island: 'cogwick', tonic: 164.814, mode: modes.nikriz, pace: 212, lilt: 0, room: 'foundry', tunes: tunes.cogwick, buildings: 24, trim: -6,
    parts: [
      part('clock', 'shake', 1, 0, skin, 0, -0.8, 0.3, 0.22, ['x...x...x.....|x...x.....', 'x.X.x.X.x.X.X.|x.X.X.x.X.', 'xxX.xxX.xxX.X.|xxX.X.xxX.']),
      part('qanun', 'tune', 1, 0, pluck('qanun'), 0, 0, -0.12, 0.26),
      part('pizz', 'bass', 2, 0.25, pluck('pizz'), -1, 0, 0.06, 0.12, ['1:2 3:2 4:3|1:3 3:2', '1:2 3:2 4 3 1|1 3 4 3:2', '1 1 3:2 4 3 w|1 1 3 4 w']),
      part('frame', 'heart', 3, 0.3, skin, 0, -1, 0, 0.18, ['D.......d.....|D.....d...', 'D...d...D.....|D.....D...']),
      part('pipes', 'answer', 4, 0.35, bar('pipe'), 1, -8, 0.4, 0.34),
      part('hand', 'hand', 5, 0.5, skin, 0, -4, -0.16, 0.18, ['D...T...D.k.T.|D...T.D.T.', 'D.k.T.k.D.kkT.|D.k.T.D.T.', 'D.k.TkT.D.kkTk|D.kkT.D.Tk']),
      part('drone', 'drone', 6, 0.2, loop('low'), -1, -10.5, 0, 0.14),
      part('clarinet', 'counter', 7, 0.45, line('clarinet'), 0, -8, -0.34, 0.36),
      part('gears', 'ripple', 8, 0.55, bar('wood'), 1, -5, 0.24, 0.24, ['4 3 4 3 4 5 3|4 3 5 4 3', '1 3 4 5 4 3 5|1 3 4 5 4']),
      part('strings', 'pad', 9, 0.5, loop('strings'), 0, -11.5, 0, 0.3),
      part('iron', 'crown', 10, 0.5, bar('bell'), 2, -8.5, -0.42, 0.45),
      part('steam', 'shake', 11, 0.65, skin, 0, -3, -0.3, 0.3, ['........h.....|......h...', 'c.......h.....|c.....h...']),
      part('choir', 'pad', 12, 0.8, loop('choir'), 0, -10.5, 0, 0.45),
      ...always(pluck('qanun'), pluck('lyre'), bar('chime'), -5.5),
    ],
    pins: ['0:4', '2:5 4:3', '0:3', '4:4 6:5', '0:5', '2:4', '0:4 4:5', '4:6', '0:4', '2:5 4:3', '0:3', '4:4 6:5', '0:6', '2:5 4:4', '0:4', '0:4 2:3 4:4'],
  },
  // G. A fairground that knows something you don't.
  foxwick: {
    island: 'foxwick', tonic: 195.998, mode: modes.athar, pace: 204, lilt: 0.13, room: 'fair', tunes: tunes.foxwick, buildings: 12, trim: -1.7,
    parts: [
      part('clarinet', 'tune', 1, 0, line('clarinet'), 0, -4, -0.12, 0.26),
      part('pizz', 'bass', 2, 0.2, pluck('pizz'), -1, -3.5, 0.05, 0.1, ['1:2 -:4', '1:2 -:2 3:2', '1:2 3 -:2 w']),
      part('pah', 'ripple', 3, 0.3, pluck('pizz'), 0, -5, 0.32, 0.16, ['-:2 2 - 2 -', '-:2 3 - 2 -', '-:2 4 2 3 2']),
      part('zills', 'shake', 4, 0.4, skin, 0, -9, 0.44, 0.24, ['....z...z...', '..r.z.r.z.r.', 'r.rrz.rrz.rr']),
      part('musicbox', 'answer', 5, 0.35, bar('chime'), 2, -9, 0.36, 0.34),
      part('frame', 'heart', 6, 0.35, skin, 0, -5, 0, 0.16, ['D...........', 'D.......d...']),
      part('organ', 'pad', 7, 0.45, loop('pipes'), 0, -14, 0, 0.3),
      part('fiddle', 'counter', 8, 0.5, line('bow'), 1, -10, -0.36, 0.36),
      part('hand', 'hand', 9, 0.6, skin, 0, -5.5, -0.18, 0.16, ['D...T...T...', 'D..kT..kT.k.', 'D.kkT.k.TkT.']),
      part('swirl', 'canon', 10, 0.75, bar('chime'), 2, -6.5, -0.3, 0.4),
      part('crown', 'crown', 11, 0.55, bar('bell'), 1, -12, -0.4, 0.45),
      part('choir', 'pad', 12, 0.8, loop('choir'), 0, -14.5, 0, 0.4),
      ...always(line('clarinet'), pluck('lyre'), bar('chime'), -9.5),
    ],
    pins: ['0:4', '2:5 4:3', '0:3', '2:4', '0:5', '2:4 4:5', '0:6 4:5', '0:4 2:3'],
  },
  // B. Glass, and a great deal of sky between the notes.
  starwick: {
    island: 'starwick', tonic: 246.942, mode: modes.lydian, pace: 104, lilt: 0, room: 'sky', tunes: tunes.starwick, buildings: 32, trim: -4.5,
    parts: [
      part('glass', 'tune', 1, 0, bar('glass'), 0, 2.5, 0, 0.5),
      part('rims', 'pad', 2, 0, loop('glass'), 0, -12.5, 0, 0.4),
      part('halo', 'halo', 3, 0.3, pluck('lyre'), 1, -5.5, -0.36, 0.5),
      part('drone', 'drone', 4, 0, loop('low'), -2, -13, 0, 0.2),
      part('ney', 'counter', 5, 0.4, line('ney'), 1, -8, 0.34, 0.7),
      part('canon', 'canon', 6, 0.45, bar('bell'), 1, -6, 0.42, 0.6),
      part('bass', 'bass', 7, 0.35, pluck('lyre'), -1, -7, 0, 0.3, ['1:8', '1:4 3:4', '1:6 w:2']),
      part('strings', 'pad', 8, 0.5, loop('strings'), 0, -15, 0, 0.5),
      part('sparks', 'ripple', 9, 0.6, pluck('lyre'), 1, -9, -0.2, 0.5, ['1:2 3:2 4:2 3:2', '1 3 4 5 6 5 4 3']),
      part('heart', 'heart', 10, 0.55, skin, 0, -8, 0, 0.5, ['D...............', 'D.........d.....']),
      part('crown', 'crown', 11, 0.5, bar('bell'), 2, -13.5, -0.45, 0.7),
      part('choir', 'pad', 12, 0.6, loop('choir'), 0, -13, 0, 0.7),
      ...always(bar('glass'), bar('glass'), bar('chime'), -10.5),
    ],
    pins: ['0:4 5:5', '2:3 6:4', '0:5 3:6', '4:4 6:5', '0:4 5:5', '2:3 6:4', '0:5 3:4', '4:6 6:5', '0:4 5:5', '2:3 6:4', '0:5 3:6', '4:4 6:5', '0:6 5:5', '2:4 6:3', '0:4 3:5', '0:4 4:6'],
  },
  // D again, but the lamp has been carried all the way round.
  dawnwick: {
    island: 'dawnwick', tonic: 146.832, mode: modes.nahawand, pace: 188, lilt: 0.03, room: 'summit', tunes: tunes.dawnwick, buildings: 18, trim: -6,
    parts: [
      part('lyre', 'tune', 1, 0, pluck('lyre'), 0, 0, -0.08, 0.34),
      part('drone', 'drone', 2, 0, loop('low'), -1, -9, 0, 0.16),
      part('strings', 'pad', 3, 0.2, loop('strings'), 0, -9.5, 0, 0.4),
      part('frame', 'heart', 4, 0.35, skin, 0, -1.5, 0, 0.24, ['D.......d.......', 'D.....d.D...d...']),
      part('qanun', 'answer', 5, 0.35, pluck('qanun'), 1, -5, 0.34, 0.34),
      part('bass', 'bass', 6, 0.4, pluck('low'), -1, -2.5, 0.04, 0.1, ['1:4 1:4', '1:3 1:3 3:2', '1:3 3 4:2 3 w']),
      part('ney', 'counter', 7, 0.45, line('ney'), 1, -7, -0.32, 0.5),
      part('hand', 'hand', 8, 0.5, skin, 0, -5, 0.16, 0.2, ['D.....T.....T...', 'D.....k.D...T...', 'D..kD.T.D.k.T.k.']),
      part('ripple', 'ripple', 9, 0.55, pluck('qanun'), 1, -6.5, 0.28, 0.32, ['1 3 4 3 5 3 4 3', '1 3 4 5 6 5 4 3']),
      part('riq', 'shake', 10, 0.65, skin, 0, -7.5, 0.42, 0.2, ['..r...r...r...r.', 'r.r.R.r.r.r.R.r.']),
      part('bells', 'crown', 11, 0.45, bar('bell'), 1, -6.5, -0.4, 0.5),
      part('choir', 'pad', 12, 0.65, loop('choir'), 0, -9, 0, 0.55),
      ...always(pluck('lyre'), pluck('lyre'), bar('bell'), -6),
    ],
    pins: ['0:4', '4:5', '0:3', '4:4', '0:5', '4:4', '0:4', '4:6', '0:4', '4:5', '0:3', '4:4', '0:6', '4:5', '0:4 4:5', '0:6 4:4'],
  },
}

/** Dawnwick is the one place where the scale itself wakes: minor, then neither, then morning. */
export function modeFor(island: IslandId, lit: number): Mode {
  if (island !== 'dawnwick') return bands[island].mode
  return lit < 0.3 ? modes.nahawand : lit < 0.62 ? modes.rast : modes.ajam
}

/** The pulses in a bar decide which of the moths' tunes fits an island's walk. */
const walk = (island: IslandId): 6 | 7 | 8 => ({ saltwick: 8, deepwick: 6, cogwick: 7, foxwick: 6, starwick: 8, dawnwick: 8 } as const)[island]

/** A Great Moth: `joins` counts rounds here, two levels to a round. */
export function bossBand(island: IslandId): Band {
  const home = bands[island]
  const p = walk(island)
  const heart = { 6: ['D.....D.....', 'D...D.D.....', 'D.D...D.D...'], 7: ['D.......D.....', 'D...D...D.....', 'D.D.D...D.D...'], 8: ['D.......D.......', 'D.....D.D.......', 'D.D...D.D...D...'] }[p]
  const hand = { 6: ['D...k.T...k.', 'D.k.k.T.kkT.'], 7: ['D.k.T...D.k.T.', 'D.kkT.k.D.kkTk'], 8: ['D..kD.T.D..kD.T.', 'D.kkD.TkD.kkD.TT'] }[p]
  const shake = { 6: ['r.r.R.r.r.R.', 'r.rrR.r.rrR.'], 7: ['r.r.R.r.r.R.r.', 'r.rrR.r.r.R.rr'], 8: ['r.r.R.r.r.r.R.r.', 'r.rrR.rrr.rrR.rr'] }[p]
  const bass = { 6: ['1 1 1 1 1 3', '1 1 4 1 1 w'], 7: ['1 1 1 1 1 3 1', '1 1 4 1 3 1 w'], 8: ['1 1 1 1 1 1 3 3', '1 1 4 1 1 3 1 w'] }[p]
  const spin = { 6: ['4 3 1 4 3 1', '6 5 4 5 4 3'], 7: ['4 3 1 4 3 1 3', '6 5 4 5 4 3 4'], 8: ['4 3 1 4 3 1 4 3', '6 5 4 5 4 3 4 5'] }[p]
  return {
    ...home,
    pace: { 6: 176, 7: 236, 8: 208 }[p] * (island === 'starwick' ? 0.8 : 1),
    lilt: 0,
    trim: -5,
    tunes: [tunes.moth[p], tunes.lamps[p]],
    parts: [
      part('drone', 'drone', 0, 0, loop('low'), -1, -7.5, 0, 0.25),
      part('frame', 'heart', 0, 0, skin, 0, -2, 0, 0.35, heart),
      part('moth', 'tune', 0, 0, line('duduk'), island === 'starwick' ? -1 : 0, -1, 0.1, 0.45),
      part('bass', 'bass', 2, 0, pluck('low'), -1, -2.5, 0, 0.12, bass),
      part('strings', 'pad', 3, 0.3, loop('strings'), 0, -11, 0, 0.4),
      part('hand', 'hand', 4, 0.2, skin, 0, -4, 0.18, 0.2, hand),
      part('oud', 'answer', 5, 0.3, pluck(island === 'cogwick' ? 'qanun' : 'oud'), 0, -1.5, -0.3, 0.28),
      part('spin', 'ripple', 6, 0.4, pluck('qanun'), 1, -5, 0.36, 0.3, spin),
      part('shake', 'shake', 7, 0.4, skin, 0, -6.5, 0.42, 0.2, shake),
      part('fiddle', 'counter', 8, 0.4, line('bow'), 1, -5.5, -0.34, 0.45),
      part('choir', 'pad', 9, 0.4, loop('choir'), 0, -9, 0, 0.6),
      part('crown', 'crown', 10, 0.3, bar('bell'), 1, -2.5, 0.4, 0.55),
    ],
  }
}

export function raceBand(island: IslandId): Band {
  const home = bands[island]
  return {
    ...home,
    pace: 268,
    lilt: 0.04,
    trim: -5,
    tunes: tunes.race,
    parts: [
      part('qanun', 'tune', 0, 0, pluck('qanun'), island === 'starwick' ? 0 : 1, -2, 0.12, 0.2),
      part('frame', 'heart', 0, 0, skin, 0, -3, 0, 0.18, ['D.....D...D.....', 'D.....D.D.D.....']),
      part('bass', 'bass', 0, 0, pluck('low'), -1, -3.5, 0, 0.08, ['1:3 1:3 3:2', '1:3 4:3 3 w']),
      part('hand', 'hand', 2, 0, skin, 0, -2, 0.16, 0.14, ['D.....T.....T...', 'D..k..T..k..T.kk', 'D.kkT.kkD.kkT.TT']),
      part('shake', 'shake', 3, 0, skin, 0, -7, 0.42, 0.16, ['r.R.r.R.r.R.r.R.', 'rrR.rrR.rrR.rrR.']),
      part('oud', 'answer', 4, 0.3, pluck('oud'), 0, -3, -0.32, 0.2),
      part('drone', 'drone', 5, 0, loop('low'), -1, -9, 0, 0.14),
      part('strings', 'pad', 6, 0.4, loop('strings'), 0, -11.5, 0, 0.3),
      part('ripple', 'ripple', 8, 0.5, pluck('qanun'), 1, -8, 0.3, 0.24, ['4 3 4 5 4 3 4 5', '1 3 4 5 6 5 4 3']),
      part('crown', 'crown', 10, 0.4, bar('bell'), 1, -10, -0.4, 0.4),
    ],
  }
}

export function shopBand(island: IslandId): Band {
  const home = bands[island]
  const high = island === 'starwick' || island === 'foxwick' ? 0 : 1
  return {
    ...home,
    pace: 164,
    lilt: 0.12,
    trim: -2.5,
    tunes: tunes.shop,
    parts: [
      part('lyre', 'tune', 0, 0, pluck('lyre'), high, -1, -0.12, 0.22),
      part('bass', 'bass', 0, 0.3, pluck('pizz'), -1, -3, 0, 0.1, ['1:3 3:3', '1:2 3 4:2 3', '1:3 3:2 w']),
      part('box', 'answer', 0, 0.35, bar('chime'), high + 1, -10, 0.36, 0.3),
      part('organ', 'pad', 0, 0.5, loop('strings'), 0, -14, 0, 0.3),
      part('hand', 'hand', 0, 0.6, skin, 0, -9.5, 0.2, 0.14, ['D...k.t...k.', 'D.t.k.t.k.k.']),
      part('clarinet', 'counter', 0, 0.75, line('clarinet'), 0, -11, -0.3, 0.3),
    ],
  }
}

export const titleBand: Band = {
  ...bands.saltwick,
  pace: 126,
  lilt: 0,
  tunes: tunes.title,
  parts: bands.saltwick.parts.filter(p => !['darbuka', 'riq', 'ripple'].includes(p.id)),
}

/** Everyone, at sunrise. */
export const endingBand: Band = {
  ...bands.dawnwick,
  mode: modes.ajam,
  pace: 176,
  trim: -4,
  tunes: tunes.dawnwick,
}
