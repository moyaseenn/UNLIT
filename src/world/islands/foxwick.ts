/** Foxwick: a night fair on one flat ring, with the great carousel in the middle. */
import type { Scheme } from '../houses'
import { compose, type Part } from './compose'

const tent: Scheme = { walls: ['violet', 'rose', 'cream'], trim: ['lime', 'gold'], roof: ['violet', 'plum'], accent: ['lime', 'coral'] }
const silk: Scheme = { walls: ['plum', 'violet', 'cream'], trim: ['gold', 'lime'], roof: ['violet', 'teal'], accent: ['gold', 'lime'] }

const parts: Part[] = [
  { climb: [0, 0], rest: 'boats', dress: { edges: ['rail', 'planter'], gaps: ['garden', 'tree', 'view'], near: ['lines', 'lines', 'none'], back: tent, rise: [2, 6], floor: 'sand', wall: 'plum', wall2: 'violet', trees: 'round', foot: 6 } },
  { climb: [0, 0], rest: 'belvedere', dress: { edges: ['rail', 'chain'], gaps: ['moon', 'tree', 'garden'], near: ['lines', 'none'], back: silk, rise: [2, 6], floor: 'sand', wall: 'plum', wall2: 'violet', trees: 'round', foot: 6 } },
]
export const foxwick = () => compose({ id: 'foxwick', side: 1, from: 34, to: 34, y: 5, turn: 0, parts, seed: 41, sky: ['#a05aa6', '#673b91', '#3b2570', '#1d174a'] })
