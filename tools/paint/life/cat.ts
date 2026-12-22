// Paints the cat's sheet: ginger with a cream front, one skin with the stripes painted on, never built. Run from dev/life.html, window.sheet('cat')
import type { V2 } from '../../../src/world/life/flesh'
import { EYES, FACE_STEP, HIGH, PLACE, WIDE } from '../../../src/world/life/cat/paper'
import { Easel, underLamp } from './easel'

// every colour as it looks in the light of a lamp
const SEEN = { fur: '#e8a257', pale: '#f7ca86', stripe: '#a8501f', stripeSoft: '#c97a36', deep: '#8b4a30', cream: '#f9ead0', creamShade: '#dcbd98', pink: '#e09a8c', pinkDeep: '#a9554d', iris: '#d3da62', irisDeep: '#8d9a2e', whisker: '#fff6e2' }
const C = Object.fromEntries(Object.entries(SEEN).map(([k, v]) => [k, underLamp(v)])) as typeof SEEN

export function catSheet(): Easel {
  const e = new Easel(WIDE, HIGH)
  e.on(PLACE.body, C.fur, () => body(e)); e.on(PLACE.ear, C.fur, () => ear(e)); e.on(PLACE.tail, C.fur, () => tail(e)); e.on(PLACE.paw, C.cream, () => paws(e))
  Object.values(EYES).forEach(i => e.on({ ...PLACE.face, at: [PLACE.face.at[0] + i * FACE_STEP, PLACE.face.at[1]] }, C.fur, () => face(e, i))); return e
}
/** a stripe: it swells and runs out, like one pull of a brush */
const stripe = (e: Easel, l: V2[], w: number, colour = C.stripe): void => e.stroke(l, colour, { wide: [w * 0.55, w, w * 0.8, 0], seed: Math.round(w * 9999 + l[0]![0] * 777) })

function body(e: Easel): void {
  e.area([[-0.5, 0.6], [0.86, 0.6], [0.8, 0.4], [0.5, 0.42], [0.1, 0.36], [-0.3, 0.33]], C.pale, { alpha: 0.75, blur: 0.04 }) // the light on her back
  e.area([[-0.5, 0.14], [-0.1, 0.12], [0.2, 0.12], [0.3, 0.08], [0.86, 0.1], [0.86, -0.05], [-0.5, -0.05]], C.deep, { alpha: 0.42, blur: 0.03 })
  e.area([[-0.52, 0.34], [-0.36, 0.28], [-0.27, 0.17], [-0.2, 0.09], [0.02, 0.07], [0.17, 0.05], [0.17, -0.03], [-0.52, -0.03]], C.cream, { round: true }); e.area([[-0.5, 0.1], [-0.2, 0.05], [0.15, 0.05], [0.15, -0.03], [-0.5, -0.03]], C.creamShade, { alpha: 0.8, blur: 0.02 })
  // stripes come down from the spine and lean back, every one another length and width
  for (const [x, y, to, low, w] of [[-0.32, 0.42, -0.29, 0.29, 0.022], [-0.235, 0.45, -0.17, 0.2, 0.034], [-0.13, 0.46, -0.1, 0.33, 0.02], [-0.045, 0.465, 0.03, 0.17, 0.038], [0.055, 0.46, 0.075, 0.35, 0.018], [0.13, 0.475, 0.2, 0.215, 0.036], [0.245, 0.5, 0.265, 0.39, 0.022], [0.345, 0.52, 0.37, 0.43, 0.026]] as const) stripe(e, [[x, y], [x + (to - x) * 0.35, y + (low - y) * 0.45], [to, low]], w)
  // the thigh has bars of its own, they go round it
  stripe(e, [[0.505, 0.4], [0.415, 0.31], [0.385, 0.2]], 0.03); stripe(e, [[0.61, 0.52], [0.54, 0.38], [0.52, 0.2]], 0.04); stripe(e, [[0.72, 0.44], [0.655, 0.32], [0.64, 0.17]], 0.034); stripe(e, [[0.8, 0.33], [0.755, 0.22], [0.75, 0.12]], 0.024)
  e.stroke([[-0.3, 0.435], [-0.05, 0.465], [0.2, 0.49], [0.45, 0.525], [0.62, 0.5], [0.75, 0.405]], C.stripe, { wide: [0, 0.018, 0.026, 0.03, 0.022, 0.01] })
  e.area([[0.33, 0.33], [0.42, 0.42], [0.6, 0.4], [0.62, 0.33], [0.47, 0.34]], C.pale, { alpha: 0.5, blur: 0.02 }) // light on the thigh
  // ink: the front of the thigh, the elbow, two small folds. That's all
  e.stroke([[0.485, 0.425], [0.37, 0.365], [0.275, 0.262], [0.245, 0.15], [0.275, 0.06]], 'ink', { wide: [0, 0.008, 0.015, 0.017, 0.006] }); e.stroke([[-0.052, 0.3], [-0.03, 0.215], [-0.055, 0.125]], 'ink', { wide: [0, 0.011, 0] }); e.stroke([[0.17, 0.12], [0.215, 0.075], [0.28, 0.055]], 'ink', { wide: [0, 0.009, 0] })
  for (const [x, y] of [[-0.24, 0.13], [-0.19, 0.1], [0.1, 0.115]] as const) e.stroke([[x, y], [x + 0.012, y - 0.02], [x + 0.034, y - 0.034]], C.creamShade, { wide: [0, 0.009, 0] })
  e.area([[-0.52, 0.06], [-0.2, 0.035], [0.1, 0.022], [0.3, 0.03], [0.6, 0.022], [0.86, 0.04], [0.86, -0.04], [-0.52, -0.04]], 'ink') // where she lies no light gets in
}

/** The face from in front. Sleep is two calm curves that sag, low at the nose and higher at the ears. */
function face(e: Easel, how: number): void {
  e.area([[-0.22, 0.2], [0.22, 0.2], [0.18, 0.06], [0, 0.05], [-0.18, 0.06]], C.pale, { alpha: 0.7, blur: 0.03 }); e.area([[-0.22, -0.02], [-0.13, -0.09], [0, -0.13], [0.13, -0.09], [0.22, -0.02], [0.22, -0.21], [-0.22, -0.21]], C.deep, { alpha: 0.32, blur: 0.03 })
  // cream: muzzle, chin, cheeks, and a dab over each eye
  e.area([[-0.012, 0.03], [-0.04, -0.02], [-0.088, -0.045], [-0.13, -0.09], [-0.1, -0.15], [0, -0.19], [0.1, -0.15], [0.13, -0.09], [0.088, -0.045], [0.04, -0.02], [0.012, 0.03]], C.cream); e.area([[-0.09, -0.13], [0, -0.115], [0.09, -0.13], [0.06, -0.2], [-0.06, -0.2]], C.creamShade, { alpha: 0.8, blur: 0.012 })
  for (const s of [-1, 1]) {
    e.spot([s * 0.066, 0.052], [0.026, 0.011], C.cream, { alpha: 0.85, turn: s * 18 })
    // the M on the forehead, and the lines from eye and cheek
    stripe(e, [[s * 0.012, 0.15], [s * 0.017, 0.105], [s * 0.02, 0.066]], 0.015); stripe(e, [[s * 0.05, 0.155], [s * 0.052, 0.12], [s * 0.041, 0.078]], 0.018); stripe(e, [[s * 0.097, 0.135], [s * 0.098, 0.105], [s * 0.084, 0.072]], 0.014); stripe(e, [[s * 0.172, 0.04], [s * 0.145, 0.03], [s * 0.112, 0.033]], 0.015); stripe(e, [[s * 0.175, -0.012], [s * 0.145, -0.03], [s * 0.104, -0.026]], 0.017); stripe(e, [[s * 0.165, -0.065], [s * 0.14, -0.082], [s * 0.118, -0.078]], 0.012)
    const at = (l: V2[]): V2[] => l.map(([x, y]) => [s * x, y]), eye: V2[] = [[0.03, -0.006], [0.05, -0.0155], [0.075, -0.0125], [0.103, 0.012], [0.116, 0.027]]
    e.area(at([[0.022, 0.006], [0.05, 0.02], [0.09, 0.034], [0.12, 0.034], [0.09, -0.012], [0.05, -0.028]]), C.stripeSoft, { alpha: 0.5, blur: 0.008 })
    if (how === EYES.shut || (how === EYES.slit && s < 0)) e.stroke(at(eye), 'ink', { wide: [0.005, 0.0115, 0.0135, 0.011, 0.002] })
    else {
      const up = how === EYES.slit ? 0.012 : 0.028, low = -0.015; e.area(at([[0.03, -0.007], [0.047, up - 0.008], [0.078, up + 0.002], [0.106, 0.022], [0.092, -0.004], [0.062, low]]), C.iris); e.area(at([[0.03, -0.004], [0.047, up - 0.006], [0.078, up + 0.004], [0.106, 0.023], [0.09, up - 0.006], [0.055, up - 0.014]]), C.irisDeep, { alpha: 0.8 })
      e.area(at(how === EYES.slit ? [[0.066, up - 0.004], [0.072, up - 0.003], [0.072, low], [0.066, low]] : [[0.067, up - 0.002], [0.078, up], [0.08, 0.004], [0.073, low], [0.066, 0.003]]), 'ink'); e.stroke(at([[0.028, -0.008], [0.062, low - 0.002], [0.092, -0.005], [0.11, 0.022]]), 'ink', { wide: [0.004, 0.006, 0.007, 0.004] })
      e.stroke(at([[0.026, up - 0.012], [0.05, up + 0.001], [0.08, up + 0.009], [0.118, 0.032]]), 'ink', { wide: [0.004, 0.014, 0.014, 0.002] }) // a flat, heavy lid: she is not amused
    }
    // the mouth, and dots where the whiskers grow
    e.stroke([[0, -0.062], [s * 0.004, -0.08], [s * 0.022, -0.092], [s * 0.045, -0.084], [s * 0.056, -0.07]], 'ink', { wide: [0.007, 0.009, 0.009, 0.007, 0] }); for (const [x, y] of [[0.05, -0.056], [0.066, -0.066], [0.056, -0.074]] as const) e.spot([s * x, y], [0.0034, 0.0034], C.deep)
    for (const [y, to, w] of [[-0.05, -0.02, 0.006], [-0.062, -0.058, 0.007], [-0.075, -0.1, 0.006]] as const) e.stroke([[s * 0.07, y], [s * 0.13, (y + to) / 2 + 0.006], [s * 0.2, to]], C.whisker, { wide: [w, w * 0.7, 0] })
  }
  e.area([[-0.021, -0.034], [0, -0.03], [0.021, -0.034], [0.013, -0.052], [0, -0.062], [-0.013, -0.052]], C.pink); e.stroke([[-0.021, -0.04], [-0.009, -0.056], [0, -0.062], [0.009, -0.056], [0.021, -0.04]], 'ink', { wide: [0, 0.006, 0.009, 0.006, 0] })
}
function ear(e: Easel): void {
  e.area([[-0.1, 0], [0.1, 0], [0.1, 0.18], [-0.1, 0.18]], C.pale, { round: false }); e.area([[-0.055, -0.02], [-0.045, 0.05], [-0.012, 0.115], [0.008, 0.118], [0.034, 0.06], [0.05, -0.02]], C.pink); e.area([[-0.05, -0.03], [-0.03, 0.03], [0, 0.055], [0.03, 0.025], [0.05, -0.03]], C.pinkDeep, { alpha: 0.85, blur: 0.012 }); e.stroke([[-0.05, 0.0], [-0.03, 0.05], [-0.012, 0.085]], C.cream, { wide: [0.012, 0.01, 0] })
  e.area([[-0.1, -0.1], [0.1, -0.1], [0.1, -0.18], [-0.1, -0.18]], C.stripe, { alpha: 0.8, blur: 0.02 })
}
/** all three legs beside each other, toes at the left: cream socks, two bars, three short lines for the toes */
function paws(e: Easel): void {
  for (const i of [0, 1, 2]) { const x = i * 0.56; e.area([[x + 0.19, 0.16], [x + 0.55, 0.16], [x + 0.55, -0.06], [x + 0.215, -0.06], [x + 0.17, 0.02], [x + 0.21, 0.07]], C.fur); stripe(e, [[x + 0.3, 0.13], [x + 0.285, 0.07], [x + 0.3, 0.01]], 0.024); stripe(e, [[x + 0.4, 0.14], [x + 0.382, 0.08], [x + 0.4, 0.02]], 0.03); e.area([[x, 0.035], [x + 0.55, 0.035], [x + 0.55, -0.04], [x, -0.04]], C.deep, { alpha: 0.4, blur: 0.012 }); for (const [a, y, l] of [[0.022, 0.066, 0.034], [0.05, 0.074, 0.03]] as const) e.stroke([[x + a, y], [x + a - 0.008, y - l * 0.6], [x + a + 0.004, y - l * 1.2]], 'ink', { wide: [0, 0.008, 0.002] }) }
}
function tail(e: Easel): void {
  for (const [x, w] of [[0.1, 0.05], [0.24, 0.062], [0.385, 0.056], [0.52, 0.066], [0.65, 0.052], [0.765, 0.055]] as const) e.stroke([[x, 0.22], [x + 0.012, 0.1], [x, -0.02]], C.stripe, { wide: [w, w * 0.8, w * 1.1] }); e.area([[0.86, 0.25], [1.05, 0.25], [1.05, -0.05], [0.87, -0.05], [0.845, 0.1]], C.stripe)
}
