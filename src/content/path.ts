/**
 * The road: which building stands where, and so the order in which ideas are
 * met. Everything that needs "has this been taught yet" asks this file, never
 * the order of the old course.
 *
 * `if`, lists, loops and functions come early, because that is where running
 * code becomes worth watching. Git is one door per district from the second
 * district on, instead of ten doors in a row. '65-names' is a building the old
 * course did not have: names were squeezed into its first lesson.
 */
import type { IslandId } from './town'

export interface Stretch {
  island: IslandId
  name: string
  lessons: string[]
}

const on = (prefix: string, words: string): string[] => words.split(' ').map(w => (/^(git|65|66)-/.test(w) ? w : `${prefix}-${w}`))

export const road: Stretch[] = [
  { island: 'saltwick', name: 'The Quay', lessons: on('65', 'strings names variables first booleans conditions') },
  { island: 'saltwick', name: 'Lamp Street', lessons: on('65', 'sequences loops functions types arithmetic history') },
  { island: 'saltwick', name: 'The Market', lessons: on('65', 'packing conversion input output params while loopctl git-start') },
  { island: 'saltwick', name: 'Ribbon Row', lessons: on('65', 'text format lists listmethods tuples maps git-inspect') },
  { island: 'saltwick', name: 'Tile Steps', lessons: on('65', 'grids library random records files csv git-stage') },
  { island: 'saltwick', name: 'The Lighthouse', lessons: on('65', 'errors prompts workshop objects objects2 git-commit') },

  { island: 'deepwick', name: 'The Lip', lessons: on('66', 'indices cost sets functional json git-push') },
  { island: 'deepwick', name: 'The Vaults', lessons: on('66', 'classes containers adt stacks queues debug workshop git-branch') },
  { island: 'deepwick', name: 'The Chains', lessons: on('66', 'links linked nodes binary search chains hashing git-review') },
  { island: 'deepwick', name: 'The Echo', lessons: on('66', 'recursion memo sort sorts quick git-merge') },
  { island: 'deepwick', name: 'The Roots', lessons: on('66', 'trees bst heap priority git-sync') },
  { island: 'deepwick', name: 'The Tunnels', lessons: on('66', 'graphs network bfs dfs dijkstra parallel git-conflict') },

  { island: 'cogwick', name: 'The Yard', lessons: on('67', 'division decisions text scan arrays types methods program') },
  { island: 'cogwick', name: 'The Mould Room', lessons: on('67', 'state driver equality order inheritance strategy') },
  { island: 'cogwick', name: 'The Test Bench', lessons: on('67', 'validation exceptions trace tests') },
  { island: 'cogwick', name: 'The Mainspring', lessons: on('67', 'index generics events encoding repository files') },

  { island: 'foxwick', name: 'The Midway', lessons: on('ai', 'agent plan frontier climb minimax slots') },
  { island: 'foxwick', name: 'The Fortune Tents', lessons: on('ai', 'odds bayes payoff future q audit') },

  { island: 'starwick', name: 'The Compass', lessons: on('math', 'rates spread chance vectors shape dot matvec multiply octave') },
  { island: 'starwick', name: 'The Lattice', lessons: on('math', 'rows systems spaces rank nullspace reduction eliminate') },
  { island: 'starwick', name: 'The Mirrors', lessons: on('math', 'maps determinant inverse eigen eigenspace diagonal markov') },
  { island: 'starwick', name: 'The Orrery', lessons: on('math', 'projection orthogonal fit curves fourier compress pca rates-of-change descent') },

  { island: 'dawnwick', name: 'The Kindling', lessons: on('ml', 'features split scale nearest estimate error alert') },
  { island: 'dawnwick', name: 'The Thicket', lessons: on('ml', 'tree forest cluster linear perceptron') },
  { island: 'dawnwick', name: 'The Great Lamp', lessons: on('ml', 'fit hidden filter sequence attention final') },
]

/** Every lesson id in walking order. */
export const walk: string[] = road.flatMap(s => s.lessons)

const place = new Map(walk.map((id, i) => [id, i]))

/** True when `idea` is met before `at`, or is the building itself. */
export function metBy(idea: string, at: string): boolean {
  return (place.get(idea) ?? Infinity) <= (place.get(at) ?? -1)
}

export function stretchOf(lesson: string): Stretch | undefined {
  return road.find(s => s.lessons.includes(lesson))
}
