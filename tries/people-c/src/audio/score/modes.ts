/**
 * Scales, and the arithmetic from a place in a scale to a pitch.
 *
 * Everything musical in the game is written in steps of a scale, never in
 * notes, so one tune can be sung in any mode. The intervals are pure ones
 * (a fifth is 3:2), not the slightly sour equal steps of a piano: with a drone
 * underneath, pure intervals are what makes a chord feel like lamplight.
 */
export type ModeName = 'hijaz' | 'kurd' | 'nikriz' | 'athar' | 'lydian' | 'nahawand' | 'rast' | 'ajam'

export interface Mode {
  name: ModeName
  /** cents above the first note, seven of them */
  cents: readonly [number, number, number, number, number, number, number]
  /** the five steps that rest easily on the drone, never the one right above it; sounds the player makes come from these */
  calm: readonly [number, number, number, number, number]
  /** where the harmony goes when it leaves home, and where it goes to lean back (1-based steps) */
  away: number
  side: number
}

export const modes: Record<ModeName, Mode> = {
  // Warm, close, lit from below. A step and a half in the middle of it.
  hijaz: { name: 'hijaz', cents: [0, 112, 386, 498, 702, 814, 996], calm: [0, 2, 3, 4, 6], away: 7, side: 4 },
  // Everything leans down towards the floor.
  kurd: { name: 'kurd', cents: [0, 112, 316, 498, 702, 814, 996], calm: [0, 2, 3, 4, 6], away: 7, side: 6 },
  // Minor with one gear a tooth too high.
  nikriz: { name: 'nikriz', cents: [0, 204, 316, 590, 702, 906, 1018], calm: [0, 1, 2, 4, 6], away: 2, side: 5 },
  // Two raised eyebrows.
  athar: { name: 'athar', cents: [0, 204, 316, 590, 702, 814, 1088], calm: [0, 1, 2, 4, 6], away: 5, side: 6 },
  // A major scale with no ceiling.
  lydian: { name: 'lydian', cents: [0, 204, 386, 590, 702, 906, 1088], calm: [0, 1, 2, 4, 5], away: 2, side: 6 },
  // Plain minor: the last island before anything is lit.
  nahawand: { name: 'nahawand', cents: [0, 204, 316, 498, 702, 814, 996], calm: [0, 2, 3, 4, 6], away: 5, side: 4 },
  // Between minor and major: the third is neither.
  rast: { name: 'rast', cents: [0, 204, 355, 498, 702, 906, 1053], calm: [0, 1, 3, 4, 5], away: 5, side: 4 },
  // Morning.
  ajam: { name: 'ajam', cents: [0, 204, 386, 498, 702, 884, 1088], calm: [0, 1, 2, 4, 5], away: 5, side: 4 },
}

export interface Key {
  /** Hz of step 0 in the octave where tunes are sung */
  tonic: number
  mode: Mode
}

/** @param step 0 is the first note, 7 is an octave up, -1 is the note below. */
export function centsOf(mode: Mode, step: number, bent = 0): number {
  const octave = Math.floor(step / 7)
  return mode.cents[step - octave * 7]! + octave * 1200 + bent
}

export function pitch(key: Key, step: number, bent = 0): number {
  return key.tonic * 2 ** (centsOf(key.mode, step, bent) / 1200)
}

/** The nth calm note, counting from 0 and carrying on into higher octaves. */
export function calmStep(mode: Mode, n: number): number {
  const octave = Math.floor(n / 5)
  return mode.calm[n - octave * 5]! + octave * 7
}

/** Whether two steps make a true fifth in this mode; some of them are a sixth part of a tone short. */
export function soundFifth(mode: Mode, root: number): boolean {
  const wide = centsOf(mode, root + 4) - centsOf(mode, root)
  return wide > 690 && wide < 714
}
