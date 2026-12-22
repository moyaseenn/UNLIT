/**
 * Pointing at a line of code. The flame goes to the line under your hand, and
 * Enter or a click says "this one". The arrow keys or the mouse, as you like.
 */
import { seedOf, sheet } from './paper'
import type { Spot } from './room'
import type { Scene } from './scene'

/**
 * Carrying: Glim stands on a line that has done its work, and you carry it to the next one. The line it comes from keeps its light, and nothing can be
 * said before it has moved, because where it stands is no answer yet.
 */
export interface Carrying {
  /** the program can end here: a card that says so hangs at this spot, and one more step down from the last line leads there. Its answer is 0 */
  end?: Spot | undefined
  /** height of the letters on that card */
  size: number
}

export async function pickLine(s: Scene, from = 1, carrying?: Carrying): Promise<number> {
  const { stage, perf } = s
  const e = stage.editor
  const lines = e.code.split('\n')
  /** Nobody means an empty line. */
  const real = lines.map((text, i) => (text.trim() ? i + 1 : 0)).filter(Boolean)
  const card = carrying?.end ? theEnd(stage.el, carrying.end, carrying.size) : null
  const all = card ? [...real, 0] : real, home = perf.feet(from)
  let on = real.includes(from) ? from : real[0]!, moved = !carrying
  const look = (line: number): void => {
    if (line !== on) moved = true
    on = line
    card?.classList.toggle('on', !line)
    e.mark(carrying ? [{ line: from, class: 'l-now' }, ...(line && line !== from ? [{ line, class: 'l-from' }] : [])] : [{ line, class: 'l-now' }])
    // The end is no line. He runs straight down his strip to it, never over a word.
    const feet = line ? perf.feet(line) : home && { x: home.x, y: perf.beam().y }
    if (feet) void stage.flame.go(feet.x, feet.y, 130, line ? 1 : 0.68)
  }
  const under = (ev: PointerEvent): number | null => {
    const hit = real.find(line => {
      const b = e.box(line)
      return b && ev.clientY >= b.y0 && ev.clientY <= b.y1 && ev.clientX >= b.x0 - stage.flame.size * 2
    })
    return hit ?? null
  }
  const step = (d: number): void => { look(all[Math.max(0, Math.min(all.length - 1, all.indexOf(on) + d))]!); caps() }
  let stop = (): void => undefined, caps = (): void => undefined
  look(on)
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
          else if (plain && (ev.key === 'Enter' || ev.key === ' ')) { if (moved) done(on) }
          else return
          ev.preventDefault()
          ev.stopPropagation()
        }
        const move = (ev: PointerEvent): void => {
          const line = under(ev)
          if (line && line !== on) { look(line); caps() }
        }
        const click = (ev: PointerEvent): void => {
          const line = under(ev)
          if (!line || (carrying && line === from && !moved)) return
          look(line)
          done(line)
        }
        card?.addEventListener('pointerenter', () => { look(0); caps() })
        card?.addEventListener('pointerdown', ev => { ev.preventDefault(); look(0); done(0) })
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
        caps = () => stage.prompt([
          { key: '↑', label: '', run: () => step(-1) },
          { key: '↓', label: 'Which line?', run: () => step(1) },
          ...(moved ? [{ key: 'Enter', label: 'This one', run: () => done(on) }] : []),
        ])
        caps()
      }),
    )
  } finally {
    stop()
    card?.remove()
  }
}

/** A small card with the end of the program on it. There is only one, so it needs no number. */
function theEnd(parent: HTMLElement, at: Spot, size: number): HTMLElement {
  const b = document.createElement('div'), text = document.createElement('span')
  b.className = 'ticket end'
  b.style.cssText = `font-size:${size}px;left:${at.x}px;top:${at.y}px`
  text.textContent = 'the end'
  b.append(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), text)
  parent.append(b)
  b.firstElementChild!.innerHTML = sheet(b.offsetWidth, b.offsetHeight, seedOf('the end'), 'r', Math.max(2, size * 0.11))
  b.animate([{ transform: 'scale(.5) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 230, easing: 'ease-out' })
  return b
}
