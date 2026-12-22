/**
 * Hats, and everything else that's worn on a head. Drawn like the hair (see hair.ts), as Tops.
 */
import { crown, lock, nape, sideburn, strands } from './hair'
import type { HeadLook, Top } from './head'
import { LAMPS, LIGHT, SHADE, way, type Paper } from './paper'
import type { Who } from './person'
import { mix, type Way } from './way'

const all = (P: Paper, W: Who, p: readonly number[], closed = true): Way => P.curve(W.H.wear(way().all(p)), closed)
/** what a brim or an edge does to the forehead: a band of shade above the eyes, down to `low` */
export function shaded(P: Paper, W: Who, L: HeadLook, low: number, dip = 0.08): void {
  const k = W.H.key.bind(W.H); P.dip(L.skin).tone(SHADE).bulge(0).blob(all(P, W, [k(-0.8, -0.74, -0.5), low + 0.02, k(-0.8, -0.8, -0.6), 0.6, k(-0.4, -0.36, -0.3), 0.92, k(0.05, 0.05, 0), 0.97, k(0.46, 0.45, 0.4), 0.86, k(0.79, 0.68, 0.62), 0.5, k(0.8, 0.645, 0.57), low, k(0.4, 0.4, 0.36), low - dip, k(-0.2, -0.1, -0.1), low - dip])).tone(LAMPS)
}

export interface HatLook { mat: string; band: string; hair: string; /** how far the brim goes out, how much it curls up at the sides, height of the crown, how wide the top is against the bottom, 0 flat to 1 round on top, a dent */ brim: number; curl?: number; high: number; taper?: number; dome?: number; dent?: number; tilt?: number; y?: number; long?: number; inside?: string }
/** A hat with a brim, from a very flat one to a stovepipe. */
export function hat(o: HatLook): Top {
  const y = o.y ?? 0.66, tilt = o.tilt ?? 0.05, ry = 0.2
  return {
    under(P, W, L) { shaded(P, W, L, 0.36); nape(P, W, o.hair, o.long ?? 0) },
    over(P, W) {
      sideburn(P, W, o.hair); const H = W.H, k = H.key.bind(H), cx = k(0, -0.02, -0.06), b = o.brim, up = o.curl ?? 0, c = Math.cos(tilt), s = Math.sin(tilt), pt = (x: number, v: number): [number, number] => [cx + x * c - v * s, y + x * s + v * c], n = P.fine ? 28 : 14
      const brim = way(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * b, v = Math.sin(a) * ry * b * 0.72 + up * (x / b) ** 2, [X, Y] = pt(x, v); brim.to(X, Y) }
      const f = H.wear(brim); P.group().dip(o.mat).bulge(0.35, 0, 0.35).outline(f).blob(f, H.px(cx, y), H.py(cx, y))
      const w = 0.93, t = w * (o.taper ?? 0.9), h = o.high, d = o.dome ?? 0, dent = o.dent ?? 0, C = way(), add = (x: number, v: number, corner = 1): void => { const [X, Y] = pt(x, v); C.to(X, Y, corner) }
      const low = ry * w * 0.6
      add(-w, 0.02, -1); add(-mix(w, t, 0.6), h * 0.55); if (d) { add(-t * 0.86, h * 0.9); add(-t * 0.4, h * (1 + 0.16 * d)); add(t * 0.4, h * (1 + 0.16 * d)); add(t * 0.86, h * 0.9) } else { add(-t, h, -1); add(-t * 0.5, h + low * 0.9 - dent * 0.4); add(0, h + low * 1.15 - dent); add(t * 0.5, h + low * 0.9 - dent * 0.4); add(t, h, -1) }
      add(mix(w, t, 0.6), h * 0.55); add(w, 0.02, -1); add(w * 0.6, -low * 0.8); add(0, -low); add(-w * 0.6, -low * 0.8)
      const g = P.curve(H.wear(C), true); P.group().dip(o.mat).bulge(0.85).outline(g, true, 0, 0.95).blob(g)
      if (!d) { const top = way(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, [X, Y] = pt(Math.cos(a) * t * 0.99, h + Math.sin(a) * low * 0.95 - (Math.sin(a) > 0 ? dent * Math.sin(a) : 0)); top.to(X, Y) } const e = P.curve(H.wear(top), true); P.dip(o.mat).tone(LIGHT).bulge(0, 0, 0.6).blob(e).tone(LAMPS); const r = way(); for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI, [X, Y] = pt(Math.cos(a) * t, h + Math.sin(a) * low * 0.95); r.to(X, Y) } P.stroke(H.wear(r), 0.6, 1) }
      const l = way(), m = way(); for (let i = 0; i <= 8; i++) { const u = (i / 8) * 2 - 1, q = Math.sqrt(1 - u * u * 0.98), wide = mix(w, t, 0.2), [ax, ay] = pt(u * w, -low * q + 0.01), [bx, by] = pt(u * wide * 1.0, -low * q + Math.min(0.24, h * 0.42)); l.to(ax, ay); m.to(bx, by) }
      const a = H.wear(l), e = H.wear(m); P.dip(o.band).bulge(0.85).band(e, a); if (P.fine) P.stroke(e, 0.55, 0).stroke(a, 0.55, 0)
    },
  }
}

/** A cap with a visor. `kind`: 0 a soft flat one, 1 a stiff one with a flat top (stations, ferries), 2 knitted with a bobble. `back` tips it off the forehead. */
export function cap(o: { mat: string; trim: string; hair: string; kind: number; size?: number; back?: number; long?: number; badge?: string; fringe?: boolean }): Top {
  const z = o.size ?? 1, up = o.back ?? 0
  return {
    under(P, W, L) { if (o.kind !== 2) shaded(P, W, L, 0.46 + up * 0.5, 0.05); nape(P, W, o.hair, o.long ?? 0) },
    over(P, W) {
      const H = W.H, k = H.key.bind(H), y = up; sideburn(P, W, o.hair)
      if (o.fringe) { for (const [a, b, c] of [[-0.3, -0.42, 0.24], [-0.02, -0.04, 0.3], [0.26, 0.4, 0.26]] as const) lock(P, W, o.hair, a + k(0, 0.12, 0.14), 0.86 + y * 0.6, a + k(0, 0.16, 0.18), 0.62 + y * 0.4, b + k(0, 0.18, 0.2), c + 0.14 + y * 0.3, 0.15, 0.75) }
      if (o.kind === 2) {
        const f = all(P, W, [k(-0.98, -0.98, -1.02), 0.5, k(-0.94, -0.94, -1), 0.95, k(-0.5, -0.56, -0.64), 1.34, k(0, -0.06, -0.12), 1.46, k(0.5, 0.42, 0.34), 1.3, k(0.94, 0.8, 0.7), 0.92, k(0.98, 0.82, 0.7), 0.5, k(0.4, 0.4, 0.34), 0.42, k(-0.4, -0.4, -0.4), 0.42]); P.group().dip(o.mat).bulge(0.85).outline(f).blob(f)
        strands(P, W, o.mat, [[k(-0.5, -0.56, -0.6), 1.2, k(-0.56, -0.62, -0.66), 0.9, k(-0.56, -0.62, -0.64), 0.72], [k(0, -0.02, -0.1), 1.34, k(0, 0, -0.06), 1, k(0, 0, -0.04), 0.72], [k(0.5, 0.46, 0.4), 1.16, k(0.56, 0.5, 0.44), 0.9, k(0.56, 0.5, 0.44), 0.72]])
        const r = all(P, W, [k(-1.04, -1.04, -1.06), 0.62, k(-0.5, -0.5, -0.5), 0.74, k(0, 0, 0), 0.76, k(0.5, 0.46, 0.4), 0.72, k(1.04, 0.86, 0.74), 0.6, k(1.02, 0.84, 0.72), 0.4, k(0.5, 0.46, 0.4), 0.46, k(0, 0, 0), 0.48, k(-0.5, -0.5, -0.5), 0.46, k(-1.02, -1.02, -1.04), 0.38]); P.group().dip(o.trim).bulge(0.6).outline(r, true, 0, 0.9).blob(r)
        const b = all(P, W, [0, 0.18, 0.16, 0.1, 0.18, -0.06, 0.06, -0.17, -0.1, -0.16, -0.19, -0.02, -0.13, 0.12].map((v, i) => v * 1.25 + (i % 2 ? 1.54 : k(0, -0.08, -0.14)))); P.group().dip(o.trim).bulge(0.8).outline(b, true, 0, 0.85).blob(b); return
      }
      const stiff = o.kind === 1, S = (v: number): number => v * z
      const f = stiff
        ? all(P, W, [S(k(-0.8, -0.82, -0.86)), 0.56 + y, S(k(-0.98, -1.02, -1.04)), 1.06 + y, S(k(-0.5, -0.56, -0.6)), 1.26 + y, S(k(0, -0.04, -0.1)), 1.3 + y, S(k(0.5, 0.48, 0.4)), 1.22 + y, S(k(0.98, 0.88, 0.76)), 0.98 + y, S(k(0.8, 0.72, 0.62)), 0.54 + y, S(k(0.4, 0.38, 0.32)), 0.46 + y, S(k(-0.4, -0.42, -0.44)), 0.47 + y])
        : all(P, W, [S(k(-0.94, -0.92, -0.94)), 0.5 + y, S(k(-1.2, -1.3, -1.34)), 0.86 + y, S(k(-0.92, -1.0, -1.06)), 1.28 + y, S(k(-0.1, -0.2, -0.26)), 1.44 + y, S(k(0.72, 0.6, 0.5)), 1.3 + y, S(k(1.18, 0.98, 0.84)), 0.94 + y, S(k(0.94, 0.8, 0.7)), 0.54 + y, S(k(0.4, 0.4, 0.34)), 0.48 + y, S(k(-0.4, -0.4, -0.4)), 0.46 + y])
      P.group().dip(o.mat).bulge(0.85).outline(f).blob(f)
      if (stiff) { const t = all(P, W, [S(k(-0.96, -1.0, -1.02)), 1.06 + y, S(k(-0.5, -0.56, -0.6)), 1.24 + y, S(k(0, -0.04, -0.1)), 1.28 + y, S(k(0.5, 0.48, 0.4)), 1.2 + y, S(k(0.95, 0.86, 0.74)), 0.98 + y, S(k(0.4, 0.38, 0.32)), 0.96 + y, S(k(-0.4, -0.42, -0.44)), 0.98 + y]); P.tone(LIGHT).bulge(0, 0, 0.5).blob(t).tone(LAMPS); P.stroke(all(P, W, [S(k(-0.96, -1.0, -1.02)), 1.05 + y, S(k(-0.4, -0.42, -0.44)), 0.97 + y, S(k(0.4, 0.38, 0.32)), 0.95 + y, S(k(0.95, 0.86, 0.74)), 0.97 + y], false), 0.6, 0) }
      else { strands(P, W, o.mat, [[S(k(-0.1, -0.2, -0.26)), 1.42 + y, S(k(-0.5, -0.56, -0.6)), 1.0 + y, S(k(-0.56, -0.62, -0.62)), 0.66 + y], [S(k(-0.08, -0.16, -0.22)), 1.42 + y, S(k(0.3, 0.26, 0.2)), 1.04 + y, S(k(0.36, 0.34, 0.28)), 0.7 + y]]); const b = all(P, W, [0, 0.05, 0.07, 0, 0, -0.04, -0.07, 0].map((v, i) => v + (i % 2 ? 1.45 + y : S(k(-0.1, -0.2, -0.26))))); P.dip(o.trim).outline(b, true, 0, 0.6).blob(b) }
      const a = all(P, W, [S(k(-0.84, -0.84, -0.88)), 0.7 + y, S(k(-0.4, -0.42, -0.44)), 0.62 + y, S(k(0.4, 0.38, 0.32)), 0.61 + y, S(k(0.84, 0.75, 0.64)), 0.68 + y], false), c = all(P, W, [S(k(-0.8, -0.8, -0.84)), 0.5 + y, S(k(-0.4, -0.42, -0.44)), 0.43 + y, S(k(0.4, 0.38, 0.32)), 0.42 + y, S(k(0.8, 0.71, 0.61)), 0.5 + y], false); P.dip(o.trim).bulge(0.8).band(a, c).stroke(a, 0.5, 0)
      const v = all(P, W, [S(k(-0.62, -0.22, 0.12)), 0.52 + y, S(k(0, 0.36, 0.5)), 0.5 + y, S(k(0.62, 0.74, 0.7)), 0.54 + y, S(k(0.74, 1.06, 1.12)), 0.4 + y, S(k(0.5, 0.98, 1.1)), 0.27 + y, S(k(0, 0.42, 0.66)), 0.27 + y, S(k(-0.5, -0.08, 0.24)), 0.34 + y, S(k(-0.72, -0.26, 0.08)), 0.42 + y]); P.group().dip(stiff ? 'ink' : o.mat).bulge(0.4, 0, 0.3).outline(v, true, 0, 0.95).blob(v)
      if (P.fine) P.tone(LIGHT).stroke(all(P, W, [S(k(-0.3, 0.12, 0.4)), 0.42 + y, S(k(0.1, 0.46, 0.66)), 0.4 + y, S(k(0.42, 0.76, 0.9)), 0.42 + y], false), 0.55, 1).tone(LAMPS)
      if (o.badge) { const b = H.wear(way().round(S(k(0, 0.34, 0.46)), 0.78 + y, 0.12, 0.13, P.fine ? 14 : 8)); P.group().dip(o.badge).bulge(0.7).outline(b, true, 0, 0.65).blob(b) }
    },
  }
}

/** Long cloth wound round the head, with a jewel where it starts. */
export function turban(mat: string, gem: string, tall = 1): Top {
  return {
    under(P, W, L) { shaded(P, W, L, 0.44, 0.02) },
    over(P, W) {
      const H = W.H, k = H.key.bind(H), T = (y: number): number => 0.5 + (y - 0.5) * tall, x = k(0, 0.32, 0.44)
      const f = all(P, W, [k(-0.92, -0.92, -0.96), 0.4, k(-1.2, -1.24, -1.28), 0.78, k(-1.02, -1.08, -1.14), T(1.3), k(-0.4, -0.48, -0.56), T(1.66), k(0.4, 0.28, 0.18), T(1.6), k(1.02, 0.84, 0.7), T(1.2), k(1.16, 0.96, 0.8), 0.76, k(0.9, 0.74, 0.62), 0.42, k(0.4, 0.4, 0.36), 0.52, k(-0.4, -0.36, -0.36), 0.5]); P.group().dip(mat).bulge(0.88).outline(f).blob(f)
      P.dip(mat); for (const [ax, ay, bx, by, cx, cy, w] of [[-1.02, 0.58, -0.4, 0.62, 0, 0.8, 0.7], [-1.16, 0.96, -0.56, 0.9, 0, 0.94, 0.65], [-0.86, 1.36, -0.4, 1.2, 0.02, 1.02, 0.6], [1.0, 0.6, 0.5, 0.62, 0.06, 0.8, 0.65], [1.06, 1.02, 0.6, 0.94, 0.08, 0.92, 0.6], [0.56, 1.46, 0.3, 1.26, 0.04, 1.04, 0.55]] as const) P.stroke(P.curve(H.wear(way().to(ax * k(1, ax < 0 ? 1.03 : 0.84, ax < 0 ? 1.08 : 0.7), T(ay)).to(bx * k(1, 1, 0.9) + x * 0.5, T(by)).to(x + cx * 0.4, T(cy)))), w, 1)
      const g = all(P, W, [0, 0.17, 0.12, 0.02, 0, -0.16, -0.12, 0.02].map((v, i) => v + (i % 2 ? T(0.86) : x))); P.group().dip(gem).bulge(0.8).outline(g, true, 0, 0.75).blob(g); if (P.fine) P.tone(LIGHT).dot(H.px(x - 0.04, T(0.94)), H.py(x - 0.04, T(0.94)), H.R * 0.035).tone(LAMPS)
    },
  }
}
/** Something hard for dangerous jobs, with a lamp in front. */
export function helmet(mat: string, hair: string): Top {
  return {
    under(P, W, L) { shaded(P, W, L, 0.44, 0.02); nape(P, W, hair) },
    over(P, W) {
      const H = W.H, k = H.key.bind(H); sideburn(P, W, hair)
      const f = all(P, W, [k(-0.98, -0.98, -1.02), 0.56, k(-0.9, -0.94, -0.98), 1.04, k(-0.46, -0.52, -0.6), 1.38, k(0, -0.06, -0.12), 1.46, k(0.46, 0.4, 0.32), 1.36, k(0.9, 0.78, 0.68), 1.0, k(0.98, 0.82, 0.7), 0.56, k(0, 0, 0), 0.44]); P.group().dip(mat).bulge(0.9).outline(f).blob(f)
      const r = all(P, W, [k(-0.22, -0.16, -0.14), 1.44, k(0.18, 0.16, 0.12), 1.44, k(0.2, 0.42, 0.46), 1.0, k(0.2, 0.46, 0.54), 0.6, k(-0.2, 0.12, 0.3), 0.58, k(-0.2, 0.04, 0.18), 1.02]); P.dip(mat).tone(LIGHT).bulge(0.4).blob(r).tone(LAMPS); P.stroke(all(P, W, [k(-0.22, -0.18, -0.16), 1.44, k(-0.2, 0.04, 0.18), 1.02, k(-0.2, 0.12, 0.3), 0.6], false), 0.55, 1).stroke(all(P, W, [k(0.2, 0.18, 0.14), 1.42, k(0.2, 0.42, 0.46), 1.0, k(0.2, 0.46, 0.54), 0.6], false), 0.55, 1)
      const b = all(P, W, [k(-1.12, -1.1, -1.12), 0.6, k(-0.5, -0.5, -0.5), 0.64, k(0.4, 0.44, 0.4), 0.62, k(1.12, 1.08, 1.04), 0.52, k(1.0, 1.0, 1.0), 0.4, k(0.4, 0.44, 0.4), 0.43, k(-0.5, -0.5, -0.5), 0.46, k(-1.06, -1.04, -1.06), 0.48]); P.group().dip(mat).bulge(0.5, 0, 0.2).outline(b, true, 0, 0.95).blob(b)
      const x = k(0, 0.36, 0.52), c = H.wear(way().round(x, 0.92, 0.2, 0.21, P.fine ? 18 : 9)); P.group().dip('iron').bulge(0.6).outline(c, true, 0, 0.8).blob(c); P.dip('glow').bulge(0).blob(H.wear(way().round(x + 0.02, 0.92, 0.13, 0.14, P.fine ? 14 : 8)))
    },
  }
}
/** Goggles pushed up onto whatever hair there is. */
export function goggles(hair: Top, metal: string): Top {
  return {
    ...hair,
    over(P, W, L) {
      hair.over?.(P, W, L); const H = W.H, k = H.key.bind(H)
      const a = all(P, W, [k(-1.0, -1.02, -1.04), 0.56, k(-0.5, -0.4, -0.3), 0.76, k(0.4, 0.4, 0.4), 0.78, k(0.98, 0.82, 0.72), 0.62], false), b = all(P, W, [k(-0.98, -1.0, -1.02), 0.4, k(-0.5, -0.4, -0.3), 0.6, k(0.4, 0.4, 0.4), 0.62, k(0.96, 0.8, 0.7), 0.48], false); P.group().dip('wood').bulge(0.7).outline(way().add(a).back(b), true, 0, 0.8).band(a, b)
      for (const [x, w] of [[k(-0.36, -0.06, 0.16), k(1, 0.98, 0.86)], [k(0.36, 0.5, 0.58), k(1, 0.8, 0.4)]] as const) { const o = H.wear(way().round(x, 0.74, 0.29 * w, 0.27, P.fine ? 20 : 10)); P.group().dip(metal).bulge(0.6).outline(o, true, 0, 0.9).blob(o); const g = H.wear(way().round(x, 0.74, 0.2 * w, 0.18, P.fine ? 16 : 8)); P.dip('ice').bulge(0.3).blob(g).stroke(way().add(g).to(g.x[0]!, g.y[0]!), 0.5, 0); if (P.fine) P.dip('teeth').bulge(0).blob(all(P, W, [x - 0.1 * w, 0.74, x - 0.02 * w, 0.86, x + 0.05 * w, 0.86, x - 0.05 * w, 0.72])) }
    },
  }
}
export { crown }
