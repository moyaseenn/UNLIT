// From where the tower is looked at. The first six are for us (next to her bare house), the rest are the game's own cameras.
import type { V3 } from './kit.ts'
export interface View { eye: V3; look: V3; fov: number; w: number; h: number }
const D = Math.PI / 180, W = 1172, H = 937
/** from far away with a long lens, like her viewer: turned by `yaw` degrees (more = further to the right), a little from above */
const far = (yaw: number, up = 1.1, tall = 19.9, mid = 8.5, d = 60): View => ({ eye: [Math.sin(yaw * D) * Math.cos(up * D) * d, mid + Math.sin(up * D) * d, Math.cos(yaw * D) * Math.cos(up * D) * d - 1], look: [0, mid, -1], fov: 2 * Math.atan(tall / 2 / d) / D, w: W, h: H })
/** the street camera: 22 m from the wall, you run past it at x */
const street = (x: number, lift = 0): View => ({ eye: [x, 5.4 + lift, 22.15], look: [x, 4.5 + lift, 0], fov: 35, w: 1440, h: 810 })
/** the writing camera, square on to floor n: 6.6 metres high */
const write = (n: number, x = 0, dy = 0, zoom = 1): View => { const d = 6.6 / 2 / Math.tan(17.5 * D); return { eye: [x, n * 3.6 + 3.1 + dy, 1 + d], look: [x, n * 3.6 + 3.1 + dy, 1], fov: 35 / zoom, w: 1440, h: 810 } }
export const views: Record<string, View> = {
  front: far(-8), left: far(-52), right: far(48), flat: far(0, 0), back: far(180, 6), top: far(-20, 38),
  street: street(0), 'street-left': street(-9), 'street-right': street(9), 'street-up': street(0, 6.3), 'street-top': street(0, 9.9),
  write0: write(0, -1), write1: write(1, .2), write2: write(2, 1), write3: write(3, 0),
}
export const view = (n: string): View => { const v = views[n]; if (!v) throw new Error('no view called ' + n + '. There are: ' + Object.keys(views).join(' ')); return v }
