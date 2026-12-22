/**
 * Hands. Keys and mouse end up as the same five wishes: left, right, up, down,
 * jump. Holding the mouse button means "go there", so the whole street can be
 * played with a mouse alone.
 */
import type { Keys } from '../move/body'

const MAP: Record<string, ('left' | 'right' | 'up' | 'down' | 'jump')[]> = {
  ArrowLeft: ['left'], KeyA: ['left'],
  ArrowRight: ['right'], KeyD: ['right'],
  ArrowUp: ['up', 'jump'], KeyW: ['up', 'jump'],
  ArrowDown: ['down'], KeyS: ['down'],
  Space: ['jump'],
}
/** the keys that only say where to go */
const WAYS = new Set(Object.keys(MAP).filter(code => MAP[code]![0] === 'left' || MAP[code]![0] === 'right'))
/** is somebody writing there? */
const typing = (t: EventTarget | null): boolean => t instanceof HTMLElement && (t.isContentEditable || t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)

export class Input {
  readonly keys: Keys = { left: false, right: false, up: false, down: false, jump: false }
  /** false while a program is being written: the keys belong to the code then */
  free = true
  /** a key that is not for walking, or a click that did not mean "go there" */
  onKey: (code: string) => void = () => undefined
  /** anything at all was pressed, for sound and full screen, which browsers only allow then */
  onTouch: (how: 'key' | 'mouse') => void = () => undefined
  /** false until the street stands: before that there's nobody to steer and no door to open, and every key is harmless */
  awake = true
  /** has anybody really steered yet? */
  moved = false

  private down = new Set<string>()
  /** Pressed since the last picture. A quick tap fits between two pictures of a slow computer, and it has to count all the same. */
  private fresh = new Set<string>()
  /** the way that was pressed last. Whoever turns round fast has both keys down for a moment, and means the new one */
  private last: 'left' | 'right' = 'right'
  private mouse: { x: number; y: number } | null = null
  /** where the player stands on the screen, so the mouse knows left from right */
  me: () => { x: number; y: number } = () => ({ x: innerWidth / 2, y: innerHeight / 2 })

  constructor(view: HTMLElement) {
    addEventListener('keydown', e => {
      this.onTouch('key'); if (!this.awake) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const wants = MAP[e.code]
      // An arrow that's pressed while a program is still closing counts too: she runs in the moment she's free.
      if (!this.free) { if (wants && WAYS.has(e.code) && !typing(e.target)) { this.down.add(e.code); if (!e.repeat) this.last = wants[0] as 'left' | 'right' } return }
      if (wants) {
        e.preventDefault(); this.down.add(e.code); this.moved = true; if (e.repeat) return
        this.fresh.add(e.code); if (wants[0] === 'left' || wants[0] === 'right') this.last = wants[0]
      }
      else if (!e.repeat) { if (e.code === 'Enter' || e.code === 'Tab') e.preventDefault(); this.onKey(e.code) }
    })
    addEventListener('keyup', e => { if (e.key === 'Meta') this.down.clear(); else this.down.delete(e.code) }) // while the command key is down a Mac never says that another key came up
    addEventListener('blur', () => { this.down.clear(); this.fresh.clear(); this.mouse = null })
    view.addEventListener('pointerdown', e => {
      this.onTouch('mouse')
      if (!this.awake || !this.free || e.button) return
      view.setPointerCapture(e.pointerId); this.mouse = { x: e.clientX, y: e.clientY }; this.moved = true
    })
    view.addEventListener('pointermove', e => { if (this.mouse) this.mouse = { x: e.clientX, y: e.clientY } })
    for (const k of ['pointerup', 'pointercancel'] as const) view.addEventListener(k, () => (this.mouse = null))
    view.addEventListener('contextmenu', e => e.preventDefault())
  }

  /** What the feet are told this frame. `push` is a script walking for you. */
  read(push?: Partial<Keys>): Keys {
    const k = this.keys
    k.left = k.right = k.up = k.down = k.jump = k.anew = false
    if (push || !this.free) { this.fresh.clear(); return push ? Object.assign(k, push) : k }
    for (const code of this.down) for (const want of MAP[code] ?? []) k[want] = true
    for (const code of this.fresh) for (const want of MAP[code] ?? []) { k[want] = true; if (want === 'jump') k.anew = true }
    this.fresh.clear()
    if (k.left && k.right) k[this.last === 'left' ? 'right' : 'left'] = false
    if (this.mouse) {
      const me = this.me(), dx = this.mouse.x - me.x, dy = this.mouse.y - me.y, near = innerHeight * 0.045
      if (dx > near) k.right = true; else if (dx < -near) k.left = true
      if (dy < -innerHeight * 0.13) k.jump = k.up = true; else if (dy > innerHeight * 0.13 && Math.abs(dx) < near * 2) k.down = true
    }
    return k
  }
  /** Forget what is held, for instance when a program opens. Only the arrows stay: whoever still holds one still wants to go there. */
  let(): void { for (const code of [...this.down]) if (!WAYS.has(code)) this.down.delete(code); this.fresh.clear(); this.mouse = null }
}
