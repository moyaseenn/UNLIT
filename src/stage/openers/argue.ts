/**
 * Argue: the owner is sure of something that isn't true. You can't talk them out
 * of it. You type the one thing where it goes wrong, and the machine shows them.
 * Whoever types a word without its quotes, or `three`, meant the right thing, and
 * it is put there the way the machine reads it.
 */
import type { Opener } from '../../content/town'
import { shapeOf } from '../../world/shape'
import { digits } from '../alike'
import { literal } from '../given'
import type { Scene } from '../scene'
import { toMoments } from '../script'
import { openFrame } from '../spec'
import { names, say } from '../tongue'
import type { Lang } from '../../engine/types'

type Argue = Extract<Opener, { kind: 'argue' }>

/** What an owner says when the night you chose proves nothing. */
const TOLD_YOU = ['See? Like always.', 'And there it is. Told you.', 'Another good night. Go on, find a bad one.']

/** `tide = « »` stands above the program. `last(« »)` is asked below it. */
const asks = (o: Argue): boolean => !names(o.night)
/** What fits into the gap, going by what is known to prove it. */
const fits = (o: Argue): 'a number' | 'a word' | 'a row' => (/^\s*["']/.test(o.proofs[0] ?? '') ? 'a word' : /^\s*[[({]/.test(o.proofs[0] ?? '') ? 'a row' : 'a number')
/** What somebody typed there, written the way the machine reads it. null: it can't be read. */
export function meant(typed: string, o: Argue, java = false): string | null {
  const reads = (t: string): boolean => !!literal(`[${java ? t.replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False') : t}]`)
  const plain = typed.trim().replace(/[\u201c\u201d\u201e]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/[\u2212\u2013\u2014]\s*(?=\d)/g, '-'), kind = fits(o)
  const ways = [plain, ...(kind === 'a number' ? [digits(plain).trim(), digits(plain).replace(/["']/g, '').trim()] : kind === 'a word' ? [`"${plain.replace(/["']/g, '')}"`] : [`[${plain}]`])]
  const way = ways.find(reads)
  return way === undefined ? null : java && kind === 'a word' ? way.replace(/^'(.*)'$/, '"$1"') : way
}
export const wall = (o: Argue, lang: Lang = 'python'): string => (asks(o) ? `${o.code}\n${say(lang, o.night)}` : `${o.night}\n${o.code}`)

export async function argue(s: Scene, o: Argue): Promise<boolean> {
  const { stage, host, perf, spec } = s
  const e = stage.editor
  const { code, holes } = openFrame(wall(o, spec.lang))
  stage.code.classList.remove('fixed')
  // First how it works, then what they believe about it, and then what you can do.
  if (spec.tell[0]) { s.glim(spec.tell[0]); await s.stay() }
  s.owner(o.claim)
  await s.stay()
  const kind = fits(o)
  s.glim(`Type ${kind} that proves ${spec.who} wrong.`)
  let misses = 0
  for (;;) {
    e.write(code, holes)
    const typed = await s.until(gap(s)), said = meant(typed, o, spec.lang === 'java')
    if (said === null) {
      s.glim(kind === 'a number' ? 'Only a number fits in there.' : kind === 'a word' ? 'Only a word in quotes fits in there.' : 'Only a row fits in there, with `[` and `]` around it.')
      continue
    }
    const night = o.night.replace(/«[^»]*»/, () => said)
    const wrong = await proves(s, o, night)
    const program = asks(o) ? `${o.code}\n${say(spec.lang, night)}` : `${night}\n${o.code}`
    if (said !== typed) e.write(program)
    const run = await s.until(s.demo(program))
    e.lock(true)
    stage.owner.hide()
    stage.glim.hide()
    perf.load(toMoments(run.trace))
    await perf.play({ first: 420, budget: 4200 })
    s.here()
    if (run.out.trim()) host.board.got(shapeOf(run.out.trimEnd(), true))
    host.sound(wrong ? 'right' : 'wrong')
    await s.back()
    if (wrong) break
    s.owner(TOLD_YOU[misses % TOLD_YOU.length]!)
    await s.stay()
    s.glim(++misses === 3 ? `Try \`${o.proofs[0]}\`.` : kind === 'a number' ? 'Another number, then.' : 'Another one, then.')
    e.lock(false)
  }
  stage.flame.mood = 'proud'
  s.owner(o.why)
  await s.stay()
  e.lock(false)
  stage.owner.hide()
  host.board.got(null)
  stage.flame.mood = 'calm'
  return misses < 3
}

/** What is typed into the gap, once Enter is pressed. */
function gap(s: Scene): Promise<string> {
  const e = s.stage.editor
  return new Promise(done => {
    const end = (): void => {
      if (e.gap) return
      s.typing = false
      s.stage.prompt([])
      done(e.filled[0]!.trim())
    }
    e.setup({ fixed: false, onRun: end, onLeave: () => s.leave(), onChange: undefined })
    s.stage.prompt([{ key: 'Enter', label: 'Try it', run: end }])
    s.typing = true
    e.focus()
  })
}

/** Does the claim break on this night? Stopping with an error breaks every promise. */
async function proves(s: Scene, o: Argue, night: string): Promise<boolean> {
  const java = s.spec.lang === 'java'
  const test = java ? `System.out.println(${o.holds});` : `print(bool(${o.holds}))`
  const got = (what: string): string => (java ? `var got = ${what};` : `got = ${what}`)
  const says = async (code: string): Promise<boolean> => (await s.until(s.demo(code))).out.trim().split('\n').pop()!.toLowerCase() === 'true'
  if (asks(o)) return !(await says(`${o.code}\n${got(night)}\n${test}`))
  const run = await s.until(s.demo(`${night}\n${o.code}`))
  if (run.error) return true
  return !(await says(`${night}\n${got(JSON.stringify(run.out.trimEnd()))}\n${test}`))
}
