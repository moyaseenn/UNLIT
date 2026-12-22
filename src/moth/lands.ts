// How a moth gets to a wrong line of code, and away from it (docs/research/real/moth.md, landing). It stays in its own row and comes from the right, where nothing is written, so it never crosses the code or a paper.
const soft = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** beats of the wings in a second, and how the moth sits: turned a little */
const BEATS = 9, SITS = 12

/** Every picture of the way: far dots to go, size: how wide the moth is. Fast first, then slower and slower. In the air its head points where it flies, the wings beat and every beat lifts it a little. The wings stay open when it sits */
function way(far: number, size: number, ms: number): Keyframe[] {
  const n = Math.max(12, Math.round(ms / 28))
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, left = (1 - t) ** 2.3, air = soft(0, 0.12, left), beat = ((t * ms) / 1000) * BEATS * Math.PI * 2, open = 1 - air * (0.36 - 0.34 * Math.cos(beat)), big = 1 - 0.3 * air
    return { transform: `translate(${(far * left).toFixed(1)}px, ${(size * 0.05 * air * Math.sin(beat - 1)).toFixed(1)}px) rotate(${(SITS - 80 * air).toFixed(1)}deg) scale(${(open * big).toFixed(3)}, ${big.toFixed(3)})` }
  })
}

/** It comes, from so many dots away */
export function flyIn(moth: Element | null, far: number, size: number): void { const ms = Math.min(1050, 450 + far * 0.9); moth?.animate(way(far, size, ms), ms) }
/** It leaves the way it came, twice as fast, and is gone behind the edge */
export function flyOff(moth: Element | null, far: number, size: number): void {
  if (!moth) return
  const ms = Math.min(520, 240 + far * 0.4), gone = moth.animate(way(far, size, ms).reverse(), { duration: ms, fill: 'forwards' }); gone.onfinish = () => moth.remove()
}
