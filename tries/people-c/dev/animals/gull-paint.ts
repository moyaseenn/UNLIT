// The gull's painted sheet. Plain paint, seen from the side: with the lamps off it already looks finished.
// Body, wing, beak, foot and tail lie beside each other; the face is there five times, once for every way the eye can be. The eye is painted on the head: it can't come off.
import { type DataTexture, Vector4 } from 'three'
import { mix, type V2 } from './body'
import { Easel, onSheet, round, underLamp, type Place } from './easel'
import { TIPS, WING, type Layer, type Paper } from './gull-shape'
import { FINGERS, wingLine, type WingPaper } from './gull-wing'

const WIDE = 1280, HIGH = 1184
const PLACE: Record<Parameters<Paper>[0], Place> = {
  body: { at: [0, 0], from: [-0.74, 1.46], k: 400, size: [1.46, 1.16] }, beak: { at: [604, 0], from: [0.53, 1.36], k: 540, size: [0.41, 0.2] }, foot: { at: [604, 172], from: [-0.06, 0.26], k: 480, size: [0.48, 0.52] }, tail: { at: [838, 236], from: [-0.97, 0.24], k: 480, size: [0.6, 0.48] },
  cover: { at: [0, 484], from: [-0.51, 1.12], k: 480, size: [0.945, 0.54] }, arm: { at: [457, 484], from: [-0.8, 1.05], k: 460, size: [0.94, 0.55] }, hand: { at: [893, 484], from: [-1.12, 0.93], k: 430, size: [0.86, 0.4] },
}
/** the open wing from above and from below: out from the shoulder to the right, forward up */
const OPEN: [Place, Place] = [0, 640].map(x => ({ at: [x, 748], from: [-0.06, 0.13], k: 304, size: [2.08, 0.83] })) as [Place, Place]
/** the piece of the body that the face covers: left, top, wide, high */
const FACE = [0.3, 1.46, 0.42, 0.34] as const, FACES: V2 = [0, 1006], FACE_K = 500
export const gullPaper: Paper = (part, x, y) => { const [u, v] = onSheet(PLACE[part], x, y); return [u / WIDE, v / HIGH] }
export const wingPaper: WingPaper = (out, forward, below) => { const [u, v] = onSheet(OPEN[below ? 1 : 0], out, forward); return [u / WIDE, v / HIGH] }
/** The faces, in the order they lie on the sheet. film: the pale skin a bird blinks with, it slides across from the beak's side and the eye stays round. doze: the lower lid comes up, only when he's sleepy */
export const EYE = { open: 0, film: 1, filmed: 2, doze: 3, shut: 4, wide: 5 }

// Every colour the bird has, as it looks in the light of a lamp. Whites are bone, darks are never gray: they lean to violet or brown
const SEEN = { white: '#f6e9d0', pale: '#fffaea', rose: '#dcc0b2', shade: '#b89a92', deep: '#7d6069', gray: '#8f93b3', grayPale: '#bdc3da', grayDeep: '#62668c', tip: '#2b2738', orange: '#f59a32', orangePale: '#ffd077', orangeDeep: '#bb5a22', spot: '#c23c18', iris: '#ffd25e', irisPale: '#fff0a4', lid: '#d9b3a6', lidPale: '#f4d3c4', film: '#cfd6e2', glint: '#fffdf4', shine: '#fff0c0', leg: '#ee9f84', legPale: '#ffcbb2', legDeep: '#ad5848' }
const C = Object.fromEntries(Object.entries(SEEN).map(([k, v]) => [k, underLamp(v)])) as typeof SEEN

/** the side of the body, drawn a second time for when the wing is up: without the shadow of the wing */
const SIDE = [-0.72, 1.08, 1.18, 0.72] as const, SIDES: V2 = [924, 0], SIDE_K = 300

export function gullSheet(): { texture: DataTexture; again: [Vector4, Vector4][] } {
  const e = new Easel(WIDE, HIGH)
  e.on(PLACE.body, C.white, () => plumage(e, true)); e.on({ at: SIDES, from: [SIDE[0], SIDE[1]], k: SIDE_K, size: [SIDE[2], SIDE[3]] }, C.white, () => plumage(e, false)); e.on(PLACE.hand, C.tip, () => hand(e)); e.on(PLACE.arm, C.grayDeep, () => arm(e)); e.on(PLACE.cover, C.gray, () => cover(e)); e.on(PLACE.beak, C.orange, () => beak(e)); e.on(PLACE.foot, C.leg, () => foot(e)); e.on(OPEN[0], C.gray, () => open(e, false)); e.on(OPEN[1], C.white, () => open(e, true)); e.on(PLACE.tail, C.white, () => tail(e))
  Object.values(EYE).forEach(i => e.on({ at: [FACES[0] + i * FACE[2] * FACE_K, FACES[1]], from: [FACE[0], FACE[1]], k: FACE_K, size: [FACE[2], FACE[3]] }, C.white, () => { plumage(e, true); eye(e, i) }))
  const again = ([l, t, w, h]: readonly [number, number, number, number], at: V2, k: number): [Vector4, Vector4] => { const rim = 2 / k, a = gullPaper('body', l + rim, t - rim), b = gullPaper('body', l + w - rim, t - h + rim); return [new Vector4(...a, ...b), new Vector4((at[0] + 2) / WIDE, (at[1] + 2) / HIGH, (w * k - 4) / WIDE, (h * k - 4) / HIGH)] } // what is swapped is two dots smaller than what is painted, or its edge would show
  return { texture: e.texture(), again: [again(FACE, FACES, FACE_K), again(SIDE, SIDES, SIDE_K)] }
}

/** The white of head, breast and belly. folded: with the shadow of the wing on it */
function plumage(e: Easel, folded: boolean): void {
  // big soft tones: light on crown, cheek and breast, violet where it goes round, dark where wing and tail lie on it
  e.area([[-0.72, 0.66], [-0.35, 0.5], [0.1, 0.41], [0.45, 0.53], [0.66, 0.8], [0.74, 0.32], [0.2, 0.25], [-0.72, 0.32]], C.rose, { alpha: 0.5, blur: 0.04 }); e.area([[-0.72, 0.62], [-0.3, 0.44], [0.15, 0.375], [0.44, 0.46], [0.52, 0.31], [-0.72, 0.3]], C.shade, { alpha: 0.45, blur: 0.03 })
  e.spot([0.52, 0.9], [0.1, 0.2], C.pale, { alpha: 0.9, blur: 0.045, turn: 8 }); e.spot([0.48, 1.385], [0.15, 0.035], C.pale, { alpha: 0.9, blur: 0.02, turn: -6 }); e.spot([0.5, 1.19], [0.07, 0.035], C.pale, { alpha: 0.7, blur: 0.02 })
  e.area([[0.2, 1.2], [0.27, 1.27], [0.31, 1.2], [0.37, 1.1], [0.35, 1.0], [0.2, 1.02]], C.rose, { alpha: 0.75, blur: 0.03 }) // the back of the neck
  // the gray of the back goes on between the wings
  const low = folded ? 0.05 : 0.15; e.area([[-0.55, 0.765 - low], [-0.42, 0.865 - low], [-0.1, 0.99 - low], [0.1, 1.035 - low], [0.2, 1.03 - low * 0.5], [0.24, 1.075], [0.2, 1.15], [-0.1, 1.14], [-0.6, 0.95]], C.gray, { round: false })
  // feathers: three groups of short strokes that follow the body, and long calm places between them
  const tick = (x: number, y: number, way: number, l: number, colour: string, wide: number) => { const a = (way * Math.PI) / 180, dx = Math.cos(a) * l, dy = Math.sin(a) * l; e.stroke([[x, y], [x + dx * 0.5 - dy * 0.14, y + dy * 0.5 + dx * 0.14], [x + dx, y + dy]], colour, { wide: [0, wide, wide * 0.6, 0], seed: Math.round(x * 999) }) }
  for (const [x, y, way, l, w] of [[0.4, 1.12, -74, 0.05, 0.01], [0.43, 1.11, -70, 0.075, 0.013], [0.455, 1.07, -76, 0.04, 0.008], [0.52, 0.99, -82, 0.09, 0.014], [0.55, 0.96, -86, 0.055, 0.011], [0.575, 0.76, -98, 0.085, 0.013], [0.55, 0.72, -104, 0.05, 0.01]] as const) tick(x, y, way, l, w > 0.0105 ? C.deep : C.shade, w)
  for (const [x, y, way] of [[0.447, 1.1, -72], [0.54, 0.98, -84], [0.593, 0.745, -100]] as const) tick(x, y, way, 0.06, C.pale, 0.014)
  // Black that never sees a lamp: under the wing. In front the brush lifts off in five strokes that run along the belly, no two alike (ink.ts goes on with this below, where the belly turns away from the lamp)
  if (folded) {
    e.area([[-0.76, 0.76], [-0.4, 0.76], [0, 0.76], [0.3, 0.8], [0.39, 0.88], [0.425, 0.86], [0.42, 0.79], [0.385, 0.71], [0.325, 0.645], [0.235, 0.588], [0.12, 0.54], [-0.05, 0.502], [-0.22, 0.49], [-0.42, 0.512], [-0.6, 0.55], [-0.76, 0.6]], 'ink')
    for (const [r0, r1, from, to, w] of [[0.335, 0.352, -34, -14, 0.026], [0.35, 0.392, -42, -30, 0.018], [0.36, 0.408, -52, -8, 0.036], [0.37, 0.425, -60, -38, 0.018], [0.375, 0.44, -70, -26, 0.028]] as const) e.stroke([0, 0.35, 0.7, 1].map(t => { const a = (mix(from, to, t) * Math.PI) / 180, l = mix(r0, r1, Math.sqrt(t)); return [0.075 + Math.cos(a) * l, 0.875 + Math.sin(a) * l] as V2 }), 'ink', { wide: [w * 1.1, w, w * 0.6, 0], seed: Math.round(r1 * 999) })
  }
  // the shadow of the beak on his throat
  e.area([[0.58, 1.165], [0.625, 1.148], [0.675, 1.16], [0.69, 1.1], [0.672, 1.075], [0.645, 1.095], [0.612, 1.105], [0.592, 1.13]], 'ink')
  // the corner of the mouth: it hangs, he has had enough
  e.stroke([[0.7, 1.262], [0.645, 1.258], [0.598, 1.24], [0.575, 1.208]], 'ink', { wide: [0.009, 0.011, 0.009, 0] }); e.stroke([[0.565, 1.245], [0.557, 1.228], [0.56, 1.208]], C.shade, { wide: [0, 0.007, 0] })
}

/** The eye, all of it one drawing on the head: a small round pale ring with a black dot, and a low brow that cuts a sliver off it. That's the whole grumpy look, on a real gull too. */
function eye(e: Easel, how: number): void {
  const [cx, cy] = [0.527, 1.302], at = (l: V2[]): V2[] => l.map(([x, y]) => [cx + x, cy + y]), wide = how === EYE.wide, r = wide ? 0.042 : 0.038, brow = wide ? 0.016 : how === EYE.shut ? -0.004 : 0
  e.spot([cx + 0.012, cy + 0.002], [0.078, 0.05], C.shade, { alpha: 0.6, blur: 0.014, turn: -16 }); e.spot([cx + 0.05, cy - 0.012], [0.03, 0.022], C.deep, { alpha: 0.4, blur: 0.01, turn: -20 }) // the socket, darkest towards the beak: from the street this is his frown
  const ring = (k: number): V2[] => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [Math.cos(a) * r * k, Math.sin(a) * r * k] })
  if (how !== EYE.shut) { e.area(at(ring(1.18)), 'ink'); e.spot([cx, cy], [r, r], C.orangeDeep, { over: true }) } e.spot([cx, cy], [r * 0.8, r * 0.8], C.iris); e.spot([cx - 0.004, cy + 0.006], [r * 0.5, r * 0.42], C.irisPale, { alpha: 0.8, blur: 0.004 })
  if (how === EYE.shut || how === EYE.doze) {
    // the lower lid is up: all the way, or half
    if (how === EYE.shut) e.area(at(ring(1.05)), C.white)
    const top = how === EYE.shut ? 0.018 : -0.002; e.area(at([[-r * 0.98, top - 0.012], [-r * 0.5, top], [0, top + 0.004], [r * 0.5, top - 0.001], [r * 0.98, top - 0.014], [r * 0.7, -r * 0.78], [0, -r * 1.02], [-r * 0.7, -r * 0.78]]), C.lid)
    if (how === EYE.doze) e.spot([cx + 0.002, cy + 0.012], [0.0145, 0.011], 'ink')
    e.stroke(at([[-r * 1.08, top - 0.013], [-r * 0.5, top + 0.002], [0, top + 0.006], [r * 0.5, top + 0.001], [r * 1.08, top - 0.016]]), 'ink', { wide: [0.006, 0.011, 0.013, 0.011, 0.006] }); e.stroke(at([[-r * 0.5, -0.016], [0, -0.021], [r * 0.5, -0.017]]), C.lidPale, { wide: [0, 0.007, 0] })
  } else {
    e.spot([cx + 0.002, cy - 0.001], wide ? [0.0115, 0.0115] : [0.0155, 0.0155], 'ink')
    if (how === EYE.film || how === EYE.filmed) { // the pale film comes from the beak's side. What lies under it shows through
      const edge = how === EYE.film ? -0.002 : -r * 0.8, k = r * 0.8, l: V2[] = [[edge + 0.006, k * 0.93], [edge - 0.004, 0], [edge + 0.006, -k * 0.93]], back: V2[] = Array.from({ length: 9 }, (_, i) => { const a = (-70 + (i / 8) * 140) * (Math.PI / 180); return [Math.cos(a) * k, Math.sin(a) * k] })
      e.area(at(how === EYE.film ? [...l, ...back] : ring(0.8)), C.film, { over: true, round: false }); e.spot([cx + 0.002, cy - 0.001], [0.014, 0.014], C.shade, { alpha: 0.7, blur: 0.003 }); if (how === EYE.film) { e.stroke(at(l), C.shade, { wide: [0.003, 0.006, 0.003] }); e.area(at([[-0.013, 0.006], [-0.0135, -0.004], [-0.006, -0.0145], [-0.0035, 0], [-0.006, 0.0125]]), 'ink') }
    } else e.spot([cx - 0.01, cy + 0.011], [0.0068, 0.0062], C.glint, { over: true })
  }
  // the brow: one thick black stroke, low and slanting down to the beak
  e.stroke(at([[-0.078, 0.02 + brow], [-0.04, 0.04 + brow], [0.002, 0.036 + brow], [0.042, 0.016 + brow], [0.074, -0.008 + brow]]), 'ink', { wide: [0, 0.013, 0.021, 0.018, 0] }); e.stroke(at([[-0.05, 0.062 + brow], [0, 0.06 + brow], [0.045, 0.038 + brow]]), C.pale, { wide: [0, 0.012, 0] })
  if (!wide) e.stroke(at([[-0.03, -0.056], [0.002, -0.063], [0.034, -0.056]]), C.deep, { wide: [0, 0.006, 0] }) // the bag under it: he is not a morning bird
}

// The wing: three layers of feathers, each with the shadow of the one above on it. Only some feathers get a line, that's what makes them big.
/** the shadow a layer throws on the next one: a dark band along its lower edge that runs out in a point at the back. No wider than a hand, because the rest comes to light when the wing opens */
const shadow = (n: Layer, x: number, y: number): V2[] => { const l = WING[n].slice(0, -3), up = l.map((r, i) => { const k = Math.min(1, 0.17 / Math.hypot(r[0] - r[2], r[1] - r[3]), (l.length - 1 - i) * 0.12); return [mix(r[2], r[0], k), mix(r[3], r[1], k)] as V2 }); return [...l.map(r => [r[2] + x, r[3] + y] as V2), ...round(up.reverse(), 4)] }
/** the long feathers behind are nearly black, with a white tip */
function hand(e: Easel): void {
  e.area([[-0.5, 0.75], [-0.72, 0.72], [-0.95, 0.67], [-0.7, 0.69], [-0.55, 0.66]], C.grayDeep, { alpha: 0.9 }); feathers(e, 'hand'); e.area(shadow('arm', -0.018, -0.026), 'ink', { round: false })
}
function arm(e: Easel): void {
  e.area([[-0.75, 0.73], [-0.5, 0.86], [-0.2, 0.98], [-0.2, 0.7], [-0.45, 0.66]], C.gray, { alpha: 0.7, blur: 0.02 }); feathers(e, 'arm'); e.area(shadow('cover', -0.018, -0.03), C.tip, { round: false, alpha: 0.95 })
}
function cover(e: Easel): void {
  // on the big shoulder: a pale coat above that ends in three big feathers, a dark one below, and calm between them
  e.area([[0.34, 1.02], [0.4, 0.94], [0.36, 0.9], [0.24, 0.862], [0.262, 0.9], [0.13, 0.868], [-0.03, 0.805], [0.02, 0.87], [-0.1, 0.862], [-0.26, 0.838], [-0.21, 0.88], [-0.34, 0.9], [-0.1, 1.09], [0.17, 1.13]], C.grayPale, { alpha: 0.5, round: false })
  e.area([[0.43, 0.77], [0.36, 0.742], [0.24, 0.69], [0.27, 0.728], [0.13, 0.695], [-0.04, 0.655], [0.0, 0.7], [-0.16, 0.69], [-0.34, 0.68], [-0.29, 0.722], [-0.5, 0.745], [-0.5, 0.5], [0.43, 0.5]], C.grayDeep, { alpha: 0.6, round: false })
  for (const [l, w, colour, a] of [[[[0.385, 0.85], [0.26, 0.79], [0.07, 0.752]], 0.028, C.grayPale, 0.5], [[[0.1, 0.8], [-0.08, 0.77], [-0.3, 0.77]], 0.02, C.grayDeep, 0.6]] as [V2[], number, string, number][]) e.stroke(l, colour, { wide: [0, w, w * 0.7, 0], alpha: a })
  // only three feathers of this row get a line, each another size: it follows the lower edge, is thickest at the tip and turns up there a little
  for (const [l, w] of [[[[0.36, 0.903], [0.3, 0.89], [0.238, 0.858]], 0.013], [[[0.152, 0.873], [0.06, 0.848], [-0.034, 0.801]], 0.019], [[[-0.15, 0.692], [-0.24, 0.687], [-0.345, 0.676]], 0.014]] as [V2[], number][]) e.stroke(l, 'ink', { wide: [0, w * 0.5, w * 0.9, w, w * 0.3] })
  feathers(e, 'cover')
}
/** Every feather of a layer: a pale worn rim, its black edge, and the gap to the next one that runs on into the wing */
function feathers(e: Easel, name: Layer): void {
  const edge = WING[name].map(r => [r[2], r[3]] as V2)
  TIPS[name].forEach((i, n) => {
    const a = edge[i - 1]!, tip = edge[i]!, b = edge[i + 1], l = Math.hypot(tip[0] - a[0], tip[1] - a[1]), u: V2 = [(tip[0] - a[0]) / l, (tip[1] - a[1]) / l], on = (t: number, d: number): V2 => [a[0] + u[0] * l * t - u[1] * -d, a[1] + u[1] * l * t + u[0] * -d]
    if (name === 'cover') e.stroke([on(0.2, 0.016), on(0.6, 0.017), on(0.98, 0.013)], C.grayPale, { wide: [0, 0.016, 0.006], seed: n }); else if (name === 'arm') e.stroke([on(0.35, 0.012), on(0.7, 0.016), on(1.0, 0.008)], C.white, { wide: [0, [0.012, 0.014, 0.018, 0.026, 0.02][n]!, 0.006], seed: n })
    else e.stroke([[tip[0] + 0.085, tip[1] + 0.034], [tip[0] + 0.045, tip[1] + 0.022], [tip[0] + 0.008, tip[1] + 0.008]], C.white, { wide: [0, [0.02, 0.026, 0.022, 0.01][n]!, 0.012], seed: n })
    e.stroke([on(-0.05, 0), on(0.4, -0.002), on(1.03, 0)], 'ink', { wide: [0.026, 0.014, 0.007], seed: n })
    if (b) { const far = [0.2, 0.13, 0.26, 0.16, 0.2][n]!; e.stroke([tip, b, [b[0] + far * 0.45, b[1] + far * 0.3], [b[0] + far, b[1] + far * 0.42]], 'ink', { wide: [0.006, 0.02, 0.01, 0], seed: n + 9 }) }
  })
}

function beak(e: Easel): void {
  e.area([[0.5, 1.37], [0.95, 1.37], [0.95, 1.262], [0.87, 1.29], [0.79, 1.304], [0.5, 1.312]], C.orangePale, { blur: 0.008 }); e.area([[0.5, 1.288], [0.73, 1.281], [0.84, 1.272], [0.9, 1.252], [0.9, 1.2], [0.5, 1.25]], C.orangeDeep, { alpha: 0.55, blur: 0.008 }); e.area([[0.5, 1.234], [0.73, 1.227], [0.84, 1.23], [0.83, 1.17], [0.5, 1.17]], C.orangeDeep, { alpha: 0.7, blur: 0.008 })
  e.stroke([[0.62, 1.324], [0.74, 1.316], [0.83, 1.3], [0.876, 1.27]], C.shine, { wide: [0, 0.01, 0.008, 0] }); e.area([[0.87, 1.31], [0.95, 1.31], [0.95, 1.165], [0.893, 1.17], [0.872, 1.24]], C.orangePale, { alpha: 0.85, blur: 0.006 })
  e.spot([0.785, 1.217], [0.028, 0.0145], C.spot, { turn: 6 }); e.stroke([[0.765, 1.228], [0.79, 1.232], [0.812, 1.227]], C.orangeDeep, { wide: [0, 0.004, 0] })
  // the mouth: one line, a little crooked, and black inside
  e.area([[0.5, 1.277], [0.66, 1.272], [0.73, 1.2675], [0.79, 1.263], [0.838, 1.254], [0.872, 1.241], [0.892, 1.222], [0.9, 1.195], [0.884, 1.214], [0.862, 1.229], [0.83, 1.242], [0.79, 1.25], [0.735, 1.254], [0.665, 1.258], [0.5, 1.26]], 'ink')
  e.stroke([[0.7, 1.289], [0.722, 1.297], [0.75, 1.294]], 'ink', { wide: [0.004, 0.0115, 0] }) // nostril
}

function foot(e: Easel): void {
  e.spot([0.2, 0.02], [0.2, 0.2], C.legPale, { alpha: 0.4, blur: 0.04 }); e.area([[-0.06, 0.12], [0.06, 0.08], [0.06, -0.08], [-0.06, -0.12]], C.legDeep, { alpha: 0.7, blur: 0.02 })
  for (const [a, l] of [[0.62, 0.28], [0.04, 0.31], [-0.54, 0.26]] as const) {
    const at = (d: number, s = 0): V2 => [Math.cos(a) * d - Math.sin(a) * s, Math.sin(a) * d + Math.cos(a) * s]
    e.stroke([at(0.02), at(l * 0.5), at(l)], C.legPale, { wide: [0.02, 0.022, 0.012], alpha: 0.9 }); e.stroke([at(0.05, -0.024), at(l * 0.55, -0.024), at(l * 0.86, -0.02)], C.legDeep, { wide: [0.006, 0.01, 0] })
    for (const q of [0.45, 0.72]) e.stroke([at(l * q, -0.016), at(l * q + 0.006), at(l * q, 0.016)], C.legDeep, { wide: [0, 0.007, 0] })
    e.stroke([at(l * 0.97), at(l * 1.2)], 'ink', { wide: [0.05, 0.05] }) // claws
  }
  for (const a of [0.33, -0.25]) e.stroke([[Math.cos(a) * 0.1, Math.sin(a) * 0.1], [Math.cos(a) * 0.2, Math.sin(a) * 0.2]], C.legDeep, { wide: [0, 0.008, 0] })
}

function tail(e: Easel): void {
  e.area([[-0.74, 0.24], [-0.36, 0.24], [-0.36, -0.24], [-0.74, -0.24]], C.shade, { alpha: 0.8, blur: 0.04 })
  for (const [y, w] of [[0.12, 0.012], [0.04, 0.016], [-0.045, 0.01], [-0.11, 0.014]] as const) { e.stroke([[-0.92, y * 1.15], [-0.78, y], [-0.63, y * 0.7]], 'ink', { wide: [w, w * 0.7, 0] }); e.stroke([[-0.9, y * 1.15 + 0.016], [-0.8, y + 0.014]], C.pale, { wide: [0.01, 0] }) }
}

/** The open wing. Above: gray with a white rim behind and a black hand with white dots at the ends, like every big gull. Below: white, the feathers a little darker, black only at the very ends */
function open(e: Easel, below: boolean): void {
  const line = (t: number, a = 0, b = 99): V2[] => wingLine(t).slice(a, b), between = (t0: number, t1: number, a: number, b: number): V2[] => [...line(t0, a, b), ...line(t1, a, b).reverse()], rib = (i: number, t: number): V2 => wingLine(t)[i]!
  if (below) {
    e.area(between(0.42, 1.06, 0, 18), C.shade, { round: false, alpha: 0.75 }); e.area(between(0.86, 1.06, 0, 8), C.white, { round: false }); e.area([[-0.1, 0.14], [0.16, 0.14], [0.12, -0.3], [0.05, -0.75], [-0.1, -0.75]], C.deep, { alpha: 0.75, blur: 0.03 })
    e.area([...line(0.74, 10, 18), ...line(1.08, 10, 18).reverse()], C.tip, { round: false }); for (const i of [1, 3, 5, 7]) e.stroke([rib(i, 1.02), rib(i, 0.8), rib(i, 0.62)], C.deep, { wide: [0.014, 0.009, 0], seed: i })
  } else {
    // two calm grays with one clean, feathery border between them
    e.area(between(0.44, 1.06, 0, 9), C.grayDeep, { round: false, alpha: 0.55 }); e.area([...line(-0.1, 0, 14), ...line(0.2, 0, 14).reverse()], C.grayPale, { round: false, alpha: 0.6 })
    for (const i of [1, 3, 4, 6]) e.stroke([rib(i, 0.42), [rib(i, 0.47)[0] + 0.05, rib(i, 0.47)[1]], [rib(i, 0.43)[0] + 0.11, rib(i, 0.43)[1] + 0.01]], C.grayDeep, { wide: [0.01, 0.022, 0], seed: i })
    e.area(between(0.87, 1.06, 0, 9), C.white, { round: false }) // the white rim
    e.area([rib(7, 1.05), rib(8, 0.76), rib(9, 0.62), rib(10, 0.5), rib(12, 0.4), rib(14, 0.34), rib(16, 0.3), rib(17, 0.2), rib(17, 1.1), rib(16, 1.1), rib(14, 1.08), rib(12, 1.08), rib(10, 1.08), rib(8, 1.1)], C.tip, { round: false }) // the black hand
    for (const i of [2, 4, 7]) e.stroke([rib(i, 0.86), rib(i, 0.72), rib(i, 0.55)], 'ink', { wide: [0.016, 0.012, 0], seed: i }) // only three feathers of the arm get a line
  }
  for (const i of FINGERS) { const [x, y] = rib(i, 0.955); e.spot([x, y], below ? [0.03, 0.022] : [0.042, 0.03], C.white, { over: true }) } const [x, y] = rib(14, 0.76); e.spot([x, y], [0.07, 0.034], C.white, { over: true, turn: -16 }) // white ends and one big white window
  for (const i of [9, 11, 13, 15]) e.stroke([rib(i, 1.06), rib(i, 0.8), rib(i, 0.56)], 'ink', { wide: [0.026, 0.014, 0], seed: i }) // the gaps between the fingers
}
