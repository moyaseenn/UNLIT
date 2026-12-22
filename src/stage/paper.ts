/**
 * Everything cut from paper: order slips and torn scraps. The outline is drawn
 * to the size of the words, a little uneven, and always the same for the same
 * seed. Balloons are in balloon.ts.
 */
import { keyName } from './laptop'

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

/** What a broad brush leaves on it: streaks along the paper, light where the lamp catches the upper edge and darker towards the lower one, like on the big order in the street. */
function streaks(w: number, h: number, r: () => number, line: number): string {
  let dark = '', light = ''
  const n = Math.round(Math.min(30, 4 + (w * h) / 2400)), edge = line * 1.7
  for (let i = 0; i < n; i++) {
    const long = Math.min(w * 0.55, 16 + r() * 70), x = edge + r() * Math.max(1, w - edge * 2 - long), y = edge * 1.4 + r() * Math.max(1, h - edge * 2.8), fat = 0.8 + r() * 1.7, bend = (r() - 0.5) * 3
    const one = `M${p(x, y)}Q${p(x + long * 0.4, y - fat + bend)} ${p(x + long, y + bend / 2)}Q${p(x + long * 0.5, y + fat + bend)} ${p(x, y)}Z`
    if (i % 3) dark += one; else light += one
  }
  const along = (y: number, bow: number): string => `M${p(edge * 1.5, y)}Q${p(w * 0.5, y + bow)} ${p(w - edge * 1.6, y + bow * 0.3)}`
  return `<path d="${dark}" fill="#cfa35f" opacity=".34"/><path d="${light}" fill="#fffdf2" opacity=".85"/><path d="${along(h - edge * 1.1, -line * 0.5)}" fill="none" stroke="#b98a4c" stroke-width="${(line * 1.15).toFixed(1)}" stroke-linecap="round" opacity=".32"/><path d="${along(edge, line * 0.4)}" fill="none" stroke="#fffdf2" stroke-width="${(line * 0.8).toFixed(1)}" stroke-linecap="round" opacity=".9"/>`
}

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
  return `<path d="${d}" transform="translate(${line} ${line * 1.6})" fill="${INK}" opacity=".5"/><path class="face" d="${d}" fill="#fdf0d2" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/>${streaks(w, h, r, line)}`
}

/** A wooden peg that holds a paper on a rope, x from the paper's left corner. u: a hundredth of the window's height. */
export const peg = (x: number, u: number): string => `<path d="M${x - u * 0.8} ${-u * 1.9}h${u * 1.6}l-${u * 0.25} ${u * 3.6}h-${u * 1.1}z" fill="#d98a4b" stroke="${INK}" stroke-width="${u * 0.35}" stroke-linejoin="round"/>`

/** `like this` becomes code, everything else stays words. Code that begins on a new line gets that line for itself. */
export function words(text: string): DocumentFragment {
  const f = document.createDocumentFragment()
  text.split('`').forEach((part, i, all) => {
    if (!part) return
    if (i % 2) {
      const c = document.createElement('code')
      c.textContent = keyName(part)
      if (all[i - 1]!.endsWith('\n')) c.className = 'own'
      else if (part.length < 22) c.className = 'short'
      f.append(c)
    } else f.append(part.replace(/\n$/, ''))
  })
  return f
}
