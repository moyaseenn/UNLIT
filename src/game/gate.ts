/**
 * The Great Moths. One sits on the gate at the end of every street, asleep, and Enter wakes it whenever
 * you like: with houses still dark it says so, but it never keeps anybody out and never blocks the way.
 *
 * Every eye of it is one round. READ: a program stands on its wing, and you work out which of the seven
 * lamps it leaves lit and stand on that one. Nobody counts the seconds while you read. When you let it run,
 * Python really runs it, and every dark(n) puts lamp n out under your feet. Fall, and it runs once more,
 * slowly, with what every line did written behind it. HIT: throw the value that proves what it says wrong, or
 * write the one wrong line again. Python judges both, by what the two programs really print.
 *
 * How it moves (looked up, Dec 21 2026): big silk moths can't fly cold. They shiver for a minute or more until
 * the flight muscles are at about 35 degrees, and only then lift off, so this one shivers before it leaves
 * (cob.silverchair.com/jeb/article/53/2/349). An io moth at rest hides its eyespots under the fore wings and
 * pulls them apart when something disturbs it (mdc.mo.gov, io moth), which is how this one wakes.
 */
import { Vector3 } from 'three'
import { sound } from '../audio'
import { moths, places } from '../content/town/all'
import type { Eye, GreatMoth } from '../content/town'
import { explain } from '../engine/explain'
import { python } from '../engine/python'
import type { DemoReport, Task } from '../engine/types'
import { Say, type Mouth } from '../stage/say'
import { Gate, LAMPS, lampX } from '../world/gate'
import type { Game } from './game'
import { faces, lamps, mouthOfGlim } from './mouth'
import { TRIES, type Try } from './tries'
import { Wings, type Press } from './wings'

/** Somebody pressed Escape. */
const LEFT = Symbol('left')
const DARK = 'def dark(n):\n    print(n)'
const LAUGHS = ['Ha. Down you go.', 'Ha. Nothing holds you there.', 'Ha. Read me again.', 'Ha. That one was mine.']
let stop: (() => void) | null = null

export function gates(g: Game): void {
  stop?.()
  const w = g.world, { lots } = w.island
  let gate: Gate | null = null, on: { leave(): void } | null = null
  /** houses of the street that ends here which aren't lit to the top yet */
  const dark = (i: number): number => lots.filter(l => l.kind === 'house' && l.part === lots[i]!.part && places.has(l.id) && g.book.level(l.id) < 5).length
  const gone = (): void => { gate?.gone(); gate = null }
  const offs = [g.each(dt => {
    if (on) return
    // one gate at a time: the nearest that's built and close enough to be seen
    let best = -1, far = 34
    lots.forEach((l, i) => { if (l.kind !== 'gate' || !w.places[i]) return; const d = Math.abs(w.lot(i).s - w.body.x); if (d < far) { far = d; best = i } })
    if (gate?.i !== best) { gone(); if (best >= 0) { const id = lots[best]!.id, open = g.book.beaten(id); gate = new Gate(w, best, moths.has(id) && !open); if (open) gate.all(true) } }
    if (!gate) return
    gate.update(dt)
    // beaten somewhere else, by whoever plays along: it flies here too
    if (gate.moth && !gate.flying && g.book.beaten(lots[gate.i]!.id)) { gate.leave(); if (w.level(gate.i) < 5) w.beacon(gate.i); gate.all(true) }
    // a street without a moth: its gate lights up by itself as soon as the street has
    const id = lots[gate.i]!.id, left = moths.has(id) || g.book.beaten(id) || g.scene || g.busy || far > 5 ? 0 : dark(gate.i), at = gate.i
    if (left) g.hints.show('gate', () => w.out(w.lot(at), 0, 2.55, 1), [], `${left === 1 ? 'One house is' : `${left} houses are`} still dark. Then this gate lights up.`); else g.hints.hide('gate')
    if (!moths.has(id) && !g.book.beaten(id) && !g.scene && !g.busy && far < 9 && !dark(gate.i)) { g.book.beat(id); w.beacon(gate.i); gate.all(true); sound.play('beacon') }
  })]
  lots.forEach((l, i) => {
    const m = l.kind === 'gate' ? moths.get(l.id) : undefined
    if (!m) return
    offs.push(g.spot({
      id: `gate ${l.id}`,
      near: () => !on && gate?.i === i && !!gate.moth && !gate.flying && Math.abs(w.body.x - w.lot(i).s) < 3.6,
      at: () => w.out(w.lot(i), 0, 2.55, 1),
      get label() { const n = dark(i); return n ? `Asleep. ${n === 1 ? 'One house is' : `${n} houses are`} still dark. Wake it anyway` : `Wake ${m.name}` },
      go: () => {
        if (on || !gate) return
        const f = new Fight(g, gate, l.id, m); on = f
        void f.run().finally(() => { on = null })
      },
    }))
  })
  stop = () => { on?.leave(); offs.forEach(f => f()); gone(); stop = null }
}

interface Step { line?: number; set?: string; lamp?: number; /** what the line asked, with tonight's values in it, and the answer */ asks?: string }
interface Said { out: string; error: string }

class Fight {
  private board = new Wings()
  private bubble = new Say()
  private left = false
  private no: (why: unknown) => void = () => undefined
  private gone = new Promise<never>((_, no) => { this.no = no })
  /** the lamp the lamplighter is on the way to */
  private want: number | null = null
  /** Enter came while she was still on her way: it counts the moment she stands there */
  private soon = false
  private hopped = false
  /** where to stand so that every lamp can be seen, until the first program */
  private aside: number | null = null
  /** what the keys mean right now */
  private keys: { enter?: () => void; digit?: (n: number) => void; lamps?: boolean } = {}
  private i: number
  private all: number

  constructor(private g: Game, private gate: Gate, private id: string, private m: GreatMoth) { this.i = gate.i; this.all = m.eyes.length; this.gone.catch(() => undefined) }

  leave(): void { if (this.left) return; this.left = true; this.no(LEFT) }
  /** Wait for something, unless somebody leaves. */
  private or<T>(p: Promise<T>): Promise<T> { return Promise.race([p, this.gone]) }
  private wait(s: number): Promise<void> { return this.or(this.g.wait(this.skip ? 0.03 : s)) }
  /** Enter during the slow run: on to the end of it */
  private skip = false

  // ---------------------------------------------------------------- from the first eye to the last
  async run(): Promise<void> {
    const { g, gate, board, m } = this, w = g.world, l = w.lot(this.i)
    g.scene = true; g.push = {}; g.hints.hide(`spot gate ${this.id}`); g.input.let()
    addEventListener('keydown', this.key, true); addEventListener('resize', this.frame); addEventListener('pointerdown', this.point, true)
    const off = g.each(dt => { gate.update(dt); this.steer() })
    try {
      this.frame(); w.quiet(this.i)
      board.eyes(this.all, 0, m.name)
      sound.music('boss', { round: 1 }); sound.play('roar')
      // it wakes: the wings come apart, and one eye after another looks at you
      gate.awake = 1; gate.all(true); this.aside = l.s - 3.6 // (she needs four tenths of a metre to stop, and then she and her lantern are still inside the picture)
      void g.glide(1.3, u => { gate.fold = 1 - u * u * (3 - 2 * u) })
      for (let e = 0; e < 5; e++) { gate.moth?.lid(e, 0); await this.wait(0.22) }
      this.talk(m.hello)
      board.ask(`${m.name}, ${m.epithet}. ${this.all === 4 ? 'Four' : 'Five'} programs are on its wings. Read each one, find a lamp it leaves lit, and get on that lamp. Then you strike.`)
      await this.enter('Go on')
      for (let e = 0; e < this.all; e++) {
        const eye = m.eyes[e]!
        sound.music('boss', { round: e + 1 }); board.eyes(this.all, e, m.name)
        await this.read(e, eye)
        if (eye.hit.kind === 'throw') await this.stones(e, eye.hit); else await this.mend(e, eye.hit)
      }
      await this.end()
    } catch (why) { if (why !== LEFT) console.error(why) } finally {
      off(); removeEventListener('keydown', this.key, true); removeEventListener('resize', this.frame); removeEventListener('pointerdown', this.point, true)
      this.bubble.hide(); board.close(); gate.spent()
      if (g.book.beaten(this.id)) { if (!gate.flying && gate.moth) gate.leave(); if (w.level(this.i) < 5) w.beacon(this.i); gate.all(true) } else { gate.awake = 0; gate.fold = 1; gate.stir = gate.beat = 0; gate.all(false); for (let e = 0; e < 5; e++) gate.moth?.lid(e, 1); w.quiet(-1) }
      w.raise = 0; g.input.let(); g.input.free = true; g.push = null; g.scene = false
      if (Math.abs(w.body.x - l.s) > 9) w.put(l.s)
      w.go({ k: 'walk' }, 1.15); g.mood()
    }
  }

  /** READ: which lamp does it leave lit? */
  private async read(e: number, eye: Eye): Promise<void> {
    const { g, gate, board } = this, steps = this.steps(eye.read)
    this.bubble.hide(); gate.all(true); this.aside = null; g.push = null; g.input.free = true
    const known = await this.or(steps); let at = 0
    board.show(eye.read); sound.play('page')
    board.keep(known.flatMap((s): { line: number; set?: string; out?: string }[] => { if (s.line) at = s.line; const said = s.set ?? s.asks; return said ? [{ line: at, set: said }] : s.lamp === undefined ? [] : [{ line: at, out: String(s.lamp) }] }))
    board.ask(e ? 'Which lamps does it leave lit? Get on one of them.' : '`dark(1)` puts lamp 1 out. Get on a lamp that is still lit when all of this has run.')
    for (let miss = 0; ; miss++) {
      const list = (w: string): Press[] => [{ key: '0-6', label: 'Pick a lamp, or click it' }, { key: 'Enter', label: w, run: () => this.keys.enter?.() }, this.esc]
      board.press(list(miss ? 'Let it run again' : 'Let it run')); board.line(null)
      await this.or(new Promise<void>(go => {
        this.keys = { lamps: true, digit: n => { this.soon = false; if (n < LAMPS) { this.want = n; sound.play('uiMove') } else { board.tell('There are only lamps 0 to 6.'); sound.play('stop') } }, enter: () => { if (this.want !== null) { this.soon = true; return } if (gate.under() < 0) { board.tell('Get up on a lamp first. Its number takes you there.'); sound.play('stop') } else go() } }
      }))
      this.keys = {}; this.want = null; g.push = {}; board.press([this.esc]); board.tell(''); this.bubble.hide()
      const stood = gate.under(), put = await this.beats(known, false)
      if (gate.ledges[stood]?.lit) { board.tell(`Lamp ${stood} is still lit, and you're on it.`, 'yes'); sound.play('mend'); await this.wait(1.5); return }
      // it laughs, and shows you
      this.talk(LAUGHS[(e + miss) % LAUGHS.length]!); sound.play('lose'); gate.stir = 0.8; await this.wait(0.5); gate.stir = 0
      board.tell(`Line ${put.get(stood) ?? '?'} put lamp ${stood} out. Here it is once more, slower.`, 'no')
      this.skip = false; board.press([{ key: 'Enter', label: 'Skip it', run: () => this.keys.enter?.() }, this.esc]); this.keys = { enter: () => { this.skip = true } }
      await this.wait(2.2); gate.all(true); board.wipe()
      await this.beats(known, true); await this.wait(this.skip ? 0.1 : 0.9); this.skip = false; this.keys = {}
      gate.all(true); g.push = null; board.tell('All seven are lit again. Get on one that stays.')
    }
  }
  /** The program runs on its wings: every beat is one line. Gives back which line put which lamp out. */
  private async beats(all: Step[], slow: boolean): Promise<Map<number, number>> {
    const { g, gate, board } = this, put = new Map<number, number>(), n = Math.max(1, all.filter(s => s.line).length), each = slow ? Math.min(0.85, 20 / n) : Math.min(0.36, 6 / n)
    let line = 0; gate.beat = slow ? 0.45 : 1
    for (const s of all) {
      if (s.line) { line = s.line; board.line(line); sound.play('tick'); await this.wait(each) }
      if (s.set && slow) { board.note(line, { set: s.set }); await this.wait(Math.min(0.35, each)) }
      if (s.asks && slow) { board.note(line, { set: s.asks }); await this.wait(0.7) }
      if (s.lamp !== undefined) {
        const lit = gate.ledges[s.lamp]?.lit
        if (slow) board.note(line, { out: String(s.lamp) })
        if (lit) { put.set(s.lamp, line); gate.set(s.lamp, false); sound.play('wing'); this.burst(gate.at(s.lamp, -0.3), 'powder', 9, 1.1) }
        await this.wait(slow ? 0.42 : 0.2)
      }
    }
    board.line(null); void g.glide(0.5, u => { if (!gate.flying) gate.beat *= 1 - u })
    return put
  }
  private async steps(code: string): Promise<Step[]> {
    const { trace, error } = await python.demo('stdout', code, { setup: DARK }), rows = code.split('\n')
    if (error) console.error(this.id, error)
    let reads: { c0: number; c1: number; r: string }[] = []
    return trace.flatMap((t): Step[] => {
      if (t.k === 'line') { reads = []; return [{ line: t.l }] }
      if (t.k === 'set') return /^</.test(t.v.r) ? [] : [{ set: `${t.n} = ${t.v.r.length > 26 ? `${t.v.r.slice(0, 25)}…` : t.v.r}` }]
      if (t.k === 'out') return t.s.trim().split(/\s+/).filter(Boolean).map(s => ({ lamp: Number(s) })).filter(s => Number.isInteger(s.lamp))
      if (t.k === 'read') reads.push({ c0: t.c0, c1: t.c1, r: t.v.r })
      if (t.k !== 'test') return []
      // `if n > 4:` with a 4 in n: `4 > 4  no`
      let row = rows[t.l - 1] ?? ''; for (const r of reads.toSorted((a, b) => b.c0 - a.c0)) row = row.slice(0, r.c0) + r.r + row.slice(r.c1)
      const asked = /^\s*(?:if|elif|while)\s+(.+?)\s*:/.exec(row)?.[1]
      return asked ? [{ asks: `${asked.length > 20 ? '' : `${asked}  `}${t.yes ? 'yes' : 'no'}` }] : []
    })
  }

  /** HIT with a stone: one of three values shows that it doesn't do what it says. */
  private async stones(e: number, hit: Extract<Eye['hit'], { kind: 'throw' }>): Promise<void> {
    const { g, gate, board } = this, w = g.world, name = free(`${hit.code}\n${hit.truth}`)
    const runs = hit.values.map(v => Promise.all([this.says(hit.code, `${name} = ${v}`), this.says(hit.truth, `${name} = ${v}`)]))
    g.push = null; g.input.free = true; board.show(hit.code); this.talk(hit.claim)
    board.ask(`It says: "${hit.claim}" Throw a stone that proves it wrong.`)
    const used = new Set<number>()
    for (;;) {
      board.press([{ key: '1 2 3', label: 'Throw a stone' }, this.esc])
      const n = await this.or(new Promise<number>(go => { const pick = (k: number): void => { if (k >= 0 && k < hit.values.length && !used.has(k)) go(k) }; if (!used.size) board.stones(name, hit.values, k => this.keys.digit?.(k + 1)); this.keys = { digit: k => pick(k - 1) } }))
      this.keys = {}; g.push = {}; board.used(n, 'now'); board.press([this.esc]); board.tell(''); sound.play('throw')
      w.raise = 1; void g.wait(0.35).then(() => { w.raise = 0 })
      await this.or(new Promise<void>(hits => gate.toss(gate.eye(this.spot(e)), hits)))
      const [mine, true_] = await this.or(runs[n]!)
      if (!same(mine, true_)) { gate.spent(); await this.shut(e, `With \`${name} = ${hit.values[n]}\` it says ${tell(mine)}. ${true_.error ? 'That is not what it claims.' : `To do what it claims, it has to say ${tell(true_)}.`}`); return }
      gate.drop(); sound.play('miss'); used.add(n); board.used(n, 'dull'); g.push = null
      board.tell(`With \`${name} = ${hit.values[n]}\` it says ${tell(mine)}, and that's what it claims. The stone bounces off.`, 'no')
    }
  }

  /** HIT with a line: write the wrong one again. */
  private async mend(e: number, hit: Extract<Eye['hit'], { kind: 'mend' }>): Promise<void> {
    const { g, board } = this, lines = hit.code.split('\n'), tries: Try[] = TRIES[`${this.id}/${e}`] ?? [{ give: '' }]
    const whole = (line: string): string => lines.map((l, k) => (k === hit.line - 1 ? line : l)).join('\n')
    const right = tries.map(t => this.says(whole(hit.right), t.give))
    const names = tries.filter(t => t.give).map(t => t.says ?? `\`${t.give}\``)
    board.show(hit.code, { wrong: hit.line, given: names.length ? `It runs with ${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]}` : '' })
    board.ask(`${hit.should} One line is wrong.`)
    const f = board.field!, ready = (from: number): void => { f.readOnly = false; f.focus(); f.setSelectionRange(from, f.value.length) }
    g.push = {}; g.input.let(); g.input.free = false; ready(f.value.length)
    for (let miss = 0; ; ) {
      board.press([{ key: 'Enter', label: 'Run it', run: () => this.keys.enter?.() }, this.esc])
      const typed = await this.or(new Promise<string>(go => { this.keys = { enter: () => { if (f.value.trim()) go(f.value.trimEnd()); else { board.tell('Write the line first. The one above it, crossed out, is what it says now.'); ready(f.value.length) } } } }))
      this.keys = {}; f.readOnly = true; board.press([this.esc]); board.tell(''); this.bubble.hide()
      board.line(hit.line); sound.play('tick')
      let bad: { t: Try; mine: Said; good: Said } | null = null
      for (let k = 0; k < tries.length && !bad; k++) { const [mine, good] = await this.or(Promise.all([this.says(whole(typed), tries[k]!.give), right[k]!])); if (!same(mine, good)) bad = { t: tries[k]!, mine, good } }
      await this.wait(0.35); board.line(null)
      if (!bad) { g.input.free = true; f.blur(); await this.shut(e, `Now it says ${tell(await right[0]!)}${tries[0]!.give && !tries[0]!.says ? ` with \`${tries[0]!.give}\`` : ''}. That's what it was meant to do.`); return }
      const why = await this.or(this.reason(whole(typed), whole(hit.right), bad.t, bad.good))
      ready(f.value.length); sound.play('miss'); miss++
      const with_ = bad.t.give && !bad.t.says ? `With \`${bad.t.give}\` it` : 'It'
      if (why) this.glim(why)
      board.tell(`${bad.mine.error ? (why ? `${with_} stops.` : `${with_} stops: ${bad.mine.error}.`) : `${with_} says ${tell(bad.mine)}, and it has to say ${tell(bad.good)}.`}${miss > 2 ? ` In N.'s old notes that line reads \`${hit.right}\`` : ''}`, 'no')
    }
  }

  /** Why it came out like that, in the words a house has for it. */
  private async reason(code: string, right: string, t: Try, good: Said): Promise<string> {
    const task: Task = { id: this.id, mode: 'stdout', checks: [{ setup: t.give, want: good.out }] }
    try {
      const report = await python.run(task, { code }), e = explain({ task, code, report, lang: 'python', answer: right })
      if (report.error || report.checks.some(c => c.error)) return [e.say, e.more].filter(Boolean).join(' ')
      return /\bsign\b|\bprinted\b/.test(e.say) ? '' : e.say // what it printed stands there already, and nobody has a sign here
    } catch { return '' }
  }

  /** An eye goes out. */
  private async shut(e: number, why: string): Promise<void> {
    const { gate, board } = this, k = this.spot(e)
    this.bubble.hide(); this.burst(gate.eye(k), 'sparks', 26, 2.6); sound.play('eye', { n: e }); sound.play('burst')
    gate.moth?.lid(k, 1); if (e === this.all - 1) gate.moth?.lid(4, 1)
    gate.stir = 1; void this.g.wait(0.5).then(() => { if (!gate.flying) gate.stir = 0 })
    board.eyes(this.all, e + 1, this.m.name); board.tell(why, 'yes')
    this.g.push = null; this.g.input.free = true
    const n = this.all - e - 1
    await this.enter(n ? `${['One', 'Two', 'Three', 'Four'][n - 1]} more. Go on` : 'Go on')
  }
  private async end(): Promise<void> {
    const { g, gate, board, m } = this, w = g.world
    this.keys = {}; g.push = {}; g.book.beat(this.id); board.hush(); board.eyes(this.all, this.all, m.name)
    this.talk(m.bye); board.ask(`${m.name} is shivering. A moth that big has to warm up before it can fly.`)
    // cold muscles first, then the first beats, then up
    void g.glide(2.4, u => { gate.stir = 0.25 + 0.95 * u }); await this.wait(2.6)
    gate.stir = 0.2; sound.play('wing'); gate.leave(); this.bubble.hide()
    await this.wait(1.1)
    w.beacon(this.i); gate.all(true); sound.play('beacon'); for (let n = 0; n < LAMPS; n++) this.burst(gate.at(n, 0.1), 'sparks', 6, 1.4)
    board.ask(`${m.name} is gone, and the gate is lit.`); sound.play('win')
    await this.enter('Go on')
  }

  // ---------------------------------------------------------------- small things
  private says(code: string, setup: string): Promise<Said> { return python.demo('stdout', code, setup ? { setup } : {}).then(read, why => ({ out: '', error: String(why) })) }
  /** The four big spots on the wings come first, the face is the fifth. */
  private spot(e: number): number { return Math.min(4, e) }
  /** The four spots on its wings are what one looks at in here: no paper lies on them, and its tongue goes past them. */
  private spots(): { x0: number; y0: number; x1: number; y1: number }[] {
    const w = this.g.world
    return [0, 1, 2, 3].map(n => { const [x, y, z] = this.gate.eye(n), m = w.project([x, y, z]), r = Math.abs(m.y - w.project([x, y + 0.6, z]).y); return { x0: m.x - r, y0: m.y - r, x1: m.x + r, y1: m.y + r } })
  }
  /** The moth talks. Its paper stays on its side of the picture, under the wings, and off the lamps one stands on. */
  private talk(text: string): void {
    const w = this.g.world, mouth = (): Mouth => { const [x, y, z] = this.gate.head(), m = w.project([x, y, z]), k = Math.abs(m.y - w.project([x, y + 1, z]).y); return { ...m, near: k * 0.35 } }
    this.bubble.show(text, mouth, { voice: 'moth', clear: () => ({ keep: [...faces(w), ...lamps(w, this.i), ...this.spots()] }), within: { x0: 14, y0: w.project(w.out(w.lot(this.i), 0, 4.0, 1)).y, x1: innerWidth * 0.485, y1: innerHeight - 14 } })
  }
  /** Glim says it, out of the lantern in our hand. */
  private glim(text: string): void {
    const w = this.g.world, l = w.kid.light, size = Math.abs(w.project([l.x, l.y, l.z]).y - w.project([l.x, l.y + 1, l.z]).y) * 0.24
    this.bubble.show(text, () => mouthOfGlim(w, size), { voice: 'glim', clear: () => ({ keep: [...faces(w), ...lamps(w, this.i)] }), within: { x0: 14, y0: w.project(w.out(w.lot(this.i), 0, 4.0, 1)).y, x1: innerWidth * 0.485, y1: innerHeight - 14 } })
  }
  private burst(at: [number, number, number], what: 'sparks' | 'powder', n: number, force: number): void { const l = this.g.world.lot(this.i); this.g.world.crumbs[what](new Vector3(...at), new Vector3(l.tx, 0, l.tz), n, force) }
  private esc: Press = { key: 'Esc', label: 'Leave', run: () => this.leave() }
  private enter(label: string): Promise<void> {
    this.board.press([{ key: 'Enter', label, run: () => this.keys.enter?.() }, this.esc])
    return this.or(new Promise<void>(go => { this.keys = { enter: () => { this.keys = {}; sound.play('uiPick'); go() } } }))
  }
  private key = (e: KeyboardEvent): void => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const eat = (): void => { e.preventDefault(); e.stopImmediatePropagation() }
    if (e.code === 'Escape') { eat(); this.leave(); return }
    if (e.code === 'Enter' || e.code === 'NumpadEnter') { eat(); if (!e.repeat) { sound.unlock(); this.keys.enter?.() } return }
    if (this.board.field && document.activeElement === this.board.field) return
    const d = /^(?:Digit|Numpad)(\d)$/.exec(e.code)
    if (d) { eat(); if (!e.repeat) this.keys.digit?.(Number(d[1])); return }
    if (e.code === 'Tab') { eat(); return }
    // the first arrow takes the feet back
    if (this.keys.lamps && this.want !== null && /^(Arrow|Key[WASD]|Space)/.test(e.code)) { this.want = null; this.soon = false; this.g.push = null }
  }
  /** A click on a lamp goes there. */
  private point = (e: PointerEvent): void => {
    if (!this.keys.lamps || e.button || !(e.target instanceof HTMLCanvasElement)) return
    const w = this.g.world, l = w.lot(this.i)
    for (let n = 0; n < LAMPS; n++) {
      const a = w.project(w.out(l, lampX(n) - 0.5, 1.12, 1.2)), b = w.project(w.out(l, lampX(n) + 0.5, 0.38, 1.2))
      if (e.clientX >= a.x && e.clientX <= b.x && e.clientY >= a.y - 10 && e.clientY <= b.y + 10) { e.stopImmediatePropagation(); e.preventDefault(); this.keys.digit?.(n); return }
    }
  }
  /** Walks to the lamp that was picked: along the tops, or under it and up. */
  private steer(): void {
    const { g, gate } = this, w = g.world, b = w.body, l = w.lot(this.i)
    if (this.aside !== null) { const d = this.aside - b.x; if (Math.abs(d) < 0.12) { this.aside = null; g.push = {} } else g.push = { left: d < 0, right: d > 0 }; return }
    if (this.want === null) {
      // nobody walks out of the picture
      const d = b.x - l.s; if (Math.abs(d) > 5.2 && this.keys.lamps) g.push = { left: d > 0, right: d < 0 }; else if (Math.abs(d) < 5 && this.keys.lamps) g.push = null
      return
    }
    const x = l.s + lampX(this.want), d = x - b.x, up = gate.under(), close = Math.abs(d) < 0.16
    if (up === this.want && close) { this.want = null; g.push = null; if (this.soon) { this.soon = false; this.keys.enter?.() } return }
    const jump = up < 0 && Math.abs(d) < 0.55 && (!b.on || !this.hopped)
    this.hopped = jump; g.push = { left: d < -0.12, right: d > 0.12, jump }
  }
  /** Square on to the gate, with the gate in the left half of the picture and the program in the right one. */
  private frame = (): void => {
    const w = this.g.world, l = w.lot(this.i), W = innerWidth, H = innerHeight, tan = Math.tan((35 * Math.PI) / 360)
    const x0 = -5.3, x1 = 5.3, tall = 11.6, px = Math.min((W * 0.485) / (x1 - x0), (H * 0.985) / tall), high = H / px, dist = high / 2 / tan
    const off = (W / 2 - W * 0.248) / px, up = -0.55 + tall / 2 + (H * 0.5 - H / 2) / px + Math.max(0, high - tall) * 0.2
    w.go({ k: 'pose', pose: { eye: new Vector3(...w.out(l, off, up, 1 + dist)), look: new Vector3(...w.out(l, off, up, 1)), fov: 35 } }, 1.1)
  }
}

const read = (r: DemoReport): Said => ({ out: r.out.split('\n').map(s => s.trimEnd()).join('\n').trimEnd(), error: r.error ? `${r.error.kind}${r.error.message ? `, ${r.error.message}` : ''}` : '' })
const same = (a: Said, b: Said): boolean => a.out === b.out && !a.error === !b.error
/** What a program said, in one line. */
const tell = (s: Said): string => { if (s.error) return `nothing more, because it stops: ${s.error}`; const t = s.out.split('\n'); return s.out ? t.slice(0, 5).map(q => `\`${q.length > 44 ? `${q.slice(0, 43)}…` : q || ' '}\``).join(' ') + (t.length > 5 ? ' …' : '') : 'nothing' }

/** The one name a small program uses without making it: that's what a stone is. */
export function free(src: string): string {
  const made = new Set([...src.matchAll(/^\s*(\w+)\s*[-+*/]?=(?!=)/gm)].map(m => m[1]).concat([...src.matchAll(/\bfor\s+(\w+)/g)].map(m => m[1])))
  const known = new Set('print if else elif for in range and or not True False None def return while len str int float max min sum sorted list set dict lambda import from is break continue pass abs round append any all zip enumerate open with as class try except csv row_'.split(' '))
  return [...src.replace(/"[^"]*"|'[^']*'/g, '').matchAll(/(?<![.\w])([a-z_]\w*)/g)].map(m => m[1]!).find(n => !known.has(n) && !made.has(n)) ?? 'x'
}
