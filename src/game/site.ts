/**
 * The building sites, one before the gate of a street: walking up to one, writing its whole program, and what it does in the street afterwards with
 * what was written there. How it looks and moves is world/sites, what has to be written is content/builds, and the desk is stage/site.ts.
 */
import { sound } from '../audio'
import { speech } from '../audio/speech'
import { slicesOf, type BuildPlan } from '../content/build'
import { builds } from '../content/builds'
import { hangUp } from '../content/python'
import type { Json } from '../engine/types'
import { linesOf, type Host } from '../stage/scene'
import { Say } from '../stage/say'
import { Site } from '../stage/site'
import { loose } from '../stage/tongue'
import type { V3 } from '../world/pen'
import { perform, type Act, type Thing } from '../world/sites/site'
import { around, engineFor, turnTo } from './door'
import type { Game } from './game'
import { hangSign } from './sign'

/** so many lines of what it says can be read at once. The oldest ones go first */
const MOST = 5
/** What the thing says goes into a balloon of its own, one line under the other, exactly as the program printed it. */
class Voice {
  private say: Say
  private lines: string[] = []
  constructor(private parent: HTMLElement, private g: Game, private thing: Thing) { this.say = new Say(parent); this.say.el.classList.add('printed') }
  show(lines: string[], from: () => V3, within?: () => { x0: number; y0: number; x1: number; y1: number }[]): void {
    if (!lines.length) return this.hide()
    this.thing.speaks?.(true)
    this.lines = lines; const at = (): { x: number; y: number } => this.g.world.project(from()), u = this.g.stage.plan.u
    this.say.show(lines.map(l => l || ' ').join('\n'), at, { voice: this.thing.voice, size: Math.max(15, u * 2.25), width: u * 52, reach: 2.6, gap: 2.4, ...(within ? { within: within(), side: 'right' as const } : { side: 'up' as const }) })
  }
  get up(): boolean { return this.lines.length > 0 }
  hide(): void { this.lines = []; this.say.hide(); this.thing.speaks?.(false) }
  gone(): void { this.hide(); this.say.el.remove(); void this.parent }
}

/** Open the page at a building site, and close it again. */
async function write(g: Game, i: number, b: BuildPlan): Promise<'done' | 'left'> {
  const w = g.world, stage = g.stage, l = w.lot(i), place = w.places[i]!, thing = place.thing!, owner = place.owner!
  g.busy = true; g.input.free = false; g.input.let(); g.hints.clear()
  const engine = await engineFor(b.id.replace('build-', ''))
  stage.wide(true)
  const frame = (): void => { const p = stage.plan, q = stage.board(); w.frame = { w: p.w, h: p.h, x0: p.front.x0, x1: p.front.x1, floor: p.floor, text: { x0: q.x, y0: q.y, x1: q.x + q.wide, y1: q.y + q.rows * q.row } } }
  stage.onPlan = frame; frame()
  const down = hangSign(g, null), voice = new Voice(stage.el, g, thing), rest = (s: number): Promise<void> => g.wait(quick ? Math.min(s, 0.05) : s * pace)
  const level = (): number => g.book.level(b.id), room = (): { x0: number; y0: number; x1: number; y1: number }[] => { const p = stage.plan; return [{ x0: p.front.x0, y0: p.u, x1: p.slip.x0 - p.u, y1: p.h * 0.6 }] }
  let quick = false, on = true, pace = 1, count = 0
  // what it has said so far. Each line comes in the moment the program prints it, and the program waits until it's done
  const up: string[] = [], show = (): void => voice.show(up.slice(-MOST), () => thing.mouth(), room), act: Act = { rest, say: line => { if (on) { up.push(line); show() } } }
  const said = (lines: readonly string[]): void => { up.splice(0, up.length, ...lines); show() }
  if (level() < 2) w.light(i, 2, false) // whoever works here has a lamp hanging over it
  w.quiet(i); w.go({ k: 'stage', lot: i, climb: 0, lens: f => thing.lens(f) }, 1.05)
  sound.music('code', { lit: g.lit(), voices: g.voices() })
  await Promise.all([g.walkTo(l.s + thing.you), g.wait(1.08)])
  stage.el.classList.remove('away')
  // A program that never stops says the same thing over and over, faster and faster, and then nobody can follow it any more
  const heard = async (line: string, n: number): Promise<void> => { pace = 0.74 ** Math.max(0, ++count - MOST); if (count <= 26) await thing.line(line, n, act); else up.push(line) }
  const host: Host = {
    board: { want() {}, got() {}, solid() {}, moth() {}, touch() {}, at: () => null, spot: () => w.project(thing.mouth()), heard, stands: screen => said(linesOf(screen)) },
    engine, notes: sound.notes, sound: (name, n) => sound.stage(name, n),
    owner: () => { const R = owner.shape.head, a = owner.yaw + turnTo(owner); return w.project([owner.at.x + Math.sin(a) * R * 0.95, owner.at.y + owner.tall - R * 1.42, owner.at.z + Math.cos(a) * R * 0.95]) },
    people: () => {
      const o = owner.at, R = owner.shape.head, y = o.y + owner.tall - R, k = w.kid.group.position, q = w.kid.lamp, things = thing.keep().map(([p, side, up, low]) => around(w, p, side, up, low))
      return { owner: { face: around(w, [o.x, y, o.z], R * 1.2, R * 1.35, R * 1.05) }, you: around(w, [k.x, k.y + 1.1, k.z], 0.25, 0.34, 0.2), lamp: around(w, [q[3], q[7], q[11]], 0.2, 0.06, 0.64), bodies: [around(w, [o.x, y, o.z], 0.36, 0, y - o.y), around(w, [k.x, k.y + 1.1, k.z], 0.36, 0, 1.1), ...things], things }
    },
    lamp: () => { const p = w.kid.light; return w.project([p.x, p.y, p.z]) },
    draft: id => g.book.draft(id), keep: (id, code) => g.book.keep(id, code),
    sign: d => { w.haul(!d); return g.wait(0.72) },
    night: values => thing.night(values),
    said,
    begin: async fast => { quick = fast; count = 0; pace = 1; said([]); await thing.begin(act) }, over: async () => { if (count > 26) show(); await thing.end(act) },
    perform: async (lines, fast) => { quick = fast; pace = 1; said([]); await perform(thing, lines, act) },
    grown: () => { const n = level(); if (n > w.level(i)) { w.light(i, n); sound.play('floor') } },
  }
  const talk = g.each(() => {
    const up = stage.owner.up; w.body.face = up && stage.listening ? -1 : 1; owner.voice = speech.open('owner')
    if (up) owner.pose = 'talk'; else if (owner.pose === 'talk') owner.pose = 'idle'
  })
  const hold = (e: MouseEvent): void => { if ((e.target as Element).closest?.('.cm-editor, input, textarea')) return; e.preventDefault(); if (!stage.code.classList.contains('fixed') && !stage.editor.view.hasFocus) stage.editor.focus() }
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
    let shut = false
    offs.push(g.spot({
      id: b.id, near: () => !shut && !!w.places[i]?.thing && (plays() ? here(0.1, 1.6) : here(0.2, 3)),
      at: () => w.out(l, 0.2, 2.05, 1.2),
      get label() { const n = level(); return n >= 5 ? 'Change his program' : g.book.draft(b.id) ? 'Go on writing' : 'Write it' },
      go: () => { if (!g.busy) { shut = true; void write(g, i, b) } },
    }), g.each(() => { if (shut && !g.busy && !here(0.2, plays() ? 1.7 : 3.1)) shut = false }))
    // afterwards it lives there. What it says is what the player's own program prints, run at this moment with what lies in the pans
    let voice: Voice | null = null, busy = false
    const now: Record<string, Json> = Object.fromEntries(Object.entries(b.given).map(([k, v]) => [k, v.tonight]))
    const speak = async (): Promise<void> => {
      const thing = w.places[i]?.thing, code = g.book.draft(b.id); if (!thing || !code || busy) return
      busy = true
      try {
        const engine = await engineFor(b.id.replace('build-', '')), it = loose('python', code), ran = await engine.demo(it.mode, it.code, { setup: hangUp(now) }), up: string[] = []
        voice ??= new Voice(document.body, g, thing)
        if (!ran.error) await perform(thing, linesOf(ran.out).slice(0, 6), { rest: s => g.wait(s), say: line => { if (!g.busy) { up.push(line); voice!.show([...up], () => thing.mouth()) } } })
        await g.wait(3.2)
      } finally { voice?.hide(); busy = false }
    }
    let was = false
    offs.push(() => voice?.gone(), g.each(() => {
      if (g.busy || g.scene) { voice?.hide(); return }
      const near = here(0, 5) && !!w.places[i]?.thing
      if (near && !was && level() > 0) void g.wait(0.5).then(speak)
      if (!near) voice?.hide()
      was = near
    }))
    for (const p of w.places[i]?.thing?.plays ?? []) {
      offs.push(g.spot({
        id: `${b.id} ${p.name}`, label: p.label, near: () => plays() && !busy && here(p.x, 0.9), at: () => w.out(l, p.x, 1.5, 0.8),
        go: () => { const turns = b.given[p.name]?.turns ?? [], k = turns.findIndex(v => v === now[p.name]); now[p.name] = turns[(k + 1) % turns.length]!; w.places[i]?.thing?.night(now); void g.wait(0.9).then(speak) },
      }))
    }
  })
}
