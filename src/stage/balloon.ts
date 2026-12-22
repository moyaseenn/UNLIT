/**
 * What a balloon looks like: cut out of painted board like everything else in town. Dry brush strokes on it, an ink line that is thicker where the
 * lamps don't reach, a bit of light on the upper left and shade on the lower right.
 *
 * Its tail grows out of the edge and bends towards the mouth of whoever is talking. It ends on the way there and never touches a face
 * (docs/research/real/picture-and-words.md).
 */
import type { Spot } from './room'

export type Voice = 'owner' | 'glim' | 'moth' | 'none'
const INK = '#120a2a'
/** the paint, a lighter and two darker strokes of it, and its shade */
const PAINT: Record<'owner' | 'glim' | 'moth' | 'wood' | 'dark', { base: string; strokes: string[]; shade: string }> = {
  owner: { base: '#fbecca', strokes: ['#fff9e8', '#f4dcae', '#fff3d6', '#edcf9b'], shade: '#b9793c' },
  glim: { base: '#ffd470', strokes: ['#ffe9a6', '#f8bd4e', '#ffde88', '#f1a93c'], shade: '#c4591c' },
  moth: { base: '#d6cefc', strokes: ['#ece8ff', '#bfb2f2', '#ded7ff', '#a99be6'], shade: '#4b3c9a' },
  wood: { base: '#a8693a', strokes: ['#c08048', '#8b5230', '#b3733f', '#7a4527'], shade: '#4a2716' },
  dark: { base: '#4a3b4c', strokes: ['#574658', '#3b2f42', '#514053', '#332839'], shade: '#1d1430' },
}
const WIDE = 900, HIGH = 320

/** the same numbers every time */
function dice(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

/** One sheet of paint: broad strokes from left to right, each of them many bristles that run dry. */
function sheetOf(voice: keyof typeof PAINT, seed: number): string {
  const c = document.createElement('canvas'), g = c.getContext('2d'), r = dice(seed), p = PAINT[voice]
  c.width = WIDE; c.height = HIGH; if (!g) return ''
  g.fillStyle = p.base; g.fillRect(0, 0, WIDE, HIGH); g.lineCap = 'round'
  for (let i = 0; i < 74; i++) {
    const x = r() * (WIDE + 200) - 160, y = r() * HIGH, long = 130 + r() * 330, fat = 7 + r() * 17, bow = (r() - 0.5) * 16, lean = (r() - 0.5) * 12, n = Math.round(fat / 1.5)
    g.strokeStyle = p.strokes[Math.floor(r() * p.strokes.length)]!
    for (let k = 0; k < n; k++) {
      const off = (k / (n - 1 || 1) - 0.5) * fat, dry = 0.55 + 0.45 * r(), from = r() * 14
      g.globalAlpha = 0.09 + 0.2 * r(); g.lineWidth = 0.9 + r() * 1.5; g.beginPath(); g.moveTo(x + from, y + off); g.quadraticCurveTo(x + (long * dry) / 2, y + off + bow, x + long * dry, y + off + lean); g.stroke()
    }
  }
  return c.toDataURL('image/png')
}
let defs: SVGSVGElement | null = null
/** Painted once, then every balloon and every slip is cut out of it. */
export function paintOf(voice: Voice | 'wood' | 'dark'): string {
  const v = voice === 'none' ? 'owner' : voice
  if (!defs) {
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); defs.setAttribute('aria-hidden', 'true'); defs.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none'
    defs.innerHTML = `<defs>${(Object.keys(PAINT) as (keyof typeof PAINT)[]).map((k, i) => `<pattern id="paint-${k}" patternUnits="userSpaceOnUse" x="-40" y="-40" width="${WIDE}" height="${HIGH}"><image href="${sheetOf(k, 11 + i)}" width="${WIDE}" height="${HIGH}"/></pattern>`).join('')}</defs>`
    document.body.append(defs)
  }
  return `url(#paint-${v})`
}

const n1 = (x: number): string => x.toFixed(1)
let count = 0
/** A balloon as big as its words, with a tail from one spot on its edge to another outside, both measured from its own corner. size: of its letters. */
export function balloon(w: number, h: number, t: { from: Spot; to: Spot } | null, voice: Voice, seed: number, size: number): string {
  const r = dice(seed), cx = w / 2, cy = h / 2, N = 56, pow = 2.9, wob = [r() * 6, r() * 6, r() * 6], amp = Math.min(0.018, 1.6 / Math.max(40, h))
  /** the edge, a little uneven, as cut by hand */
  const edge = (a: number): [number, number] => {
    const c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** pow + Math.abs(s) ** pow) ** (-1 / pow) * (1 + amp * (Math.sin(a * 2 + wob[0]!) + 0.7 * Math.sin(a * 3 + wob[1]!) + 0.5 * Math.sin(a * 5 + wob[2]!)))
    return [cx + c * k * cx, cy + s * k * cy]
  }
  const long = t ? Math.hypot(t.to.x - t.from.x, t.to.y - t.from.y) : 0
  let d = ''
  if (t && long > size * 0.35) {
    // round the edge, leaving a gap as wide as the tail's foot
    const mid = Math.atan2((t.from.y - cy) / cy, (t.from.x - cx) / cx), foot = Math.min(size * 0.62, w * 0.14), step = 0.004
    let a = mid, b = mid; const [mx, my] = edge(mid)
    while (a < mid + 1.2) { const [x, y] = edge(a); if (Math.hypot(x - mx, y - my) > foot) break; a += step }
    while (b > mid - 1.2) { const [x, y] = edge(b); if (Math.hypot(x - mx, y - my) > foot) break; b -= step }
    const p = Array.from({ length: N }, (_, i) => edge(a + ((b + Math.PI * 2 - a) * i) / (N - 1))), last = p[N - 1]!, first = p[0]!
    d = `M${n1(first[0])} ${n1(first[1])}`
    for (let i = 1; i < N - 1; i++) d += `Q${n1(p[i]![0])} ${n1(p[i]![1])} ${n1((p[i]![0] + p[i + 1]![0]) / 2)} ${n1((p[i]![1] + p[i + 1]![1]) / 2)}`
    d += `L${n1(last[0])} ${n1(last[1])}`
    // out of the edge first, then towards the mouth
    const out = [mx - cx, (my - cy) * (cx / cy)], ol = Math.hypot(out[0]!, out[1]!) || 1, side = Math.abs(t.to.y - t.from.y) > Math.abs(t.to.x - t.from.x) ? [0, Math.sign(t.to.y - t.from.y)] : [Math.sign(t.to.x - t.from.x), 0]
    const nx = (out[0]! / ol) * 0.35 + side[0]! * 0.65, ny = (out[1]! / ol) * 0.35 + side[1]! * 0.65, kx = mx + nx * long * 0.55, ky = my + ny * long * 0.55, tx = (last[0] - first[0]) / 2, ty = (last[1] - first[1]) / 2
    d += `Q${n1(kx + tx * 0.42)} ${n1(ky + ty * 0.42)} ${n1(t.to.x)} ${n1(t.to.y)}Q${n1(kx - tx * 0.42)} ${n1(ky - ty * 0.42)} ${n1(first[0])} ${n1(first[1])}Z`
  } else {
    const p = Array.from({ length: N }, (_, i) => edge((i / N) * Math.PI * 2))
    d = `M${n1((p[N - 1]![0] + p[0]![0]) / 2)} ${n1((p[N - 1]![1] + p[0]![1]) / 2)}`
    for (let i = 0; i < N; i++) { const q = p[(i + 1) % N]!; d += `Q${n1(p[i]![0])} ${n1(p[i]![1])} ${n1((p[i]![0] + q[0]) / 2)} ${n1((p[i]![1] + q[1]) / 2)}` }
    d += 'Z'
  }
  const line = Math.max(2.2, size * 0.145), id = `cut${++count}`, { shade } = PAINT[voice === 'none' ? 'owner' : voice]
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>`
    + `<path d="${d}" transform="translate(${n1(size * 0.13)} ${n1(size * 0.24)})" fill="${INK}" opacity=".34"/>`
    + `<path d="${d}" transform="translate(${n1(line * 0.3)} ${n1(line * 0.5)})" fill="${INK}" stroke="${INK}" stroke-width="${n1(line * 1.9)}" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${n1(line * 1.6)}" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="${paintOf(voice)}"/>`
    + `<g clip-path="url(#${id})" fill="none" stroke-linejoin="round"><path d="${d}" transform="translate(${n1(-size * 0.2)} ${n1(-size * 0.3)})" stroke="${shade}" stroke-width="${n1(size * 0.5)}" opacity=".26"/><path d="${d}" transform="translate(${n1(size * 0.1)} ${n1(size * 0.14)})" stroke="#fffdf4" stroke-width="${n1(size * 0.24)}" opacity=".6"/></g>`
}
