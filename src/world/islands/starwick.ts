/** Starwick: an observatory of glass and silver, above a sea of cloud. */
import type { Scheme } from '../houses'
import { compose, type Part } from './compose'

const ice: Scheme = { walls: ['ice', 'silver', 'snow'], trim: ['steel', 'gold'], roof: ['steel', 'teal'], accent: ['gold', 'violet'] }
const night: Scheme = { walls: ['silver', 'ice', 'steel'], trim: ['snow', 'gold'], roof: ['violet', 'steel'], accent: ['mint', 'gold'] }

const parts: Part[] = [
  { climb: [0.7, 1.1], rest: 'belvedere', dress: { edges: ['rail', 'urns'], gaps: ['view', 'arch', 'view'], near: ['none'], back: ice, rise: [2, 7], floor: 'silver', wall: 'steel', wall2: 'ice', trees: 'cypress', foot: 8 } },
  { climb: [0.7, 1.1], rest: 'steps', dress: { edges: ['rail', 'wall'], gaps: ['arch', 'view', 'moon'], near: ['none'], back: night, rise: [2, 7], floor: 'silver', wall: 'steel', wall2: 'ice', trees: 'cypress', foot: 8 } },
  { climb: [0.7, 1.1], rest: 'well', dress: { edges: ['urns', 'rail'], gaps: ['moon', 'view', 'arch'], near: ['none'], back: ice, rise: [2, 7], floor: 'silver', wall: 'steel', wall2: 'ice', trees: 'cypress', foot: 8 } },
  { climb: [0.7, 1.1], rest: 'belvedere', dress: { edges: ['rail', 'chain'], gaps: ['view', 'moon', 'view'], near: ['none'], back: night, rise: [2, 7], floor: 'silver', wall: 'steel', wall2: 'ice', trees: 'cypress', foot: 8 } },
]
export const starwick = () => compose({ id: 'starwick', side: 1, from: 44, to: 40, y: 8, turn: 0, parts, seed: 71, sky: ['#9dbfe2', '#5f82c4', '#35509c', '#1a2a68'] })
