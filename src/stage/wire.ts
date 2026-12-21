/**
 * Names are lanterns on a wire. A lantern is a value, the tag tied to it is the
 * name, and that is the only thing a lantern ever means in this game. Entering a
 * function hangs a new wire in front of the old one, with only its own names.
 */
import type { Val } from '../engine/types'

const shown = (v: Val): boolean => v.t !== 'fn' && v.t !== 'other'

function lamp(v: Val): DocumentFragment {
  const f = document.createDocumentFragment()
  const span = (cls: string, text: string) => {
    const e = document.createElement('span')
    e.className = cls
    e.textContent = text
    return e
  }
  const cell = (x: Val) => span(`cell v-${x.t}`, clip(plain(x), 12))
  if ((v.t === 'list' || v.t === 'tuple' || v.t === 'set') && v.xs) {
    if (!v.xs.length) f.append(span('cell empty', v.t === 'set' ? 'empty set' : v.r))
    v.xs.slice(0, 8).forEach(x => f.append(cell(x)))
    const rest = (v.n ?? v.xs.length) - Math.min(8, v.xs.length)
    if (rest > 0) f.append(span('more', `+${rest}`))
  } else if (v.t === 'dict' && v.kv) {
    if (!v.kv.length) f.append(span('cell empty', '{}'))
    v.kv.slice(0, 5).forEach(([k, x]) => {
      const e = document.createElement('span')
      e.className = 'pair'
      e.append(span('k', clip(k, 10)), cell(x))
      f.append(e)
    })
    const rest = (v.n ?? v.kv.length) - Math.min(5, v.kv.length)
    if (rest > 0) f.append(span('more', `+${rest}`))
  } else if (v.t === 'obj' && v.kv?.length) {
    f.append(span('cls', v.cls ?? 'thing'))
    v.kv.slice(0, 5).forEach(([k, x]) => {
      const e = document.createElement('span')
      e.className = 'pair'
      e.append(span('k', clip(k, 10)), cell(x))
      f.append(e)
    })
  } else f.append(span(`one v-${v.t}`, clip(v.r, 24)))
  return f
}

const plain = (v: Val): string => v.r
const clip = (s: string, n: number): string => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

interface Lantern {
  el: HTMLElement
  body: HTMLElement
  v: Val
}

export class Wire {
  readonly el = document.createElement('div')
  private rooms: { fn: string | null; el: HTMLElement; names: Map<string, Lantern> }[] = []

  constructor(parent: HTMLElement) {
    this.el.className = 'wires'
    parent.append(this.el)
    this.clear()
  }

  clear(): void {
    this.el.replaceChildren()
    this.rooms = []
    this.enter(null)
  }

  private get room() {
    return this.rooms[this.rooms.length - 1]!
  }

  enter(fn: string | null): void {
    const el = document.createElement('div')
    el.className = 'wire'
    if (fn) {
      const sign = document.createElement('div')
      sign.className = 'room'
      sign.textContent = `${fn}( )`
      el.append(sign)
      el.animate([{ transform: 'translateY(-16px) scale(1.04)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' })
    }
    this.el.append(el)
    this.rooms.push({ fn, el, names: new Map() })
    this.stack()
  }

  leave(): void {
    if (this.rooms.length < 2) return
    const r = this.rooms.pop()!
    r.el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-14px)' }], { duration: 160 }).finished.finally(() => r.el.remove())
    this.stack()
  }

  private stack(): void {
    this.rooms.forEach((r, i) => r.el.style.setProperty('--back', String(Math.min(4, this.rooms.length - 1 - i))))
  }

  /** Hang a value, or untie the tag and tie it to a new one. */
  hang(name: string, v: Val, opts: { given?: string | true; quick?: boolean; depth?: number } = {}): HTMLElement | null {
    if (!shown(v)) return null
    const room = this.rooms[Math.min(opts.depth ?? this.rooms.length - 1, this.rooms.length - 1)] ?? this.room
    let l = room.names.get(name)
    if (!l) {
      const el = document.createElement('div')
      el.className = `lantern${opts.given ? ' given' : ''}`
      const tag = document.createElement('div')
      tag.className = 'tag'
      tag.textContent = name
      const body = document.createElement('div')
      body.className = 'lamp'
      el.append(tag, body)
      if (typeof opts.given === 'string') {
        const say = document.createElement('div')
        say.className = 'what'
        say.textContent = opts.given
        el.append(say)
      }
      room.el.append(el)
      l = { el, body, v }
      room.names.set(name, l)
      if (!opts.quick) el.animate([{ transform: 'translateY(-26px) rotate(-7deg)', opacity: 0 }, { transform: 'rotate(4deg)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' })
    } else if (!opts.quick && l.v.r !== v.r) {
      l.body.animate([{ filter: 'brightness(.4)', transform: 'translateY(8px) scale(.86)' }, { filter: 'brightness(1.9)', transform: 'scale(1.08)', offset: 0.55 }, { filter: 'none', transform: 'none' }], { duration: 300, easing: 'ease-out' })
    }
    l.v = v
    l.body.replaceChildren(lamp(v))
    l.body.dataset.t = v.t
    this.share()
    return l.body
  }

  drop(name: string): void {
    const l = this.room.names.get(name)
    if (!l) return
    this.room.names.delete(name)
    l.el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(18px)' }], { duration: 200 }).finished.finally(() => l.el.remove())
  }

  /** Two tags on one lantern: the same list under two names swings together. */
  private share(): void {
    const seen = new Map<number, Lantern[]>()
    for (const r of this.rooms) for (const l of r.names.values()) {
      l.el.classList.remove('shared')
      if (l.v.id !== undefined && (l.v.t === 'list' || l.v.t === 'dict' || l.v.t === 'set' || l.v.t === 'obj')) seen.set(l.v.id, [...(seen.get(l.v.id) ?? []), l])
    }
    let n = 0
    for (const ls of seen.values()) if (ls.length > 1) {
      n++
      for (const l of ls) {
        l.el.classList.add('shared')
        l.el.dataset.knot = String(n)
      }
    }
  }

  find(name: string): HTMLElement | null {
    for (let i = this.rooms.length - 1; i >= 0; i--) {
      if (i !== this.rooms.length - 1 && i !== 0) continue
      const l = this.rooms[i]!.names.get(name)
      if (l) return l.body
    }
    return null
  }

  touch(name: string, cell?: number): DOMRect | null {
    const body = this.find(name)
    if (!body) return null
    const at = cell === undefined ? null : (body.children[cell] as HTMLElement | undefined)
    ;(at ?? body).animate([{ filter: 'brightness(1)' }, { filter: 'brightness(2)', offset: 0.3 }, { filter: 'brightness(1)' }], { duration: 320 })
    return (at ?? body).getBoundingClientRect()
  }

  /** Show a whole state at once, for stepping backwards. */
  show(frames: readonly { fn: string | null; names: ReadonlyMap<string, Val> }[], given: ReadonlySet<string> = new Set()): void {
    this.el.replaceChildren()
    this.rooms = []
    frames.forEach((f, i) => {
      const el = document.createElement('div')
      el.className = 'wire'
      if (f.fn) {
        const sign = document.createElement('div')
        sign.className = 'room'
        sign.textContent = `${f.fn}( )`
        el.append(sign)
      }
      this.el.append(el)
      this.rooms.push({ fn: f.fn, el, names: new Map() })
      for (const [n, v] of f.names) this.hang(n, v, { quick: true, depth: i, given: i === 0 && given.has(n) ? true : undefined })
    })
    if (!this.rooms.length) this.enter(null)
    this.stack()
  }
}
