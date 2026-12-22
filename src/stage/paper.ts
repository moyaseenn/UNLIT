/**
 * Everything cut from paper that lies on the page: cards, notes, news, torn scraps. The outline is drawn to the size of the words, a little uneven, and always the same for the same seed,
 * and what makes it paper is painted by the same brush as the town. What somebody says is on paper of the street itself (world/scrap.ts).
 */
import leaf from '../ui/small/leaf.webp'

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

/** What the painter's brush leaves on a sheet, and its two folds, which cross in the middle of the picture (dev/small.ts paints it). It lies once on the page and every sheet looks through its own hole at it. */
const LEAF = { wide: 403, high: 277 }
let count = 0
function leafOnce(): void {
  if (count++) return
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), image = document.createElementNS(NS, 'image')
  svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'
  for (const [k, v] of Object.entries({ id: 'leaf', href: leaf, width: LEAF.wide, height: LEAF.high, preserveAspectRatio: 'none' })) image.setAttribute(k, String(v))
  const defs = document.createElementNS(NS, 'defs'); svg.append(defs)
  // the light comes from the upper left, as from the lamp over the sign
  defs.innerHTML = '<radialGradient id="leaf-light" cx=".3" cy=".08" r="1.1"><stop offset="0" stop-color="#fffbe6" stop-opacity=".7"/><stop offset=".5" stop-color="#fffbe6" stop-opacity="0"/></radialGradient><radialGradient id="leaf-shade" cx=".3" cy=".08" r="1.1"><stop offset=".46" stop-color="#6b3f3c" stop-opacity="0"/><stop offset="1" stop-color="#6b3f3c" stop-opacity=".34"/></radialGradient>'
  defs.append(image); document.body.append(svg)
}

/**
 * A sheet of paper as it hangs and lies everywhere in town (world/sheet.ts is the one in the street): cut by hand, folded once and laid open again, a corner that curls up, and a soft
 * shadow under it, because the light comes from the upper left. `torn` edges are ripped, and their pale fibres show: t, r, b or l. line: how thick its outline is.
 */
export function sheet(w: number, h: number, seed: number, torn = '', line = 3): string {
  leafOnce()
  const r = dice(seed), j = (n: number): number => (r() - 0.5) * n, L = line
  type V = readonly [number, number]
  // a corner curls up where nothing is torn off beside it
  const small = h < 40 || w < 90, q = small || torn.includes('r') ? 0 : Math.min(24, h * 0.3, w * 0.14) * (0.8 + 0.4 * r())
  const c = [[j(5), j(5)], [w + j(5), j(6)], [w + j(5), h + j(5)], [j(6), h + j(5)]] as const, A: V = [c[2][0] + 0.4, c[2][1] - q], B: V = [c[2][0] - q * 1.2, c[2][1] + 0.4]
  let fibres = ''
  const rip = (a: V, b: V, out: V): string => {
    const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)), edge: V[] = [a], inner: V[] = []
    for (let i = 1; i < n; i++) { const t = (i + j(0.6)) / n, push = (r() - 0.4) * (i % 3 ? 4 : 7.5); edge.push([a[0] + (b[0] - a[0]) * t + out[0] * push, a[1] + (b[1] - a[1]) * t + out[1] * push]) }
    edge.push(b); for (const e of edge) { const into = L * (0.7 + 1.3 * r()); inner.push([e[0] - out[0] * into, e[1] - out[1] * into]) }
    fibres += `M${edge.map(e => p(...e)).join('L')}L${inner.reverse().map(e => p(...e)).join('L')}Z`
    return edge.slice(1).map(e => `L${p(...e)}`).join('')
  }
  const side = (k: string, a: V, b: V, out: V): string => (torn.includes(k) ? rip(a, b, out) : `Q${p((a[0] + b[0]) / 2 + out[0] * j(5), (a[1] + b[1]) / 2 + out[1] * j(5))} ${p(...b)}`)
  const low = q ? A : c[2], left = q ? B : c[2]
  const d = `M${p(...c[0])}${side('t', c[0], c[1], [0, -1])}${side('r', c[1], low, [1, 0])}${q ? `Q${p(A[0] - q * 0.32, A[1] + q * 0.62)} ${p(...B)}` : ''}${side('b', left, c[3], [0, 1])}${side('l', c[3], c[0], [-1, 0])}Z`
  // Which piece of the painted leaf it is: its folds run through the middle of a big sheet, and past a small one, where they would only cross the word on it
  const k = Math.max(1, (w + 12) / LEAF.wide, (h + 12) / LEAF.high), at = (long: number, all: number, folded: boolean): number => { const mid = (all * k) / 2, o = folded ? mid - long * (0.36 + 0.28 * r()) : r() < 0.5 && mid > long + 24 ? mid - long - 18 - r() * (mid - long - 24) : mid + 14 + r() * Math.max(0, mid - long - 20); return Math.max(4, Math.min(all * k - long - 4, o)) }
  const ox = at(w, LEAF.wide, w > 150), oy = at(h, LEAF.high, h > 84), id = `sheet${count}`
  const roll = q ? `<path d="M${p(A[0] - 2, A[1] - 3)}Q${p(A[0] - q * 0.95, A[1] + q * 0.1)} ${p(B[0] - 3, B[1] - 2)}L${p(...B)}L${p(...A)}Z" fill="#4a303a" opacity=".26"/><path d="M${p(...A)}Q${p(A[0] - q * 0.32, A[1] + q * 0.62)} ${p(...B)}Q${p(B[0] + q * 0.3, B[1] - q * 0.62)} ${p(A[0] - q * 0.66, A[1] + q * 0.3)}Q${p(A[0] - q * 0.3, A[1] + q * 0.12)} ${p(...A)}Z" fill="#cdb48f" stroke="${INK}" stroke-width="${(L * 0.6).toFixed(1)}" stroke-linejoin="round"/><path d="M${p(A[0] - q * 0.16, A[1] + q * 0.2)}Q${p(A[0] - q * 0.46, A[1] + q * 0.56)} ${p(B[0] + q * 0.2, B[1] - q * 0.12)}" fill="none" stroke="#fff3d8" stroke-width="${(q * 0.09).toFixed(1)}" stroke-linecap="round" opacity=".85"/>` : ''
  const under = (x: number, y: number, fat: number, dark: number): string => `<path d="${d}" transform="translate(${(L * x).toFixed(1)} ${(L * y).toFixed(1)})" fill="#06031a" stroke="#06031a" stroke-width="${(L * fat).toFixed(1)}" stroke-linejoin="round" opacity="${dark}"/>`
  const ink = Math.max(1.1, L * 0.62)
  return `${under(1.1, 1.9, 0, 0.3)}${under(1.4, 2.4, 1.5, 0.14)}${under(1.7, 3, 3.4, 0.09)}<path d="${d}" transform="translate(${(L * 0.26).toFixed(2)} ${(L * 0.4).toFixed(2)})" fill="${INK}" stroke="${INK}" stroke-width="${(ink * 2).toFixed(1)}" stroke-linejoin="round"/><path class="face" d="${d}" fill="#fbe8bf" stroke="${INK}" stroke-width="${(ink * 2).toFixed(1)}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="url(#leaf-light)"/><use href="#leaf" transform="translate(${(-ox).toFixed(1)} ${(-oy).toFixed(1)}) scale(${k.toFixed(3)})"/><path class="shade" d="${d}" fill="url(#leaf-shade)" stroke="#7a4d3a" stroke-opacity=".3" stroke-width="${(L * 1.5).toFixed(1)}"/>${fibres ? `<path d="${fibres}" fill="#fffaf0" stroke="#b99a72" stroke-width=".7" opacity=".92"/>` : ''}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${ink.toFixed(1)}" stroke-linejoin="round"/>${roll}`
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
      c.textContent = part
      if (all[i - 1]!.endsWith('\n')) c.className = 'own'
      else if (part.length < 22) c.className = 'short'
      f.append(c)
    } else f.append(part.replace(/\n$/, ''))
  })
  return f
}
