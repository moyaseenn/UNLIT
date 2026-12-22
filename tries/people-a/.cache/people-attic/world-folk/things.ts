/**
 * What people hold, and who sits on their shoulders. Every hand in this town is busy with a real
 * thing. A thing is built round the frame of a closed hand: y runs up through the fist to the
 * thumb, z out of the palm.
 */
import { cols, drawn, FP, grip, type Making } from './parts'
import { B } from './rig'
import { add, frame, hoops, lerp, place, strand, unit, type Frame, type Hold, type V3 } from './skin'
import { block, dye, lump, tail } from './wardrobe'

const at = (f: Frame) => (x: number, y: number, z: number): V3 => place(f, [x, y, z])
/** A round stick between two points. */
export function stick(m: Making, a: V3, b: V3, r0: number, r1: number, hold: Hold, n = 5): void { m.s.sweep(strand([{ p: a, a: 0.001 }, { p: add(a, unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), 0.002), a: r0, sharp: true }, { p: b, a: r1, sharp: true }, { p: add(b, unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), 0.002), a: 0.001 }], [0, 0.3, 1]), { cols: cols(m, n), hold }) }

/** An old hand-held radio with a long springy aerial. */
export function handset(m: Making, i: 0 | 1): void {
  const { s, fine } = m, f = grip(m, i), hold: Hold = [B.prop + i, 1], P = at(f)
  s.ink('red'); s.as(21, 0); block(m, frame(P(0, 0, 0.006), f.y, f.z), [0.038, 0.090, 0.025], hold)
  s.ink('gold'); s.as(21, 1); s.sweep(hoops(frame(P(-0.020, 0.088, 0), f.y, f.z), [{ y: 0, a: 0.011, f: 0.011 }, { y: 0.022, a: 0.011, f: 0.011, sharp: true }, { y: 0.023, a: 0.001, f: 0.001 }]), { cols: cols(m, 6), hold })
  s.ink('hair'); s.as(22, 0); s.sweep(strand([{ p: P(0.022, 0.085, 0), a: 0.007 }, { p: P(0.024, 0.18, 0.002), a: 0.005 }, { p: P(0.030, 0.30, 0.010), a: 0.0045 }], f.z, fine), { cols: 4, hold })
  s.ink('gold'); s.as(22, 1); lump(m, frame(P(0.030, 0.305, 0.010), f.y, f.z), [0.013, 0.013, 0.013], hold, { cols: 6, fine: 1 })
}
/** A book. Open it lies on the palm, shut it is held by its back. */
export function book(m: Making, i: 0 | 1, mat: string, o: { open?: boolean; w?: number; h?: number } = {}): void {
  const { s } = m, f = grip(m, i), hold: Hold = [B.prop + i, 1], P = at(f), w = o.w ?? 0.085, h = o.h ?? 0.12
  if (!o.open) { s.ink(mat); s.as(21, 0); block(m, frame(P(0, 0.02, 0.012), f.y, f.x), [0.030, h, w], hold, 9); s.ink('cloth'); s.as(21, 1); block(m, frame(P(0, 0.024, 0.020), f.y, f.x), [0.022, h * 1.01, w * 0.98], hold, 9); return }
  for (const q of [1, -1]) { // two halves that lean towards the reader
    const c = P(q * w * 0.86, -0.01, 0.036), a = q * 0.38, out: V3 = unit([f.z[0] * Math.cos(a) - f.x[0] * Math.sin(a), f.z[1] * Math.cos(a) - f.x[1] * Math.sin(a), f.z[2] * Math.cos(a) - f.x[2] * Math.sin(a)])
    s.ink(mat); s.as(21, q > 0 ? 0 : 1); block(m, frame(c, f.y, out), [w * 0.98, h, 0.007], hold, 9)
    s.ink('cloth'); s.as(22, q > 0 ? 0 : 1); drawn(m, 'page', 0.5, 0.24, p => { for (let k = 0; k < 7; k++) p.line([[0.02 + 0.012 * (k % 2), 0.05 + k * 0.024], [0.23 - 0.02 * (k % 3), 0.052 + k * 0.024]], 0.005, [0.6, 0.6]).line([[0.27, 0.05 + k * 0.024], [0.48 - 0.03 * (k % 2), 0.052 + k * 0.024]], 0.005, [0.6, 0.6]) })
    s.sweep(hoops(frame(add(c, out, 0.010), f.y, out), [{ y: -h * 0.94, a: 0.001, f: 0.001 }, { y: -h * 0.94, a: w * 0.90, f: 0.010, n: 7, sharp: true }, { y: h * 0.94, a: w * 0.90, f: 0.010, n: 7, sharp: true }, { y: h * 0.94, a: 0.001, f: 0.001 }]), { cols: cols(m, 8), hold, uv: [0, 1, 0, 1] })
  }
}
/** A pencil, a baton, a brush. */
export function pencil(m: Making, i: 0 | 1, mat: string, long = 0.10): void { const f = grip(m, i), P = at(f), hold: Hold = [B.prop + i, 1]; m.s.ink(mat); m.s.as(21, 0); stick(m, P(0, -0.05, 0.004), P(0.006, long, 0.012), 0.009, 0.009, hold); m.s.ink('sand'); m.s.as(21, 1); m.s.sweep(strand([{ p: P(0.006, long, 0.012), a: 0.009 }, { p: P(0.0075, long + 0.030, 0.0145), a: 0.001 }], f.z), { cols: cols(m, 5), hold }) }
/** A bowl under the arm or on the palm. */
export function bowl(m: Making, i: 0 | 1, mat: string, inside: string, r = 0.13): void {
  const { s } = m, f = grip(m, i), hold: Hold = [B.prop + i, 1], g = frame(at(f)(0, 0.0, 0.028), f.z, f.y)
  const near = m.fine > 1; s.ink(mat); s.as(21, 0); s.sweep(hoops(g, near ? [{ y: -0.012, a: 0.001, f: 0.001 }, { y: -0.012, a: r * 0.46, f: r * 0.46, sharp: true }, { y: 0.004, a: r * 0.50, f: r * 0.50 }, { y: r * 0.34, a: r * 0.88, f: r * 0.88 }, { y: r * 0.80, a: r * 1.02, f: r * 1.02 }, { y: r * 0.88, a: r * 1.09, f: r * 1.09 }, { y: r * 0.93, a: r * 1.06, f: r * 1.06 }, { y: r * 0.90, a: r * 0.96, f: r * 0.96 }] : [{ y: -0.012, a: r * 0.3, f: r * 0.3 }, { y: 0, a: r * 0.52, f: r * 0.52 }, { y: r * 0.36, a: r * 0.90, f: r * 0.90 }, { y: r * 0.88, a: r * 1.09, f: r * 1.09 }, { y: r * 0.92, a: r * 0.97, f: r * 0.97 }], near ? 2 : 1), { cols: near ? cols(m, 12) : 10, hold })
  s.ink(inside); s.as(21, 1); s.sweep(hoops(g, [{ y: r * 0.80, a: r * 0.99, f: r * 0.99 }, { y: r * 0.86, a: r * 0.5, f: r * 0.5, x: r * 0.1 }, { y: r * 0.98, a: r * 0.16, f: r * 0.16, x: r * 0.16 }, { y: r * 1.02, a: 0.001, f: 0.001, x: r * 0.2 }].slice(near ? 0 : 1), near ? 2 : 1), { cols: near ? cols(m, 10) : 8, hold })
}
/** A long spoon: the round end up, or down when somebody stirs. */
export function spoon(m: Making, i: 0 | 1, mat: string, o: { long?: number; down?: boolean } = {}): void {
  const f = grip(m, i), P = at(f), hold: Hold = [B.prop + i, 1], L = o.long ?? 0.24, q = o.down ? -1 : 1
  m.s.ink(mat); m.s.as(21, 0); stick(m, P(0, -0.07 * q, 0), P(0, L * q, 0), 0.011, 0.009, hold); m.s.as(21, 1); lump(m, frame(P(0, (L + 0.045) * q, 0), f.y, f.z), [0.036, 0.052, 0.016], hold, { cols: 8 })
}
/** A big spanner. */
export function wrench(m: Making, i: 0 | 1, mat = 'steel', k = 1): void {
  const { s } = m, f = grip(m, i), P = at(f), hold: Hold = [B.prop + i, 1], L = 0.30 * k
  s.ink(mat); s.as(21, 0); s.sweep(strand([{ p: P(0, -0.13 * k, 0), a: 0.002 }, { p: P(0, -0.12 * k, 0), a: 0.034 * k, f: 0.016 * k }, { p: P(0, -0.06 * k, 0), a: 0.023 * k, f: 0.013 * k }, { p: P(0, L * 0.72, 0), a: 0.024 * k, f: 0.013 * k }, { p: P(0, L * 0.92, 0), a: 0.056 * k, f: 0.017 * k }, { p: P(0, L * 1.06, 0), a: 0.062 * k, f: 0.017 * k, sharp: true }, { p: P(0, L * 1.07, 0), a: 0.002 }], f.z, m.fine > 1 ? 2 : 1), { cols: cols(m, 7), hold })
  for (const q of [1, -1]) { s.as(21, q > 0 ? 1 : 2); s.sweep(strand([{ p: P(q * 0.040 * k, L * 1.0, 0), a: 0.022 * k, f: 0.017 * k }, { p: P(q * 0.046 * k, L * 1.20, 0), a: 0.022 * k, f: 0.017 * k }, { p: P(q * 0.026 * k, L * (q > 0 ? 1.40 : 1.31), 0), a: 0.016 * k, f: 0.015 * k, sharp: true }, { p: P(q * 0.022 * k, L * (q > 0 ? 1.42 : 1.33), 0), a: 0.001 }], f.z, 1), { cols: cols(m, 5), hold }) }
}
/** A pocket watch that dangles from its chain, the dial to the front. It hangs on a bone of its own. */
export function watch(m: Making, i: 0 | 1): void {
  const { s } = m, o = grip(m, i).o, hold: Hold = [B.dangle, 1], r = 0.062, near = m.fine > 1, C: V3 = [o[0], o[1] - 0.085 - r, o[2]], g = frame(C, [0, 0, 1], [0, 1, 0]); m.at[B.dangle] = o
  s.ink('gold'); s.as(21, 0); s.sweep(strand([{ p: add(o, [0, 0.03, 0]), a: 0.007 }, { p: add(o, [0, -0.075, 0]), a: 0.007 }], [0, 0, 1]), { cols: 4, hold })
  s.as(21, 1); s.sweep(hoops(g, near ? [{ y: -0.014, a: 0.001, f: 0.001 }, { y: -0.012, a: r * 0.8, f: r * 0.8 }, { y: 0.0, a: r, f: r }, { y: 0.012, a: r * 0.95, f: r * 0.95 }, { y: 0.013, a: r * 0.82, f: r * 0.82 }] : [{ y: -0.014, a: 0.001, f: 0.001 }, { y: 0.0, a: r, f: r }, { y: 0.012, a: r * 0.84, f: r * 0.84 }], 1), { cols: cols(m, 9), hold }); s.as(21, 2); lump(m, frame(add(C, [0, r * 1.14, 0]), [0, 1, 0], [0, 0, 1]), [0.014, 0.016, 0.014], hold, { cols: 5, fine: 1 })
  s.ink('cloth'); s.as(22, 0); drawn(m, 'dial', 0.124, 0.124, p => { p.line([[0.062, 0.062], [0.062, 0.100]], 0.008, [1, 1]).line([[0.062, 0.062], [0.088, 0.050]], 0.008, [1, 1]); for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; p.line([[0.062 + Math.sin(a) * 0.046, 0.062 + Math.cos(a) * 0.046], [0.062 + Math.sin(a) * 0.053, 0.062 + Math.cos(a) * 0.053]], 0.005, [1, 1]) } })
  const N = cols(m, 9), v0 = s.n; s.net(1, N, (q, c) => { const a = (c / N) * Math.PI * 2, k = q ? r * 0.85 : 0; return [C[0] + Math.sin(a) * k, C[1] + Math.cos(a) * k, C[2] + 0.015 - q * 0.001] }, () => [0, 0, 1], hold, { closed: true })
  for (let v = v0; v < s.n; v++) { s.uv[v * 2] = 0.5 + (s.p[v * 3]! - C[0]) / 0.124; s.uv[v * 2 + 1] = 0.5 + (s.p[v * 3 + 1]! - C[1]) / 0.124 }
}
/** A paper windmill on a stick. Its wheel looks to the front and has a bone of its own. */
export function pinwheel(m: Making, i: 0 | 1, a: string, b: string): void {
  const { s } = m, f = grip(m, i), n = i ? f.x.map(v => -v) as V3 : f.x, w = f.z, P = at(f), hold: Hold = [B.prop + i, 1], hub = add(P(0, 0.25, 0), n, 0.022), W: Hold = [B.wheel, 1]; m.at[B.wheel] = hub
  s.ink('wood'); s.as(21, 0); stick(m, P(0, -0.09, 0), P(0, 0.26, 0), 0.008, 0.008, hold)
  for (let k = 0; k < 4; k++) { // four bent sails
    const t = (k * Math.PI) / 2, r = 0.125, e = (u: number, q: number, z: number): V3 => add(add(add(hub, w, (u * Math.cos(t) - q * Math.sin(t)) * r), f.y, (u * Math.sin(t) + q * Math.cos(t)) * r), n, z)
    s.ink(k % 2 ? a : b); s.as(22, k); s.net(2, 2, (q, c) => [[e(0, 0, 0.014), e(0.06, 0.05, 0.016), e(0.02, 0.16, 0.012)], [e(0.42, 0.0, 0.004), e(0.52, 0.34, 0.030), e(0.30, 0.52, 0.026)], [e(0.98, 0.0, 0), e(1.0, 0.42, 0.010), e(0.92, 0.80, 0.012)]][q]![c]!, () => n, W)
  }
  s.ink('gold'); s.as(22, 4); lump(m, frame(add(hub, n, 0.020), n, f.y), [0.015, 0.012, 0.015], W, { cols: 6, fine: 1 })
}

/** A cat on somebody's left shoulder: it looks forward over the edge, its paws hang down in front, its tail down the back. */
export function cat(m: Making, sh: V3, k: number, mat: string, light: string): void {
  const { s, at: J, fine } = m, P = (x: number, y: number, z: number): V3 => add(sh, [x * k, y * k, z * k]), b = B.pet, body: Hold = [b, 1]
  J[b] = P(-0.03, 0.02, -0.06); J[b + 1] = P(0.02, 0.10, 0.05); J[b + 2] = P(-0.08, -0.05, -0.22); J[b + 3] = P(-0.12, -0.24, -0.27)
  s.ink(mat); s.as(23, 0); drawn(m, 'catback', 0.7, 0.42, p => { for (const [y, w] of [[0.10, 0.010], [0.18, 0.012], [0.26, 0.012]] as const) { p.line([[0.25, y], [0.35, y + 0.02], [0.45, y]], w, [0, 0]) } })
  s.sweep(strand([{ p: P(-0.07, -0.13, -0.22), a: 0.003 }, { p: P(-0.07, -0.08, -0.21), a: 0.085 * k, f: 0.07 * k }, { p: P(-0.05, 0.01, -0.13), a: 0.098 * k, f: 0.080 * k }, { p: P(-0.01, 0.055, -0.02), a: 0.082 * k, f: 0.068 * k }, { p: P(0.02, 0.075, 0.05), a: 0.060 * k, f: 0.055 * k }, { p: P(0.02, 0.080, 0.08), a: 0.003 }], [0, 1, 0], fine > 1 ? 2 : 1), { cols: cols(m, 8), hold: body, uv: [0.5, 1.5, 0, 1] })
  for (const q of [1, -1]) { s.ink(mat); s.as(23, q > 0 ? 1 : 2); s.sweep(strand([{ p: P(0.02 + q * 0.045, 0.04, 0.04), a: 0.026 * k }, { p: P(0.02 + q * 0.052, 0.0, 0.10), a: 0.026 * k }, { p: P(0.02 + q * 0.055, -0.07, 0.115), a: 0.025 * k }], [0, 0, 1], fine > 1 ? 2 : 1), { cols: cols(m, 6), hold: body }); s.ink(light); s.as(23, 3); lump(m, frame(P(0.02 + q * 0.055, -0.085, 0.118), [0, 1, 0], [0, 0, 1]), [0.030 * k, 0.026 * k, 0.032 * k], body, { cols: 6, fine: 1 }) }
  // the head: a wide bun with two ears, the face drawn on it
  const C = P(0.03, 0.145, 0.085), hd: Hold = [b + 1, 1]; s.ink(mat, 0, light); s.as(25, 0)
  drawn(m, 'catface', 0.72, 0.22, p => {
    p.fill([[0.36, 0.030], [0.305, 0.055], [0.315, 0.088], [0.36, 0.105], [0.405, 0.088], [0.415, 0.055]], 1)
    for (const q of [-1, 1]) { for (const dy of [-0.010, 0, 0.010]) p.dot(0.36 + q * 0.072, 0.120 + dy, 0.0135); p.line([[0.36, 0.070], [0.36 + q * 0.014, 0.056], [0.36 + q * 0.034, 0.064]], 0.007, [0.8, 0]); p.line([[0.36 + q * 0.080, 0.070], [0.36 + q * 0.135, 0.078]], 0.0045, [0.7, 0]); p.line([[0.36 + q * 0.080, 0.058], [0.36 + q * 0.130, 0.050]], 0.0045, [0.7, 0]) }
    p.fill([[0.348, 0.086], [0.372, 0.086], [0.36, 0.071]], 0, 1); for (const x of [-0.03, 0, 0.03]) p.line([[0.36 + x, 0.205], [0.36 + x * 0.8, 0.165]], 0.010, [0.9, 0])
  })
  s.sweep(hoops(frame(C, [0, 1, 0], [0.12, 0, 1]), [{ y: -0.076 * k, a: 0.002, f: 0.002 }, { y: -0.066 * k, a: 0.060 * k, f: 0.058 * k }, { y: -0.020 * k, a: 0.108 * k, f: 0.096 * k }, { y: 0.030 * k, a: 0.104 * k, f: 0.086 * k }, { y: 0.070 * k, a: 0.066 * k, f: 0.054 * k }, { y: 0.082 * k, a: 0.002, f: 0.002 }], fine > 1 ? 2 : 1), { cols: cols(m, 9), hold: hd, uv: [0.5, 1.5, 0, 1] })
  for (const q of [1, -1]) { s.ink(mat); s.as(25, q > 0 ? 1 : 2); s.sweep(strand([{ p: add(C, [q * 0.058 * k, 0.040 * k, 0.004]), a: 0.040 * k, f: 0.024 * k }, { p: add(C, [q * 0.076 * k, 0.092 * k, 0.002]), a: 0.024 * k, f: 0.014 * k }, { p: add(C, [q * 0.086 * k, 0.126 * k, 0]), a: 0.002 }], [0, 0, 1], 1), { cols: cols(m, 5), hold: hd }) }
  s.ink(mat); s.as(23, 5); s.sweep(strand([{ p: P(-0.07, -0.07, -0.21), a: 0.030 * k }, { p: P(-0.09, -0.18, -0.27), a: 0.028 * k }, { p: P(-0.12, -0.30, -0.27), a: 0.027 * k }, { p: P(-0.10, -0.40, -0.24), a: 0.025 * k }, { p: P(-0.05, -0.43, -0.22), a: 0.016 * k }, { p: P(-0.03, -0.42, -0.21), a: 0.002 }], [0, 0, -1], fine > 1 ? 2 : 1), { cols: cols(m, 6), hold: p => { const t = Math.max(0, Math.min(1, (J[b + 2]![1] - 0.05 * k - p[1]) / (0.22 * k))); return [b + 2, 1 - t, b + 3, t] } })
}
/** A small round bird, on a shoulder or a hat. */
export function bird(m: Making, o: V3, k: number, mat: string, light: string, on: number): void {
  const { s, at: J } = m, b = B.pet, P = (x: number, y: number, z: number): V3 => add(o, [x * k, y * k, z * k]), hold: Hold = [b, 1], hd: Hold = [b + 1, 1]; J[b] = [...o] as V3; J[b + 1] = P(0, 0.075, 0.02); void on
  s.ink(mat); s.as(23, 0); s.sweep(strand([{ p: P(0, 0.035, -0.15), a: 0.018 * k, f: 0.006 * k, sharp: true }, { p: P(0, 0.05, -0.09), a: 0.022 * k, f: 0.014 * k }, { p: P(0, 0.052, -0.03), a: 0.050 * k, f: 0.048 * k }, { p: P(0, 0.055, 0.02), a: 0.055 * k, f: 0.055 * k }, { p: P(0, 0.065, 0.06), a: 0.032 * k, f: 0.034 * k }, { p: P(0, 0.07, 0.075), a: 0.002 }], [0, 1, 0], m.fine > 1 ? 2 : 1), { cols: cols(m, 7), hold })
  s.ink(light); s.as(23, 1); lump(m, frame(P(0, 0.040, 0.035), [0, 1, 0], [0, 0, 1]), [0.038 * k, 0.040 * k, 0.036 * k], hold, { cols: 6, fine: 1 })
  s.ink(mat); s.as(25, 0); lump(m, frame(P(0, 0.115, 0.045), [0, 1, 0], [0, 0, 1]), [0.042 * k, 0.040 * k, 0.042 * k], hd, { cols: 7 }); s.ink('mustard'); s.as(25, 1); s.sweep(strand([{ p: P(0, 0.112, 0.078), a: 0.014 * k }, { p: P(0, 0.106, 0.118), a: 0.001 }], [0, 1, 0]), { cols: 4, hold: hd })
  s.ink('ink'); for (const q of [1, -1]) { s.as(25, q > 0 ? 2 : 3); lump(m, frame(P(q * 0.030, 0.122, 0.070), unit([q, 0.1, 0.8]), [0, 1, 0]), [0.008 * k, 0.004 * k, 0.010 * k], hd, { cols: 5, fine: 1 }) }
  s.ink('coral'); for (const q of [1, -1]) { s.as(23, q > 0 ? 2 : 3); stick(m, P(q * 0.018, 0.012, 0.012), P(q * 0.020, -0.012, 0.018), 0.005 * k, 0.005 * k, hold, 3) }
}
export { dye, FP, lerp, tail }
