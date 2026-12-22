// Every building may have one sheet of its own, in full colour, for what makes it itself: a sign, a dial, a pattern, chalk on a door.
// 1024 x 512 dots, 60 KB at most in the game (tools/paint/own.ts packs it). It is 5.5 x 2.75 metres, so 186 dots to the metre everywhere on it.
// The building says itself what lies where: m.own('tower', { dial: [0, 0, 4.12, 2.06], plate: [.02, 2.12, 1.48, .38] })     left, top, wide, high, in metres from the upper left corner
//   'dial-glass': { own: true }       this piece's paper already IS its place on the sheet
//   sign: { own: 'plate' }            this picture covers the front of the piece, from edge to edge
//   m.mark('chalk', [1.6, 4.3])       thrown at the building like every mark
export const OWN_W = 1024, OWN_H = 512, OWN_LONG = 5.5, OWN_TALL = 2.75
export type Places = Record<string, [left: number, top: number, wide: number, high: number]>
const numbers = new Map<string, number>()
/** A building's number, 0 to 31, given out in the order they are built. Where its sheet lies on the chip changes while we walk (load.ts). */
export function ownNumber(house: string): number {
  let n = numbers.get(house); if (n === undefined) { n = numbers.size; if (n > 31) throw new Error('more than 32 buildings with a sheet of their own'); numbers.set(house, n) } return n
}
/** Whose sheet goes by which number so far (for world/raise.worker.ts, where they were given out in another order) */
export const owners = (): [string, number][] => [...numbers]
