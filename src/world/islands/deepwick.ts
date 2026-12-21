/** Deepwick: a city down the inside of a well. The street winds down, the reader floats in the middle. */
import type { Scheme } from '../houses'
import { compose, type Part } from './compose'

const jade: Scheme = { walls: ['jade', 'teal', 'mint'], trim: ['bone', 'gold'], roof: ['teal', 'plum'], accent: ['gold', 'mint'] }
const pale: Scheme = { walls: ['bone', 'mint', 'rock'], trim: ['gold', 'jade'], roof: ['jade', 'teal'], accent: ['jade', 'coral'] }
const deep: Scheme = { walls: ['rock', 'teal', 'jade'], trim: ['bone', 'mint'], roof: ['plum', 'teal'], accent: ['gold', 'bloom'] }

const parts: Part[] = [
  { climb: [-1.0, -0.6], rest: 'well', dress: { edges: ['rail', 'wall', 'chain'], gaps: ['garden', 'arch', 'alley'], near: ['lines', 'none'], back: pale, rise: [3, 8], floor: 'rock', wall: 'rock', wall2: 'jade', trees: 'round', foot: 9 } },
  { climb: [-1.1, -0.7], rest: 'belvedere', dress: { edges: ['wall', 'urns'], gaps: ['arch', 'alley', 'moon'], near: ['roofs', 'none'], back: jade, rise: [3, 8], floor: 'rock', wall: 'rock', wall2: 'jade', trees: 'round', foot: 9 } },
  { climb: [-1.1, -0.7], rest: 'steps', dress: { edges: ['chain', 'chain', 'rail'], gaps: ['alley', 'arch', 'garden'], near: ['lines', 'none'], back: deep, rise: [3, 8], floor: 'rock', wall: 'rock', wall2: 'teal', trees: 'round', foot: 9 } },
  { climb: [-1.1, -0.7], rest: 'well', dress: { edges: ['wall', 'rail'], gaps: ['moon', 'arch', 'alley'], near: ['none', 'roofs'], back: jade, rise: [3, 8], floor: 'rock', wall: 'rock', wall2: 'teal', trees: 'round', foot: 9 } },
  { climb: [-1.0, -0.6], rest: 'trees', dress: { edges: ['planter', 'wall'], gaps: ['garden', 'tree', 'garden'], near: ['none'], back: deep, rise: [3, 8], floor: 'moss', wall: 'rock', wall2: 'jade', trees: 'round', foot: 9 } },
  { climb: [-0.9, -0.5], rest: 'steps', dress: { edges: ['wall', 'chain'], gaps: ['alley', 'moon', 'arch'], near: ['none', 'roofs'], back: deep, rise: [3, 8], floor: 'rock', wall: 'rock', wall2: 'teal', trees: 'round', foot: 9 } },
]
export const deepwick = () => compose({ id: 'deepwick', side: -1, from: 40, to: 40, y: 60, turn: 0, parts, seed: 66, sky: ['#3f8a8c', '#275f7c', '#183f66', '#0e2348'] })
