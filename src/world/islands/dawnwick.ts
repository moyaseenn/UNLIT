/** Dawnwick: the mountain of lanterns. The street winds up to the Great Lamp, and then it is morning. */
import type { Scheme } from '../houses'
import { compose, type Part } from './compose'

const paper: Scheme = { walls: ['cream', 'bone', 'gold'], trim: ['brick', 'gold'], roof: ['brick', 'plum'], accent: ['coral', 'teal'] }
const ember: Scheme = { walls: ['rose', 'cream', 'coral'], trim: ['gold', 'bone'], roof: ['plum', 'brick'], accent: ['gold', 'mint'] }

const parts: Part[] = [
  { climb: [1.1, 1.6], rest: 'trees', dress: { edges: ['wall', 'planter'], gaps: ['garden', 'tree', 'view'], near: ['cypress', 'none'], back: paper, rise: [3, 8], floor: 'sand', wall: 'stone', wall2: 'gold', trees: 'cypress', foot: 9 } },
  { climb: [1.1, 1.6], rest: 'steps', dress: { edges: ['wall', 'urns'], gaps: ['tree', 'moon', 'garden'], near: ['cypress', 'none'], back: ember, rise: [3, 8], floor: 'sand', wall: 'stone', wall2: 'gold', trees: 'cypress', foot: 9 } },
  { climb: [1.2, 1.8], rest: 'belvedere', dress: { edges: ['rail', 'wall'], gaps: ['view', 'moon', 'view'], near: ['none'], back: paper, rise: [3, 8], floor: 'sand', wall: 'stone', wall2: 'gold', trees: 'cypress', foot: 9 } },
]
export const dawnwick = () => compose({ id: 'dawnwick', side: 1, from: 30, to: 19, y: 6, turn: 0, parts, seed: 73, sky: ['#e0977e', '#a0607f', '#5a3d78', '#2a2458'] })
