/** The whole game, held together: one loop, one street, one stage, and whatever scene is on. */
import { sound } from '../audio'
import type { Keys } from '../move/body'
import { assetBytes, forgetAsset } from '../platform/assets'
import { Glyphs } from '../render/glyphs'
import { Pace } from '../render/pace'
import { Stage } from '../stage/stage'
import { loadFronts } from '../world/fronts'
import { islands } from '../world/islands'
import { H, PLUG, STAND } from '../world/lot'
import { World } from '../world/world'
import { Scratch, type Book } from './book'
import { coldOpen } from './cold-open'
import { enter, nextClimb } from './door'
import { hear } from './hear'
import { Hints } from './hint'
import { Input } from './input'

const params = new URLSearchParams(location.search)

export class Game {
  readonly world: World
  readonly stage: Stage
  readonly input: Input
  readonly hints: Hints
  book: Book = new Scratch()
  clock = 0
  /** a program is open */
  busy = false
  /** a scene is playing: doors stay shut and nobody shows keys */
  scene = false
  /** somebody else moves the feet: a scene, or the last steps to a door */
  push: Partial<Keys> | null = null
  private jobs = new Set<(dt: number) => void>()
  private pace: Pace
  private frames = 0
  /** the last door that was left, which doesn't open again until you step away */
  private shut = -1

  constructor(view: HTMLCanvasElement) {
    this.world = new World(view)
    this.stage = new Stage(document.body); this.stage.el.classList.add('away')
    this.hints = new Hints(document.body, p => this.world.project(p))
    this.input = new Input(view)
    const sharp = devicePixelRatio > 1.4 ? 3 : 5
    this.world.ink.setLevel(sharp); this.pace = new Pace(this.world.ink, sharp)
    const size = (): void => { this.world.ink.resize(innerWidth, innerHeight, Math.min(2, devicePixelRatio)); this.world.camera.aspect = innerWidth / innerHeight }
    addEventListener('resize', size); size()
    this.input.me = () => { const b = this.world.kid.group.position; return this.world.project([b.x, b.y + 0.9, b.z]) }
    this.input.onTouch = () => sound.unlock()
    this.input.onKey = code => this.key(code)
  }

  async start(): Promise<void> {
    const w = this.world
    await Promise.all([Glyphs.ready(), loadFronts(), this.paint(), document.fonts.load('700 24px "Unlit Code"'), document.fonts.load('600 24px "Unlit Voice"')])
    w.open(islands.saltwick())
    w.put(w.lot(0).s - 4.4)
    for (let i = 0; i < 4; i++) w.raiseLot(i)
    if (params.has('film')) Object.assign(window, { tick: (dt: number) => this.step(dt) }); else this.run()
    void import('../engine/python').then(m => m.python.warm())
    if (params.has('at')) this.skipTo(params.get('at')!)
    else await coldOpen(this)
    this.scene = false; this.mood()
  }
  /** The painted look (docs/PAINT.md). It has to be there before a street is opened, because it decides how the houses are built. Without its picture the town still stands, only plain. ?plain leaves it off, to compare. */
  private async paint(): Promise<void> {
    if (params.has('plain')) return
    try { await this.world.usePaint(new Blob([await assetBytes('paint/strips.webp')])); forgetAsset('paint/strips.webp') } catch (e) { console.warn('no paint today:', e) }
  }
  /** For testing: start at a building, with the ones before it alight. */
  private skipTo(id: string): void {
    const w = this.world, to = w.island.lots.findIndex(l => l.id === id)
    w.island.lots.forEach((l, i) => { if (i < to || l.kind === 'set') w.light(i, 5, false) })
    w.put(w.lot(to).s - 6.5); for (let i = to - 2; i < to + 3; i++) w.raiseLot(i)
  }

  // ---------------------------------------------------------------- the loop
  private run(): void {
    let last = performance.now()
    const loop = (now: number): void => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now
      this.pace.tick(dt); this.step(dt)
      requestAnimationFrame(loop)
    }
    requestAnimationFrame(loop)
  }
  private step(dt: number): void {
    this.clock += dt; this.frames++
    const w = this.world
    hear(w.update(dt, this.input.read(this.push ?? (this.busy ? {} : undefined))))
    if (this.frames % 3 === 0) w.buildSome(w.body.x)
    for (const job of [...this.jobs]) job(dt)
    if (!this.scene && !this.busy) this.doors()
    this.hints.update()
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
    await this.until(() => { t++; const d = s - b.x; this.push = Math.abs(d) < 0.12 || t > 70 ? {} : { left: d < 0, right: d > 0 }; return Math.abs(d) < 0.12 || t > 70 })
    this.push = null
  }

  // ---------------------------------------------------------------- the street
  lit(): number { const all = this.world.island.lots.filter(l => l.kind === 'house'), n = all.filter(l => this.book.level(l.id) >= 5).length; return all.length ? n / all.length : 0 }
  voices(): number { return this.world.island.lots.filter(l => l.kind === 'house' && this.book.level(l.id) > 0).length }
  mood(): void { sound.music('street', { island: this.world.island.id, lit: this.lit(), voices: this.voices() }) }

  /** The socket the player stands at, if there is one. */
  private at(): { i: number; climb: 0 | 1 | 2 | 3 } | null {
    const w = this.world, b = w.body, l = w.island.strip.lotAt(b.x), plan = w.island.lots[l.i]!
    if (plan.kind !== 'house' || !w.places[l.i]) return null
    const climb = nextClimb(this.book.level(plan.id)); if (climb === null) return null
    const x = l.s + STAND[climb].x * plan.flip, y = l.y + climb * H
    return Math.abs(b.x - x) < 1.5 && Math.abs(b.y - y) < 0.7 && !!b.on ? { i: l.i, climb } : null
  }
  private doors(): void {
    const w = this.world, here = this.at()
    if (!here) { this.hints.hide('door'); this.shut = -1; return }
    const l = w.lot(here.i), f = w.island.lots[here.i]!.flip, p = PLUG[here.climb]
    this.hints.show('door', () => w.out(l, p.x * f, p.y + 2.05, 1), ['Enter'])
    // the very first door opens by itself: nobody knows about doors yet
    if (this.shut !== here.i && !this.book.seen('door')) void this.open(here.i, here.climb)
  }
  async open(i: number, climb: 0 | 1 | 2 | 3): Promise<void> {
    if (this.busy) return
    this.book.see('door')
    const how = await enter(this, i, climb)
    if (how === 'left') this.shut = i
  }
  private key(code: string): void {
    if (this.scene || this.busy) return
    if (code === 'Enter' || code === 'KeyE') { const here = this.at(); if (here) void this.open(here.i, here.climb) }
    if (code === 'KeyF') { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen().catch(() => undefined) }
  }
}
