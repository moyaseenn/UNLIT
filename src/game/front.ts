/** The first picture: the town at night with its name over the roofs, and papers on a rope that say what you can do. */
import { sound } from '../audio'
import { road } from '../content/path'
import { Hung } from '../world/hung'
import type { World } from '../world/world'
import type { Stand } from '../play/progress'
import { anotherTown, askOver, paperForOthers, whereWeStopped } from './again'
import { ASIDE, quay } from './cold-open'
import type { Game } from './game'
import { early, meet } from './meet'
import { lost } from './question'

/** Papers pegged to a rope across the picture (world/hung.ts paints them). Arrow keys and Enter, or the mouse: every paper has a button that nobody sees. */
export class Rope {
  readonly el = document.createElement('div')
  private papers: HTMLButtonElement[] = []
  hung: Hung | null = null
  private on = 0
  /** they hang there and wait for an answer */
  up = true
  constructor(w: World, private list: { text: string; go: () => void }[]) {
    this.el.className = 'rope'
    this.papers = list.map((o, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'note'; b.tabIndex = -1; b.textContent = o.text
      b.addEventListener('pointerenter', () => { this.touched = true; this.pick(i) }); b.addEventListener('click', () => { this.touched = true; o.go() })
      this.el.append(b); return b
    })
    document.body.append(this.el)
    if (w.paint) { this.hung = new Hung(w, this.texts()); this.hung.laid = this.lay } else this.el.classList.add('plain')
    this.pick(0); addEventListener('keydown', this.key, true)
  }
  private texts = (): { text: string }[] => this.list.map(({ text }) => ({ text }))
  /** every button lies where its paper hangs right now */
  private lay = (): void => { this.papers.forEach((b, i) => { const q = this.hung!.boxes[i]; if (q) b.style.cssText = `left:${Math.round(q.x0)}px;top:${Math.round(q.y0)}px;width:${Math.round(q.x1 - q.x0)}px;height:${Math.round(q.y1 - q.y0)}px` }) }
  private pick(i: number): void { const was = this.on; this.on = Math.max(0, Math.min(this.papers.length - 1, i)); // the last one on each side is the end of the rope
    if (was !== this.on) sound.play('uiMove'); this.papers.forEach((b, k) => b.classList.toggle('on', k === this.on)); this.hung?.pick(this.on) }
  private touched = false
  /** The first paper, unless somebody has chosen something themselves by now. */
  take(): void { if (this.up && !this.touched) this.list[this.on]!.go() }
  private key = (e: KeyboardEvent): void => {
    this.touched = true; if (e.metaKey || e.ctrlKey || e.altKey) return
    if (['ArrowRight', 'ArrowDown', 'KeyD', 'KeyS'].includes(e.code)) this.pick(this.on + 1)
    else if (e.code === 'Tab') this.pick((this.on + (e.shiftKey ? this.papers.length - 1 : 1)) % this.papers.length)
    else if (['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(e.code)) this.pick(this.on - 1)
    else if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') { if (!e.repeat) this.list[this.on]!.go() }
    else return
    e.preventDefault(); e.stopPropagation(); sound.unlock()
  }
  /** Somebody tugs at the paper and lets go of the rope. The promise ends when all of it is out of the picture, and only the two posts are still there. */
  async away(): Promise<void> {
    this.up = false
    sound.play('uiPick'); sound.play('page'); removeEventListener('keydown', this.key, true); this.el.remove()
    if (this.hung) { this.hung.tug(); await this.hung.drop() }
  }
  /** Everybody has changed their mind: the same papers come up again. */
  back(): void { this.up = true; document.body.append(this.el); addEventListener('keydown', this.key, true); const h = this.hung; if (h) { h.change(this.texts()); h.laid = this.lay; h.pick(this.on) } }
  /** The camera leaves, and the posts stay behind. */
  leave(): void { const h = this.hung; if (!h) return; this.hung = null; h.laid = () => undefined; h.leave() }
}

/**
 * How the sign over the roofs stands in the town. In the beginning all of it is alight. The moths take every one of its lamps, the first word brings back three letters, and
 * from then on every house you light puts lamps back into N and then into U: with the last house of all it says the whole name again.
 */
export const letters = (book: Game['book']): number[] => {
  if (!book.seen('opening')) return [1, 1, 1, 1, 1]; if (!book.seen('name')) return [0, 0, 0, 0, 0]
  const all = road.flatMap(r => r.lessons), n = all.filter(h => book.level(h) >= 5).length / all.length; return [Math.max(0, n * 2 - 1), n ? Math.min(1, Math.max(0.12, n * 2)) : 0, 1, 1, 1]
}
/** Set the sign as it has to be by now. Lamps that are new come on one after the other. */
export function sign(g: Game): void {
  const t = g.world.title; if (!t || g.titling) return
  const to = letters(g.book); t.lantern(to.some(k => k > 0)); for (const [i, k] of to.entries()) { const was = t.on[i]!; if (k > was) void g.glide(1.4, u => t.light(i, was + (k - was) * u)); else if (k < was) t.light(i, k) }
}

/** further than this from the quay, in metres, and nobody can follow the camera any more */
const FAR = 45
/** was: where the player stopped the last time. The picture is always the same, the quay with whatever is alight there by now, because on the other islands the street runs round a shaft or a tower and nobody can stand back far enough to see letters over it. */
export async function front(g: Game, was: Stand | null = null): Promise<void> {
  if (was && was.island !== g.world.island.id) void g.expect(was.island, was.lot) // (its houses are ready by the time somebody presses Play)
  const w = g.world, fresh = !g.book.seen('opening'), title = w.title, s = title?.s ?? w.lot(2).s
  g.scene = true; g.titling = true; g.input.free = false; g.push = {}
  // before anything has happened every lamp in town is on
  if (fresh) w.island.lots.forEach((_, i) => w.light(i, 5, false))
  for (let i = 0; i <= 6; i++) w.raiseLot(i)
  g.wake() // what hangs on them is there from the first picture on, and doesn't come up later all of a sudden
  // here its last three letters always burn, or nobody could read what the game is called
  const then = letters(g.book), now = then.map((k, i) => Math.max(k, i > 1 ? 1 : 0)); if (title) { title.lantern(true); for (let i = 0; i < 5; i++) title.light(i, 0) }
  // the tune of the game, with as many players as there is light. Whoever goes straight into the town hears the street at once
  const all = road.flatMap(r => r.lessons); sound.music('title', { island: w.island.id, lit: fresh ? 1 : all.filter(h => g.book.level(h) >= 5).length / all.length })
  const street = (): void => { if (fresh) sound.music('street', { island: w.island.id, lit: 1, voices: 40 }); else g.mood() }
  const moon = w.moon.az; w.moon.az = ASIDE
  w.go({ k: 'pose', pose: quay(w) }, 0.001)
  const lit = (async () => { await g.wait(0.25); for (const [i, k] of now.entries()) if (k) { void g.glide(0.6, u => title?.light(i, k * u)); await g.wait(0.13) } })()
  // whoever played with somebody the last time: the line to them is open again before anybody presses anything
  g.together.again()
  if (g.lost) await lost(g)
  const stopped = whereWeStopped(g), third = paperForOthers(g), over = stopped ? askOver(g, stopped, () => !!g.rope?.up) : null
  await new Promise<void>(done => {
    const rope = new Rope(w, [
      { text: was ? 'Continue' : 'Play', go: () => { street(); sound.unlock(); void rope.away().then(() => { rope.leave(); done() }) } },
      { text: 'Play together', go: () => { sound.unlock(); const typed = early(); void rope.away().then(() => meet(g, rope.hung, typed)).then(into => { if (into) { rope.leave(); street(); done() } else rope.back() }) } },
      ...(third ? [{ text: third, go: () => { sound.unlock(); void anotherTown(g) } }] : []),
    ])
    g.rope = rope
    // somebody pressed Enter a moment before there was anything to press it on: that was meant for the first paper, and it's taken as soon as one has seen it hang there. An older one isn't, because by now they may want to play together
    const heard = (window as { heard?: ((e: Event) => void) & { at?: number } }).heard; if (heard) for (const k of ['keydown', 'pointerdown']) removeEventListener(k, heard)
    if (heard?.at && performance.now() - heard.at < 2500 && !g.lost) void g.wait(1.5).then(() => rope.take())
  })
  g.rope = null; if (over) void g.wait(0.6).then(over)
  await lit
  sound.play('letter', { n: 2 })
  // from the quay to where they stopped is a flight along the street or, when it's far or on another island, a blink
  const far = !!was && (was.island !== w.island.id || Math.abs(w.body.x - s) > FAR), home = (u: number): void => { if (title) for (let i = 0; i < 5; i++) if (now[i] !== then[i]) title.light(i, now[i]! + (then[i]! - now[i]!) * u) }
  if (far) {
    await g.veil(1, 0.35); w.moon.az = moon; home(1)
    if (was.island !== w.island.id) g.sail(was.island, was.lot, was.x, was.y)
    w.go({ k: 'walk' }, 0.001); await g.wait(0.1); void g.veil(0, 0.6)
  } else {
    if (fresh && g.together.second) w.put(w.body.x + 3) // two of us come in one behind the other, not one inside the other
    w.go({ k: 'walk' }, 1.6); void g.glide(1.4, u => { w.moon.az = ASIDE + (moon - ASIDE) * u * u * (3 - 2 * u); home(u) })
  }
  title?.lantern(then.some(k => k > 0))
  g.input.let(); g.input.free = true; g.input.moved = false; g.push = null; g.titling = false
  g.catchUp() // the other one of us tells everything that's alight over there in the moment we meet, and that's while the title is still up
  if (!fresh) await g.wait(far ? 0.4 : 1.1)
}
