/**
 * The building sites, one before the gate of a street: walking up to one, writing its whole program, and what it does in the street afterwards with
 * what was written there. How it looks and moves is world/sites, what has to be written is content/builds, and the desk is stage/site.ts.
 */
import { sound } from '../audio'
import { speech } from '../audio/speech'
import { slicesOf, type BuildPlan, type Night } from '../content/build'
import { builds } from '../content/builds'
import { before } from '../content/python'
import type { DemoReport, Json } from '../engine/types'
import { linesOf, meet, turnsOf, type Host } from '../stage/scene'
import { Say, type Mouth, type SayOptions } from '../stage/say'
import { Site } from '../stage/site'
import type { Rect } from '../stage/plan'
import { loose } from '../stage/tongue'
import type { V3 } from '../world/pen'
import { perform, type Act, type Thing } from '../world/sites/site'
import { engineFor } from './door'
import type { Game } from './game'
import { around, faceOf, faces, lamps, mouthOf, mouthOfGlim, names } from './mouth'
import { hangSign } from './sign'

/** so many lines of what it says can be read at once. The oldest ones go first */
const MOST = 5
/** What stays free of its words, and where they may lie. */
type Free = Pick<SayOptions, 'clear' | 'within' | 'along'>
/** What the thing says is written on a paper of its own, one line under the other, exactly as the program printed it. The paper is cut for the whole run, so it opens once and the lines come in one after another. */
class Voice {
  private say = new Say()
  private lines: string[] = []
  /** when the newest line came */
  private last = 0
  constructor(private g: Game, private thing: Thing, private free: () => Free, private quick: () => boolean = () => false) {}
  /** The next run is going to say this, line by line. */
  lay(lines: readonly string[]): void { this.hide(); this.lines = [...lines] }
  /** So many of them have been said. */
  upto(n: number): void {
    if (!n || !this.lines.length) return this.hide()
    if (!this.say.up) this.say.line(0)
    if (!this.say.up && this.thing.face) this.turned = performance.now() + 220
    this.thing.speaks?.(true); this.last = performance.now()
    this.say.show(this.lines.join('\n'), () => this.mouth(), { voice: this.thing.voice, rows: this.thing.low ?? this.thing.atOnce ?? MOST, ready: this.ready, ...this.free() }); this.say.line(n)
  }
  /** Whoever is in a hurry gets one paper when it's over, and not one after the other that only just begin to open */
  private ready = (): boolean => performance.now() > this.turned && (!this.quick() || performance.now() - this.last > 320)
  /** whoever has a face turns it to where the words are going to hang, and then they come */
  private turned = 0
  /** Everything at once, for whoever goes through it step by step. */
  stand(lines: readonly string[]): void { if (!lines.every((l, i) => l === this.lines[i])) this.lay(lines); this.upto(lines.length) }
  private mouth(): Mouth {
    const w = this.g.world, m = this.thing.mouth(), at = w.project(m), metre = at.y - w.project([m[0], m[1] + 1, m[2]]).y, face = this.thing.face?.(), mid = face && w.project(face.at), r = (face?.r ?? 0) * metre
    return { x: at.x, y: at.y, near: metre * 0.05, far: metre * 0.08, ...(mid && { head: { x: mid.x, y: mid.y, r }, looks: Math.max(-1, Math.min(1, (at.x - mid.x) / r)) }) }
  }
  get up(): boolean { return this.say.up }
  hide(): void { this.say.hide(); this.thing.speaks?.(false) }
  gone(): void { this.hide(); this.say.el.remove() }
}

/** Open the page at a building site, and close it again. */
async function write(g: Game, i: number, b: BuildPlan): Promise<'done' | 'left'> {
  const w = g.world, stage = g.stage, l = w.lot(i), place = w.places[i]!, thing = place.thing!, owner = place.owner!
  g.guide.stop(); g.busy = true; g.input.free = false; g.input.let(); g.hints.clear()
  const engine = await engineFor(b.id.replace('build-', ''))
  stage.wide(true)
  const frame = (): void => { const p = stage.plan, q = stage.board(); w.frame = { w: p.w, h: p.h, x0: p.front.x0, x1: p.front.x1, floor: p.floor, text: { x0: q.x, y0: q.y, x1: q.x + q.wide, y1: q.y + q.rows * q.row } } }
  stage.onPlan = frame; frame()
  const down = hangSign(g, null), voice = new Voice(g, thing, () => free(), () => quick), rest = (s: number): Promise<void> => g.wait(quick ? Math.min(s, 0.05) : s * pace)
  const level = (): number => g.book.level(b.id)
  let quick = false, on = true, pace = 1, base = 1, count = 0
  /** the program runs: what it does out there is what everybody should look at now, so the light goes back to it for as long as that takes */
  let live = false, shine = 0
  // Each line comes in the moment the program prints it, and the program waits until it's done
  let told = 0
  const act: Act = { rest, say: () => { if (on) voice.upto(++told) }, get quick() { return quick } }, starts = (lines: readonly string[], at = 1): void => { told = count = 0; pace = base = at; voice.lay(lines) }
  if (level() < 2) w.light(i, 2, false) // whoever works here has a lamp hanging over it
  w.quiet(i); w.go({ k: 'stage', lot: i, climb: 0, lens: f => thing.lens(f) }, 1.05)
  sound.music('code', { lit: g.lit(), voices: g.voices() })
  await Promise.all([g.walkTo(l.s + thing.you), g.wait(1.08)])
  stage.el.classList.remove('away')
  // A program that never stops says the same thing over and over, faster and faster, and then nobody can follow it any more
  const heard = async (line: string, n: number): Promise<void> => { pace = base * 0.74 ** Math.max(0, ++count - MOST); if (count <= 26) await thing.line(line, n, act); else told++ }
  const facing = (): 1 | -1 => (stage.owner.up && stage.listening ? -1 : 1), held = (): { box: Rect; price?: number }[] => thing.keep().map(([p, side, up, low, price]) => ({ box: around(w, p, side, up, low), price })), never = (): Rect[] => held().filter(q => !q.price).map(q => q.box)
  // its words lie beside it, over everybody's head, and never on a face, a lamp, the order or the sign
  const free = (): Free => {
    const p = stage.plan, x1 = p.slip.x0 - p.u, area = (y1: number): Rect => ({ x0: p.front.x0, y0: p.u, x1, y1 })
    return { within: [...(thing.low ? [] : [area(p.h * 0.6)]), area(p.h - p.u)], clear: () => ({ keep: [...stage.taken(), ...lamps(w, i), ...faces(w), ...never()], spare: held().flatMap(({ box, price }) => (price ? [{ box, price }] : [])) }) }
  }
  const host: Host = {
    board: { want() {}, got() {}, solid() {}, moth() {}, touch() {}, at: () => null, spot: () => w.project(thing.mouth()), heard, asked: async reply => { if (count <= 26) await thing.asked?.(reply, act) }, stands: screen => voice.stand(linesOf(screen)) },
    engine, notes: sound.notes, sound: (name, n) => sound.stage(name, n),
    owner: () => mouthOf(w, owner), there: () => owner.there, glim: () => mouthOfGlim(w, stage.flame.size), lamps: () => lamps(w, i), others: () => [...faces(w, owner), ...never()], names: () => names(w, i),
    people: () => {
      // where her lantern hangs once she has turned to whoever talks, not where it swings right now
      const o = owner.at, k = w.kid.group.position, to = facing(), lamp: V3 = [k.x + l.tx * 0.97 * to, k.y + 1.25 + w.raise, k.z + l.tz * 0.97 * to] /* (the street bends, so her right is the street's) */, things = held().map(q => q.box)
      return { owner: { face: faceOf(w, owner) }, you: around(w, [k.x, k.y + 1.1, k.z], 0.25, 0.34, 0.2), lamp: around(w, lamp, 0.2, 0.08, 0.68), bodies: [around(w, [o.x, o.y + owner.tall * 0.8, o.z], 0.36, 0, owner.tall * 0.8), around(w, [k.x, k.y + 1.1, k.z], 0.36, 0, 1.1), ...things], things }
    },
    lamp: () => { const p = w.kid.light; return w.project([p.x, p.y, p.z]) },
    draft: id => g.book.draft(id), keep: (id, code) => g.book.keep(id, code),
    sign: d => { w.haul(!d); return d ? Promise.race([g.until(() => !w.moving), g.wait(8)]) : g.wait(0.72) }, // (see door.ts)
    night: values => thing.night(values),
    said: lines => voice.stand(lines),
    begin: async (fast, lines, at) => { quick = fast; live = true; starts(lines, at); await thing.begin(act) }, over: async () => { if (count > 26) voice.upto(told); await thing.end(act); live = false },
    perform: async (turns, fast, at) => { quick = fast; live = true; starts(turns.filter(t => typeof t === 'string'), at); await perform(thing, turns, act); live = false },
    back: async turns => { quick = true; starts([]); if (thing.stays) await perform(thing, turns, act); else await thing.begin(act) },
    grown: () => { const n = Math.min(4, level()); /* the last one is lit when the flame jumps up there, after the desk */ if (n > w.level(i)) { w.light(i, n); sound.play('floor') } },
  }
  const talk = g.each(dt => {
    shine = Math.max(0, Math.min(1, shine + (live ? dt : -dt) / 0.5)); w.ink.shared.uHush!.value *= 1 - 0.7 * shine * shine * (3 - 2 * shine)
    const up = stage.owner.up; w.body.face = facing(); owner.voice = speech.open('owner')
    if (up || stage.glim.up) voice.hide() // one after the other: whoever talks now has the paper, and it doesn't come back afterwards
    if (up) owner.pose = 'talk'; else if (owner.pose === 'talk') owner.pose = 'idle'
  })
  const hold = (e: MouseEvent): void => { if ((e.target as Element).closest?.('.cm-editor, input, textarea')) return; e.preventDefault(); if (!/\b(fixed|resting)\b/.test(stage.code.className) && !stage.editor.view.hasFocus) stage.editor.focus() }
  const hurry = (e: KeyboardEvent): void => { if (e.key === ' ' && stage.code.classList.contains('fixed')) quick = true }
  addEventListener('mousedown', hold, true); addEventListener('keydown', hurry, true)
  let how: 'done' | 'left' = 'left'
  try { how = await new Site(stage, host, b).play() } finally {
    on = false; talk(); owner.voice = 0; stage.el.classList.add('away'); stage.onPlan = undefined; w.haul(true); down(); voice.gone()
    removeEventListener('mousedown', hold, true); removeEventListener('keydown', hurry, true)
    w.quiet(-1); g.input.let(); g.input.free = true; g.busy = false
  }
  const n = level(); thing.night(Object.fromEntries(Object.entries(b.given).map(([k, v]) => [k, v.tonight])))
  if (how === 'done' && w.level(i) < 5) { const along = g.along(i); w.kindle(w.out(l, ...thing.top), () => { w.beacon(i, along); sound.play('beacon') }) } else if (n < w.level(i)) w.light(i, n, false)
  w.settle(); w.go({ k: 'walk' }, 1.15); g.mood()
  void g.wait(1.3).then(() => { if (!g.busy) stage.wide(false) })
  return how
}

/** everything the last island's sites still had to do */
let stop: (() => void) | null = null

export function sites(g: Game): void {
  stop?.()
  const w = g.world, { lots } = w.island, offs: (() => void)[] = []
  stop = () => { for (const off of offs) off() }
  lots.forEach((q, i) => {
    const b = q.kind === 'site' ? builds[q.id] : undefined; if (!b) return
    const l = w.lot(i), level = (): number => g.book.level(b.id), here = (x: number, far: number): boolean => Math.abs(w.body.x - (l.s + x)) < far && Math.abs(w.body.y - l.y) < 1.2
    const plays = (): boolean => level() >= slicesOf(b).length - 1 && !!w.places[i]?.thing?.plays
    /** the key that led in stays away for a moment when somebody has just come out, or the same press would lead in again */
    let shut = 0
    offs.push(g.each(() => { const t = w.places[i]?.thing; if (t) t.done = level() }), g.spot({
      id: b.id, near: () => shut <= 0 && !!w.places[i]?.thing && (plays() ? here(0.1, 1.6) : here(0.2, 3)),
      at: () => w.out(l, 0.2, 2.05, 1.2),
      get label() { const n = level(); return n >= 5 ? 'Change the program' : g.book.draft(b.id) ? 'Go on writing' : 'Write it' },
      go: () => { if (!g.busy) { shut = 2; void write(g, i, b).then(after) } },
    }), g.each(dt => { if (shut > 0 && !g.busy) shut -= dt }))
    // afterwards it lives there. What it says is what the player's own program prints, run at this moment with what lies in the pans
    let voice: Voice | null = null, busy = false, soon = 0.5
    /** Back from the desk. First it shows what it can do now, and only then the next one in the street calls */
    const after = async (): Promise<void> => { g.doorstep.leave(b.id); await g.wait(level() > 0 ? 6.5 : 0.3); while (busy) await g.wait(0.3); void g.doorstep.back() }
    const now: Record<string, Json> = Object.fromEntries(Object.entries(b.given).map(([k, v]) => [k, v.tonight]))
    const speak = async (): Promise<void> => {
      const thing = w.places[i]?.thing, code = g.book.draft(b.id); if (!thing || !code || busy) return
      busy = true
      try {
        const engine = await engineFor(b.id.replace('build-', '')), it = loose('python', code), run = (night: Night): Promise<DemoReport> => engine.demo(it.mode, it.code, { setup: before(night, now) }), at = g.book.draft(`${b.id}/at`), ran = await run(await meet(b.talks, {}, run, at === 'all' ? slicesOf(b).length - 1 : Math.max(0, Number(at) - 1)))
        voice ??= new Voice(g, thing, () => ({ along: true, within: { x0: 14, y0: 14, x1: innerWidth - 14, y1: innerHeight * 0.86 }, clear: () => ({ keep: [...faces(w), ...lamps(w, i), ...names(w, i), ...thing.keep().filter(q => !q[4]).map(([p, side, up, low]) => around(w, p, side, up, low))] }) }))
        if (!ran.error) { const turns = turnsOf(ran).slice(0, 30); let n = 0; voice.lay(turns.filter(t => typeof t === 'string')); await perform(thing, turns, { rest: s => g.wait(s), say: () => { n++; if (!g.busy) voice!.upto(n) } }) }
        await g.wait(3.2)
      } finally { voice?.hide(); busy = false }
    }
    let was = false
    offs.push(() => voice?.gone(), g.each(() => {
      if (g.busy || g.scene) { voice?.hide(); was = false; soon = w.level(i) < 5 ? 1.6 : 5.5; return } // (whoever comes back from the desk sees it live once more, after the light has gone through the street)
      const near = here(0, 5) && !!w.places[i]?.thing
      if (near && !was && level() > 0) void g.wait(soon).then(speak)
      soon = 0.5
      if (!near) voice?.hide()
      was = near
    }))
    // what one can do to it out there. The place itself may be built later than the street (world/raise.ts), so it's offered once it stands
    let stands = false
    offs.push(g.each(() => {
      const thing = w.places[i]?.thing; if (stands || !thing) return
      stands = true
      for (const p of thing.plays ?? []) {
        offs.push(g.spot({
          id: `${b.id} ${p.name}`, label: p.label, near: () => plays() && !busy && here(p.x, 0.9), at: () => w.out(l, ...(p.key ?? [p.x, 1.5, 0.8] as const)),
          go: () => { const turns = b.given[p.name]?.turns ?? [], k = turns.findIndex(v => JSON.stringify(v) === JSON.stringify(now[p.name])); now[p.name] = turns[(k + 1) % turns.length]!; w.places[i]?.thing?.night(now); void g.wait(0.9).then(speak) },
        }))
      }
    }))
  })
}
