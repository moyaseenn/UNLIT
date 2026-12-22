/**
 * Every light of a city in a code short enough to read out loud, for when two
 * laptops are in the same room and there is no stick to carry a file on.
 *
 * It holds the floors, the beacons, the weathervanes and the open gates, and
 * nothing else: programs, moths, clothes and records travel in a file.
 *
 * Writing and reading ask the same questions about the same buildings in the
 * same order: is this gate open, is this beacon on? Before each question the
 * answers so far say how likely a yes is, and a likely answer costs next to
 * nothing (this is arithmetic coding). People light a city in more or less the
 * order of the road, so nearly every answer is likely: 45 buildings make a code
 * of 14 letters, and a finished city one of 21. Somebody who jumped about to 45
 * buildings gets 36.
 */
import { sumOf } from './pack'
import { FLOORS, isLit, VANES, type LightId, type Player, type Step, type StreetId } from './progress'
import { allBuildings, buildingsIn, streetsOf, type City } from './streets'

/** What a code says is on. */
export interface Carried {
  readonly lights: readonly Step[]
  readonly gates: readonly StreetId[]
}

/** Answers a yes-or-no question. `like` names the situation, so that questions in the same situation learn from each other. */
type Ask = (like: string, answer: boolean) => boolean

/** All questions about one city. When reading, `known` is ignored and the answers come out of the code. */
function goThrough(city: City, known: { light(step: Step): boolean; gate(street: StreetId): boolean }, ask: Ask): Carried {
  const lights: Step[] = []
  const gates: StreetId[] = []
  let gate = false
  let beacon = false
  let vanes = 0
  for (const street of city.flatMap(isle => streetsOf(city, isle.id))) {
    gate = ask(`gate ${gate}`, known.gate(street))
    if (gate) gates.push(street)
    for (const building of buildingsIn(city, street)) {
      const on = (light: LightId, like: string): boolean => {
        const yes = ask(like, known.light({ building, light }))
        if (yes) lights.push({ building, light })
        return yes
      }
      beacon = on('beacon', `beacon ${beacon} ${gate}`)
      if (beacon) {
        // A beacon always has its floors. Vanes turn one after the other, and visitors tend to come along the road as well.
        lights.push(...FLOORS.map(light => ({ building, light })))
        let turned = 0
        while (turned < VANES.length && on(VANES[turned]!, `vane ${turned} after ${vanes}`)) turned++
        vanes = turned
      } else {
        let floor = gate
        for (const light of FLOORS) floor = on(light, `floor ${floor} ${gate}`)
      }
    }
  }
  return { lights, gates }
}

const ONE = 65536

/** How likely a yes is, out of ONE, from what was answered in the same situation before. */
function guesser(): (like: string) => { yes: number; learn(answer: boolean): void } {
  const seen = new Map<string, { yes: number; all: number }>()
  return like => {
    const so = seen.get(like) ?? { yes: 0, all: 0 }
    seen.set(like, so)
    return {
      yes: Math.min(ONE - 1, Math.max(1, Math.round(((so.yes + 0.3) / (so.all + 0.6)) * ONE))),
      learn(answer) {
        so.all++
        if (answer) so.yes++
      },
    }
  }
}

/** Digits and letters without I, L, O and U, which look or sound like something else. */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
/** Two groups of four. The first evening and a finished city would fit in less, and then a few letters typed at random could light all of it. */
const SHORTEST = 8
const CHECK = 4

/**
 * Four letters that change when one of the others does. One wrong code in a
 * million gets past them, which matters because a light that came on stays on.
 * They also depend on the road, so a code from a game with another road is refused.
 */
function checkOf(letters: string, city: City): string {
  let n = parseInt(sumOf(`${letters} ${allBuildings(city).join()}`).slice(-6), 36)
  let check = ''
  for (let i = 0; i < CHECK; i++) {
    check += ALPHABET[n % 32]
    n = Math.floor(n / 32)
  }
  return check
}

/** The code of a player's city, in groups of four. */
export function codeOf(p: Player, city: City): string {
  const guess = guesser()
  // The whole city is one number between 0 and 1: each answer cuts the stretch it lies in down to a part of it.
  let low = 0n
  let width = 1n
  let whole = 1n
  goThrough(city, { light: ({ building, light }) => isLit(p, building, light), gate: street => p.gates[street] !== undefined }, (like, answer) => {
    const { yes, learn } = guess(like)
    const part = width * BigInt(yes)
    low = low * BigInt(ONE) + (answer ? 0n : part)
    width = answer ? part : width * BigInt(ONE) - part
    whole *= BigInt(ONE)
    learn(answer)
    return answer
  })
  // The fewest letters that name a number inside the stretch that is left.
  let letters = ''
  for (let size = 1n; ; size *= 32n) {
    const n = (low * size + whole - 1n) / whole
    if (n * whole < (low + width) * size) {
      for (let rest = n, left = size; left > 1n; rest /= 32n, left /= 32n) letters = ALPHABET[Number(rest % 32n)]! + letters
      break
    }
  }
  // A zero at the end is still the same number.
  letters = letters.padEnd(SHORTEST - CHECK, '0')
  return `${letters}${checkOf(letters, city)}`.replace(/(.{4})(?=.)/g, '$1-')
}

/** Far more than somebody who lit every other building at random would need. */
const LONGEST = 400

/** What a typed code says, to be shown before carryOver() turns it on. Null when it is mistyped, or was made by a game with another road. */
export function readCode(text: string, city: City): Carried | null {
  const typed = text.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0')
  const letters = typed.slice(0, -CHECK)
  if (typed.length < SHORTEST || typed.length > LONGEST || typed.includes('U') || checkOf(letters, city) !== typed.slice(-CHECK)) return null
  let at = 0n
  let width = 1n
  for (const letter of letters) {
    at = at * 32n + BigInt(ALPHABET.indexOf(letter))
    width *= 32n
  }
  const guess = guesser()
  return goThrough(city, { light: () => false, gate: () => false }, like => {
    const { yes, learn } = guess(like)
    const part = width * BigInt(yes)
    at *= BigInt(ONE)
    const answer = at < part
    if (!answer) at -= part
    width = answer ? part : width * BigInt(ONE) - part
    learn(answer)
    return answer
  })
}
