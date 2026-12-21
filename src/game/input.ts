/**
 * Hands. Keys and mouse end up as the same five wishes: left, right, up, down,
 * jump. Holding the mouse button means "go there", so the whole street can be
 * played with a mouse alone.
 */
import type { Keys } from '../move/body'

const MAP: Record<string, (keyof Keys)[]> = {
  ArrowLeft: ['left'], KeyA: ['left'],
  ArrowRight: ['right'], KeyD: ['right'],
  ArrowUp: ['up', 'jump'], KeyW: ['up', 'jump'],
  ArrowDown: ['down'], KeyS: ['down'],
  Space: ['jump'],
}

export class Input {
  readonly keys: Keys = { left: false, right: false, up: false, down: false, jump: false }
  /** false while a program is being written: the keys belong to the code then */
  free = true
  /** a key that is not for walking, or a click that did not mean "go there" */
  onKey: (code: string) => void = () => undefined
  /** anything at all was pressed, for sound and full screen, which browsers only allow then */
  onTouch: (how: 'key' | 'mouse') => void = () => undefined
  /** has anybody really steered yet? */
  moved = false

  private down = new Set<string>()
  private mouse: { x: number; y: number } | null = null
  /** where the player stands on the screen, so the mouse knows left from right */
  me: () => { x: number; y: number } = () => ({ x: innerWidth / 2, y: innerHeight / 2 })

  constructor(view: HTMLElement) {
    addEventListener('keydown', e => {
      this.onTouch('key')
      if (!this.free || e.metaKey || e.ctrlKey || e.altKey) return
      if (MAP[e.code]) { e.preventDefault(); this.down.add(e.code); this.moved = true }
      else if (!e.repeat) { if (e.code === 'Enter' || e.code === 'Tab') e.preventDefault(); this.onKey(e.code) }
    })
    addEventListener('keyup', e => this.down.delete(e.code))
    addEventListener('blur', () => { this.down.clear(); this.mouse = null })
    view.addEventListener('pointerdown', e => {
      this.onTouch('mouse')
      if (!this.free || e.button) return
      view.setPointerCapture(e.pointerId); this.mouse = { x: e.clientX, y: e.clientY }; this.moved = true
    })
    view.addEventListener('pointermove', e => { if (this.mouse) this.mouse = { x: e.clientX, y: e.clientY } })
    for (const k of ['pointerup', 'pointercancel'] as const) view.addEventListener(k, () => (this.mouse = null))
    view.addEventListener('contextmenu', e => e.preventDefault())
  }

  /** What the feet are told this frame. `push` is a script walking for you. */
  read(push?: Partial<Keys>): Keys {
    const k = this.keys
    k.left = k.right = k.up = k.down = k.jump = false
    if (push) return Object.assign(k, push)
    if (!this.free) return k
    for (const code of this.down) for (const want of MAP[code] ?? []) k[want] = true
    if (this.mouse) {
      const me = this.me(), dx = this.mouse.x - me.x, dy = this.mouse.y - me.y, near = innerHeight * 0.045
      if (dx > near) k.right = true; else if (dx < -near) k.left = true
      if (dy < -innerHeight * 0.13) k.jump = k.up = true; else if (dy > innerHeight * 0.13 && Math.abs(dx) < near * 2) k.down = true
    }
    return k
  }
  /** Forget what is held, for instance when a program opens. */
  let(): void { this.down.clear(); this.mouse = null }
}
