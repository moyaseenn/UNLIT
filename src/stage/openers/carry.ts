/**
 * Carry: you are the hand that carries the flame through a finished program.
 * It stops where something is decided and you say what happens next. Then the
 * program goes its own way, because it is the program that is right.
 */
import type { Opener } from '../../content/town'
import type { Lang } from '../../engine/types'
import { pick, type Ticket } from '../pick'
import { roadsFrom } from '../roads'
import type { Scene } from '../scene'
import { toMoments, type Moment } from '../script'
import { short } from '../shown'
import { ask as askFor } from './ask'
import { ticketSize } from './tickets'

type Carry = Extract<Opener, { kind: 'carry' }>
type Stop = Carry['stops'][number]

export async function carry(s: Scene, o: Carry): Promise<boolean> {
  const { stage, spec, perf } = s
  // What it's about is said first and stays until it has been read, and then until there's something else to say.
  if (spec.tell[0]) s.glim(spec.tell[0])
  const [demo] = await Promise.all([s.until(s.demo(o.code)), spec.tell[0] ? s.stay() : null])
  const moments = toMoments(demo.trace)
  const lines = o.code.split('\n')
  perf.load(moments)
  stage.wire.clear()
  let from = 1
  let hits = 0
  let standing = false
  let stood = -1 // the moment whose line it has walked to, and not done yet
  for (const stop of o.stops) {
    let seen = 0
    const at = moments.findIndex(m => m.kind === 'line' && m.line === stop.line && ++seen === (stop.visit ?? 1))
    if (at < from) continue
    await perf.play({ from, until: at, standing, arrived: from === stood, first: 640, budget: 6000 })
    s.here()
    standing = true
    await perf.arrive(at)
    s.here()
    from = stood = at
    if (stop.pick === 'road' && plain(moments, at, lines)) {
      await perf.play({ from: at, until: at + 1, standing, arrived: true, first: 640 })
      s.here()
      await perf.arrive(at)
      s.here()
      from = at + 1
    }
    if (await ask(s, stop, moments, at, lines)) hits++
  }
  await perf.play({ from, standing, arrived: from === stood, first: 640, budget: 6000 })
  s.here()
  return hits * 2 >= o.stops.length
}

/** A line that only does its thing and goes on: Glim does it first, and then asks where to. Where the line itself decides the way, he asks before he looks. */
function plain(moments: Moment[], at: number, lines: string[]): boolean {
  const m = moments[at]!, next = moments[at + 1]
  return !m.effects.some(e => e.k === 'test') && (!next || next.kind === 'line') && !/^\s*(async\s+)?(for|while|if|elif|else|return|def|class|with|try|except)\b/.test(lines[m.line - 1] ?? '')
}

function ask(s: Scene, stop: Stop, moments: Moment[], at: number, lines: string[]): Promise<boolean> {
  if (stop.pick === 'road' || stop.pick === 'out') return askRoad(s, stop, moments, at, lines)
  if (stop.pick === 'lantern') return askLantern(s, moments[at]!)
  return askValue(s, moments, at)
}

async function askRoad(s: Scene, stop: Stop, moments: Moment[], at: number, lines: string[]): Promise<boolean> {
  const { stage } = s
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
  // Every card has the number of its line and lies at the end of it. The way out of the program lies under all of them.
  const end = s.asks(stop.pick === 'out' ? 'Round again, or out?' : 'Where do I go next?', size * 2.2, size * 7), low = { x: end.x + size * 0.6, y: end.y + size * 1.1 }
  const tickets: Ticket[] = roads.map(r => {
    const b = r ? e.box(r) : null
    return b ? { text: '', no: String(r), x: b.x1 + size * 0.9, y: (b.y0 + b.y1) / 2 } : { text: 'the end', no: '', x: low.x, y: low.y }
  })
  const said = await pick(stage.el, tickets, {
    size,
    start: -1, // Glim waits on its line: on one of the others it would look like the answer
    signal: s.signal,
    keys: stage.prompt.bind(stage),
    right: stage.plan.text.x1,
    onLook: i => {
      const r = roads[i]!
      e.mark([{ line: m.line, class: 'l-now' }, ...(r && r !== m.line ? [{ line: r, class: 'l-from' }] : [])])
    },
  })
  stage.glim.hide()
  const ok = roads[said.i] === truth
  e.mark([{ line: m.line, class: 'l-now' }])
  s.host.sound(ok ? 'right' : 'wrong')
  if (!ok) stage.flame.mood = 'flat'
  await said.settle(roads.indexOf(truth))
  if (!ok) await because(s, whyRoad(lines, m, moments[at + 1], truth, s.spec.lang))
  stage.flame.mood = 'calm'
  return ok
}

async function askLantern(s: Scene, m: Moment): Promise<boolean> {
  const { stage } = s
  const names = stage.wire.names
  const truth = m.effects.find(x => x.k === 'read')
  const size = ticketSize(stage)
  s.glim('Which lantern do I read?')
  const tickets: Ticket[] = names.map(n => {
    const p = stage.wire.spot(n) ?? { x: 0, y: 0 }
    return { text: '', x: p.x, y: p.y - size * 1.9, hold: 'middle' }
  })
  const said = await pick(stage.el, tickets, { size, signal: s.signal, keys: stage.prompt.bind(stage), onLook: i => stage.wire.mark(names[i]!) })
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
  s.glim(text)
  await s.stay()
  s.stage.glim.hide()
}

/** Why the flame goes another way than you did. Only what the machine saw. tests/stage/roads.test.ts has one of every kind. */
export function whyRoad(lines: string[], m: Moment, after: Moment | undefined, truth: number, lang: Lang): string {
  const line = lines[m.line - 1] ?? '', there = lines[truth - 1] ?? '', java = lang === 'java', up = truth > 0 && truth < m.line, name = (after?.fn ?? '').split('.').pop() ?? '', deeper = !!after && after.depth > m.depth
  if (/^\s*(except|\}?\s*catch)\b/.test(there)) return `That went wrong. So I jump down to \`${java ? 'catch' : 'except'}\`.`
  if (/^\s*(async\s+)?for\b/.test(line) && !java) {
    if ((after?.kind === 'call' || deeper) && /\byield\b/.test(lines[truth - 2] ?? '')) return 'The loop asks for the next one. So I go on right after `yield`.'
    if (after?.kind === 'call') return `The loop asks \`${name}\` for the first one. I go there.`
    if (m.effects.some(x => x.k === 'set')) return 'There is one more to pick up. Round I go.'
    return up ? 'Nothing left to pick up here. So I go back up to the loop around it.' : 'Nothing left to pick up. I go on.'
  }
  const test = m.effects.find(x => x.k === 'test')
  if (test?.k === 'test') {
    if (test.yes) return `It is \`${java ? 'true' : 'True'}\`. So I go in.`
    const no = `It is \`${java ? 'false' : 'False'}\``
    return /^\s*(while|for)\b/.test(line) ? `${no} now. So the loop is over.` : up ? `${no}. So I skip what is inside and go back up to the loop.` : `${no}. So I skip what is inside.`
  }
  if (/^\s*def\b/.test(line)) return 'I only learn the name here. Nobody has called it yet.'
  if (/^\s*class\b/.test(line)) return 'I only learn what it is here. Nobody has made one yet.'
  if (after?.kind === 'call') return name === '<init>' ? '`new` makes one. I go to its first lines.' : name === '__init__' ? 'That line makes a new one. So `__init__` runs first.' : `That line ${/^__/.test(name) ? 'needs' : 'calls'} \`${name}\`. I go there first.`
  if (/^\s*yield\b/.test(line)) return '`yield` hands one out and waits here. Now the loop goes on with it.'
  if (after?.kind === 'return') return 'It gives something back, so I return to the line that asked.'
  if (/^\s*break\b/.test(line)) return '`break` ends the loop. I go to the first line after it.'
  if (/^\s*continue\b/.test(line)) return '`continue` leaves out the rest. I go back up for the next round.'
  if (!truth) return 'That was the last line.'
  if (up) return 'That was the last line inside the loop. So I go back up to where it starts.'
  return lines.slice(m.line, truth - 1).some(l => l.trim() && !/^\s*(#|\/\/)/.test(l)) ? 'I went one way already. So I skip the other one.' : 'I read from the top down, one line after the other.'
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
