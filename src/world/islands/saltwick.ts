/** Saltwick: a harbour town that runs once round a lagoon, from the quay up to the lighthouse. */
import type { Scheme } from '../houses'
import { compose, type Part } from './compose'
import { pier } from './pier'

const warm: Scheme = { walls: ['cream', 'rose', 'coral'], trim: ['bone', 'mint'], roof: ['brick', 'teal'], accent: ['teal', 'mint'] }
const sea: Scheme = { walls: ['bone', 'mint', 'cream'], trim: ['coral', 'bone'], roof: ['teal', 'brick'], accent: ['coral', 'mustard'] }
const spice: Scheme = { walls: ['mustard', 'coral', 'rose'], trim: ['bone'], roof: ['brick', 'plum'], accent: ['teal', 'plum'] }
const silk: Scheme = { walls: ['rose', 'cream', 'mint'], trim: ['mustard', 'bone'], roof: ['plum', 'teal'], accent: ['mustard', 'coral'] }

const parts: Part[] = [
  { climb: [0.0, 0.5], rest: 'boats', dress: { edges: ['bollards', 'chain', 'bollards'], gaps: ['nets', 'view', 'garden', 'arch'], near: ['masts', 'masts', 'none'], back: warm, rise: [2.5, 7], floor: 'sand', wall: 'stone', wall2: 'rose', trees: 'cypress', foot: 6 } },
  { climb: [0.5, 1.0], rest: 'belvedere', dress: { edges: ['chain', 'rail', 'planter'], gaps: ['arch', 'garden', 'alley', 'tree'], near: ['masts', 'cypress', 'none', 'lines'], back: silk, rise: [3, 7.5], floor: 'sand', wall: 'stone', wall2: 'rose', trees: 'cypress', foot: 7 } },
  { climb: [0.3, 0.7], rest: 'well', dress: { edges: ['wall', 'urns', 'rail'], gaps: ['alley', 'tree', 'arch', 'view'], near: ['lines', 'roofs', 'none'], back: spice, rise: [3, 8], floor: 'sand', wall: 'stone', wall2: 'rose', trees: 'round', foot: 8 } },
  { climb: [0.6, 1.2], rest: 'trees', dress: { edges: ['planter', 'rail', 'wall'], gaps: ['garden', 'moon', 'view', 'alley'], near: ['roofs', 'cypress', 'none'], back: silk, rise: [3, 8], floor: 'sand', wall: 'stone', wall2: 'rose', trees: 'cypress', foot: 8 } },
  { climb: [1.2, 1.7], rest: 'steps', dress: { edges: ['wall', 'wall', 'urns'], gaps: ['alley', 'moon', 'garden', 'view'], near: ['roofs', 'roofs', 'cypress'], back: warm, rise: [4, 9], floor: 'sand', wall: 'stone', wall2: 'rose', trees: 'cypress', foot: 9 } },
  { climb: [1.1, 1.6], rest: 'belvedere', dress: { edges: ['rail', 'wall', 'chain'], gaps: ['view', 'garden', 'view', 'moon'], near: ['cypress', 'none', 'roofs'], back: sea, rise: [2, 6], floor: 'sand', wall: 'stone', wall2: 'rose', trees: 'cypress', foot: 9 } },
]

export const saltwick = () => compose({
  id: 'saltwick', side: -1, from: 135, to: 135, y: 2.6, turn: 0, parts, seed: 65,
  sky: ['#7a6baa', '#4a4790', '#2d3173', '#1a1f56'], shore: [131.6, 160], sets: pier,
  before: [{ id: 'pier-1', len: 12, gap: 0, step: 0 }, { id: 'pier-2', len: 12, gap: 1.4, step: 0 }, { id: 'pier-3', len: 12, gap: 1.4, step: 0 }, { id: 'pier-4', len: 12, gap: 1.4, step: 0 }, { id: 'pier-5', len: 11, gap: 1.4, step: 0 }],
})
