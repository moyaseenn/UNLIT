/**
 * Choosing one of a few things that hang in the scene: a road for the flame, a
 * value, a plank. Paper tickets with a number on them. The number itself, the
 * arrow keys and Enter, or a click.
 */
import { seedOf, sheet } from './paper'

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
  /** keep tickets left of this */
  right?: number
}

export interface Picked {
  i: number
  /** The truth is out: the right ticket shines, a wrong choice falls off. keep: a wrong one stays where it is, crossed out, and nobody says yet which one was right. */
  settle(right: number, keep?: boolean): Promise<void>
  /** the one that stayed makes room for what hangs there now, and slides down so far */
  down(y: number): void
  /** what is still there goes too */
  away(): void
}

/** Thrown through a floor when the player walks away from it. */
export class Left extends Error {
  constructor() {
    super('left')
  }
}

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

  const settle = async (i: number, right: number, keep = false): Promise<void> => {
    layer.classList.add('done')
    const stays = keep && i !== right
    const gone = els.map((e, k) => {
      if (stays && k === i) {
        e.classList.replace('on', 'no')
        return e.animate([{ transform: 'none' }, { transform: 'rotate(-2.6deg)', offset: 0.3 }, { transform: 'rotate(1.4deg)', offset: 0.66 }, { transform: 'none' }], { duration: 300, easing: 'ease-in-out' }).finished
      }
      if (k === right && !stays) {
        e.classList.add('on')
        return e.animate([{ transform: 'scale(1.07)' }, { transform: 'scale(1.24)', offset: 0.35 }, { transform: 'scale(1.07)', opacity: 1, offset: 0.8 }, { transform: 'scale(.9)', opacity: 0 }], { duration: i === right ? 460 : 900, fill: 'forwards' }).finished
      }
      e.classList.remove('on')
      if (k === i) return e.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(9deg)', offset: 0.2 }, { transform: 'translateY(90px) rotate(38deg)', opacity: 0 }], { duration: 480, easing: 'ease-in', fill: 'forwards' }).finished
      return e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).finished
    })
    await Promise.all(gone).catch(() => undefined)
    if (!stays) layer.remove()
  }
  const down = (i: number, y: number): void => {
    const e = els[i]!, far = parseFloat(e.style.top) - y
    e.style.top = `${y}px`
    e.animate([{ transform: `translateY(${far}px)` }, { transform: `translateY(${-far * 0.06}px)`, offset: 0.75 }, { transform: 'none' }], { duration: 260, easing: 'ease-in-out' })
  }
  const away = (): void => { void layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove()) }

  return new Promise<Picked>((done, left) => {
    const look = (i: number): void => {
      on = (i + els.length) % els.length
      els.forEach((e, k) => e.classList.toggle('on', k === on))
      o.onLook?.(on)
    }
    const end = (i: number): void => {
      look(i)
      stop()
      done({ i, settle: (right, keep) => settle(i, right, keep), down: y => down(i, y), away })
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
    const leave = (): void => {
      stop()
      layer.remove()
      left(new Left())
    }
    const stop = (): void => {
      removeEventListener('keydown', key, true)
      o.signal.removeEventListener('abort', leave)
    }
    addEventListener('keydown', key, true)
    o.signal.addEventListener('abort', leave)
    els.forEach((e, i) => {
      e.addEventListener('pointerenter', () => !layer.classList.contains('done') && look(i))
      e.addEventListener('pointerdown', ev => {
        ev.preventDefault()
        if (!layer.classList.contains('done')) end(i)
      })
    })
    if (on >= 0) look(on)
  })
}
