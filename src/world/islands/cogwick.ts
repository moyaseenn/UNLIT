/** Cogwick: a clockwork foundry wound round the outside of a tower. */
import type { Scheme } from '../houses'
import { compose, type Part } from './compose'

const copper: Scheme = { walls: ['copper', 'rose', 'brick'], trim: ['gold', 'bone'], roof: ['steel', 'plum'], accent: ['gold', 'teal'] }
const rose: Scheme = { walls: ['rose', 'cream', 'copper'], trim: ['steel', 'gold'], roof: ['brick', 'steel'], accent: ['copper', 'teal'] }

const parts: Part[] = [
  { climb: [1.1, 1.6], rest: 'steps', dress: { edges: ['rail', 'chain', 'rail'], gaps: ['alley', 'arch', 'view'], near: ['none', 'lines'], back: copper, rise: [3, 8], floor: 'steel', wall: 'brick', wall2: 'copper', trees: 'cypress', foot: 9 } },
  { climb: [1.1, 1.6], rest: 'well', dress: { edges: ['chain', 'rail'], gaps: ['arch', 'moon', 'alley'], near: ['none'], back: rose, rise: [3, 8], floor: 'steel', wall: 'brick', wall2: 'copper', trees: 'cypress', foot: 9 } },
  { climb: [1.1, 1.6], rest: 'steps', dress: { edges: ['rail', 'wall'], gaps: ['alley', 'view', 'arch'], near: ['none', 'lines'], back: copper, rise: [3, 8], floor: 'steel', wall: 'brick', wall2: 'rose', trees: 'cypress', foot: 9 } },
  { climb: [1.1, 1.6], rest: 'belvedere', dress: { edges: ['rail', 'chain'], gaps: ['view', 'moon', 'arch'], near: ['none'], back: rose, rise: [3, 8], floor: 'steel', wall: 'brick', wall2: 'copper', trees: 'cypress', foot: 9 } },
]
export const cogwick = () => compose({ id: 'cogwick', side: 1, from: 27, to: 25, y: 6, turn: 0, parts, seed: 67, sky: ['#b8677f', '#7d4480', '#4b2c69', '#271a4c'] })
