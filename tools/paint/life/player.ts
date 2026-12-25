// Paints our two players' sheets: plain paint without any light in it. One is red with a yellow scarf, the other one blue with a mint scarf, so nobody ever mixes them up. Run from dev/life.html, window.sheet('match').
import type { V2 } from '../../../src/world/life/flesh'
import { GLASS_STEP, HIGH, PLACE, unrolled, WIDE } from '../../../src/world/life/player/paper'
import type { Who } from '../../../src/world/life/player/shape'
import { Easel, underLamp } from './easel'
import { eye, herFace, mouth, paintFace, type FaceDrawing } from './face'

// every colour as it looks in the light of a lamp
const SEEN = {
  cloak: '#dd4a34', cloakPale: '#f0714a', cloakDeep: '#a92f30', cloakDark: '#7d2030', coat: '#46518a', coatPale: '#6a76ad', coatDeep: '#2c3364', legs: '#46518a', legsPale: '#6a76ad', legsDeep: '#2c3364', wood: '#a8683a', woodPale: '#cf9152', woodDeep: '#6d3d28', boot: '#8d5636', bootPale: '#b97a48', bootDeep: '#573226', sole: '#3c2a2c',
  skin: '#f3ba8c', skinPale: '#fcd2a4', skinRed: '#e2866a', skinDeep: '#c4775c', hair: '#4b2f34', hairPale: '#74463c', curl: '#a06a58', white: '#fff4de', brass: '#f0b444', iron: '#5b6480', ironPale: '#97a2bd', ironDeep: '#39405c', mouth: '#7a2230', tongue: '#e0705f', tooth: '#fff2da', glow: '#ffe08a', glowDeep: '#f7a53a', fire: '#ff9d2e', fireIn: '#ffd75e', fireCore: '#fffbe6', fading: '#a4602c', faded: '#5a3440', dusk: '#2b2f52', duskPale: '#4b5482',
}
/** What's different: scarf, cuffs and lining. The Drop has a blue cloak over a coat like wheat, plum trousers, a warm brown skin and black curls.
 *  Her blue stays far away from the blue of the night: it's lighter, and goes towards green where the lamp hits it and towards violet in its folds */
const OWN: Record<Who, { own: string; pale: string; deep: string } & Partial<typeof SEEN>> = {
  match: { own: '#f3bb3c', pale: '#ffdc7c', deep: '#c47f22' },
  drop: { own: '#8fe3c4', pale: '#cdf8e2', deep: '#4a9c92', cloak: '#3b8cd6', cloakPale: '#72bdec', cloakDeep: '#2a5cb0', cloakDark: '#22397a', coat: '#dcb478', coatPale: '#f2d6a2', coatDeep: '#a87a48', legs: '#7d4c66', legsPale: '#a2708a', legsDeep: '#50304a', skin: '#b97a50', skinPale: '#d69a69', skinRed: '#c0604a', skinDeep: '#87492f', hair: '#2a1b22', hairPale: '#5f3f49', mouth: '#5f1722', tongue: '#c85a50' },
}
type Paint = Record<keyof typeof SEEN | 'own' | 'pale' | 'deep', string>

export function playerSheet(who: Who): Easel {
  const e = new Easel(WIDE, HIGH), c = Object.fromEntries(Object.entries({ ...SEEN, ...OWN[who] }).map(([k, v]) => [k, underLamp(v)])) as Paint
  e.on(PLACE.hood, c.cloak, () => hood(e, c)); e.on(PLACE.cape, c.cloak, () => cape(e, c, who)); e.on(PLACE.lining, c.own, () => lining(e, c)); e.on(PLACE.torso, c.coat, () => torso(e, c)); e.on(PLACE.leg, c.legs, () => leg(e, c)); e.on(PLACE.boot, c.boot, () => boot(e, c))
  e.on(PLACE.sleeve, c.coat, () => sleeve(e, c)); e.on(PLACE.hand, c.skin, () => hand(e, c)); e.on(PLACE.scarf, c.own, () => scarf(e, c)); e.on(PLACE.end, c.own, () => end(e, c)); e.on(PLACE.hair, c.hair, () => curls(e, c)); e.on(PLACE.pole, c.wood, () => pole(e, c)); e.on(PLACE.iron, c.iron, () => iron(e, c)); for (let i = 0; i < 4; i++) e.on({ ...PLACE.glass, at: [PLACE.glass.at[0] + i * GLASS_STEP, PLACE.glass.at[1]] }, c.glow, () => glass(e, c, i))
  paintFace(e, PLACE.face.at, c.skin, (who === 'match' ? herFace : dropFace)(c), { middle: 1.072 }); return e
}
const box = (x0: number, y0: number, x1: number, y1: number): V2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]

function hood(e: Easel, c: Paint): void {
  const at = unrolled('hood'), pi = Math.PI, l = (...p: V2[]): V2[] => p.map(([a, y]) => at(a, y))
  e.area(l([-1.1, 0.02], [1.1, 0.02], [0.9, 0.3], [0.5, 0.45], [-0.5, 0.45], [-0.9, 0.3]), c.cloakPale, { alpha: 0.6, blur: 0.25 }); e.area(l([-pi, -0.02], [-2, -0.02], [-1.9, 0.2], [-2.2, 0.4], [-pi, 0.5]), c.cloakDeep, { alpha: 0.75, blur: 0.3 }); e.area(l([pi, -0.02], [2, -0.02], [1.9, 0.2], [2.2, 0.4], [pi, 0.5]), c.cloakDeep, { alpha: 0.75, blur: 0.3 })
  e.area(l([-pi, 0.5], [pi, 0.5], [pi, 0.8], [-pi, 0.8]), c.cloakDeep, { alpha: 0.5, blur: 0.3, round: false })
  // folds run from the point down to the sides of the face
  for (const [a, y0, b, y1, w] of [[-1.5, 0.07, -0.8, 0.5, 0.17], [-0.75, 0.12, -0.25, 0.44, 0.1], [0.5, 0.09, 0.3, 0.42, 0.13], [1.35, 0.06, 0.75, 0.52, 0.2], [2.2, 0.12, 1.5, 0.45, 0.16], [-2.3, 0.1, -1.6, 0.42, 0.14]] as const) e.stroke(l([a, y0], [(a + b) / 2 + 0.12, (y0 + y1) / 2], [b, y1]), c.cloakDeep, { wide: [0, w, w * 0.8, 0] })
  e.stroke(l([-1.25, 0.3], [-0.6, 0.4], [-0.2, 0.52]), 'ink', { wide: [0, 0.07, 0] }); e.stroke(l([1.75, 0.16], [1.35, 0.32], [1.0, 0.44]), 'ink', { wide: [0, 0.08, 0] }); e.stroke(l([0.95, 0.36], [0.5, 0.43], [0.1, 0.44]), 'ink', { wide: [0, 0.06, 0] })
  // a wide hem round the face, worn pale at its edge, with a row of stitches
  e.area(l([-pi, -0.02], [pi, -0.02], [pi, 0.034], [-pi, 0.034]), c.cloakPale, { round: false }); e.stroke(l([-pi, 0.037], [-1.5, 0.035], [0, 0.038], [1.5, 0.035], [pi, 0.037]), c.cloakDark, { wide: [0.05, 0.05] }); for (let a = -3; a < 3.1; a += 0.31) e.stroke(l([a, 0.052], [a + 0.15, 0.052]), c.cloakDark, { wide: [0.03, 0.03], seed: Math.round(a * 10) + 40 })
  e.area(l([-pi, -0.017], [pi, -0.017], [pi, -0.12], [-pi, -0.12]), 'ink', { round: false }) // no light gets in here, so the face has a dark frame of its own
}

function cape(e: Easel, c: Paint, who: Who): void {
  const hem = who === 'match' ? 0.478 : 0.825, l = (...p: V2[]): V2[] => p.map(([x, y]) => [x, -y * 1.5]), k = hem / 0.48
  e.area(l([-1.05, 0], [1.05, 0], [1.05, 0.13 * k], [0.4, 0.2 * k], [-0.3, 0.17 * k], [-1.05, 0.2 * k]), c.cloakPale, { alpha: 0.5, blur: 0.05 }); e.area(l([-1.05, hem], [1.05, hem], [1.05, hem * 0.7], [0.5, hem * 0.78], [-0.2, hem * 0.72], [-1.05, hem * 0.8]), c.cloakDeep, { alpha: 0.55, blur: 0.06 })
  // folds hang from the shoulders, thick below, and no two alike
  for (const [x, y0, x1, y1, w] of [[-0.86, 0.13, -0.9, 0.46, 0.075], [-0.62, 0.2, -0.6, 0.47, 0.05], [-0.4, 0.11, -0.44, 0.48, 0.09], [-0.13, 0.16, -0.1, 0.45, 0.055], [0.1, 0.1, 0.13, 0.48, 0.095], [0.36, 0.2, 0.33, 0.46, 0.05], [0.55, 0.12, 0.6, 0.48, 0.085], [0.82, 0.15, 0.86, 0.47, 0.06]] as const) e.stroke(l([x, y0 * k], [(x + x1) / 2 + 0.012, ((y0 + y1) / 2) * k], [x1, y1 * k]), c.cloakDeep, { wide: [0, w * 0.6, w] })
  for (const [x, y0, x1, y1, w] of [[-0.72, 0.17, -0.73, 0.43, 0.02], [-0.27, 0.13, -0.29, 0.4, 0.024], [0.23, 0.15, 0.24, 0.45, 0.02], [0.7, 0.14, 0.73, 0.39, 0.024]] as const) e.stroke(l([x, y0 * k], [(x + x1) / 2 - 0.008, ((y0 + y1) / 2) * k], [x1, y1 * k]), 'ink', { wide: [0, w, w * 0.7, 0] })
  // the seam over the shoulders, a mended tear, and an edge that has seen a hundred doors
  e.stroke(l([-1.05, 0.1], [-0.5, 0.108], [0, 0.1], [0.5, 0.11], [1.05, 0.1]), c.cloakDark, { wide: [0.012, 0.012] }); e.stroke(l([-1.05, hem - 0.02], [-0.5, hem - 0.012], [0, hem - 0.022], [0.5, hem - 0.014], [1.05, hem - 0.02]), c.cloakPale, { wide: [0.05, 0.034, 0.056, 0.04, 0.05] }); e.stroke(l([-1.05, hem - 0.045], [-0.4, hem - 0.04], [0.3, hem - 0.047], [1.05, hem - 0.043]), c.cloakDark, { wide: [0.009, 0.009] })
  for (const s of [-1, 1]) e.stroke(l([s, 0.02], [s * 0.985, hem / 2], [s, hem]), c.cloakPale, { wide: [0.05, 0.04, 0.05] })
  if (who === 'drop') { e.area(l([-0.56, 0.56], [-0.42, 0.55], [-0.41, 0.66], [-0.55, 0.67]), c.cloakDark, { round: false }); e.area(l([-0.545, 0.57], [-0.43, 0.561], [-0.422, 0.65], [-0.538, 0.66]), c.own, { round: false }); for (const [x, y] of [[-0.52, 0.565], [-0.47, 0.562], [-0.43, 0.6], [-0.545, 0.615], [-0.5, 0.655], [-0.45, 0.65]] as const) e.stroke(l([x - 0.012, y - 0.008], [x + 0.012, y + 0.008]), c.cloakDark, { wide: [0.01, 0.01] }) }
}
function lining(e: Easel, c: Paint): void {
  e.area([[-1.05, 0.02], [1.05, 0.02], [1.05, -0.3], [-1.05, -0.3]], c.deep, { alpha: 0.95, blur: 0.12, round: false }); for (const [x, w] of [[-0.8, 0.07], [-0.45, 0.05], [-0.2, 0.08], [0.15, 0.06], [0.42, 0.08], [0.78, 0.05]] as const) e.stroke([[x, -0.2], [x + 0.02, -0.6], [x, -1.25]], c.deep, { wide: [w * 0.4, w, w * 1.2] })
  e.area([[-1.05, 0.02], [1.05, 0.02], [1.05, -0.1], [-1.05, -0.1]], 'ink', { alpha: 0.85, blur: 0.04, round: false })
}
function torso(e: Easel, c: Paint): void {
  const at = unrolled('torso'), l = (...p: V2[]): V2[] => p.map(([a, y]) => at(a, y)), pi = Math.PI
  e.area(l([-pi, 0.95], [pi, 0.95], [pi, 0.8], [-pi, 0.8]), c.coatDeep, { round: false }); e.area(l([-1, 0.79], [0.9, 0.79], [0.7, 0.62], [-0.8, 0.6]), c.coatPale, { alpha: 0.5, blur: 0.2 }); e.area(l([-pi, 0.49], [pi, 0.49], [pi, 0.4], [-pi, 0.4]), c.coatDeep, { round: false })
  e.stroke(l([0.12, 0.82], [0.1, 0.7], [0.14, 0.56]), c.coatDeep, { wide: [0.07, 0.06, 0.07] }); for (const y of [0.76, 0.685, 0.61]) { e.spot(at(-0.14, y), [0.12, 0.12], c.woodDeep); e.spot(at(-0.16, y + 0.004), [0.085, 0.085], c.brass) }
  e.area(l([-pi, 0.548], [pi, 0.548], [pi, 0.502], [-pi, 0.502]), c.boot, { round: false }); e.stroke(l([-pi, 0.548], [pi, 0.548]), c.bootDeep, { wide: [0.06, 0.06] }); e.stroke(l([-pi, 0.502], [pi, 0.502]), c.bootDeep, { wide: [0.07, 0.07] }); e.area(l([-0.3, 0.558], [0.3, 0.558], [0.3, 0.492], [-0.3, 0.492]), c.woodDeep, { round: false }); e.area(l([-0.24, 0.55], [0.24, 0.55], [0.24, 0.5], [-0.24, 0.5]), c.brass, { round: false }); e.area(l([-0.1, 0.537], [0.12, 0.537], [0.12, 0.513], [-0.1, 0.513]), c.bootDeep, { round: false })
  for (const [a, b, y, z, w] of [[1.2, 1.35, 0.74, 0.58, 0.09], [-1.3, -1.45, 0.72, 0.57, 0.11], [2.2, 2.1, 0.76, 0.6, 0.12]] as const) e.stroke(l([a, y], [b, z]), c.coatDeep, { wide: [0, w, 0] })
}
function leg(e: Easel, c: Paint): void {
  const at = unrolled('leg'), l = (...p: V2[]): V2[] => p.map(([a, y]) => at(a, y)), pi = Math.PI
  e.area(l([-0.9, 0.55], [0.9, 0.55], [0.7, 0.25], [-0.7, 0.25]), c.legsPale, { alpha: 0.45, blur: 0.25 }); e.area(l([-pi, 0.58], [-2, 0.58], [-2, 0.16], [-pi, 0.16]), c.legsDeep, { alpha: 0.8, blur: 0.2, round: false }); e.area(l([pi, 0.58], [2, 0.58], [2, 0.16], [pi, 0.16]), c.legsDeep, { alpha: 0.8, blur: 0.2, round: false }); e.area(l([-pi, 0.22], [pi, 0.22], [pi, 0.12], [-pi, 0.12]), c.legsDeep, { alpha: 0.8, blur: 0.15, round: false })
  // a patch on the knee and two folds behind it
  e.area(l([-0.75, 0.35], [0.65, 0.355], [0.7, 0.275], [-0.7, 0.27]), c.legsDeep, { round: false }); e.area(l([-0.62, 0.342], [0.54, 0.347], [0.58, 0.284], [-0.58, 0.28]), c.deep, { round: false }); for (const [a, y] of [[-0.62, 0.32], [0.55, 0.325], [-0.1, 0.35], [0.1, 0.277], [-0.62, 0.295], [0.57, 0.3]] as const) e.stroke(l([a - 0.1, y], [a + 0.1, y]), c.legsDeep, { wide: [0.09, 0.09] })
  for (const [a, y, b, z] of [[1.6, 0.32, 2.7, 0.33], [1.7, 0.29, 2.8, 0.275], [-1.6, 0.31, -2.7, 0.325]] as const) e.stroke(l([a, y], [(a + b) / 2, (y + z) / 2 - 0.008], [b, z]), 'ink', { wide: [0, 0.12, 0] })
}
function boot(e: Easel, c: Paint): void {
  e.area([[-0.1, 0.24], [0.09, 0.24], [0.08, 0.13], [0.0, 0.1], [-0.1, 0.12]], c.bootPale, { alpha: 0.5, blur: 0.02 }); e.area([[-0.1, 0.24], [-0.045, 0.24], [-0.05, 0.1], [-0.1, 0.03]], c.bootDeep, { alpha: 0.7, blur: 0.015 })
  e.area([[0.105, 0.12], [0.15, 0.115], [0.2, 0.09], [0.2, 0.02], [0.1, 0.02], [0.092, 0.07]], c.bootPale); e.stroke([[0.1, 0.12], [0.09, 0.075], [0.102, 0.022]], c.bootDeep, { wide: [0.009, 0.009] }) // the toe cap, scuffed pale
  e.area(box(-0.11, 0.2, 0.1, 0.24), c.bootDeep); e.area(box(-0.11, 0.206, 0.1, 0.24), c.own); for (const y of [0.172, 0.142]) { e.stroke([[-0.1, y + 0.01], [0, y], [0.08, y + 0.012]], c.bootDeep, { wide: [0.022, 0.022] }); e.stroke([[-0.1, y + 0.013], [0, y + 0.004], [0.08, y + 0.016]], c.woodPale, { wide: [0.007, 0.007] }); e.spot([0.03, y + 0.005], [0.011, 0.012], c.brass) }
  e.area([[-0.11, 0.026], [0.2, 0.026], [0.2, -0.02], [-0.11, -0.02]], c.sole, { round: false }); e.stroke([[-0.1, 0.029], [0.05, 0.027], [0.19, 0.031]], 'ink', { wide: [0.008, 0.008] }); e.stroke([[-0.02, 0.1], [0.03, 0.085], [0.06, 0.06]], c.bootDeep, { wide: [0, 0.01, 0] })
}
function sleeve(e: Easel, c: Paint): void {
  const at = unrolled('sleeve'), l = (...p: V2[]): V2[] => p.map(([a, y]) => at(a, y)), pi = Math.PI
  e.area(l([-1, 0.82], [1, 0.82], [0.8, 0.6], [-0.8, 0.6]), c.coatPale, { alpha: 0.5, blur: 0.3 }); for (const [a, y, b, z] of [[-2.6, 0.665, -1.3, 0.65], [1.2, 0.675, 2.6, 0.655], [1.4, 0.64, 2.5, 0.63], [-1.5, 0.7, -2.6, 0.72]] as const) e.stroke(l([a, y], [b, z]), c.coatDeep, { wide: [0, 0.22, 0] })
  e.area(l([-pi, 0.566], [pi, 0.566], [pi, 0.49], [-pi, 0.49]), c.own, { round: false }); e.area(l([-pi, 0.525], [pi, 0.525], [pi, 0.49], [-pi, 0.49]), c.pale, { round: false }); e.stroke(l([-pi, 0.568], [pi, 0.568]), c.coatDeep, { wide: [0.13, 0.13] })
}
/** Both hands wear the same skin: the palm in the upper half, the three fingers and the thumb below it, all unrolled with the back in the middle. Measured in dots of the sheet from the corner of its place */
function hand(e: Easel, c: Paint): void {
  const k = PLACE.hand.k, at = (x: number, y: number): V2 => [PLACE.hand.from[0] + x / k, PLACE.hand.from[1] - y / k], l = (...p: V2[]): V2[] => p.map(([x, y]) => at(x, y))
  e.area(l([0, 0], [152, 0], [152, 9], [0, 9]), c.skinDeep, { alpha: 0.55, blur: 0.12, round: false }); for (const x of [58, 75, 92]) e.spot(at(x, 33), [0.26, 0.2], c.skinRed, { alpha: 0.6, blur: 0.12 }) // warm knuckles
  for (const x of [66, 84]) e.stroke(l([x, 34], [x, 41], [x, 47]), c.skinDeep, { wide: [0, 0.07, 0.1] }); e.stroke(l([10, 22], [22, 18], [30, 26]), c.skinDeep, { wide: [0, 0.07, 0] }); e.stroke(l([124, 30], [136, 24], [146, 28]), c.skinDeep, { wide: [0, 0.07, 0] }) // two lines in the palm
  for (let i = 0; i < 4; i++) { const x = 2 + i * 37, m = x + 17
    e.area(l([x, 76], [x + 34, 76], [x + 34, 90], [x, 90]), c.skinRed, { alpha: 0.5, blur: 0.14, round: false }); for (const y of i < 3 ? [66, 77] : [64, 76]) e.stroke(l([m - 6, y], [m, y + 1], [m + 6, y]), c.skinDeep, { wide: [0, 0.07, 0] }) // the joints
    e.spot(at(m, 82.5), [0.15, 0.17], c.skinDeep, { alpha: 0.7 }); e.spot(at(m, 82.8), [0.115, 0.14], c.skinPale); for (const q of [x + 6.5, x + 27.5]) e.stroke(l([q, 47], [q, 64], [q, 82]), c.skinDeep, { wide: [0.05, 0.075, 0] }) } // a nail, and the shade between two fingers
}
function scarf(e: Easel, c: Paint): void { // thick knitting: it lies in slanting rolls
  for (let i = 0; i < 13; i++) { const x = -Math.PI + i * 0.49; e.stroke([[x, 3.5], [x + 0.18, 5], [x + 0.3, 6.4]], c.deep, { wide: [0.1, 0.13, 0.1], seed: i + 3 }); e.stroke([[x + 0.22, 3.5], [x + 0.4, 5], [x + 0.52, 6.4]], c.pale, { wide: [0.1, 0.16, 0.1], seed: i + 40 }) }
}
function end(e: Easel, c: Paint): void {
  for (const [x, w, col] of [[0.18, 0.05, c.deep], [0.34, 0.04, c.pale], [0.52, 0.055, c.deep], [0.68, 0.04, c.pale], [0.82, 0.05, c.deep]] as const) e.stroke([[x, 1.02], [x + 0.01, 0.75]], col, { wide: [w, w] }); for (let i = 0; i < 6; i++) e.stroke([[0.9, 0.98 - i * 0.042], [1.02, 0.98 - i * 0.042]], c.deep, { wide: [0.012, 0.016] })
}
/** Locks of curly hair: every one is a round bundle that winds, dark where one turn lies on the next, with a light on its belly that is never one solid patch */
function curls(e: Easel, c: Paint): void {
  const turn = 0.28, down = (a: number, y: number): V2 => [a, -(y + (a / (Math.PI * 2)) * turn * 2)] // two turns lower once round, so it meets itself at the back
  for (let i = -1; i < 11; i++) { const y = i * turn, r = (i * 7) % 5
    e.stroke([-Math.PI, -1.6, 0, 1.6, Math.PI].map(a => down(a, y)), 'ink', { wide: [0.05, 0.075, 0.05, 0.08, 0.05], seed: i + 5 })
    e.stroke([-1.5 + r * 0.12, -0.7, 0.1, 0.9 + r * 0.1].map(a => down(a, y + 0.13)), c.hairPale, { wide: [0, 0.085, 0.075, 0], seed: i + 30 })
    if (i % 3) e.stroke([-0.75 + r * 0.1, -0.35, 0.12 + r * 0.05].map(a => down(a, y + 0.115)), c.curl, { wide: [0, 0.04, 0], seed: i + 60 }) }
}
function pole(e: Easel, c: Paint): void {
  e.stroke([[0, -0.02], [0.8, -0.03], [1.5, -0.022]], c.woodPale, { wide: [0.02, 0.026, 0.02] }); e.stroke([[0, -0.085], [0.7, -0.08], [1.5, -0.088]], c.woodDeep, { wide: [0.03, 0.036, 0.03] }); for (const [a, b, y] of [[0.1, 0.35, -0.05], [0.72, 1.05, -0.055], [1.1, 1.36, -0.045]] as const) e.stroke([[a, y], [(a + b) / 2, y - 0.006], [b, y]], 'ink', { wide: [0, 0.007, 0] })
  e.area(box(0.42, 0, 0.66, -0.13), c.own); for (let x = 0.43; x < 0.66; x += 0.028) e.stroke([[x, 0.01], [x + 0.012, -0.13]], c.deep, { wide: [0.007, 0.007] }); e.area(box(1.41, 0, 1.56, -0.13), c.iron); e.stroke([[1.42, -0.02], [1.54, -0.02]], c.ironPale, { wide: [0.02, 0.02] })
}

function iron(e: Easel, c: Paint): void {
  const at = unrolled('iron'), l = (...p: V2[]): V2[] => p.map(([a, y]) => at(a, y)), pi = Math.PI
  e.area(l([-1.5, -0.1], [1.2, -0.1], [1.6, -0.18], [-1.8, -0.18]), c.ironPale, { alpha: 0.65, blur: 0.12 }); e.area(l([-pi, -0.186], [pi, -0.186], [pi, -0.23], [-pi, -0.23]), c.ironDeep, { round: false }); e.area(l([-pi, -0.57], [pi, -0.57], [pi, -0.67], [-pi, -0.67]), c.ironDeep, { alpha: 0.8, blur: 0.08, round: false })
  for (const a of [-2.6, -1.75, -0.9, 0.1, 0.95, 1.9, 2.7]) e.stroke(l([a, -0.095], [a + 0.04, -0.14], [a, -0.176]), c.ironDeep, { wide: [0.03, 0.06, 0.09] }); for (const a of [-1.35, -0.4, 0.55, 1.4]) e.spot(at(a, -0.187), [0.09, 0.09], c.brass)
  e.stroke(l([-1.4, -0.54], [0, -0.538], [1.2, -0.541]), c.ironPale, { wide: [0, 0.09, 0] }); e.stroke(l([-0.9, -0.122], [-0.2, -0.114], [0.4, -0.12]), c.white, { wide: [0, 0.07, 0], alpha: 0.8 }); e.stroke(l([-1.1, -0.181], [-0.1, -0.179], [0.8, -0.182]), c.white, { wide: [0, 0.06, 0], alpha: 0.7 })
}
/** The glass, empty. Whoever burns in it is alive and isn't painted here (src/world/life/flame-glim.ts). Four times: the flame is in, it's just gone or just coming, hardly any light is left, and dark: there's only one flame, and while it's out nothing in here burns or glows (Mo, 33). */
function glass(e: Easel, c: Paint, how: number): void {
  const at = unrolled('glass'), l = (...p: V2[]): V2[] => p.map(([a, y]) => at(a, y)), lit = [1, 0.6, 0.24, 0][how]!
  e.area(l([-1.7, -0.19], [1.7, -0.19], [1.7, -0.25], [-1.7, -0.25]), c.glowDeep, { alpha: 0.8, blur: 0.2, round: false }); for (const s of [-1, 1]) e.area(l([s * 1.75, -0.18], [s * 1.2, -0.18], [s * 1.12, -0.36], [s * 1.2, -0.55], [s * 1.75, -0.55]), c.glowDeep, { alpha: 0.75, blur: 0.18, round: false })
  e.spot(at(0, -0.4), [0.8, 0.95], c.fireCore, { alpha: 0.7, blur: 0.25 })
  if (how) { e.area(l([-1.75, -0.18], [1.75, -0.18], [1.75, -0.56], [-1.75, -0.56]), [c.dusk, c.fading, c.faded, c.dusk][how]!, { alpha: [0, 0.66, 0.9, 0.97][how]!, round: false }); if (how < 3) e.spot(at(0, -0.525), [0.62, 0.42], c.glowDeep, { alpha: 0.34 + 0.3 * lit, blur: 0.24 }); // light goes the way it does in a cooling iron: gold, brown, a dark plum, night
    e.dry(l([0.5, -0.21], [0.62, -0.36], [0.56, -0.53]), 0.3, c.duskPale, { alpha: 0.5 * (1 - lit), hairs: 5, seed: 7 }) }
  // the bars of the cage, bent by hand
  for (const [a, b] of [[-0.98, -0.92], [1.0, 0.94]] as const) { e.stroke(l([a, -0.19], [a * 1.05, -0.36], [b, -0.545]), c.ironDeep, { wide: [0.12, 0.11, 0.12] }); e.stroke(l([a - 0.02, -0.22], [a * 1.05 - 0.02, -0.36], [b - 0.02, -0.5]), c.ironPale, { wide: [0, 0.035, 0] }) }
  e.stroke(l([-0.72, -0.24], [-0.78, -0.3], [-0.76, -0.37]), c.white, { wide: [0, 0.07, 0], alpha: 0.45 + 0.55 * lit })
}

/** The Drop: round cheeks, big brown eyes with long lashes, a small calm smile with a dimple, and black curls that push out from under the hood. The Match's face is herFace in face.ts */
const dropFace = (c: Paint): FaceDrawing => (e, how) => {
  e.area([[-0.12, 1.2], [0.12, 1.2], [0.1, 1.08], [-0.1, 1.08]], c.skinPale, { alpha: 0.55, blur: 0.03 }); for (const s of [-1, 1]) e.spot([s * 0.1, 1.012], [0.036, 0.026], c.skinRed, { alpha: 0.7, blur: 0.009 }); e.area([[-0.13, 0.965], [0, 0.945], [0.13, 0.965], [0.1, 0.87], [-0.1, 0.87]], c.skinDeep, { alpha: 0.6, blur: 0.012 })
  const open = how.eyes !== 'none' && how.eyes !== 'shut' && how.eyes !== 'glad' && how.eyes !== 'tight' && how.eyes !== 'half'
  for (const s of [-1, 1]) { eye(e, c, { at: [s * 0.063, 1.08], r: [0.0305, 0.0375], pupil: 0.62, iris: '#8d5426', lash: 0.012 }, how.eyes); if (open) for (const [x, y, u, v] of [[0.094, 1.1, 0.108, 1.112], [0.097, 1.086, 0.11, 1.092]] as const) e.stroke([[s * x, y], [s * u, v]], 'ink', { wide: [0.0075, 0.002] }) }
  const b = how.brows, lift = b === 'up' ? 0.02 : b === 'glad' ? 0.01 : b === 'down' ? -0.007 : 0, inner = b === 'down' ? -0.012 : b === 'worried' ? 0.018 : 0, outer = b === 'worried' ? -0.01 : 0
  for (const s of [-1, 1]) e.stroke([[s * 0.026, 1.143 + lift + inner], [s * 0.062, 1.156 + lift + outer * 0.3], [s * 0.101, 1.144 + lift + outer]], c.hair, { wide: [0.012, 0.0165, 0.005] })
  if (how.mouth !== 'rest') mouth(e, c, [0, 0.982], how.mouth, { s: 0.86 })
  else { e.stroke([[-0.032, 0.989], [-0.012, 0.976], [0.012, 0.976], [0.034, 0.991]], 'ink', { wide: [0.004, 0.0095, 0.0095, 0.004] }); e.stroke([[0.041, 0.996], [0.045, 0.988], [0.041, 0.981]], c.skinDeep, { wide: [0.002, 0.006, 0.002] }); e.stroke([[-0.012, 0.963], [0, 0.96], [0.012, 0.963]], c.skinDeep, { wide: [0, 0.006, 0] }) }
  // where the forehead goes over into her locks, which are round ones of their own (player/shape.ts)
  e.area([[-0.18, 1.27], [0.18, 1.27], [0.165, 1.17], [0.13, 1.2], [0.06, 1.214], [0, 1.206], [-0.06, 1.214], [-0.13, 1.2], [-0.165, 1.17]], c.hair)
  for (const [x, y, r] of [[-0.142, 1.176, 0.026], [-0.104, 1.2, 0.026], [-0.06, 1.209, 0.024], [0.066, 1.208, 0.026], [0.108, 1.197, 0.025], [0.144, 1.172, 0.026], [0.015, 1.204, 0.028], [-0.022, 1.213, 0.022]] as const) { e.spot([x, y], [r, r], c.hair); e.stroke([[x - r * 0.55, y + r * 0.1], [x - r * 0.15, y + r * 0.6], [x + r * 0.5, y + r * 0.35]], c.hairPale, { wide: [0, 0.006, 0] }) }
  e.stroke(Array.from({ length: 25 }, (_, i): V2 => { const a = (i / 24) * Math.PI * 2; return [Math.sin(a) * 0.175, 1.075 + Math.cos(a) * 0.187] }), 'ink', { wide: [0.05, 0.043, 0.05, 0.043, 0.05] }) // the shade of the hood lies round the face
}
