// My proof scene, only for looking: a doorstep, big foot blocks and a kerb of our own, in the tower's light.  /dev/paint.html?what=tower&mine=stone&bg=plain&dpr=1&eye=..&look=..
import { loaf, plank } from '../../tower/tower/src/forms.ts'
import { FLOOR, FACE } from '../../tower/tower/src/kit.ts'
import { LAMPS } from '../../tower/tower/src/paint.ts'
import { Make } from '../src/world/make'
import type { Pen, V2 } from '../src/world/pen'

const q = new URLSearchParams(location.search), PAINT = q.get('stone') ?? 'stone stone'
/** a hewn block: outline of its top seen from above [x, z to the front], top height, how high */
const block = (name: string, l: [number, number][], top: number, high: number, bevel = .03, of = 'stone') => ({ name, of, S: loaf(FLOOR, l.map(([x, z]): V2 => [x, -z]), top - high, top, bevel, { steps: 1 }) })
const wall = (name: string, x0: number, x1: number, y0: number, y1: number, z: number, of: string) => ({ name, of, S: loaf(FACE, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z - .2, z, .02, { steps: 1 }) })
/** the same as a beam of stone: its paper runs along the front, so it has real ends */
const hewn = (name: string, x0: number, x1: number, top: number, high: number, front: number, deep: number, turn = 0) => ({ name, of: 'stone', S: plank([x0, top - high / 2, front - deep / 2 - turn], [x1, top - high / 2, front - deep / 2 + turn], high, deep, [0, 0, 1], { seed: name, edge: .022, chip: .035, crooked: .012, n: 3 }) })
export function tower(p: Pen) {
  const m = new Make(p, 3), list = [
    hewn('step1a', -1.4, -.6, .72, .34, .6, 1.1, .02), hewn('step1b', -.6, 1.25, .7, .33, .61, 1.1, -.02),
    hewn('step2a', -1.9, .36, .39, .36, 1.1, 1.2, .02), hewn('step2b', .36, 1.76, .37, .36, 1.12, 1.2, -.03),
    hewn('big1', 1.85, 3.08, .82, .8, .7, 1.1), hewn('big2', 3.08, 4.0, .8, .8, .62, 1.1, -.04), hewn('low1', -3.35, -2.02, .5, .5, .6, 1.0, .04),
    wall('wall', -1.35, 1.25, .72, 3.4, -.55, 'plaster'), wall('bricks', 1.3, 4.0, .8, 3.4, -.55, 'brick'), wall('blocks', -4.2, -1.4, .5, 3.4, -.55, 'blocks'),
    { name: 'paving', of: 'cobble', S: loaf(FLOOR, [[-7, -1], [7, -1], [7, 6], [-7, 6]].map(([x, z]): V2 => [x!, -z!]), -.1, .02, .01, { steps: 1 }) },
  ].filter(x => !q.has('only') || new RegExp(q.get('only')!).test(x.name))
  m.pieces(list as never, { stone: [PAINT, { ink: 1.7 }], plaster: ['cream plaster', { ink: 1 }], brick: ['brick brick', { ink: 1 }], blocks: ['stone blocks', { ink: 1 }], cobble: ['stone cobble', { ink: 1 }] })
  return { lamps: LAMPS.map((l: any) => [...l.at, l.reach]) as [number, number, number, number][], veils: m.veils }
}

/** the tower's doorstep out of hewn blocks, two below and one above, worn hollow in the middle */
export const doorstep = [
  { name: 'door-step-a', of: 'stone', S: plank([2.14, .105, .5], [3.2, .105, .52], .25, 1.36, [0, 0, 1], { seed: 'step-a', edge: .022, chip: .03, crooked: .01, n: 4 }) },
  { name: 'door-step-b', of: 'stone', S: plank([3.2, .1, .5], [4.18, .1, .47], .25, 1.36, [0, 0, 1], { seed: 'step-b', edge: .022, chip: .03, crooked: .01, n: 4 }) },
  { name: 'door-step-two', of: 'stone', S: plank([2.42, .3, .45], [3.94, .3, .44], .2, .76, [0, 0, 1], { seed: 'step-two', edge: .022, chip: .03, crooked: .008, n: 6, bow: t => [0, .022 * (2 * t - 1) ** 2, 0] }) },
]
