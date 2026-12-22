// Three ideas for the outline, in rough blocks. Only to find out which one everybody gets at once.
import { part, cut, bendy, oval, moved, turnX, turnY, turnZ, shift, chain, lathe, rod, beam, curve, slab, Shape, mix, DEG, TAU, type V2, type V3 } from './kit.ts'

const lay = (S: Shape, at: V3, rx = 0, rz = 0, ry = 0) => moved(S, chain(turnX(rx), turnZ(rz), turnY(ry), shift(at)))
const arc = (cx: number, cy: number, rx: number, ry: number, a: number, b: number, n = 12, e = 2): V2[] => Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, b, i / n) * DEG, s = Math.sin(t), c = Math.cos(t); return [cx + rx * Math.sign(s) * Math.abs(s) ** (2 / e), cy + ry * Math.sign(c) * Math.abs(c) ** (2 / e)] })
/** the round loudspeaker with its wooden sun */
function speaker(x: number, y: number, r: number, z = .1) {
  part('ring', 'bare wood', lay(lathe([[r * .8, 0], [r * .8, .45], [r * .86, .58], [r * .96, .56], [r, .42], [r, 0]], 36), [x, y, z], 90)); part('cone', 'cloth', lay(lathe([[.02, -.9], [r * .3, -.8], [r * .84, .1]], 30), [x, y, z], 90), { twoSided: true })
  const y0 = y - r * .5; for (let i = 0; i < 7; i++) { const a = (-81 + 27 * i) * DEG, d = r * .86; let t = 0; for (let k = 0; k < 90; k++) { const q = k / 90 * r * 2; if (Math.hypot(Math.sin(a) * q, y0 - y + Math.cos(a) * q) < d) t = q } part('bar' + i, 'bare wood', beam([x, y0, z + .25], [x + Math.sin(a) * t, y0 + Math.cos(a) * t, z + .25], .26, .3, [0, 0, 1], { bevel: .06 })) }
  part('hub', 'brass', lay(lathe([[r * .22, 0], [r * .2, .3], [r * .1, .42], [0, .44]], 16), [x, y0, z + .15], 90))
}
/** the loudspeaker with a sun that rises from its lower rim */
function sun(x: number, y: number, r: number, z = .1) {
  part('ring', 'bare wood', lay(lathe([[r * .78, 0], [r * .78, .4], [r * .84, .56], [r * .95, .56], [r, .42], [r, 0]], 36), [x, y, z], 90)); part('cone', 'cloth', lay(lathe([[0, -.2], [r * .2, -.28], [r * .26, -.5], [r * .3, -.62], [r * .82, .15]], 30), [x, y, z], 90), { twoSided: true })
  const y0 = y - r * .74, R = r * .84; for (let i = 0; i < 7; i++) { const a = (-66 + 22 * i) * DEG, sx = Math.sin(a), sy = Math.cos(a), b = sy * (y0 - y), t = -b + Math.sqrt(Math.max(0, b * b - (y0 - y) ** 2 + R * R)), nx = sy, ny = -sx, w0 = .1, w1 = .1 + t * .075; part('bar' + i, 'bare wood', cut([[x + nx * w0, y0 + ny * w0], [x + sx * t + nx * w1, y0 + sy * t + ny * w1], [x + sx * t - nx * w1, y0 + sy * t - ny * w1], [x - nx * w0, y0 - ny * w0]], z + .12, z + .42, .06)) }
  part('hub', 'bare wood', cut([[x - r * .42, y0 - .12], ...arc(x, y0 - .12, r * .42, r * .42, -90, 90, 10), [x + r * .42, y0 - .12]], z + .1, z + .52, .1))
}
const tube = (n: string, x: number, h: number, r: number, z = -1.5, tilt = 0, y = 10.6) => { part(n + 'cup', 'brass', lay(lathe([[r * 1.12, 0], [r * 1.12, h * .12], [r * .95, h * .14], [r * .95, h * .26]], 16), [x, y, z], 0, tilt)); part(n + 'glass', 'glass', lay(lathe([[r * .8, h * .24], [r * .98, h * .36], [r, h * .6], [r * .78, h * .72], [r * .7, h * .8], [r * .66, h * .88], [r * .45, h * .96], [r * .16, h], [r * .1, h * 1.05], [0, h * 1.06]], 18), [x, y, z], 0, tilt)) }
/** the half moon with the numbers */
function dial(x: number, y: number, r: number, z = .05, tilt = 0) {
  const o: V2[] = [[-r, -.12], ...arc(0, 0, r, r, -90, 90, 20), [r, -.12]], i: V2[] = [[-r * .86, .16], ...arc(0, .16, r * .86, r * .8, -90, 90, 20), [r * .86, .16]], put = (l: V2[]) => l.map(([a, b]): V2 => [x + a * Math.cos(tilt * DEG) - b * Math.sin(tilt * DEG), y + a * Math.sin(tilt * DEG) + b * Math.cos(tilt * DEG)])
  const O = put(o), I = put(i); for (let k = 0; k + 1 < O.length; k++) { const a = O[k]!, b = O[k + 1]!, c = I[Math.min(I.length - 1, k + 1)]!, d = I[Math.min(I.length - 1, k)]!; part('dialrim' + k, 'brass', cut([a, b, c, d], z, z + .5, .03), { ink: .03 }) } part('dialfoot', 'brass', cut(put([[-r, -.12], [r, -.12], [r, .2], [-r, .2]]), z, z + .55, .05))
  part('dialglass', 'glass', cut(put(i), z - .2, z + .12, .02)); part('needle', 'iron', beam([x, y + .3, z + .28], [x + r * .45, y + r * .64, z + .28], .14, .08, [0, 0, 1])); part('needlefoot', 'brass', lay(lathe([[.34, 0], [.3, .28], [0, .34]], 14), [x, y + .24, z + .1], 90))
}
/** a ribbed knob as big as a door */
const knob = (n: string, x: number, y: number, r: number, z = 0, h = .9) => part(n, 'brass', lay(lathe([[r * 1.05, 0], [r * 1.05, h * .3], [r, h * .36], [r * .96, h * .9], [r * .85, h], [r * .6, h * .92], [0, h * .92]], 40, 0, 0, 0, { wob: (i, j) => j > 1 && j < 5 ? [i % 2 ? .05 : -.04, 0] : [0, 0] }), [x, y, z], 90))
/** five ivory buttons in a row, one is pressed */
const keys = (y = 3.6) => { part('keybox', 'bare wood', cut([[1.62, y - .85], [4.7, y - .8], [5.2, y - .34], [1.62, y - .34]], -.4, 1.2, .08)); for (let i = 0; i < 5; i++) { const d = i === 3 ? .1 : 0; part('key' + i, 'ivory', cut([[1.7 + i * .7, y - .4 - d], [2.36 + i * .7, y - .4 - d], [2.36 + i * .7, y - d], [1.7 + i * .7, y - d]], -.2, 1.45 - (i % 2) * .05, .07)) } }
const lip = (y = 7.2) => part('lip', 'bare wood', cut([[-5.2, y - .28], [-5.06, y], [-1.85, y], [-1.7, y - .2], [-1.9, y - .44], [-4.7, y - .5]], -.6, 1.5, .08))
const deck = () => part('deck', 'bare wood', cut([[-3.05, 10.5], [-3.02, 10.8], [3.04, 10.8], [3.0, 10.46]], -1.6, 1.5, .06))
const feet = (l: [number, number?][]) => l.forEach(([x, r = .62], i) => [-.55, -3.0].forEach((z, j) => part(`foot${i}${j}`, 'bare wood', lathe([[r * .72, 0], [r, .24], [r * .95, .42], [r * .7, .62]], 14, 0, x, z))))
const bulb = (n: string, x: number, h: number, z = -1.5, tilt = 0, y = 10.6) => { part(n + 'cup', 'brass', lay(lathe([[.17 * h, 0], [.17 * h, .1 * h], [.145 * h, .12 * h], [.15 * h, .27 * h]], 16), [x, y, z], 0, tilt)); part(n + 'glass', 'glass', lay(lathe([[.13, .25], [.15, .33], [.225, .48], [.24, .64], [.18, .81], [.07, .9], [.05, .95], [0, .985]].map(([a, b]) => [a! * h, b! * h] as V2), 18), [x, y, z], 0, tilt)) }
const lamp = () => { part('lampfoot', 'brass', lathe([[.26, 14.4], [.24, 14.75], [.42, 14.85], [.42, 15.3], [.34, 15.36]], 14, 0, 0, -.35, { capBottom: true, capTop: true })); part('lampglass', 'glass', lathe([[.34, 15.3], [.42, 15.5], [.68, 15.85], [.74, 16.2], [.6, 16.6], [.3, 16.86], [.09, 16.96], [.06, 17.1], [0, 17.14]], 18, 0, 0, -.35)) }
const chair = (x: number, z: number, y = 10.8) => { const f = (l: V2[], z0: number, z1: number) => cut(l.map(([a, b]): V2 => [x + a, y + b]), z + z0, z + z1, .05); part('chair', 'cloth', f([[-.6, .1], [.52, .1], [.56, .42], [-.3, .46], [-.4, 1.3], [-.74, 1.24]], -.5, .5)); part('arm1', 'cloth', f([[-.5, .1], [.56, .1], [.6, .66], [-.36, .72]], .4, .62)); part('arm2', 'cloth', f([[-.5, .1], [.56, .1], [.6, .66], [-.36, .72]], -.62, -.4)) }
const plug = (at: V3, tilt = 4) => { const S = lay(lathe([[.4, 0], [.44, .3], [.34, .66], [.16, .9], [.13, 1.05]], 14, 0, 0, 0, { capBottom: true }), at, 0, tilt); part('plug', 'porcelain', S); for (const s of [-1, 1]) part('prong' + s, 'brass', lay(rod([[s * .2, .05, 0], [s * .2, -.5, 0]], .08, 8), at, 0, tilt)) }
const box = (l: V2[], z0 = -3.6, z1 = 0) => { part('body', 'painted plank', cut(l, z0, z1, .12)); part('rim', 'bare wood', cut(l, z1 - .45, z1 + .02, .02)) }

export function idea(which: string): void {
  if (which === 'idea-a') { // grandmother's radio: a church window on four feet, valves and a mast on top, unplugged
    box([[-3.7, .55], [-4.05, 1.2], ...bendy([[-4.3, 3.2], [-4.42, 6.4]], 3), ...arc(-.15, 6.7, 4.3, 3.9, -86, 86, 22, 2.05), [4.2, 6.2], [4.12, 3], [3.95, 1.2], [3.6, .55]])
    feet([[-3.2], [-.9, .5], [3.1]]); dial(-.1, 7.35, 2.75); speaker(-1.5, 4.0, 2.4); knob('door', 3.1, 1.85, 1.2); keys(); lip(); deck()
    bulb('one', -1.95, 3.3, -1.5, 3); bulb('two', 2.3, 2.2, -1.4, -5)
    part('mast1', 'iron', rod([[.7, 10.4, -1.6], [.42, 12.8, -1.1]], .25, 10)); part('mast2', 'iron', rod([[.42, 12.7, -1.1], [.16, 14.5, -.6]], .17, 10)); part('mast3', 'iron', rod([[.16, 14.4, -.6], [0, 15.3, -.2]], .11, 8)); part('perch', 'bare wood', beam([-1.35, 14.27, .2], [1.35, 14.27, .2], .24, .9, [0, 0, 1], { bevel: .05 })); lamp()
    part('cable', 'rope', rod(curve([[-3.9, 8.9, -1], [-4.75, 8.5, -.7], [-5.0, 6.4, .2], [-4.8, 4.6, .3], [-4.92, 3.4, .3], [-4.82, 2.35, .3]], 5), .14, 8)); plug([-4.78, 1.35, .3]); chair(-.45, -.9)
  } else if (which === 'idea-b') { // the radio has grandmother's headphones on, crooked, and its aerial pulled out
    box([[-3.25, .5], [-3.5, .75], [-3.62, 3], [-3.6, 6], ...bendy([[-3.52, 8.5], [-3.28, 9.6], [-2.6, 10.28], [-1.7, 10.47]], 3), ...bendy([[1.6, 10.5], [2.6, 10.27], [3.22, 9.6], [3.42, 8.5], [3.62, 6.5], [4.08, 4.2], [4.6, 2.2], [4.75, 1.1], [4.45, .5]], 3)])
    feet([[-2.75], [3.7]]); dial(-.1, 7.3, 2.5); sun(-1.05, 4.1, 2.2); knob('door', 3.4, 1.75, 1.1); keys(); lip(); deck()
    bulb('one', -.75, 2.7, -1.5, 3); bulb('two', .95, 2.0, -1.5, -3); chair(-2.05, -.5)
    for (const [k, z] of [['a', -.9], ['b', -2.3]] as [string, number][]) part('band' + k, 'iron', rod(curve([[-4.55, 8.9, z], [-4.98, 10.4, z], [-4.35, 12.5, z * .9], [-2.4, 13.85, z * .7], [0, 14.1, z * .6], [2.4, 13.7, z * .7], [4.3, 12.0, z * .9], [5.02, 9.7, z], [5.0, 8.1, z], [4.7, 6.6, z]], 5), .22, 8))
    part('perch', 'leather', cut([[-1.7, 13.86], [-.95, 14.4], [.95, 14.4], [1.7, 13.92], [1.5, 13.56], [0, 13.86], [-1.5, 13.5]], -1.8, .9, .06)); lamp()
    for (const [n, x, y, s, t] of [['L', -3.36, 8.82, -1, -9], ['R', 3.42, 6.35, 1, -7]] as [string, number, number, number, number][]) part('cup' + n, 'iron', moved(lathe([[1.4, -.1], [1.58, .06], [1.64, .32], [1.58, .56], [1.5, .64], [1.6, .74], [1.6, 1.16], [1.4, 1.46], [.8, 1.64], [0, 1.68]], 32), chain(turnZ(-90 * s + t), shift([x, y, -1.6]))))
    part('cable', 'rope', rod(curve([[-3.4, 1.6, -1.2], [-3.95, 1.7, -.6], [-4.25, 3.4, .1], [-4.45, 5.6, .5], [-4.75, 6.55, .7], [-5.02, 6.0, .7], [-4.98, 4.6, .55], [-4.92, 3.9, .5]], 5), .14, 8)); plug([-4.9, 2.9, .5], 2)
    part('air0', 'iron', lathe([[.5, 10.1], [.42, 10.6], [.2, 10.85], [0, 10.9]], 12, 0, 2.35, -1.7)); part('air1', 'iron', rod([[2.35, 10.4, -1.7], [3.45, 12.55, -1.6]], .3, 10)); part('air2', 'iron', rod([[3.4, 12.45, -1.6], [4.35, 14.35, -1.5]], .2, 10)); part('air3', 'iron', rod([[4.3, 14.25, -1.5], [4.95, 15.75, -1.4]], .12, 8)); part('tip', 'brass', lathe([[0, 15.6], [.2, 15.67], [.28, 15.85], [.2, 16.05], [0, 16.12]], 10, 0, 4.97, -1.4))
  } else { // a portable one: handle, aerial pulled out at an angle, tuning wheel at the side
    box([[-3.6, .55], [-3.95, 1.0], [-4.15, 5], ...bendy([[-4.1, 8.0], [-3.75, 9.2], [-2.7, 9.75]], 4), ...bendy([[2.6, 9.6], [3.65, 9.0], [4.05, 7.8]], 4), [4.15, 5], [3.95, 1.0], [3.6, .55]])
    feet([[-2.9], [2.9]]); dial(-.05, 6.95, 2.5); speaker(-1.45, 3.85, 2.3); knob('door', 3.0, 1.8, 1.15); keys(); lip()
    part('handle', 'leather', beam([-3.1, 10.62, .2], [3.1, 10.62, .2], .36, 2.2, [0, 0, 1], { bevel: .1 })); for (const s of [-1, 1]) part('hold' + s, 'iron', rod(curve([[s * 3.7, 8.7, 0], [s * 3.75, 10.0, 0], [s * 3.4, 10.55, 0], [s * 2.8, 10.62, 0]], 4), .22, 8))
    part('wheel', 'iron', moved(lathe([[1.4, 0], [1.4, .8], [1.25, .95], [0, 1.0]], 26, 0, 0, 0, { wob: (i, j) => j < 3 ? [i % 2 ? .06 : -.04, 0] : [0, 0] }), chain(turnZ(-90), shift([4.1, 6.2, -1.6]))))
    part('air1', 'iron', rod([[3.75, 8.9, -1.4], [2.5, 11.3, -1.1]], .3, 10)); part('air2', 'iron', rod([[2.55, 11.2, -1.1], [1.25, 13.6, -.7]], .21, 10)); part('air3', 'iron', rod([[1.3, 13.5, -.7], [.1, 15.5, -.2]], .13, 8)); part('perch', 'bare wood', beam([-1.0, 14.28, .2], [1.2, 14.28, .2], .24, .9, [0, 0, 1], { bevel: .05 })); lamp(); chair(-1.7, .1)
  }
  void TAU; void slab
}
