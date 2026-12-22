/**
 * Carry: you are the hand that carries the flame through a finished program.
 * It stops where something is decided and you say what happens next. Then the
 * program goes its own way, because it is the program that is right.
 */
import type { Opener } from '../../content/town'
import type { Lang } from '../../engine/types'
import { pick, type Ticket } from '../pick'
import { roadsFrom } from '../roads'
import { readingTime } from '../say'
import type { Scene } from '../scene'
import { toMoments, type Moment } from '../script'
import { short } from '../shown'
import { ask as askFor } from './ask'
import { ticketSize } from './tickets'

type Carry = Extract<Opener, { kind: 'carry' }>
type Stop = Carry['stops'][number]

export async function carry(s: Scene, o: Carry): Promise<boolean> {
  const { stage, spec, perf } = s
  if (spec.tell[0]) s.glim(spec.tell[0])
  // The first words stay up while the flame sets off, so nobody has to wait for them.
  const [demo] = await Promise.all([s.until(s.demo(o.code)), s.rest(Math.min(1700, readingTime(spec.tell[0] ?? '')))])
  const moments = toMoments(demo.trace)
  const lines = o.code.split('\n')
  perf.load(moments)
  stage.wire.clear()
  let from = 1
  let hits = 0
  let standing = false
  for (const stop of o.stops) {
    let seen = 0
    const at = moments.findIndex(m => m.kind === 'line' && m.line === stop.line && ++seen === (stop.visit ?? 1))
    if (at < from) continue
    await perf.play({ from, until: at, standing, arrived: standing, first: 640, budget: 6000 })
    s.here()
    standing = true
    await perf.arrive(at)
    s.here()
    if (await ask(s, stop, moments, at, lines)) hits++
    from = at
  }
  await perf.play({ from, standing, arrived: standing, first: 640, budget: 6000 })
  s.here()
  return hits * 2 >= o.stops.length
}

function ask(s: Scene, stop: Stop, moments: Moment[], at: number, lines: string[]): Promise<boolean> {
  if (stop.pick === 'road' || stop.pick === 'out') return askRoad(s, stop, moments, at, lines)
  if (stop.pick === 'lantern') return askLantern(s, moments[at]!)
  return askValue(s, moments, at)
}

async function askRoad(s: Scene, stop: Stop, moments: Moment[], at: number, lines: string[]): Promise<boolean> {
  const { stage, perf } = s
  const e = stage.editor
  const m = moments[at]!
  const next = moments.slice(at + 1).find(x => x.kind === 'line')
  const truth = next?.line ?? 0
  let roads = roadsFrom(lines, m.line, truth)
  if (stop.pick === 'out') {
    const inside = roads.find(r => r > m.line) ?? m.line + 1
    const past = roads.find(r => r > inside) ?? 0
    roads = [...new Set([inside, past, truth])].sort((a, b) => (a || 1e9) - (b || 1e9)).slice(0, 3)
  }
  const size = ticketSize(stage)
  stage.flame.small = true
  s.glim(stop.pick === 'out' ? 'Round again, or out?' : 'Where do I go next?', 'down')
  // The way out of the program stands beside the question, or under it where the screen is narrow. Nothing lies over the code.
  const says = stage.glim.el, beside = says.offsetLeft + says.offsetWidth + size * 2.4
  const low = beside + size * 6 < stage.plan.w ? { x: beside, y: says.offsetTop + says.offsetHeight / 2 } : { x: s.below().x, y: stage.glim.bottom + size * 1.4 }
  const tickets: Ticket[] = roads.map(r => {
    const b = r ? e.box(r) : null
    return b ? { text: '', x: b.x1 + size * 0.9, y: (b.y0 + b.y1) / 2 } : { text: 'the end', x: low.x, y: low.y, hold: undefined }
  })
  const home = perf.feet(m.line)
  const said = await pick(stage.el, tickets, {
    size,
    signal: s.signal,
    right: stage.plan.text.x1,
    onLook: i => {
      const r = roads[i]!
      const to = r ? perf.feet(r) : { x: low.x - stage.flame.size * 0.6, y: low.y + size * 0.7 }
      if (to) void stage.flame.go(to.x, to.y, 150)
      e.mark([{ line: m.line, class: 'l-now' }, ...(r && r !== m.line ? [{ line: r, class: 'l-from' }] : [])])
    },
  })
  stage.glim.hide()
  const ok = roads[said.i] === truth
  e.mark([{ line: m.line, class: 'l-now' }])
  s.host.sound(ok ? 'right' : 'wrong')
  if (!ok) stage.flame.mood = 'flat'
  await Promise.all([said.settle(roads.indexOf(truth)), home ? stage.flame.go(home.x, home.y, 160) : null])
  if (!ok) await because(s, whyRoad(e.lineText(m.line), m, moments[at + 1], truth, s.spec.lang))
  stage.flame.mood = 'calm'
  return ok
}

async function askLantern(s: Scene, m: Moment): Promise<boolean> {
  const { stage } = s
  const names = stage.wire.names
  const truth = m.effects.find(x => x.k === 'read')
  const size = ticketSize(stage)
  s.glim('Which lantern do I read?', 'down')
  const tickets: Ticket[] = names.map(n => {
    const p = stage.wire.spot(n) ?? { x: 0, y: 0 }
    return { text: '', x: p.x, y: p.y - size * 1.9, hold: 'middle' }
  })
  const said = await pick(stage.el, tickets, { size, signal: s.signal, onLook: i => stage.wire.mark(names[i]!) })
  stage.wire.mark(null)
  stage.glim.hide()
  const right = truth?.k === 'read' ? names.indexOf(truth.n) : said.i
  s.host.sound(said.i === right ? 'right' : 'wrong')
  await said.settle(right)
  return said.i === right
}

/** Said by typing it, because a value picked from a list proves nothing. */
async function askValue(s: Scene, moments: Moment[], at: number): Promise<boolean> {
  const m = moments[at]!
  const what = m.effects.some(x => x.k === 'out') ? 'What goes on the sign?' : m.effects.some(x => x.k === 'set') ? 'What do I hang up?' : 'What does this line make?'
  return askFor(s, what, made(m, moments[at + 1]))
}

async function because(s: Scene, text: string): Promise<void> {
  s.glim(text, 'down')
  await s.rest(readingTime(text))
  s.stage.glim.hide()
}

/** Why the flame goes another way than you did. Only what the machine saw. */
function whyRoad(line: string, m: Moment, after: Moment | undefined, truth: number, lang: Lang): string {
  const test = m.effects.find(x => x.k === 'test')
  const java = lang === 'java'
  if (test?.k === 'test') return test.yes ? `It is ${java ? 'true' : 'True'}. So I go in.` : `It is ${java ? 'false' : 'False'}. So I skip what is inside.`
  if (java && after?.kind === 'call') return after.fn?.endsWith('.<init>') ? '`new` makes one. I go to its first lines.' : 'That line asks for a method. I go there first.'
  if (/^\s*(async\s+)?for\b/.test(line)) return m.effects.some(x => x.k === 'set') ? 'There is one more to pick up. Round I go.' : 'Nothing left to pick up. I go on.'
  if (/^\s*def\b/.test(line)) return 'I only learn the name here. Nobody has called it yet.'
  if (after?.kind === 'call') return 'That line calls a name with a def. I go there first.'
  if (after?.kind === 'return') return 'It gives something back, so I return to the line that asked.'
  return truth ? `Line ${truth} is next.` : 'That was the last line.'
}

/** What a line made: the text it printed, the value it hung up or gave back. */
function made(m: Moment, after: Moment | undefined): string {
  const out = m.effects.map(e => (e.k === 'out' ? e.s : '')).join('')
  if (out) return out.replace(/\n$/, '')
  const set = m.effects.find(e => e.k === 'set')
  if (set?.k === 'set') return short(set.v.r, 30)
  if (after?.kind === 'return' && after.value) return short(after.value.r, 30)
  const calc = m.effects.filter(e => e.k === 'calc').pop()
  return calc?.k === 'calc' ? short(calc.v.r, 30) : ''
}
