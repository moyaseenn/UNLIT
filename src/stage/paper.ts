/**
 * Everything cut from paper that lies on the page: cards, notes, news, torn scraps. The outline is drawn to the size of the words, a little uneven, and always the same for the same seed,
 * and what makes it paper is painted by the same brush as the town. What somebody says is on paper of the street itself (world/scrap.ts).
 */
import fold from '../ui/small/fold.webp'
import leaf from '../ui/small/leaf.webp'
import peg3 from '../ui/small/peg.webp'
import rope3 from '../ui/small/rope.webp'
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

/** What the painter's brush leaves on a sheet, broad and soft, and the fold it has from being carried in a pocket. And the rope and the clothes pegs of the title, painted from the same shapes (dev/small.ts), in dots of the page. */
const LEAF = { wide: 403, high: 277 }, FOLD = { wide: 403, high: 40 }, ROPE = { wide: 66, high: 224 }, PEG = { wide: 37, high: 144, mouth: 0.8 }
let count = 0
/** All of it lies on the page once, and every sheet looks through its own hole at it. */
function once(): void {
  if (count++) return
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'
  const picture = (id: string, href: string, q: { wide: number; high: number }): string => `<image id="${id}" href="${href}" width="${q.wide}" height="${q.high}" preserveAspectRatio="none"/>`
  // the light comes from the upper left, as from the lamp over the sign. What's chosen is held closer to it
  const light = (id: string, stops: [number, string, number][]): string => `<radialGradient id="${id}" cx=".3" cy=".08" r="1.1">${stops.map(([at, fill, much]) => `<stop offset="${at}" stop-color="${fill}" stop-opacity="${much}"/>`).join('')}</radialGradient>`
  const cast = (n: number, [x, y, soft]: number[]): string => `<filter id="cast${n}" x="-15%" y="-60%" width="135%" height="260%"><feDropShadow dx="${x}" dy="${y}" stdDeviation="${soft}" flood-color="#06031a" flood-opacity=".55"/></filter>`
  svg.innerHTML = `<defs>${picture('leaf', leaf, LEAF)}${picture('fold', fold, FOLD)}${picture('peg', peg3, PEG)}<pattern id="rope" width="${ROPE.wide}" height="${ROPE.high}" patternUnits="userSpaceOnUse">${picture('rope1', rope3, ROPE)}</pattern>${
    light('leaf-light', [[0, '#fffbe6', 0.7], [0.5, '#fffbe6', 0]])}${light('leaf-shade', [[0.46, '#6b3f3c', 0], [1, '#6b3f3c', 0.34]])}${light('leaf-lamp', [[0, '#fffdf0', 0.95], [0.55, '#ffeaa8', 0.8], [1, '#ffc862', 0.62]])}${[[1.6, 3, 1.9], [2.6, 5, 3], [4, 7.5, 4.6]].map((c, n) => cast(n, c)).join('')}</defs>`
  document.body.append(svg)
}

/**
 * A sheet of paper as it hangs and lies everywhere in town (world/sheet.ts is the one in the street): cut by hand, folded once and laid open again, a corner that curls up, and a soft
 * shadow under it, because the light comes from the upper left. `torn` edges are ripped, and their pale fibres show: t, r, b or l. line: how thick its outline is.
 * gaps: where there's room between two lines of its words (`between`). Its fold lies in the one nearest to the middle, and where there's none it has no fold: across a line it would look like the words were crossed out.
 */
export function sheet(w: number, h: number, seed: number, torn = '', line = 3, gaps: readonly number[] = []): string {
  once()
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
  // which piece of the painted leaf it is
  const k = Math.max(1, (w + 12) / LEAF.wide, (h + 12) / LEAF.high), at = (long: number, all: number): number => 4 + r() * Math.max(0, all * k - long - 8), crease = gaps.filter(y => y > h * 0.2 && y < h * 0.82).sort((a, b) => Math.abs(a - h / 2) - Math.abs(b - h / 2))[0]
  const ox = at(w, LEAF.wide), oy = at(h, LEAF.high), id = `sheet${count}`
  const roll = q ? `<path d="M${p(A[0] - 2, A[1] - 3)}Q${p(A[0] - q * 0.95, A[1] + q * 0.1)} ${p(B[0] - 3, B[1] - 2)}L${p(...B)}L${p(...A)}Z" fill="#4a303a" opacity=".26"/><path d="M${p(...A)}Q${p(A[0] - q * 0.32, A[1] + q * 0.62)} ${p(...B)}Q${p(B[0] + q * 0.3, B[1] - q * 0.62)} ${p(A[0] - q * 0.66, A[1] + q * 0.3)}Q${p(A[0] - q * 0.3, A[1] + q * 0.12)} ${p(...A)}Z" fill="#cdb48f" stroke="${INK}" stroke-width="${(L * 0.6).toFixed(1)}" stroke-linejoin="round"/><path d="M${p(A[0] - q * 0.16, A[1] + q * 0.2)}Q${p(A[0] - q * 0.46, A[1] + q * 0.56)} ${p(B[0] + q * 0.2, B[1] - q * 0.12)}" fill="none" stroke="#fff3d8" stroke-width="${(q * 0.09).toFixed(1)}" stroke-linecap="round" opacity=".85"/>` : ''
  const ink = Math.max(1.1, L * 0.62)
  const round = `stroke-width="${(ink * 2).toFixed(1)}" stroke-linejoin="round"`
  return `<path d="${d}" transform="translate(${(L * 0.26).toFixed(2)} ${(L * 0.4).toFixed(2)})" fill="${INK}" stroke="${INK}" ${round} filter="url(#cast${L < 2.6 ? 0 : L < 4 ? 1 : 2})"/><path class="face" d="${d}" fill="#fbe8bf" stroke="${INK}" ${round}/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="url(#leaf-light)"/><use href="#leaf" transform="translate(${(-ox).toFixed(1)} ${(-oy).toFixed(1)}) scale(${k.toFixed(3)})"/>${crease === undefined ? '' : `<use href="#fold" transform="translate(${(-ox).toFixed(1)} ${(crease - (FOLD.high * k) / 2).toFixed(1)}) scale(${k.toFixed(3)})"/>`}<path class="shade" d="${d}" fill="url(#leaf-shade)" stroke="#7a4d3a" stroke-opacity=".3" stroke-width="${(L * 1.5).toFixed(1)}"/>${fibres ? `<path d="${fibres}" fill="#fffaf0" stroke="#b99a72" stroke-width=".7" opacity=".92"/>` : ''}<path class="lamp" d="${d}" fill="url(#leaf-lamp)" opacity="0"/><path class="dusk" d="${d}" fill="#2c1d58" opacity="0"/></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${ink.toFixed(1)}" stroke-linejoin="round"/>${roll}`
}

/** Where there's room for a fold between two lines of what stands on a sheet, in dots from its upper edge. The sheet has to lie straight while it's measured. */
export function between(el: HTMLElement): number[] {
  const r = document.createRange(), text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), all = [...el.querySelectorAll('input, button, img')].map(e => e.getBoundingClientRect()); while (text.nextNode()) { r.selectNodeContents(text.currentNode); all.push(...r.getClientRects()) }
  // (what a letter takes up reaches a bit into the lines over and under it, so two of them are told apart by their middles)
  const top = el.getBoundingClientRect().top, rows = all.filter(q => q.width > 1 && q.height > 1).map(q => ({ mid: (q.top + q.bottom) / 2 - top, half: q.height / 2 })).sort((a, b) => a.mid - b.mid), out: number[] = []
  for (const [i, q] of rows.entries()) { const a = rows[i - 1]; if (a && q.mid - a.mid > Math.min(a.half, q.half) * 0.9) out.push((a.mid + a.half + q.mid - q.half) / 2) }
  return out
}

/** A clothes peg that holds a paper on its rope, x from the paper's left corner. u: a hundredth of the window's height. */
export const peg = (x: number, u: number): string => { once(); const h = u * 6.2, w = (h * PEG.wide) / PEG.high; return `<use href="#peg" transform="translate(${(x - w / 2).toFixed(1)} ${(u * 1.3 - h * PEG.mouth).toFixed(1)}) scale(${(h / PEG.high).toFixed(4)})"/>` }

/** A rope that hangs down at x, from there to there, as thick as this. */
export function rope(x: number, y0: number, y1: number, thick: number): string {
  once()
  const k = thick / ROPE.wide
  return `<g transform="translate(${(x - thick / 2).toFixed(1)} ${y0.toFixed(1)}) scale(${k.toFixed(4)})"><rect width="${ROPE.wide}" height="${((y1 - y0) / k).toFixed(0)}" fill="url(#rope)"/></g>`
}

/** A sheet that hangs on two ropes from over the picture, held by two clothes pegs. u: a hundredth of the window's height for a big one, less for a small one. */
export function hanging(wide: number, high: number, seed: number, u: number): string {
  const at = [Math.min(wide * 0.13, u * 11), Math.max(wide * 0.87, wide - u * 11)]
  return at.map(x => rope(x, -u * 130, 0, u * 1.5)).join('') + sheet(wide, high, seed, 'b', Math.max(2, u * 0.45)) + at.map(x => peg(x, u)).join('')
}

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
