// What people in town have in their hands. Each thing lies in its own space: 0 is where the hand holds it, x runs along the way the thumb points, y back towards the arm (or straight up, for what hangs or stands).
import type { Flesh, Mark, V3 } from '../flesh'
import { INK, LINE } from '../ink'
import { patch, THING, type Patch } from './head'

export type Tool = 'stick' | 'bow' | 'needle' | 'cane' | 'lamp' | 'book'
const tau = Math.PI * 2

export function tool(f: Flesh, what: Tool, bone: number): void {
  const mark = (line: number, r: number): Mark => ({ bone, thing: THING.hat, line: line as Mark['line'], round: r, ink: INK.small })
  /** rings round a middle line. Each: the middle, half as wide, which patch */
  const rod = (rows: [V3, number][], p: Patch, line: number = LINE.soft, n = 6): void => { f.sheet(rows.map(([c, r], j) => { const a = rows[Math.max(0, j - 1)]![0], b = rows[Math.min(rows.length - 1, j + 1)]![0], flat = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]); return Array.from({ length: n + 1 }, (_, k) => { const t = (k / n) * tau, u = Math.cos(t) * r, v = Math.sin(t) * r; return { at: (flat ? [c[0] + u, c[1], c[2] + v] : [c[0], c[1] + u, c[2] - v]) as V3, paper: patch(p, k / n, j / (rows.length - 1)), mark: mark(line, Math.max(0.012, r)) } }) })) }
  const box = (lo: V3, hi: V3, p: Patch): void => { const c = [0, 1, 2].map(i => (lo[i]! + hi[i]!) / 2) as V3; for (const d of [0, 1, 2]) for (const s of [0, 1]) { const [u, v] = [0, 1, 2].filter(i => i !== d) as [number, number], at = (a: number, b: number): V3 => { const q: V3 = [...c]; q[d] = s ? hi[d]! : lo[d]!; q[u] = a ? hi[u]! : lo[u]!; q[v] = b ? hi[v]! : lo[v]!; return q }, n: V3 = [0, 0, 0]; n[d] = s ? 1 : -1; f.quad(...([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(([a, b]) => f.point(at(a, b), n, patch(p, a, b), mark(LINE.soft, 0.03))) as [number, number, number, number]) } }
  switch (what) {
    case 'stick': rod([[[-0.05, 0, 0], 0.009], [[0.17, 0, 0], 0.0085], [[0.185, 0, 0], 0.015], [[0.202, 0, 0], 0.016], [[0.212, 0, 0], 0.004]], 'wood'); break
    case 'bow': rod([[[-0.05, 0, 0], 0.008], [[0.2, 0.008, 0], 0.007], [[0.5, 0, 0], 0.005]], 'wood'); rod([[[-0.03, -0.022, 0], 0.004], [[0.49, -0.014, 0], 0.004]], 'gold', LINE.hair, 4); box([-0.045, -0.026, -0.006], [-0.01, 0.002, 0.006], 'iron'); break
    case 'needle': rod([[[-0.04, 0, 0], 0.007], [[0.06, 0, 0], 0.012], [[0.13, 0, 0], 0.002]], 'wood', LINE.thin); break
    case 'cane': rod([[[-0.036, -1, 0], 0.012], [[-0.036, -0.96, 0], 0.014], [[-0.036, -0.12, 0], 0.0155], [[-0.034, -0.03, 0], 0.017]], 'wood'); rod([[[-0.054, -0.012, 0], 0.014], [[-0.03, 0.001, 0], 0.0185], [[0.02, 0.004, 0], 0.018], [[0.062, -0.008, 0], 0.017], [[0.08, -0.03, 0], 0.012]], 'wood'); break
    case 'lamp': rod([[[-0.05, -0.05, 0], 0.005], [[-0.045, -0.012, 0], 0.006], [[0, 0, 0], 0.008], [[0.045, -0.012, 0], 0.006], [[0.05, -0.05, 0], 0.005]], 'iron', LINE.thin); rod([[[0, -0.05, 0], 0.012], [[0, -0.062, 0], 0.03], [[0, -0.105, 0], 0.075], [[0, -0.118, 0], 0.078]], 'iron', LINE.soft, 10); rod([[[0, -0.118, 0], 0.058], [[0, -0.2, 0], 0.066], [[0, -0.27, 0], 0.056]], 'glass', LINE.thin, 10); rod([[[0, -0.27, 0], 0.07], [[0, -0.292, 0], 0.074], [[0, -0.306, 0], 0.05]], 'iron', LINE.soft, 10); break
    case 'book': box([-0.095, -0.012, -0.02], [0.095, 0.225, 0.02], 'trim'); box([-0.088, -0.004, -0.0135], [0.1, 0.229, 0.0135], 'skin'); break
  }
}
