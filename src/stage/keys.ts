/**
 * What can be pressed right now, on one painted board in the lower right corner (ui/small.css). It stands on its stick under the picture like every board of the street (game/hint.ts),
 * so nothing on it is swapped in front of anybody's eyes: when other keys count, the old board goes down and comes up again with them.
 */
import type { Prompt } from './stage'

/** how fast it goes (radians a second) and how soon it comes to rest: a hand pushes it up, and down here it's quicker than in the street, because somebody is waiting for it */
const FAST = 21, REST = 0.68

export class Keys {
  readonly el = document.createElement('div')
  private board = document.createElement('div')
  private list: readonly Prompt[] = []
  /** what is written on the board right now */
  private has = ''
  /** 0: it stands in the corner, 1: it's under the picture */
  private down = 1
  private v = 0
  private before = 0
  private moves = false

  /** another board stands there now, and it may be wider than the one before */
  onBoard?: () => void

  /** still: somebody wants nothing to move (prefers-reduced-motion) */
  constructor(private still: () => boolean) {
    this.el.className = 'keys'
    this.board.className = 'board'
    this.board.style.visibility = 'hidden'
    this.el.append(this.board)
  }

  /** Which keys count from now on. The old ones don't any more, also while their board is still on its way down. */
  set(list: readonly Prompt[]): void {
    this.list = list
    if (this.moves || (this.says(list) === this.has && this.down === 0)) return
    this.moves = true
    this.before = performance.now()
    requestAnimationFrame(this.step)
  }

  /** Press a key by its name. */
  press(key: string): boolean {
    const p = this.list.find(x => x.key.toLowerCase() === key.toLowerCase())
    p?.run()
    return !!p
  }

  private says = (list: readonly Prompt[]): string => list.map(p => `${p.key}|${p.label}`).join('\n')

  private step = (now: number): void => {
    const same = this.says(this.list) === this.has, up = same && this.list.length > 0, s = this.board.style
    if (this.still()) { this.down = up ? 0 : 1; this.v = 0 }
    for (let left = Math.min(0.1, (now - this.before) / 1000); left > 0; left -= 1 / 240) {
      const dt = Math.min(left, 1 / 240)
      this.v += (FAST * FAST * ((up ? 0 : 1.25) - this.down) - 2 * REST * FAST * this.v) * dt
      this.down += this.v * dt
    }
    this.before = now
    if (!up && this.down >= 1) {
      this.down = 1
      this.v = 0
      if (!same) this.write()
      if (!this.list.length) { s.visibility = 'hidden'; this.moves = false; return }
    } else if (up && Math.abs(this.down) < 0.004 && Math.abs(this.v) < 0.05) {
      this.down = 0
      this.v = 0
      s.transform = ''
      this.moves = false
      return
    }
    s.visibility = 'visible'
    s.transform = `translateY(${(this.down * (innerHeight - this.el.offsetTop + 6)).toFixed(1)}px) rotate(${(-this.v * 0.1).toFixed(2)}deg)`
    requestAnimationFrame(this.step)
  }

  private write(): void {
    this.has = this.says(this.list)
    this.board.replaceChildren(...this.list.map((p, i) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.tabIndex = -1
      for (const k of p.key ? p.key.split('+') : []) {
        const cap = document.createElement('span')
        cap.className = 'cap'
        cap.textContent = k
        b.append(cap)
      }
      if (p.label) b.append(p.label)
      b.addEventListener('pointerdown', e => {
        e.preventDefault()
        this.list[i]?.run()
      })
      return b
    }))
    this.onBoard?.()
  }
}
