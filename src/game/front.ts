/** The first picture: the town at night with its name over the roofs, and papers on a rope that say what you can do. */
import { sound } from '../audio'
import { road } from '../content/path'
import { peg, seedOf, sheet } from '../stage/paper'
import { Title } from '../world/title'
import type { Stand } from '../play/progress'
import { across } from './cold-open'
import type { Game } from './game'
import { meet } from './meet'
import { Together } from './together'

/** Papers pegged to a rope across the picture. Arrow keys and Enter, or the mouse. */
export class Rope {
  readonly el = document.createElement('div')
  private papers: HTMLButtonElement[] = []
  private on = 0
  constructor(private list: { text: string; go: () => void }[]) {
    this.el.className = 'rope'
    this.el.innerHTML = '<svg class="line" preserveAspectRatio="none" viewBox="0 0 100 10"><path d="M-1 1.2 Q 50 7.2 101 .6"/></svg><div class="row"></div>'
    const row = this.el.lastElementChild!
    this.papers = list.map((o, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'note'; b.tabIndex = -1
      b.innerHTML = '<svg></svg><span></span>'; b.lastElementChild!.textContent = o.text
      b.addEventListener('pointerenter', () => this.pick(i)); b.addEventListener('click', () => o.go())
      row.append(b); return b
    })
    document.body.append(this.el); this.draw(); this.pick(0)
    addEventListener('resize', this.draw); addEventListener('keydown', this.key, true)
    this.el.animate([{ opacity: 0, transform: 'translateY(-6vh)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.3,.5,1)' })
  }
  private draw = (): void => {
    for (const b of this.papers) {
      const w = b.offsetWidth, h = b.offsetHeight, u = innerHeight / 100
      b.firstElementChild!.innerHTML = sheet(w, h, seedOf(b.textContent!), 'b', Math.max(2, u * 0.45)) + peg(w * 0.16, u) + peg(w * 0.84, u)
    }
  }
  private pick(i: number): void { const was = this.on; this.on = (i + this.papers.length) % this.papers.length; if (was !== this.on) sound.play('uiMove'); this.papers.forEach((b, k) => b.classList.toggle('on', k === this.on)) }
  private key = (e: KeyboardEvent): void => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (['ArrowRight', 'ArrowDown', 'KeyD', 'KeyS', 'Tab'].includes(e.code)) this.pick(this.on + 1)
    else if (['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(e.code)) this.pick(this.on - 1)
    else if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') { if (!e.repeat) this.list[this.on]!.go() }
    else return
    e.preventDefault(); e.stopPropagation(); sound.unlock()
  }
  /** The rope is pulled up again. */
  away(): void {
    sound.play('uiPick'); sound.play('page'); removeEventListener('resize', this.draw); removeEventListener('keydown', this.key, true); this.el.style.pointerEvents = 'none'
    this.el.animate([{ transform: 'none' }, { opacity: 0, transform: 'translateY(-14vh)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.then(() => this.el.remove(), () => this.el.remove())
  }
}

/** further than this from the quay, in metres, and nobody can follow the camera any more */
const FAR = 45
/** was: where the player stopped the last time. The picture is always the same, the quay with whatever is alight there by now, because on the other islands the street runs round a shaft or a tower and nobody can stand back far enough to see letters over it. */
export async function front(g: Game, was: Stand | null = null): Promise<void> {
  const w = g.world, fresh = !g.book.seen('opening'), s = w.lot(3).s
  g.scene = true; g.titling = true; g.input.free = false; g.push = {}
  // before anything has happened every lamp in town is on
  if (fresh) w.island.lots.forEach((_, i) => w.light(i, 5, false))
  for (let i = 0; i <= 6; i++) w.raiseLot(i)
  const title = new Title(w.ink, w.sheet, s); w.scene.add(title.mesh)
  // the tune of the game, with as many players as there is light. Whoever goes straight into the town hears the street at once
  const all = road.flatMap(r => r.lessons); sound.music('title', { island: w.island.id, lit: fresh ? 1 : all.filter(h => g.book.level(h) >= 5).length / all.length })
  const street = (): void => { if (fresh) sound.music('street', { island: w.island.id, lit: 1, voices: 40 }); else g.mood() }
  const moon = w.moon.az; w.moon.az = -26 // out of the way of the letters
  w.go({ k: 'pose', pose: across(w, s, 66, 13, 15, 40) }, 0.001)
  const lit = (async () => { await g.wait(0.35); for (let i = 0; i < 5; i++) { void g.glide(0.5, u => title.light(i, u)); await g.wait(0.13) } })()
  // a reload while two were playing: the line to the other one is open again before anybody presses anything
  if (Together.room) g.together.join(Together.room, Together.name || 'friend')
  await new Promise<void>(done => {
    const hang = (): void => {
      const rope = new Rope([
        { text: 'Play', go: () => { street(); sound.unlock(); rope.away(); done() } },
        { text: 'Play together', go: () => { sound.unlock(); rope.away(); void meet(g).then(into => { if (into) { street(); done() } else hang() }) } },
      ])
    }
    hang()
  })
  await lit
  sound.play('letter', { n: 2 })
  // from the quay to where they stopped is a flight along the street or, when it's far or on another island, a blink
  const far = !!was && (was.island !== w.island.id || Math.abs(w.body.x - s) > FAR)
  if (far) {
    await g.veil(1, 0.35); title.dispose(); w.moon.az = moon
    if (was.island !== w.island.id) g.sail(was.island, was.lot, was.x, was.y)
    w.go({ k: 'walk' }, 0.001); await g.wait(0.1); void g.veil(0, 0.6)
  } else {
    w.go({ k: 'walk' }, 1.6); void g.glide(1.4, u => { w.moon.az = -26 + (moon + 26) * u * u * (3 - 2 * u); for (let i = 0; i < 5; i++) title.light(i, 1 - Math.min(1, u * 1.6)) }).then(() => title.dispose())
  }
  g.input.let(); g.input.free = true; g.input.moved = false; g.push = null; g.titling = false
  if (!fresh) await g.wait(far ? 0.4 : 1.1)
}
