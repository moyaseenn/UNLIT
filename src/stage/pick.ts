/**
 * Choosing one of a few things that hang in the scene: a road for the flame, a
 * value, a plank. Paper tickets with a number on them. The number itself, the
 * arrow keys and Enter, or a click.
 */
import { seedOf, sheet } from './paper'
import type { Prompt } from './stage'

export interface Ticket {
  /** what is on it; empty means only its number */
  text: string
  x: number
  y: number
  /** which point of the ticket x and y are. Its left middle if not said. */
  hold?: 'middle' | 'corner'
}

export interface PickOptions {
  /** height of the letters */
  size: number
  /** the one under the hand first. -1: none yet, so nothing looks like the answer before somebody has chosen */
  start?: number
  onLook?(i: number): void
  signal: AbortSignal
  /** says which keys work here, in the corner of the screen */
  keys(list: Prompt[]): void
  /** keep tickets left of this */
  right?: number
}

export interface Picked {
  i: number
  /** The truth is out: the right ticket shines, a wrong choice falls off. keep: a wrong one stays where it is, crossed out, and nobody says yet which one was right. */
  settle(right: number, keep?: boolean): Promise<void>
  /** the guess stays there alone, and nobody says yet if it's right */
  waits(): Promise<void>
  /** the one that stayed makes room for what hangs there now, and slides down so far */
  down(y: number): Promise<void>
  /** what is still there goes too */
  away(): void
}

/** Thrown through a floor when the player walks away from it. */
export class Left extends Error {
  constructor() {
    super('left')
  }
}

/** How big something is at t, going in straight lines from one [t, size] to the next. */
const between = (t: number, ...at: [number, number][]): number => { const n = Math.max(1, at.findIndex(p => p[0] >= t)), [t0, a] = at[n - 1]!, [t1, b] = at[n]!; return a + (b - a) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0))) }
/** A card goes, and every step is drawn from here (how it's moved, how much of it is seen): left to the browser it flickered whenever the game was busy. */
const go = (e: HTMLElement, ms: number, look: (t: number) => [string, number]): Promise<void> => new Promise(done => {
  const from = performance.now(); e.style.transition = 'none'
  const step = (): void => { const t = Math.min(1, (performance.now() - from) / ms), [move, seen] = look(t); e.style.transform = move; e.style.opacity = String(seen); if (t < 1) requestAnimationFrame(step); else done() }
  step()
})

/** A paper slides over there: slowly at first, and slowly again before it lies still. */
export const slide = (e: HTMLElement, x: number, y: number, ms = 260): Promise<void> => {
  e.style.left = `${parseFloat(e.style.left) + x}px`
  e.style.top = `${parseFloat(e.style.top) + y}px`
  return go(e, ms, t => { const left = 1 - t * t * (3 - 2 * t); return [`translate(${-x * left}px, ${-y * left}px)`, 1] })
}

/** A paper that isn't needed any more sinks a little and is gone. */
export const leave = (e: HTMLElement): Promise<void> => go(e, 170, t => [`translateY(${10 * t * t}px) scale(${1 - 0.08 * t})`, 1 - t]).then(() => e.remove())

export function pick(parent: HTMLElement, tickets: Ticket[], o: PickOptions): Promise<Picked> {
  const layer = document.createElement('div')
  layer.className = 'tickets'
  parent.append(layer)
  let on = o.start ?? 0
  const els = tickets.map((t, i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.tabIndex = -1
    b.className = t.text ? 'ticket' : 'ticket bare'
    b.style.fontSize = `${o.size}px`
    b.append(document.createElementNS('http://www.w3.org/2000/svg', 'svg'))
    const no = document.createElement('i')
    no.className = 'cap'
    no.textContent = String(i + 1)
    b.append(no)
    if (t.text) {
      const s = document.createElement('span')
      s.textContent = t.text
      b.append(s)
    }
    layer.append(b)
    const w = b.offsetWidth
    const h = b.offsetHeight
    let x = t.hold === 'middle' ? t.x - w / 2 : t.x
    if (o.right) x = Math.min(x, o.right - w)
    b.style.left = `${x}px`
    b.style.top = `${t.hold === 'corner' ? t.y : t.y - h / 2}px`
    b.firstElementChild!.innerHTML = sheet(w, h, seedOf(t.text) + i, t.text ? 'r' : '', Math.max(2, o.size * 0.11))
    b.animate([{ transform: 'scale(.5) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 230, delay: i * 60, fill: 'backwards', easing: 'ease-out' })
    return b
  })

  /** The right one steps forward, a wrong one that was picked falls down or, with keep, shakes and stays, and the others shrink away. */
  const settle = async (i: number, right: number, keep = false): Promise<void> => {
    layer.classList.add('done')
    const stays = keep && i !== right
    await Promise.all(els.map((e, k) => {
      if (stays && k === i) { e.classList.replace('on', 'no'); return go(e, 300, t => [`rotate(${between(t, [0, 0], [0.3, -2.6], [0.66, 1.4], [1, 0])}deg)`, 1]) }
      e.classList.toggle('on', k === right && !stays)
      if (k === right && !stays) return go(e, i === right ? 460 : 900, t => [`scale(${between(t, [0, 1.07], [0.35, 1.24], [0.8, 1.07], [1, 0.9])})`, between(t, [0.8, 1], [1, 0])])
      if (k === i) return go(e, 480, t => [`translateY(${90 * t * t}px) rotate(${between(t, [0, 0], [0.2, 9], [1, 38])}deg)`, between(t, [0.4, 1], [1, 0])])
      return go(e, 180, t => [`scale(${1 - 0.3 * t})`, 1 - t * t])
    }))
    if (!stays) layer.remove()
  }
  const waits = async (i: number): Promise<void> => { layer.classList.add('done'); await Promise.all(els.filter((_, k) => k !== i).map(e => go(e, 180, t => [`scale(${1 - 0.3 * t})`, 1 - t * t]).then(() => { e.hidden = true }))) }
  /** A card that stayed slides down, to make room for what hangs there now. */
  const down = (i: number, y: number): Promise<void> => slide(els[i]!, 0, y - parseFloat(els[i]!.style.top))
  const away = (): void => { void leave(layer) }

  return new Promise<Picked>((done, left) => {
    const look = (i: number): void => {
      on = (i + els.length) % els.length
      layer.classList.add('looks')
      els.forEach((e, k) => e.classList.toggle('on', k === on))
      o.onLook?.(on)
    }
    const end = (i: number): void => {
      look(i)
      stop()
      done({ i, settle: (right, keep) => settle(i, right, keep), waits: () => waits(i), down: y => down(i, y), away })
    }
    const since = performance.now()
    const key = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const n = Number(e.key)
      // Enter in the first moment was meant for the screen before. A number never is.
      if ((e.key === 'Enter' || e.key === ' ') && (e.repeat || performance.now() - since < 350)) void 0
      else if (n >= 1 && n <= els.length) end(n - 1)
      else if (['ArrowDown', 'ArrowRight', 's', 'd'].includes(e.key)) look(on + 1)
      else if (['ArrowUp', 'ArrowLeft', 'w', 'a'].includes(e.key)) look(Math.max(on, 0) - 1)
      else if (e.key === 'Enter' || e.key === ' ') { if (on < 0) look(0); else end(on) }
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    const gone = (): void => {
      stop()
      layer.remove()
      left(new Left())
    }
    const stop = (): void => {
      o.keys([])
      removeEventListener('keydown', key, true)
      o.signal.removeEventListener('abort', gone)
    }
    addEventListener('keydown', key, true)
    o.signal.addEventListener('abort', gone)
    els.forEach((e, i) => {
      e.addEventListener('pointerenter', () => !layer.classList.contains('done') && look(i))
      e.addEventListener('pointerdown', ev => {
        ev.preventDefault()
        if (!layer.classList.contains('done')) end(i)
      })
    })
    o.keys([...(els.length > 1 ? [{ key: '↑', label: '', run: () => look(on - 1) }, { key: '↓', label: 'another one', run: () => look(on + 1) }] : []), { key: 'Enter', label: 'this one', run: () => end(on) }])
    if (on >= 0) look(on)
  })
}
