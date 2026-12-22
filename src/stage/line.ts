/**
 * Pointing at a line of code. The flame goes to the line under your hand, and
 * Enter or a click says "this one". The arrow keys or the mouse, as you like.
 */
import type { Scene } from './scene'

export async function pickLine(s: Scene, from = 1): Promise<number> {
  const { stage, perf } = s
  const e = stage.editor
  const lines = e.code.split('\n')
  /** Nobody means an empty line. */
  const real = lines.map((text, i) => (text.trim() ? i + 1 : 0)).filter(Boolean)
  let on = real.includes(from) ? from : real[0]!
  const look = (line: number): void => {
    on = line
    e.mark([{ line, class: 'l-now' }])
    const feet = perf.feet(line)
    if (feet) void stage.flame.go(feet.x, feet.y, 130)
  }
  const under = (ev: PointerEvent): number | null => {
    const hit = real.find(line => {
      const b = e.box(line)
      return b && ev.clientY >= b.y0 && ev.clientY <= b.y1 && ev.clientX >= b.x0 - stage.flame.size * 2
    })
    return hit ?? null
  }
  const step = (d: number): void => look(real[Math.max(0, Math.min(real.length - 1, real.indexOf(on) + d))]!)
  look(on)
  let stop = (): void => undefined
  try {
    return await s.until(
      new Promise<number>(done => {
        const since = performance.now()
        const key = (ev: KeyboardEvent): void => {
          const plain = !ev.ctrlKey && !ev.metaKey && !ev.altKey
          if (ev.key === 'Escape') s.leave()
          else if (ev.key === 'Enter' && (ev.repeat || performance.now() - since < 350)) void 0
          else if (plain && (ev.key === 'ArrowDown' || ev.key === 's')) step(1)
          else if (plain && (ev.key === 'ArrowUp' || ev.key === 'w')) step(-1)
          else if (plain && (ev.key === 'Enter' || ev.key === ' ')) done(on)
          else return
          ev.preventDefault()
          ev.stopPropagation()
        }
        const move = (ev: PointerEvent): void => {
          const line = under(ev)
          if (line && line !== on) look(line)
        }
        const click = (ev: PointerEvent): void => {
          const line = under(ev)
          if (!line) return
          look(line)
          done(line)
        }
        s.typing = true
        addEventListener('keydown', key, true)
        addEventListener('pointermove', move)
        addEventListener('pointerdown', click)
        stop = () => {
          s.typing = false
          removeEventListener('keydown', key, true)
          removeEventListener('pointermove', move)
          removeEventListener('pointerdown', click)
          stage.prompt([])
        }
        stage.prompt([
          { key: '↑', label: '', run: () => step(-1) },
          { key: '↓', label: 'Which line?', run: () => step(1) },
          { key: 'Enter', label: 'This one', run: () => done(on) },
        ])
      }),
    )
  } finally {
    stop()
  }
}
