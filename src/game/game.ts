/** The whole game, held together: one loop, one street, one stage, and whatever scene is on. */
import type { Object3D } from 'three'
import { sound } from '../audio'
import { RUN_DOWN, type Keys } from '../move/body'
import { assetBytes, forgetAsset } from '../platform/assets'
import { Glyphs } from '../render/glyphs'
import { cardOf, guess, ladder, Meter, Pace } from '../render/pace'
import { road } from '../content/path'
import type { IslandId } from '../content/town'
import type { Stand } from '../play/progress'
import { places } from '../content/town/all'
import { older } from '../play/made'
import { bringBack, keepOutside } from '../play/outside'
import { openKeeper, WORDS, type Keeper } from '../play/save'
import type { Done } from '../stage/finished'
import { paperAt, press, step as speak } from '../stage/say'
import { Stage } from '../stage/stage'
import { loadFronts } from '../world/fronts'
import { early } from '../world/raise'
import { ISLANDS, islands } from '../world/islands'
import { errand } from '../world/life/flame-errand'
import { DOOR, H, type Climb } from '../world/lot'
import { spots } from '../world/shot'
import type { V3 } from '../world/pen'
import { Scrap } from '../world/scrap'
import { World } from '../world/world'
import { Scratch, type Book } from './book'
import { coldOpen, firstName } from './cold-open'
import { LastLamp } from './lift'
import { sig } from './both'
import { enter, nextClimb, steps, written } from './door'
import { Doorstep } from './doorstep'
import { front, sign, type Rope } from './front'
import { Guide } from './guide'
import { Feel } from './feel'
import { Hear } from './hear'
import { Hints, type Taken } from './hint'
import { Input } from './input'
import { Kept } from './kept'
import { bodies, faces, lamps, landing, names } from './mouth'
import { Postcards } from './postcard'
import { Together } from './together'

const params = new URLSearchParams(location.search)

/** Something in the street that Enter works on, besides the doors: a ferry, a gate. */
export interface Spot {
  id: string
  /** is the player close enough? */
  near(): boolean
  /** where the key hangs */
  at(): V3 | null
  label: string
  go(): void
}
/** What other files put into a street once it is there: the ferry, the gates, whoever comes back with an old problem. They may be missing. */
const extras = import.meta.glob<Record<string, unknown>>(['./ferry.ts', './gate.ts', './visits.ts', './site.ts'], { eager: true })

/** How much of it is there, 0 to 1: the flame in the picture that's there before the game grows with it (index.html). */
const burn = (k: number): void => (window as { burn?: (k: number) => void }).burn?.(k)
/** There's a real picture under the painted one now. The flame ducks, slips up through the chimney of its lantern, as any flame that leaves one has to, and flies over to the L of the sign on the roofs, smaller the farther
 * away it is. That letter always burns. As it gets there the lamps go on in the same spot. quay: this is the picture with the sign. Everything is in hundredths of the window's height (index.html) */
const dawn = (quay: boolean): void => {
  const first = document.getElementById('first'), flame = first?.querySelector<HTMLElement>('.flame'), body = flame?.firstElementChild; if (!first || !flame || !body) return; if (params.has('film')) { first.remove(); return }
  const big = new DOMMatrix(getComputedStyle(body).transform).a, at = (y: number, x: number, w: number, h: number, offset: number, opacity = 1): Keyframe => ({ transform: `translate(${x}vh, ${y}vh) scale(${w}, ${h})`, offset, opacity })
  const CHIMNEY = 53.4, LONG = 900; burn(1); first.classList.add('gone')
  if (quay) {
    // the one in the glass, and the one that comes out on top: the brass is between them, and there nobody sees it
    const out = flame.cloneNode(true) as HTMLElement, b = out.firstElementChild!; Object.assign(out.style, { top: '0', height: `${CHIMNEY}vh`, overflow: 'hidden', width: '40vh', marginLeft: '-20vh' }); Object.assign((b as HTMLElement).style, { left: '50%', width: '11.89vh', marginLeft: '-5.945vh', bottom: '-1.58vh' }); first.append(out)
    body.animate([at(0, 0, big, big, 0), at(0, 0, 1.15, 0.76, 0.11), at(-2.5, 0, 0.8, 1.15, 0.19), at(-16.5, 0, 0.46, 1.05, 0.31), at(-16.5, 0, 0.46, 1.05, 1)], { duration: LONG, fill: 'forwards' })
    b.animate([at(18, 0, 0.42, 1.05, 0), at(18, 0, 0.42, 1.05, 0.24), at(0, 0, 0.5, 1.1, 0.37), ...Array.from({ length: 12 }, (_, i) => { const u = (i + 1) / 12, k = 1 - 0.72 * u; return at(-(12.6 * u + 4 * 4.2 * u * (1 - u)), 3.9 * u, (0.5 + 0.5 * Math.min(1, u * 3)) * k, k, 0.37 + 0.63 * u, i < 11 ? 1 : 0) })], { duration: LONG, fill: 'both' })
  } else flame.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' })
  setTimeout(() => first.remove(), 1300)
}

export class Game {
  readonly world: World
  readonly stage: Stage
  readonly input: Input
  readonly hints: Hints
  book: Book = new Scratch()
  keeper: Keeper | null = null
  clock = 0
  /** a program is open */
  busy = false
  /** a scene is playing: doors stay shut and nobody shows keys */
  scene = false
  /** the first picture is up, with the town only as its background */
  titling = false
  /** nothing is in the save, and the place where it should be didn't open. The first picture asks about that before anybody begins (question.ts) */
  lost = false
  /** the other player, when there is one */
  readonly together: Together
  /** whoever needs light next, and how they call */
  readonly guide: Guide
  /** hello, thank you, and who is next */
  readonly doorstep: Doorstep
  /** the lamp over the lift */
  readonly last: LastLamp
  /** what Enter does in a scene that waits for it */
  onEnter: (() => void) | null = null
  readonly postcards: Postcards
  /** the papers on the first picture, while they hang there */
  rope: Rope | null = null
  /** the wall somebody is writing on right now */
  private writing: { i: number; climb: Climb } | null = null
  /** somebody else moves the feet: a scene, or the last steps to a door */
  push: Partial<Keys> | null = null
  private jobs = new Set<(dt: number) => void>()
  private pace: Pace
  /** nobody plays, somebody takes pictures: always as fine as it gets */
  private looks: boolean
  /** what the last time counts for: the same card and about as many dots */
  private fineKey: string
  /** something else than drawing was going on in this picture */
  private odd = false
  private frames = 0
  private spots = new Map<string, Spot>()
  /** places that got their people and their old answers already */
  private woken = new Set<number>()
  private here = -1
  /** the last place where she stood on something, and for how many seconds she's been standing still */
  private stood: Stand | null = null
  private still = 0
  /** houses where a sign still has to be hung up anew, once nobody stands on it */
  private later = new Set<number>()
  /** a place went up in the last picture, and its answers don't hang yet */
  private grown = false
  private waking: Generator<void, void> | null = null
  private dark = document.createElement('div')
  private ears: Hear

  constructor(view: HTMLCanvasElement) {
    this.world = new World(view); this.ears = new Hear(this.world); this.world.ink.before.add(speak)
    // a browser run by a script draws a fifth of the pictures, unless it films: our own checks were eating the laptop
    if (navigator.webdriver && !params.has('film') && !params.has('full')) this.world.every = 5
    this.stage = new Stage(document.body); this.stage.el.classList.add('away')
    this.hints = new Hints(document.body, p => this.world.project(p)); this.hints.taken = () => this.overhead()
    this.dark.className = 'veil'; this.dark.style.opacity = '0'; document.body.append(this.dark)
    this.input = new Input(view); this.input.awake = false; this.together = new Together(this); this.guide = new Guide(this); this.doorstep = new Doorstep(this); this.postcards = new Postcards(this); this.last = new LastLamp(this); new Feel(this)
    const size = (): void => { this.world.ink.resize(innerWidth, innerHeight, Math.min(2, devicePixelRatio)); this.world.camera.aspect = innerWidth / innerHeight }
    addEventListener('resize', size); size()
    // How finely it's drawn: like last time, or else a guess from the name of the card, and while the title is up it's measured (render/pace.ts). Pictures and films for looking at are always as fine as it gets
    const { ink } = this.world, steps = ladder(devicePixelRatio), card = cardOf(ink), dots = innerWidth * innerHeight * Math.min(2, devicePixelRatio) ** 2
    this.looks = params.has('film') || this.world.every > 1; this.fineKey = `${card} ${Math.round(dots / 2e5)}`; if (!this.looks) ink.meter = new Meter(ink)
    this.pace = new Pace(r => ink.setLevel(r.level, r.part), steps, this.looks ? steps.length - 1 : this.lastFine() ?? guess(card, dots, steps))
    this.input.me = () => { const b = this.world.kid.group.position; return this.world.project([b.x, b.y + 0.9, b.z]) }
    this.input.onTouch = () => sound.unlock()
    this.input.onKey = code => this.key(code); this.hints.press = code => { sound.unlock(); this.key(code) }
    // The graphics card can throw everything away, for instance after a long sleep. The save has it all, so the game just opens again.
    view.addEventListener('webglcontextlost', e => { e.preventDefault(); this.note() })
    view.addEventListener('webglcontextrestored', () => {
      const last = Number(sessionStorage.getItem('unlit/again') ?? 0)
      if (Date.now() - last > 30_000) { sessionStorage.setItem('unlit/again', String(Date.now())); location.reload() }
    })
    // Before the keeper listens to the same two, so that the last steps are in what it writes down.
    addEventListener('pagehide', () => this.note()); document.addEventListener('visibilitychange', () => document.hidden && this.note())
  }

  async start(): Promise<void> {
    const at = params.get('at'); this.world.ink.early(this.world.scene, !params.has('plain')) // asks for the shaders of the first picture right away, they get built while everything else is on its way
    this.titling = at === null && !params.has('go') // the first picture is always the quay, wherever somebody stopped (front.ts)
    // the flame grows with every house that stands (0.3 of it), and with the save, the paint and the letters (0.15)
    let got = 0, houses = 0; const more = (): void => burn(0.45 + 0.025 * got + 0.3 * houses); more()
    const read = openKeeper().then(async keeper => { if (at === null) { await bringBack(keeper); keepOutside(keeper) } this.keeper = keeper; if (at === null || params.has('save')) this.book = new Kept(keeper); const first = this.first(at, u => { houses = u; more() }); setTimeout(() => sound.prepare()); return first }) // as soon as the book is open we know which houses are needed, and they get built while paint and letters are on their way
    await Promise.all([read, Glyphs.ready(), loadFronts(), this.paint(), document.fonts.load('700 24px "Unlit Code"'), document.fonts.load('600 24px "Unlit Voice"')].map(p => p.then(() => { got++; more() })))
    if (at === null || params.has('save')) { this.listen(this.keeper!); await this.postcards.open() }
    performance.mark('unlit: houses, paint and letters are there'); const was = this.stopped()
    if (at !== null) this.skipTo(at)
    else if (was && (!this.titling || was.island === 'saltwick')) this.sail(was.island, was.lot, was.x, was.y)
    else { this.sail('saltwick'); this.world.put(this.world.lot(0).s - 4.4) }
    performance.mark('unlit: the street stands'); burn(0.9); this.input.awake = true; if (params.has('film')) Object.assign(window, { tick: (dt: number) => this.step(dt) }); else void this.run()
    void import('../engine/python').then(m => m.python.warm())
    if (at === null) {
      const known = this.book.seen('opening')
      if (!params.has('go')) await front(this, was)
      const again = this.book.seen('opening')
      // The other laptop had kept our town, and it came back while we met (play/keepsake.ts). So it opens where we stopped.
      if (again && !known) { const s = this.book.stand(); await Promise.all([this.veil(1, 0.3), this.expect(s?.island ?? 'saltwick', s?.lot)]); this.sail(s?.island ?? 'saltwick', s?.lot, s?.x, s?.y); void this.veil(0, 0.6) }
      if (!again) { await coldOpen(this); this.book.see('opening'); for (const l of this.world.island.lots) this.shine(l.id) }
      if (!this.book.seen('name')) void firstName(this).then(() => this.book.see('name'))
      if (again) void this.doorstep.back(0.3)
    } else void this.doorstep.back()
    this.scene = false; this.mood()
  }
  /** Where the player stopped the last time, if there was one. */
  private stopped(): Stand | null { const last = this.book.stand(); return last && this.book.seen('opening') && ISLANDS.includes(last.island) ? last : null }
  /** The houses of the first picture (`skipTo`, `sail` and `front` put up the same ones), built beside the game. */
  private async first(at: string | null, stand: (u: number) => void): Promise<void> {
    const was = this.stopped(), id: IslandId = at !== null ? this.islandOf(at) : was && (!this.titling || was.island === 'saltwick') ? was.island : 'saltwick', { lots } = islands[id](), to = lots.findIndex(l => l.id === (at ?? was?.lot)), few = (from: number, n: number): number[] => Array.from({ length: n }, (_, i) => from + i)
    await early(id, [...(this.titling ? few(0, 7) : []), ...(at !== null ? [...few(to - 2, 5), 0, 1, 2] : few(to - 1, Math.max(0, to) + 4 - to))].filter((i, n, all) => lots[i] && all.indexOf(i) === n), !params.has('plain'), (n, all) => stand(n / all))
  }
  private islandOf(lesson: string): IslandId { return road.find(r => r.lessons.includes(lesson))?.island ?? 'saltwick' }
  /** Somebody is on their way to a landing: its houses are built while the ship is still at sea. */
  async expect(id: IslandId, lot?: string): Promise<void> { const { lots } = islands[id](), to = Math.max(0, lots.findIndex(l => l.id === lot)); await early(id, [to, to + 1, to - 1, to + 2].filter(i => lots[i]), !!this.world.paint) }
  /** The save can have something to say, and lights can come into it from outside: from another window of the game, or from a store that woke up late. */
  private listen(keeper: Keeper): void {
    const file = older(), known = this.book.seen('opening')
    if (file) this.together.say(file, 'file', () => true)
    keeper.onTrouble(t => { if (t === 'lost') this.lost = true; else this.together.say(WORDS[t], `save ${t}`, () => true) })
    keeper.onChange(why => {
      if (why === 'here') return
      if (known || !this.book.seen('opening')) { this.catchUp(); return }
      // We greeted somebody as new, and now their town is here. It opens once more, the way they left it.
      if (!sessionStorage.getItem('unlit/late')) { sessionStorage.setItem('unlit/late', 'yes'); location.reload() }
    })
  }
  /** Whatever is alight in the save goes on in the street as well. */
  catchUp(): void { for (const l of this.world.island?.lots ?? []) this.shine(l.id) }
  /** The painted look (docs/PAINT.md). It has to be there before a street is opened, because it decides how the houses are built. Without its picture the town still stands, only plain. ?plain leaves it off, to compare. */
  private async paint(): Promise<void> {
    if (params.has('plain')) return
    try {
      const [strips, sky, tower] = await Promise.all(['strips', 'sky', 'tower'].map(n => assetBytes(`paint/${n}.webp`)))
      await this.world.usePaint(new Blob([strips!]), false, new Blob([sky!])); await this.world.paint!.own.want('tower', new Blob([tower!])); press.paper = new Scrap(this.world)
      for (const n of ['strips', 'sky', 'tower']) forgetAsset(`paint/${n}.webp`)
    } catch (e) { console.warn('no paint today:', e) }
  }
  /** For testing: start at a building, with the ones before it alight. */
  private skipTo(id: string): void {
    const w = this.world
    this.sail(this.islandOf(id))
    const to = Math.max(0, w.island.lots.findIndex(l => l.id === id))
    // as if we had written every house before it ourselves, so the one we look at is the next one that calls
    w.island.lots.forEach((l, i) => { if (i < to || l.kind === 'set') w.light(i, 5, false); if (i < to && l.kind === 'house' && !params.has('save')) this.book.win(l.id, 3, null, '') })
    w.put(w.lot(to).s - 6.5); for (let i = to - 2; i < to + 3; i++) w.raiseLot(i)
  }

  // ---------------------------------------------------------------- where everybody is
  /** Go to an island, as it was left, and stand somewhere on it. x and y in the metres of that place. */
  sail(id: IslandId, lot?: string, x?: number, y = 0): void {
    const w = this.world
    this.spots.clear(); this.woken.clear(); this.waking = null; this.hints.clear(); this.here = -1
    // the words on the walls belong to the island we leave (world.open forgets them, but leaves them hanging)
    for (const all of (w as unknown as { answers: Map<number, ({ group: Object3D } | null)[]> }).answers.values()) for (const a of all) a?.group.removeFromParent()
    w.open(islands[id]())
    const { lots } = w.island
    for (let i = 0; i < lots.length; i++) { const n = this.stands(i); if (n) w.light(i, n, false) }
    const to = lots.findIndex(l => l.id === lot), l = w.lot(Math.max(0, to))
    for (let i = to - 1; i < Math.max(0, to) + 3; i++) w.raiseLot(i)
    this.wake()
    const s = l.s + (x ?? -4.4), ground = w.island.strip.ground(s)
    w.put(s, Math.max(ground, l.y + y))
    for (const m of Object.values(extras)) for (const make of ['harbor', 'gates', 'visits', 'sites']) if (typeof m[make] === 'function') (m[make] as (g: Game) => void)(this)
    if (this.book.seen('opening')) this.note()
    this.mood()
  }
  /** How far a place is alight: a house as far as its programs run, a gate once its moth is gone, and a resting place along with its neighbour's beacon. */
  private stands(i: number): number {
    const { lots } = this.world.island, l = lots[i]!, full = (j: number): boolean => lots[j]?.kind === 'house' && this.book.level(lots[j]!.id) >= 5
    if (l.kind === 'house' || l.kind === 'site') return this.book.level(l.id)
    if (l.kind === 'gate') return this.book.beaten(l.id) ? 5 : 0
    if (l.kind === 'rest') return full(i - 1) || full(i + 1) ? 5 : 0
    return l.id !== 'pier-5' && full(lots.findIndex(q => q.kind === 'house')) ? 5 : 0
  }
  /** Resting places and such that a beacon at this house brings along. */
  along(i: number): number[] { return this.world.island.lots.flatMap((l, j) => (l.kind !== 'house' && l.kind !== 'gate' && l.kind !== 'site' && !this.world.level(j) && this.stands(j) && j !== i ? [j] : [])) }
  /** Places that were just built get their answers back on the wall. Nobody waits at a door that has no program behind it yet. In the street that goes a floor at a time, long before somebody gets there. */
  private *rouse(): Generator<void, void> {
    const w = this.world
    for (const [i, p] of w.places.entries()) {
      if (!p || this.woken.has(i)) continue
      this.woken.add(i)
      const q = w.island.lots[i]!
      if (q.kind !== 'house') continue
      if (!places.has(q.id) && p.owner) { w.goodbye(p.owner); p.owner = null }
      yield* this.hanging(i)
    }
    w.settle()
  }
  /** All of it at once, where nobody sees the picture yet. */
  wake(): void { for (const _ of this.waking ?? []); this.waking = null; for (const _ of this.rouse()); }
  /** What a house said goes back up on its wall, as far as it is alight. The wall somebody is writing on stays theirs. */
  private hang(i: number): void { for (const _ of this.hanging(i)); }
  private *hanging(i: number): Generator<void, void> {
    const w = this.world, id = w.island.lots[i]!.id, said = this.book.answers(id), level = Math.min(4, this.book.level(id))
    places.get(id)?.floors.forEach((f, n) => { if (typeof f.task === 'object' && f.task.any) w.answer(i, n as Climb).invite() })
    for (let n = 0; n < level; n++) {
      if (this.writing?.i === i && this.writing.climb === n) continue
      const wall = w.answer(i, n as Climb), a = said[n]
      if (a && !(wall.lit && wall.shown && sig(wall.shown) === sig(a))) {
        // somebody else's word has joined ours. It is hung up as soon as nobody stands on the old one
        if (w.body.on && wall.ledges.includes(w.body.on)) { this.later.add(i); continue }
        wall.keep(a)
      }
      steps(wall, String(n + 1)); yield
    }
  }
  /** Something is alight in the book that the street doesn't show yet: the other player won it, or it happened while the opening played. loud: with the sound of it. */
  shine(id: string, loud = false): void {
    const w = this.world, i = w.island?.lots.findIndex(l => l.id === id) ?? -1; if (i < 0 || !this.book.seen('opening') || this.titling) return
    const n = this.stands(i), kind = w.island.lots[i]!.kind
    if (n > w.level(i)) {
      if (n >= 5 && kind === 'house') { w.beacon(i, this.along(i)); if (loud) sound.play('beacon') } else { w.light(i, n, loud); if (loud) sound.play('floor') }
      if (kind === 'house' && !this.busy) this.mood()
    }
    if (kind === 'house' && w.places[i]) { this.hang(i); w.settle() }
  }
  /** How far up a house burns for whoever looks at it. That's less than the book says while somebody still has the key of the lamp to press: the book writes a light down in the moment the program is right, so that it can't get lost. */
  burns(id: string): number { const w = this.world, i = this.titling ? -1 : w.island?.lots.findIndex(l => l.id === id) ?? -1; return i < 0 ? this.book.level(id) : w.level(i) }
  /** Remember where the player stands. */
  private note(): void { const at = this.place() ?? this.stood; if (at && this.book.seen('opening') && !this.titling) this.book.rest(at) }
  /** Where she stands, when it's something to stand on. In the air or on a rope there's no place anybody could come back to: whoever closed the window in the middle of a fall stood on the next roof the time after. */
  private place(): Stand | null {
    const w = this.world, b = w.body; if (!w.island || !b.on || b.rope || b.line) return null
    const l = w.island.strip.lotAt(b.x); return { island: w.island.id, lot: w.island.lots[l.i]!.id, x: Math.round((b.x - l.s) * 100) / 100, y: Math.max(0, Math.round((b.y - l.y) * 100) / 100) }
  }
  /** Where she stops for half a second gets written down when it's somewhere else than the last time, so that also a laptop that just goes off knows where she was. Closing the window writes the exact place (note). */
  private stops(dt: number): void {
    const b = this.world.body, was = this.still; this.still = b.on && Math.abs(b.vx) < 0.05 ? was + dt : 0
    if (b.on) this.stood = this.place() ?? this.stood
    if (was > 0.5 || this.still <= 0.5) return
    const at = this.place(), old = this.book.stand(); if (at && (!old || old.island !== at.island || old.lot !== at.lot || Math.abs(old.x - at.x) > 2 || Math.abs(old.y - at.y) > 1)) this.note()
  }
  /** Something else in the street to press Enter at. */
  spot(s: Spot): () => void { this.spots.set(s.id, s); return () => { this.spots.delete(s.id); this.hints.hide(`spot ${s.id}`) } }
  /** 1 is dark, 0 is the street. */
  async veil(to: number, seconds = 0.5): Promise<void> { this.dark.style.transitionDuration = `${seconds}s`; this.dark.style.opacity = String(to); await this.wait(seconds) }

  // ---------------------------------------------------------------- the loop
  private async run(): Promise<void> {
    await null // whoever is called right after this still hangs up what the first picture shows
    const w = this.world, { ink } = w, page = document.body.style; page.visibility = 'hidden'
    ink.look(w.scene); await ink.warm.first() // every shader it needs, without stopping the page (render/warm.ts)
    let last = performance.now(), turn = 0, work = 0, fine = this.pace.rung, since = 0
    const loop = (now: number): void => {
      requestAnimationFrame(loop)
      if (this.pace.every === 2 && turn++ % 2) return // a screen twice as quick as the card: an even picture every other time
      const gap = Math.max(0, now - last) / 1000, dt = Math.min(0.05, gap), b = w.body; last = now
      const ground = !!(b.on || b.rope || b.line), still = this.busy || (!!b.on && Math.abs(b.vx) < 0.05); ink.moving = !still && !this.titling
      if (!this.looks) this.pace.tick({ dt: gap, work, card: ink.meter?.read() ?? null, ground, still, early: this.titling, odd: this.odd })
      this.odd = false; const from = performance.now(); this.step(dt); work = performance.now() - from
      since = fine === this.pace.rung ? since + dt : 0; fine = this.pace.rung; if (since > 20 && since < 21) { since = 21; this.keepFine() }
      if (page.visibility) { page.visibility = ''; performance.mark('unlit: the first picture') }
    }
    requestAnimationFrame(loop)
  }
  /** how finely it drew the last time, on this card. A browser that keeps nothing has to find it out again, that's all */
  private lastFine(): number | null { try { const [key, n] = (localStorage.getItem('unlit/fine') ?? '').split('|'); return key === this.fineKey && Number(n) >= 0 ? Number(n) : null } catch { return null } }
  private keepFine(): void { try { localStorage.setItem('unlit/fine', `${this.fineKey}|${this.pace.rung}`) } catch { /* then not */ } }
  private step(dt: number): void {
    this.clock += dt; this.frames++; if (this.frames === 2) dawn(this.titling)
    const w = this.world
    this.ears.tick(w.update(dt, this.input.read(this.push ?? (this.busy ? {} : undefined))), dt, this.busy)
    // the street goes on being built a little in every picture: one piece of a place, or one floor of its answers, never both
    if (this.waking) { if (this.waking.next().done) this.waking = null } else if (this.grown) { this.grown = false; this.waking = this.rouse() } else this.grown = w.buildSome(w.body.x, w.body.face)
    if (this.waking || this.grown) this.odd = true
    const at = w.island.strip.lotAt(w.body.x).i
    if (at !== this.here && w.body.on) { this.here = at; this.note() }
    this.stops(dt)
    if (this.later.size && this.frames % 12 === 0) { const all = [...this.later]; this.later.clear(); for (const i of all) if (w.places[i]) this.hang(i); w.settle() }
    for (const job of [...this.jobs]) job(dt)
    if (!this.scene && !this.busy) this.doors()
    this.hints.update(dt)
  }
  /** Do something every frame until the answer is called. */
  each(job: (dt: number) => void): () => void { this.jobs.add(job); return () => this.jobs.delete(job) }
  until(test: () => boolean): Promise<void> { return new Promise(done => { const off = this.each(() => { if (test()) { off(); done() } }) }) }
  /** Seconds of the game, which stand still while nobody looks at it. */
  wait(seconds: number): Promise<void> { let t = 0; return new Promise(done => { const off = this.each(dt => { if ((t += dt) >= seconds) { off(); done() } }) }) }
  /** Something that goes from 0 to 1 in a number of seconds. */
  glide(seconds: number, f: (u: number) => void): Promise<void> { let t = 0; return new Promise(done => { const off = this.each(dt => { t = Math.min(seconds, t + dt); f(t / seconds); if (t >= seconds) { off(); done() } }) }) }

  /** The last few steps to a spot, walked and not jumped. */
  async walkTo(s: number): Promise<void> {
    const b = this.world.body
    let t = 0
    // she lets go early enough to come to a stop right there, and not with a boot over the edge
    await this.until(() => { t++; const d = s - b.x, slides = (b.vx * Math.abs(b.vx)) / (2 * RUN_DOWN), more = d - slides, there = (Math.abs(d) < 0.1 && Math.abs(b.vx) < 0.4) || t > 90; this.push = there || Math.abs(more) < 0.05 ? {} : { left: more < 0, right: more > 0 }; return there })
    this.push = null
  }

  // ---------------------------------------------------------------- the street
  lit(): number { const all = this.world.island.lots.filter(l => l.kind === 'house'), n = all.filter(l => this.book.level(l.id) >= 5).length; return all.length ? n / all.length : 0 }
  voices(): number { return this.world.island.lots.filter(l => l.kind === 'house' && this.book.level(l.id) > 0).length }
  mood(): void { sound.music('street', { island: this.world.island.id, lit: this.lit(), voices: this.voices() }); sign(this) }

  /** The socket the player stands at, if there is one. */
  private at(): { i: number; climb: Climb } | null {
    const w = this.world, b = w.body, l = w.island.strip.lotAt(b.x), plan = w.island.lots[l.i]!
    if (plan.kind !== 'house' || !w.places[l.i] || !places.has(plan.id)) return null
    const climb = nextClimb(this.book.mine(plan.id)); if (climb === null) return null
    // anywhere near whoever lives there is near enough, on both sides of them, and up on the roof all of it
    const { owner, you } = spots(climb, plan.flip), y = l.y + climb * H, d = b.x - l.s, far = Math.min(Math.abs(d - you[0]), Math.abs(d - owner[0]))
    return far < (climb === 3 ? 5 : 2.8) && Math.abs(b.y - y) < 0.7 && !!b.on ? { i: l.i, climb } : null
  }
  /** The light the player stands still at although it's on already: then they can look at what they wrote there. Not right after they lit it, because then the way goes on, only once they come back. */
  private past(): { i: number; climb: Climb; old: Done } | null {
    const w = this.world, b = w.body, l = w.island.strip.lotAt(b.x), plan = w.island.lots[l.i]!
    const n = plan.kind === 'house' && w.places[l.i] && places.has(plan.id) ? Math.min(4, this.book.mine(plan.id)) : 0
    for (let c = 0; c < n; c++) {
      const climb = c as Climb, far = Math.abs(b.x - l.s - spots(climb, plan.flip).you[0]), there = Math.abs(b.y - l.y - climb * H) < 0.7; if (this.lately?.i === l.i && this.lately.climb === climb) { if (there && far < 2.2) return null; this.lately = null }
      if (there && far < 1.2 && b.on && Math.abs(b.vx) < 0.3) { const old = written(this, plan.id).find(d => d.n === c + 1); if (old) return { i: l.i, climb, old } }
    }
    return null
  }
  private lately: { i: number; climb: Climb } | null = null; private pause = 0
  /** Look at it: the sign comes down with the old program, and everything stays as it was. */
  private async review(at: { i: number; climb: Climb; old: Done }): Promise<void> {
    if (this.busy) return
    this.note(); this.writing = at
    await enter(this, at.i, at.climb, undefined, at.old).finally(() => (this.writing = null))
    this.lately = at; this.pause = 0; this.hang(at.i); this.world.settle(); void this.doorstep.back(); this.note()
  }
  private doors(): void {
    const w = this.world, here = this.at(), near = [...this.spots.values()].some(s => s.near()), past = here || near || !errand.home ? null : this.past(); this.pause = past ? this.pause + 1 : 0
    if (past && this.pause > 24) { const me = w.kid.group.position; this.hints.show('past', () => [me.x, me.y, me.z], ['Enter'], 'See your code') } else this.hints.hide('past')
    for (const s of this.spots.values()) if (!here && s.near()) this.hints.show(`spot ${s.id}`, () => s.at(), ['Enter'], s.label); else this.hints.hide(`spot ${s.id}`)
    this.closed()
    if (!here || !errand.home) { this.hints.hide('door'); return } // (not before the flame is back in the lantern either: the key would lie right over it)
    const { id } = w.island.lots[here.i]!, me = w.kid.group.position
    this.hints.show('door', () => [me.x, me.y, me.z], ['Enter'], here.climb < Math.min(4, this.book.level(id)) ? 'Write yours too' : this.doorstep.label(here.i, here.climb), !this.book.seen('door'))
  }
  /** What a key in the air gives way to: somebody's words (and all the way up over them, or it would be hauled through them), lamps, the names over the doors, what the houses say, next door as well, everybody who stands somewhere, every face, and the spot the key brings us to. */
  private overhead(): Taken[] {
    const w = this.world, i = w.island.strip.lotAt(w.body.x).i, paper = paperAt(), map = document.querySelector('.map-key.in')?.getBoundingClientRect(), to = this.hints.has('way') ? this.guide.lands : null
    return [...(paper ? [{ ...paper, y0: Math.min(0, paper.y0), dear: true }] : []), ...(map ? [{ x0: map.left, y0: map.top, x1: map.right, y1: map.bottom, dear: true }] : []), ...lamps(w, i), ...[i - 1, i, i + 1].flatMap(n => names(w, n)), ...[i - 1, i, i + 1].filter(k => k === i || this.woken.has(k)).flatMap(k => ([0, 1, 2, 3] as const).flatMap(n => (n < w.level(k) ? w.answer(k, n).front ?? [] : []))), ...bodies(w), ...(to ? [landing(w, to)] : []), ...faces(w).map(f => ({ ...f, dear: true }))]
  }
  /** A door without a program behind it says so. */
  private closed(): void {
    const w = this.world, l = w.island.strip.lotAt(w.body.x), q = w.island.lots[l.i]!
    if (q.kind === 'house' && !places.has(q.id) && Math.abs(w.body.x - l.s) < 6) this.hints.show('closed', () => w.out(l, DOOR * q.flip, 1.7, 1), [], 'Back soon.'); else this.hints.hide('closed')
  }
  async open(i: number, climb: Climb): Promise<void> {
    if (this.busy) return
    this.book.see('door'); this.note()
    this.writing = { i, climb }
    const how = await enter(this, i, climb).finally(() => (this.writing = null)); this.lately = { i, climb }
    if (how === 'left') { this.hang(i); this.world.settle(); void this.doorstep.back() } else if (climb === 3) await this.doorstep.thanks(i); else this.doorstep.up(i, climb + 1)
    this.note()
  }
  private key(code: string): void {
    if (this.onEnter && (code === 'Enter' || code === 'KeyE')) { this.onEnter(); return }
    if (this.scene || this.busy) return
    if (code === 'Enter' || code === 'KeyE') { const here = this.at(); if (here) void this.open(here.i, here.climb); else { const spot = [...this.spots.values()].find(s => s.near()), past = spot || this.pause <= 24 ? null : this.past(); if (spot) spot.go(); else if (past) void this.review(past) } }
    if (code === 'KeyF') { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen().catch(() => undefined) }
  }
}
