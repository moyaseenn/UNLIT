/**
 * Everything cut from paper: order slips, torn scraps and the balloons people
 * talk in. The outline is drawn to the size of the words, a little uneven, and
 * always the same for the same seed.
 */
const INK = '#120a2a'

function dice(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const seedOf = (s: string): number => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7)

const p = (x: number, y: number): string => `${x.toFixed(1)} ${y.toFixed(1)}`

/** A sheet cut by hand. `torn` edges are ripped: t, r, b or l. */
export function sheet(w: number, h: number, seed: number, torn = '', line = 3): string {
  const r = dice(seed)
  const j = (n: number): number => (r() - 0.5) * n
  const c = [
    [j(5), j(5)],
    [w + j(5), j(6)],
    [w + j(5), h + j(5)],
    [j(6), h + j(5)],
  ] as const
  const rip = (a: readonly [number, number], b: readonly [number, number], out: readonly [number, number]): string => {
    const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 13))
    let d = ''
    for (let i = 1; i < n; i++) {
      const t = (i + j(0.5)) / n
      const push = (r() - 0.35) * 8
      d += `L${p(a[0] + (b[0] - a[0]) * t + out[0] * push, a[1] + (b[1] - a[1]) * t + out[1] * push)}`
    }
    return `${d}L${p(b[0], b[1])}`
  }
  const side = (k: string, a: readonly [number, number], b: readonly [number, number], out: readonly [number, number]): string =>
    torn.includes(k) ? rip(a, b, out) : `Q${p((a[0] + b[0]) / 2 + out[0] * j(5), (a[1] + b[1]) / 2 + out[1] * j(5))} ${p(b[0], b[1])}`
  const d = `M${p(c[0][0], c[0][1])}${side('t', c[0], c[1], [0, -1])}${side('r', c[1], c[2], [1, 0])}${side('b', c[2], c[3], [0, 1])}${side('l', c[3], c[0], [-1, 0])}Z`
  return `<path d="${d}" transform="translate(${line} ${line * 1.6})" fill="${INK}" opacity=".5"/><path d="${d}" fill="#fdf0d2" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/>`
}

/** A wooden peg that holds a paper on a rope, x from the paper's left corner. u: a hundredth of the window's height. */
export const peg = (x: number, u: number): string => `<path d="M${x - u * 0.8} ${-u * 1.9}h${u * 1.6}l-${u * 0.25} ${u * 3.6}h-${u * 1.1}z" fill="#d98a4b" stroke="${INK}" stroke-width="${u * 0.35}" stroke-linejoin="round"/>`

/** A balloon with its tail pointing at (tx, ty), measured from the balloon's own corner. */
export function balloon(w: number, h: number, tx: number, ty: number, fill: string, seed: number, line = 3.4): string {
  const r = dice(seed)
  const j = (n: number): number => (r() - 0.5) * n
  const cx = w / 2
  const cy = h / 2
  const N = 40
  const pow = 2.7
  const pts: [number, number][] = []
  const at = (a: number): [number, number] => {
    const c = Math.cos(a)
    const s = Math.sin(a)
    const k = (Math.abs(c) ** pow + Math.abs(s) ** pow) ** (-1 / pow)
    return [cx + c * k * cx, cy + s * k * cy]
  }
  const wob = [j(0.05), j(0.05), j(0.04)]
  // The tail leaves the edge where a line from the middle to the speaker crosses it.
  const to = Math.atan2((ty - cy) / cy, (tx - cx) / cx)
  const half = Math.min(0.24, 15 / Math.max(30, Math.min(w, h * 2)) + 0.05)
  for (let i = 0; i < N; i++) {
    const a = to + half + ((Math.PI * 2 - half * 2) * i) / (N - 1)
    const [x, y] = at(a)
    const k = 1 + Math.sin(a * 2 + wob[0]! * 40) * wob[1]! * 0.5 + Math.sin(a * 3) * wob[2]! * 0.4
    pts.push([cx + (x - cx) * k, cy + (y - cy) * k])
  }
  let d = `M${p(pts[0]![0], pts[0]![1])}`
  for (let i = 1; i < N - 1; i++) d += `Q${p(pts[i]![0], pts[i]![1])} ${p((pts[i]![0] + pts[i + 1]![0]) / 2, (pts[i]![1] + pts[i + 1]![1]) / 2)}`
  const end = pts[N - 1]!
  d += `L${p(end[0], end[1])}`
  const bend = 0.32
  const mid = (a: readonly [number, number], side: number): [number, number] => [a[0] + (tx - a[0]) * 0.55 + (ty - a[1]) * bend * side * 0.25, a[1] + (ty - a[1]) * 0.55 - (tx - a[0]) * bend * side * 0.25]
  const m1 = mid(end, 1)
  const m2 = mid(pts[0]!, 1)
  d += `Q${p(m1[0], m1[1])} ${p(tx, ty)}Q${p(m2[0], m2[1])} ${p(pts[0]![0], pts[0]![1])}Z`
  return `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/>`
}

/** `like this` becomes code, everything else stays words. */
export function words(text: string): DocumentFragment {
  const f = document.createDocumentFragment()
  text.split('`').forEach((part, i) => {
    if (!part) return
    if (i % 2) {
      const c = document.createElement('code')
      c.textContent = part
      f.append(c)
    } else f.append(part)
  })
  return f
}
