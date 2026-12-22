/**
 * Every kind of moth: the shape of its wings, what is painted on them, and
 * what its body wears. A kind stands for one mistake, and the mistake is on
 * its wings, but only for somebody who looks twice. First it has to be a
 * beautiful moth.
 */
import { WingBrush, deep, pale, stir } from './brush'
import type { P2 } from './curve'
import type { CutName } from './wings'

export interface Fur { back: string; ruff: string; belly: string; stripe: string; head: string; legs: string; eye: string; feeler: string }
export interface Kind {
  cut: CutName
  fur: Fur
  fore: (b: WingBrush) => void
  hind: (b: WingBrush) => void
  /** what the wings look like from below, when it isn't the same */
  under?: { fore: (b: WingBrush) => void; hind: (b: WingBrush) => void }
  /** windows you can see through */
  holes?: { fore: P2[][]; hind: P2[][] }
  /** how the body is built: long or round, with a fan at the end or a point */
  body?: { long?: number; fat?: number; fan?: number; ruff?: number; feeler?: 'feather' | 'comb' | 'club' | 'thread'; feelerLong?: number }
}

const IN = WingBrush.BETWEEN

export const KINDS = {
  /** It reached for the hook beside the right one: one hook is empty, its neighbour holds two. */
  'wrong-hook': {
    cut: 'hook', fur: { back: '#c9803f', ruff: '#f3cf94', belly: '#e2a45e', stripe: '#8a4a34', head: '#f3cf94', legs: '#5c2a2f', eye: '#1b1230', feeler: '#7a3b33' },
    fore: b => {
      const g = '#dc8c48'
      b.ground(g); b.sweep(pale(g), 7, 0.18, 0.72, 0.10); b.sweep(stir(g, '#b35a2c', 0.7), 5, 0.5, 0.98, 0.07)
      b.band(0.74, 1.06, '#a34d2e', { drift: -0.10 }); b.band(0.86, 1.06, '#c56a38', { drift: -0.06, wave: 0.05, teeth: 7 })
      b.line(0.735, 0.030, '#5c2a2f', { drift: -0.10 }); b.line(0.70, 0.014, '#f9dca4', { drift: -0.10 }); b.line(0.40, 0.016, '#7f3c2c', { wave: 0.05, teeth: 5, broken: 0.2 })
      b.veins(deep(g, 0.8), 0.010)
      const [tx, ty] = b.wing.at(0.90, 0.05); b.dot(tx, ty, 0.055, '#5c2a2f', 0.7, -0.6)
      b.row(0.575, IN.slice(1, 7), (x, y, _w, i) => {
        b.ink([[x - 0.010, y + 0.052], [x + 0.004, y + 0.020], [x + 0.002, y - 0.022], [x - 0.020, y - 0.034], [x - 0.036, y - 0.014]], 0.017, '#4a2233', { butt: true })
        for (const k of i === 2 ? [] : i === 3 ? [-0.006, -0.040] : [-0.010]) b.dot(x - 0.020 + (k < -0.03 ? 0.022 : 0), y - 0.060 + (k < -0.03 ? -0.020 : 0), 0.019, '#fbe6b4')
      })
      b.root('#8a4a34', 0.24); b.worn('#fbe0ac')
    },
    hind: b => {
      const g = '#f0bd74'
      b.ground(g); b.sweep(pale(g), 6, 0.2, 0.8, 0.10); b.band(0.80, 1.06, '#c56a38', { wave: 0.05, teeth: 6 }); b.line(0.775, 0.020, '#5c2a2f', { wave: 0.05, teeth: 6 }); b.line(0.52, 0.013, '#a5603a', { broken: 0.25 })
      b.veins(deep(g, 0.7), 0.009, { loop: 0.4 }); b.root('#c9803f', 0.3)
    },
    body: { feeler: 'comb' },
  },
  /** Luna, with a drop at the end of each tail, about to fall. Nobody saved it. */
  'dropped-result': {
    cut: 'luna', fur: { back: '#e9eec0', ruff: '#fdfbe4', belly: '#f4f3d2', stripe: '#c3d088', head: '#fdfbe4', legs: '#8d4a68', eye: '#241433', feeler: '#c9a24a' },
    fore: b => {
      const g = '#bcd77e'
      b.ground(g); b.sweep(pale(g, 0.9), 8, 0.12, 0.85, 0.10); b.sweep('#9cc46c', 5, 0.55, 1, 0.06)
      b.band(0.90, 1.06, '#e6eba6', { wave: 0.03, teeth: 7 }); b.line(0.885, 0.010, '#7da05a', { wave: 0.03, teeth: 7 })
      b.veins('#7da05a', 0.010); const [x, y] = b.wing.at(0.50, 0.36)
      b.eye(x, y, 0.070, ['#5a2a4e', '#f5dc7c', '#7a3f5f', '#241433'], { flat: 0.72, turn: -0.3 })
      b.ink(b.ray(0.02, 0.02, 1.0, 40), 0.075, '#8d4a68', { butt: true }); b.ink(b.ray(0.045, 0.1, 0.96, 40), 0.018, '#c88aa0')
      b.root('#eef2cc', 0.24)
    },
    hind: b => {
      const g = '#bcd77e'
      b.ground(g); b.sweep(pale(g, 0.9), 7, 0.1, 0.9, 0.09); b.sweep('#9cc46c', 4, 0.5, 1, 0.05)
      b.ink([[0.60, -0.26], [0.51, -0.46], [0.455, -0.70], [0.50, -0.96], [0.545, -1.13]], 0.022, '#e9c25a'); b.ink([[0.17, -0.45], [0.295, -0.58], [0.315, -0.80], [0.345, -1.05], [0.425, -1.21]], 0.020, '#e9c25a')
      b.veins('#7da05a', 0.009, { loop: 0.3, rays: [0.1, 0.24] }); b.ink([[0.26, -0.34], [0.37, -0.58], [0.385, -0.82], [0.43, -1.02]], 0.012, '#7da05a')
      const [x, y] = b.wing.at(0.38, 0.30); b.eye(0.36, -0.20, 0.062, ['#5a2a4e', '#f5dc7c', '#7a3f5f', '#241433'], { flat: 0.75, turn: -0.9 }); void x; void y
      b.dot(0.468, -1.135, 0.048, '#8d4a68', 0.92); b.dot(0.476, -1.125, 0.024, '#f6d9e2', 0.9); b.root('#eef2cc', 0.24)
    },
    body: { fat: 1.1, feeler: 'feather' },
  },
  /** The emperor whose four eyes are shut. Nothing runs until somebody calls it. */
  sleepwalker: {
    cut: 'emperor', fur: { back: '#8f7cc4', ruff: '#e9dffc', belly: '#b6a4de', stripe: '#5b478f', head: '#d8c9f6', legs: '#3a2a5e', eye: '#150e2c', feeler: '#e8c9a0' },
    fore: b => {
      const g = '#7f6cb8'
      b.ground(g); b.sweep('#9a89cf', 8, 0.15, 0.6, 0.10); b.band(0.42, 0.74, '#cdbdf0', { wave: 0.05, teeth: 5 }); b.sweep('#e4d9fb', 5, 0.46, 0.76, 0.06)
      b.line(0.41, 0.026, '#46347a', { wave: 0.05, teeth: 5 }); b.line(0.75, 0.024, '#46347a', { wave: 0.06, teeth: 8 }); b.line(0.795, 0.013, '#f0d6e4', { wave: 0.06, teeth: 8 })
      b.band(0.82, 1.06, '#5a478f', { wave: 0.03, teeth: 8 }); b.row(0.915, IN, (x, y, w) => b.moon(x, y, 0.040, w, '#e9b9cc', 0.55))
      b.veins('#46347a', 0.010); const [x, y] = b.wing.at(0.575, 0.36); b.dot(x, y, 0.135, '#46347a', 0.86, 0.2); b.lid(x, y, 0.108, '#eab7a8', '#a8607e', '#241433', 0.16)
      b.root('#5b478f', 0.26); b.worn('#efe6ff'); b.fringe('#efe6ff', '#7f6cb8', 34, 0.03)
    },
    hind: b => {
      const g = '#e3a68f'
      b.ground(g); b.sweep(pale(g), 7, 0.15, 0.7, 0.10); b.line(0.44, 0.022, '#8c4a6e', { wave: 0.05, teeth: 5 }); b.band(0.78, 1.06, '#5a478f', { wave: 0.05, teeth: 7 }); b.line(0.765, 0.020, '#46347a', { wave: 0.05, teeth: 7 })
      b.row(0.90, IN, (x, y, w) => b.moon(x, y, 0.038, w, '#e4d9fb', 0.55)); b.veins('#8c4a6e', 0.010)
      const [x, y] = b.wing.at(0.58, 0.45); b.dot(x, y, 0.120, '#46347a', 0.86); b.lid(x, y, 0.095, '#f2c9b4', '#a8607e', '#241433', -0.1)
      b.root('#8f7cc4', 0.3); b.fringe('#efe6ff', '#5a478f', 30, 0.03)
    },
    body: { fat: 1.15, feeler: 'feather', ruff: 1.15 },
  },
  /** Bars and gaps like a maze, and right in the middle two of them say = */
  'stubborn-scales': {
    cut: 'tiger', fur: { back: '#6a3a2a', ruff: '#f7e8c4', belly: '#e8743f', stripe: '#2a1c3c', head: '#6a3a2a', legs: '#e8743f', eye: '#150e2c', feeler: '#f7e8c4' },
    fore: b => {
      const cream = '#f6e6bd', bark = '#6b3a2c'
      b.ground(cream); b.sweep('#fff6dc', 6, 0.1, 0.9, 0.08); b.sweep('#ebcf98', 4, 0.4, 0.95, 0.06)
      const slab = (pts: P2[]): void => { b.fill(pts, bark) }
      const S = (out: number, round: number): P2 => b.wing.at(out, round)
      const block = (o0: number, o1: number, r0: number, r1: number, skew = 0): void => { const n = 8, top = Array.from({ length: n + 1 }, (_, i) => S(o0 + (o1 - o0) * i / n, r0 + skew * i / n)), low = Array.from({ length: n + 1 }, (_, i) => S(o1 - (o1 - o0) * i / n, r1 + skew * (1 - i / n))); slab([...top, ...low]) }
      block(-0.02, 0.20, -0.02, 1.02); block(0.27, 0.38, -0.05, 0.42, 0.05); block(0.27, 0.40, 0.58, 1.05, -0.08); block(0.34, 0.50, 0.70, 1.05)
      block(0.485, 0.585, 0.26, 0.60, 0.02); block(0.645, 0.745, 0.26, 0.62, 0.02) // the two bars of =
      block(0.47, 0.60, -0.05, 0.12, 0.03); block(0.66, 0.80, -0.05, 0.14, 0.04); block(0.62, 0.76, 0.80, 1.05); block(0.83, 1.06, 0.20, 0.42, -0.04); block(0.83, 1.06, 0.55, 0.75); block(0.86, 1.06, 0.88, 1.05); block(0.88, 1.06, -0.05, 0.08)
      for (const [o0, r0, o1, r1] of [[0.30, 0.1, 0.36, 0.3], [0.52, 0.32, 0.55, 0.52], [0.68, 0.32, 0.71, 0.54], [0.05, 0.2, 0.12, 0.8]] as const) b.ink([S(o0, r0), S((o0 + o1) / 2, (r0 + r1) / 2), S(o1, r1)], 0.022, '#93563c')
      b.worn('#fffaf0'); b.fringe('#f6e6bd', bark, 26, 0.03)
    },
    hind: b => {
      const g = '#ec7a3f'
      b.ground(g); b.sweep('#f99c58', 7, 0.1, 0.9, 0.09); b.sweep('#cc552f', 4, 0.5, 1, 0.06)
      for (const [out, round, size] of [[0.40, 0.42, 0.075], [0.72, 0.16, 0.070], [0.74, 0.46, 0.088], [0.72, 0.78, 0.070]] as const) { const [x, y] = b.wing.at(out, round); b.dot(x, y, size * 1.18, '#ffc472', 0.92); b.dot(x, y, size, '#1f1a4a', 0.9, 0.5); b.dot(x - size * 0.12, y + size * 0.12, size * 0.58, '#3f5fae', 0.8, 0.5) }
      b.veins('#b34526', 0.009, { loop: 0.3 }); b.fringe('#ffd79a', '#ec7a3f', 24, 0.035); b.root('#a5402a', 0.24)
    },
    body: { fat: 1.35, ruff: 1.1, feeler: 'thread' },
  },
  /** Brown as bark, until he opens up. The mark on the back of the wing is his name. */
  comma: {
    cut: 'ragged', fur: { back: '#c98a4e', ruff: '#fff0cf', belly: '#f6dcae', stripe: '#a5603a', head: '#efc78a', legs: '#4e2d38', eye: '#241433', feeler: '#a5603a' },
    fore: b => {
      const g = '#ea8a3a'
      b.ground(g); b.sweep('#f7a955', 7, 0.12, 0.8, 0.10); b.sweep('#cf6a2c', 4, 0.5, 0.95, 0.06)
      b.band(0.84, 1.06, '#5d2f38', { wave: 0.05, teeth: 6 }); b.row(0.80, IN.slice(1), (x, y, w) => b.moon(x, y, 0.034, w, '#ffd98a', 0.6))
      for (const [out, round, size] of [[0.36, 0.22, 0.05], [0.58, 0.18, 0.062], [0.50, 0.56, 0.048], [0.52, 0.80, 0.044], [0.70, 0.44, 0.034]] as const) { const [x, y] = b.wing.at(out, round); b.dot(x, y, size, '#5d2f38', 0.8, 0.8); b.dot(x - size * 0.2, y + size * 0.2, size * 0.45, '#8a4a40', 0.7, 0.8) }
      b.veins('#b1542a', 0.010); b.root('#a5603a', 0.26); b.worn('#ffd79a')
    },
    hind: b => {
      const g = '#ea8a3a'
      b.ground(g); b.sweep('#f7a955', 6, 0.1, 0.8, 0.09); b.band(0.82, 1.06, '#5d2f38', { wave: 0.05, teeth: 6 }); b.row(0.78, IN, (x, y, w) => b.moon(x, y, 0.032, w, '#ffd98a', 0.6))
      for (const [out, round, size] of [[0.42, 0.30, 0.050], [0.46, 0.66, 0.040]] as const) { const [x, y] = b.wing.at(out, round); b.dot(x, y, size, '#5d2f38', 0.8, 0.8) }
      b.veins('#b1542a', 0.009, { loop: 0.36 }); b.root('#a5603a', 0.3)
    },
    body: { feeler: 'feather' },
  },
} satisfies Record<string, Kind>
export type KindName = keyof typeof KINDS
