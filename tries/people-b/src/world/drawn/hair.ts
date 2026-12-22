/**
 * Hair, drawn as a few big shapes with two or three lines that say which way it was combed.
 * Every style is a Top (see head.ts): what's behind the head, what's on the forehead, what's in front.
 */
import type { Top } from './head'
import { LAMPS, LIGHT, SHADE, way, type Paper } from './paper'
import type { Who } from './person'
import { mix, sides, spine, type Way } from './way'

/** Which bucket of turns we're in, so that the cuts of a shape can be remembered. */
const turn = (W: Who): number => Math.round(W.H.t * 5)

// hair that lies on the skull: nine points round the outside, from the near ear over the top to the far temple, and seven back along the hairline
const CAP_F = [-0.84, -0.22, -1.0, 0.2, -0.92, 0.72, -0.52, 1.08, 0, 1.18, 0.52, 1.08, 0.92, 0.72, 1.0, 0.2, 0.84, -0.22, 0.76, 0.08, 0.68, 0.42, 0.4, 0.64, 0, 0.7, -0.4, 0.64, -0.68, 0.42, -0.76, 0.08]
const CAP_T = [-0.42, -0.32, -0.86, -0.04, -1.03, 0.5, -0.72, 1.0, -0.06, 1.17, 0.45, 1.03, 0.77, 0.66, 0.8, 0.36, 0.72, 0.2, 0.66, 0.4, 0.56, 0.56, 0.36, 0.68, 0.06, 0.68, -0.22, 0.54, -0.36, 0.26, -0.38, -0.04]
const CAP_S = [-0.12, -0.32, -0.62, -0.14, -1.08, 0.4, -0.86, 0.98, -0.16, 1.17, 0.36, 1.02, 0.66, 0.7, 0.7, 0.45, 0.62, 0.3, 0.58, 0.46, 0.48, 0.6, 0.32, 0.68, 0.12, 0.66, -0.02, 0.5, -0.08, 0.26, -0.1, 0]

/** Hair on the skull. `full` lifts it off, `line` moves the hairline up, `tuck` ends it above the ears. */
export function crown(P: Paper, W: Who, mat: string, o: { full?: number; line?: number; bump?: (i: number) => number; ink?: number } = {}): void {
  const H = W.H, w = H.shape(CAP_F, CAP_T, CAP_S), full = o.full ?? 1
  for (let i = 0; i < 16; i++) { if (i < 9) { const k = (i === 0 || i === 8 ? 1 : full) + (o.bump?.(i) ?? 0), cy = 0.25; w.x[i] = w.x[i]! * k; w.y[i] = cy + (w.y[i]! - cy) * k } else w.y[i]! += (o.line ?? 0) * (i === 9 || i === 15 ? 0.3 : 1) }
  const f = P.curve(H.wear(w), true); P.group().dip(mat).bulge(0.8).outline(f, true, 0, o.ink ?? 0.95).cut(f, 'crown' + turn(W))
}
/** lines that say how it's combed: from, over, to, in head units */
export function strands(P: Paper, W: Who, mat: string, list: readonly (readonly number[])[], ink = 0.5): void { if (!P.fine) return; P.dip(mat); for (const l of list) P.stroke(P.curve(W.H.wear(way().all(l))), ink, 1) }
/** a light stroke where hair shines */
export function shine(P: Paper, W: Who, mat: string, p: readonly number[]): void { P.dip(mat).tone(LIGHT).bulge(0.3).blob(P.curve(W.H.wear(way().all(p)), true)).tone(LAMPS) }
/** What still shows under a hat: the hair behind the ear and down the neck. The ear is drawn on top of it, then comes `sideburn`. */
export function nape(P: Paper, W: Who, mat: string, long = 0): void {
  const H = W.H, k = H.key.bind(H), low = -0.3 - long, x = k(-0.8, -0.5, -0.14)
  const f = P.curve(H.wear(way().to(x, 0.62, -1).to(k(-0.98, -0.96, -0.98), 0.62, -1).to(k(-1.04, -1.04, -1.08), 0.16).to(k(-0.98, -0.97, -1.02), low + 0.06).to(k(-1.06, -1.05, -1.1), low - 0.14, -1).to(k(-0.9, -0.82, -0.84), low - 0.13).to(k(-0.84, -0.74, -0.68), low - 0.24, -1).to(k(-0.78, -0.6, -0.48), low - 0.1).to(k(-0.76, -0.5, -0.32), low - 0.14, -1).to(k(-0.74, -0.42, -0.14), low + 0.14).to(k(-0.76, -0.42, -0.1), 0.24)), true)
  P.group().dip(mat).bulge(0.7).outline(f, true, 0, 0.9).cut(f)
  strands(P, W, mat, [[k(-0.94, -0.84, -0.8), 0.4, k(-0.98, -0.9, -0.9), 0, k(-0.9, -0.84, -0.8), low], [k(-0.86, -0.66, -0.56), 0.3, k(-0.88, -0.7, -0.62), 0, k(-0.8, -0.62, -0.5), low]])
}
/** The bit of hair in front of the ears. */
export function sideburn(P: Paper, W: Who, mat: string, long = 0): void {
  const H = W.H, k = H.key.bind(H), one = (x: number, m: number): void => { const f = P.curve(H.wear(way().to(x - 0.1 * m, 0.6, -1).to(x + 0.1 * m, 0.6, -1).to(x + 0.06 * m, 0.2).to(x - 0.02 * m, -0.06 - long, -1).to(x - 0.09 * m, 0.2)), true); P.dip(mat).bulge(0.4).outline(f, true, 0, 0.7).cut(f) }
  P.group(); one(k(-0.74, -0.42, -0.14), 1); if (H.t < 0.8) one(k(0.74, 0.68, 0.6), -k(1, 0.6, 0.3))
}
/** A lock with a point: from its root, through its middle, to its tip. */
export function lock(P: Paper, W: Who, mat: string, x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, thick: number, ink = 0.8): void {
  const m = spine(way().to(x0, y0, thick).to(x1, y1, thick * 0.95).to(x2, y2, 0.008), way(), P.fine ? 5 : 3), l = way(), r = way(); sides(m, l, r)
  const a = W.H.wear(l), b = W.H.wear(r), all = way().add(a).back(b); P.dip(mat).bulge(0.7).outline(all, true, 0, ink).band(a, b)
}

/** Short hair in four kinds: combed over with a quiff, spikes, a side parting, a bowl. */
export function short(mat: string, kind: number, full = 1.03): Top {
  return {
    tucked: kind !== 3,
    over(P, W) {
      // spikes grow out from under the rest
      if (kind === 1) { const q = W.H.key.bind(W.H); P.group(); for (const [x, y, a, l] of [[-0.86, 0.2, 2.9, 0.34], [-0.86, 0.62, 2.55, 0.36], [-0.56, 0.96, 2.1, 0.4], [-0.1, 1.1, 1.75, 0.4], [0.36, 1.04, 1.2, 0.36], [0.74, 0.76, 0.75, 0.3]] as const) { const u = x * q(1, x < 0 ? 1 : 0.8, x < 0 ? 1.06 : 0.7); lock(P, W, mat, u, y, u + Math.cos(a) * l * 0.55, y + Math.sin(a) * l * 0.55, u + Math.cos(a + 0.35) * l, y + Math.sin(a + 0.35) * l, 0.17, 0.95) } }
      const k = W.H.key.bind(W.H)
      crown(P, W, mat, { full: full + (kind === 1 ? 0.04 : 0), line: kind === 3 ? -0.16 : kind === 2 ? 0.04 : 0, bump: kind === 1 ? i => (i > 1 && i < 8 && i % 2 ? 0.1 : 0) : undefined })
      if (kind === 0) { lock(P, W, mat, k(0.1, 0.22, 0.2), 0.84, k(0.44, 0.62, 0.58), 1.16, k(0.72, 0.98, 0.9), 0.98, 0.18); lock(P, W, mat, k(-0.2, 0, 0), 0.9, k(0.1, 0.32, 0.3), 1.2, k(0.4, 0.66, 0.6), 1.26, 0.15); strands(P, W, mat, [[k(-0.6, -0.72, -0.8), 0.6, k(-0.4, -0.4, -0.4), 0.92, k(0, 0.05, 0), 1.02], [k(-0.6, -0.6, -0.6), 0.3, k(-0.5, -0.5, -0.5), 0.62, k(-0.2, -0.16, -0.1), 0.8]]) }
      else if (kind === 1) { for (const [a, b] of [[-0.42, 0.3], [-0.05, 0.42], [0.3, 0.6]] as const) lock(P, W, mat, a + k(0, 0.12, 0.12), 0.8, a + k(0.02, 0.18, 0.18), 0.62, b * 0.6 + k(-0.1, 0.06, 0.1), 0.44, 0.13, 0.7) }
      else if (kind === 2) { const x = k(0.3, 0.4, 0.4); lock(P, W, mat, x, 0.92, k(-0.1, 0.02, 0.1), 0.72, k(-0.62, -0.36, -0.1), 0.42, 0.17); lock(P, W, mat, x + 0.02, 0.94, k(0.55, 0.62, 0.55), 0.78, k(0.74, 0.74, 0.64), 0.46, 0.12); strands(P, W, mat, [[x, 0.98, k(-0.2, -0.3, -0.3), 1.0, k(-0.7, -0.82, -0.9), 0.62]]) }
      else strands(P, W, mat, [[k(-0.1, 0.05, 0.1), 1.1, k(-0.36, -0.3, -0.2), 0.86, k(-0.5, -0.36, -0.16), 0.56], [k(0.05, 0.16, 0.18), 1.1, k(0.2, 0.36, 0.34), 0.84, k(0.26, 0.42, 0.4), 0.58], [k(-0.2, -0.3, -0.4), 1.08, k(-0.7, -0.76, -0.8), 0.7, k(-0.8, -0.8, -0.8), 0.2]])
    },
  }
}
/** Nothing on top but a shine, and a bit that held on over the ears. */
export function bald(mat: string, wisps = true): Top {
  return {
    over(P, W, L) {
      const k = W.H.key.bind(W.H), H = W.H
      P.dip(L.skin).tone(LIGHT).bulge(0).blob(P.curve(H.wear(way().all([k(-0.5, -0.42, -0.4), 0.66, k(-0.34, -0.2, -0.18), 0.84, k(-0.1, 0.04, 0.06), 0.9, k(-0.2, -0.06, -0.04), 0.78, k(-0.38, -0.26, -0.24), 0.62])), true)).tone(LAMPS)
      const side = (x: number, m: number): void => { const f = P.curve(H.wear(way().all([0.06, 0.46, -0.16, 0.5, -0.34, 0.34, -0.42, 0.08, -0.36, -0.2, -0.2, -0.32, -0.1, -0.16, -0.08, 0.1, 0.02, 0.26], x, 0, m, 1)), true); P.group().dip(mat).bulge(0.7).outline(f, true, 0, 0.85).blob(f) }
      side(k(-0.74, -0.48, -0.3), 1); if (H.t < 0.5) side(k(0.74, 0.74, 0.7), 0.5)
      if (wisps) { P.dip(mat); for (const [x, y, d] of [[-0.1, 1.02, 0.12], [0.02, 1.03, 0.2], [0.14, 1.0, 0.28]] as const) P.stroke(P.curve(H.wear(way().to(x, y - 0.04).to(x + d * 0.3, y + 0.16).to(x + d, y + 0.22))), 0.55, 0.5) }
    },
  }
}
/** A cloud. Its edge is made of curls, and they never all have the same size. */
export function curls(mat: string, big = 1.36, seed = 0): Top {
  const puff = (i: number): number => 0.86 + 0.22 * Math.abs(Math.sin(i * 2.4 + seed))
  const cloud = (P: Paper, W: Who, from: number, to: number, n: number, cx: number, cy: number, rx: number, ry: number): Way => {
    const w = way(), k = P.fine ? 6 : 3
    for (let i = 0; i < n; i++) { const a0 = mix(from, to, i / n), a1 = mix(from, to, (i + 1) / n), r = puff(i), x0 = cx + Math.cos(a0) * rx, y0 = cy + Math.sin(a0) * ry, x1 = cx + Math.cos(a1) * rx, y1 = cy + Math.sin(a1) * ry, d = Math.hypot(x1 - x0, y1 - y0) * 0.62 * r, am = (a0 + a1) / 2; for (let j = 0; j < k; j++) { const t = j / k, b = Math.sin(Math.PI * t); w.to(mix(x0, x1, t) + Math.cos(am) * d * b, mix(y0, y1, t) + Math.sin(am) * d * b, j ? 1 : 0.8) } }
    return W.H.wear(w)
  }
  return {
    back(P, W) { const k = W.H.key.bind(W.H), cx = k(0, -0.14, -0.26), f = cloud(P, W, -0.5, Math.PI * 1.3, 10, cx, 0.32, big * 0.92, big * 0.86), c = way(); c.to(W.H.px(cx, 0.3), W.H.py(cx, 0.3)); P.group().dip(mat).bulge(0.85).outline(f, false, 1).blob(f, c.x[0]!, c.y[0]!) },
    over(P, W) {
      const H = W.H, k = H.key.bind(H), cx = k(0, 0.04, 0.06)
      const f = way().add(cloud(P, W, 0.36, Math.PI - k(0.36, 0.15, 0.05), 6, cx, 0.36, k(0.92, 0.86, 0.8), 0.78)); const inner = P.curve(H.wear(way().all([k(-0.74, -0.46, -0.24), 0.34, k(-0.4, -0.2, 0), 0.62, k(0, 0.12, 0.2), 0.66, k(0.42, 0.44, 0.44), 0.6, k(0.74, 0.7, 0.62), 0.38])))
      f.back(inner); f.back(way()); P.group().dip(mat).bulge(0.8).outline(f, true, 0, 0.8).cut(f)
      strands(P, W, mat, [[k(-0.6, -0.5, -0.5), 0.8, k(-0.42, -0.34, -0.34), 0.94, k(-0.26, -0.2, -0.2), 0.84], [k(0.1, 0.2, 0.2), 1.0, k(0.28, 0.36, 0.34), 1.08, k(0.42, 0.48, 0.44), 0.94], [k(-0.9, -0.9, -1), 0.3, k(-0.98, -1.02, -1.1), 0.1, k(-0.84, -0.86, -0.9), 0]])
    },
  }
}
/** Pulled back and up into a bun. `r` is how big it is, `stick` what holds it. */
export function bun(mat: string, r = 0.6, stick = 'wood', x = -0.45, y = 1.42, sway = 0): Top {
  return {
    back(P, W) {
      const H = W.H, k = H.key.bind(H), a = (W.S[sway]?.a ?? 0) * H.m, cx = k(0, x, x * 1.35) + a * 0.7, cy = y - Math.abs(a) * 0.1, tilt = -0.5 - a * 0.7
      if (stick) { const l = r * 1.5; P.group(); for (const q of [1]) { const m = way().to(cx - Math.cos(tilt) * l * q, cy - Math.sin(tilt) * l * q, 0.05).to(cx + Math.cos(tilt) * l * q, cy + Math.sin(tilt) * l * q, 0.05), A = way(), B = way(); sides(m, A, B); const u = H.wear(A), v = H.wear(B); P.dip(stick).bulge(0.8).outline(way().add(u).back(v), true, 0, 0.8).band(u, v) } }
      const f = H.wear(way().round(cx, cy, r, r * 0.92, P.fine ? 26 : 13, a)); P.group().dip(mat).bulge(0.88).outline(f).blob(f)
      strands(P, W, mat, [[cx - r * 0.7, cy - r * 0.2, cx - r * 0.2, cy + r * 0.55, cx + r * 0.5, cy + r * 0.5], [cx - r * 0.3, cy - r * 0.55, cx + r * 0.15, cy + r * 0.1, cx + r * 0.72, cy + r * 0.05], [cx - r * 0.1, cy + r * 0.05, cx + r * 0.12, cy - r * 0.2, cx + r * 0.34, cy - r * 0.45]], 0.55); shine(P, W, mat, [cx - r * 0.6, cy + r * 0.3, cx - r * 0.36, cy + r * 0.62, cx - r * 0.05, cy + r * 0.74, cx - r * 0.3, cy + r * 0.5])
    },
    over(P, W) {
      const H = W.H, k = H.key.bind(H); crown(P, W, mat, { full: 1.01, line: 0.02 }); const cx = k(0, x * 0.9, x * 1.2)
      strands(P, W, mat, [[k(0.56, 0.6, 0.52), 0.56, k(0.3, 0.32, 0.2), 0.92, cx + 0.1, 1.12], [k(0, 0.12, 0.16), 0.7, k(0, -0.02, 0), 0.94, cx, 1.1], [k(-0.52, -0.3, -0.08), 0.46, k(-0.5, -0.5, -0.4), 0.82, cx - 0.1, 1.06], [k(-0.8, -0.42, -0.16), 0, k(-0.86, -0.72, -0.7), 0.4, k(-0.5, -0.74, -0.9), 0.9]])
    },
  }
}
/** A long braid that hangs down behind or over the shoulder, and swings. Uses the swing number `sway`. */
export function braid(mat: string, ribbon: string, n = 5, sway = 0): Top {
  return {
    back(P, W) {
      const H = W.H, k = H.key.bind(H), a = W.S[sway]?.a ?? 0; let x = k(-0.5, -0.86, -0.98), y = -0.3; P.group()
      const link: [number, number, number][] = []; for (let i = 0; i < n; i++) { const r = 0.3 - 0.028 * i, d = -Math.PI / 2 + a * H.m * (0.5 + i * 0.32) - 0.12 + 0.05 * i; link.push([x, y, r]); x += Math.cos(d) * r * 1.2; y += Math.sin(d) * r * 1.2 }
      const t = P.curve(H.wear(way().all([-0.09, 0.05, 0.09, 0.05, 0.15, -0.26, 0, -0.2, -0.15, -0.28], x, y)), true); P.dip(mat).bulge(0.7).outline(t, true, 0, 0.8).cut(t)
      for (let i = n - 1; i >= 0; i--) { const [u, v, r] = link[i]!, q = i % 2 ? 1 : -1, f = P.curve(H.wear(way().all([-0.75, 0.35, 0, 0.75, 0.8, 0.3, 0.72, -0.4, 0.1 * q, -0.78, -0.72, -0.42], u, v, r)), true); P.group().dip(mat).bulge(0.8).outline(f, true, 0, 0.85).blob(f); strands(P, W, mat, [[u - r * 0.4 * q, v + r * 0.5, u, v, u + r * 0.3 * q, v - r * 0.55]], 0.5) }
      const b = H.wear(way().round(x, y + 0.08, 0.13, 0.09, P.fine ? 12 : 7)); P.group().dip(ribbon).bulge(0.7).outline(b, true, 0, 0.75).blob(b)
    },
    over(P, W) { const k = W.H.key.bind(W.H); crown(P, W, mat, { full: 1.02 }); strands(P, W, mat, [[k(0.02, 0.16, 0.2), 0.72, k(0, 0.06, 0.08), 0.94, k(0, -0.06, -0.1), 1.14], [k(-0.1, 0, 0.06), 0.72, k(-0.5, -0.42, -0.4), 0.7, k(-0.86, -0.82, -0.86), 0.2], [k(-0.06, -0.02, 0), 0.9, k(-0.5, -0.5, -0.5), 0.92, k(-0.9, -0.94, -1), 0.5], [k(0.12, 0.26, 0.28), 0.74, k(0.45, 0.52, 0.48), 0.76, k(0.8, 0.74, 0.64), 0.44]]) },
  }
}
export { SHADE }
