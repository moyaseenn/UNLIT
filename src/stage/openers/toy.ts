/**
 * Toy: a program that is already running, with dials in it. Turn a dial and the
 * building answers at once. You find out what a number does by moving it.
 */
import type { Opener } from '../../content/town'
import { shapeOf } from '../../world/shape'
import { dialsOf, fill, rollers, spotsOf, starts } from '../dials'
import { onWall } from '../album'
import type { Scene } from '../scene'
import { toMoments } from '../script'
import { Roads, unwalked } from '../untaken'

/** What still hangs there in white looks like it was said already. So after a moment of rest Glim says how far it got. */
const REST = 1300
const gotTo = (out: string, goal: string): string => {
  const rows = out.split('\n'), want = goal.split('\n'), last = rows.at(-1) ?? ''
  return out && rows.length < want.length && rows.every((r, i) => r === want[i]) ? `I only got to \`${last}\`. \`${want[rows.length]}\` is not lit yet.` : ''
}

export async function toy(s: Scene, o: Extract<Opener, { kind: 'toy' }>): Promise<boolean> {
  const { stage, spec, host } = s
  const e = stage.editor, roads = new Roads(e)
  const dials = dialsOf(o.code)
  const at = starts(o.code)
  const values = (): string[] => dials.map((d, i) => d.options[at[i]!]!)
  let on = 0
  let over = false
  let turns = 0
  let asked = 0
  let shown = 0
  let told = false
  let done: () => void = () => undefined
  const won = new Promise<void>(r => (done = r))
  let still = 0

  const mark = (): void => {
    const all = rollers(o.code, at, over ? -1 : on), d = all[on]
    e.holes(all)
    const b = d && e.box(d.line, d.c0, d.c1)
    if (b) stage.flame.look((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2)
  }
  const show = async (): Promise<void> => {
    const code = fill(o.code, values())
    if (e.code !== code) { e.write(code); roads.again() }
    mark()
    const mine = ++asked
    const run = await s.demo(code)
    // Answers can overtake each other while a dial spins.
    if (mine < shown || s.signal.aborted) return
    shown = mine
    if (!s.album) roads.to(run.error ? [] : unwalked(code, run.trace)) // turn the dial, and the light goes over to the other road
    // Git has one answer for each line, and the last one is what the dial changes.
    const moments = s.album ? toMoments(run.trace) : []
    if (spec.openPicture) { const all = toMoments(run.trace); stage.picture.at(all, all.length - 1, true) }
    const repo = moments.at(-1)?.repo
    if (repo) s.album!.draw(repo, true)
    const out = run.error ? '' : s.album ? onWall(moments.at(-1)?.screen ?? '') : run.out.trimEnd()
    // (Git's answers have very different sizes, so there is no goal to lay them on)
    host.board.got(out ? shapeOf(out, true) : null, s.album || told ? undefined : shapeOf(o.goal, true)); told = true
    if (run.error) s.glim('I cannot read that. Turn it on.')
    if (mine === asked && !run.error && out === o.goal.trimEnd()) done()
    else if (turns && !s.album && !run.error) { const far = gotTo(out, o.goal.trimEnd()); clearTimeout(still); if (far) still = window.setTimeout(() => { if (mine === asked && !over && !s.signal.aborted) s.glim(far) }, REST) }
  }
  const turn = (d: number): void => {
    const next = Math.max(0, Math.min(dials[on]!.options.length - 1, at[on]! + d))
    if (next === at[on]) return
    at[on] = next
    clearTimeout(still)
    host.sound('dial', next)
    if (++turns === 1) s.glim(o.ask)
    void show()
  }
  const step = (d: number): void => {
    on = (on + d + dials.length) % dials.length
    mark()
    caps()
  }
  /** A dial with numbers goes up and down. One with words only turns, so there is no more and no less on it. */
  const caps = (): void => {
    const counts = dials[on]!.options.every(v => /^-?\d+(?:\.\d+)?$/.test(v))
    stage.prompt([
      { key: '↑', label: counts ? 'more' : 'turn', run: () => turn(1) },
      { key: '↓', label: counts ? 'less' : 'turn back', run: () => turn(-1) },
      ...(dials.length > 1 ? [{ key: '→', label: 'the next dial', run: () => step(1) }] : []),
    ])
  }
  const key = (ev: KeyboardEvent): void => {
    const k = ev.key
    if (k === 'ArrowUp' || k === 'w') turn(1)
    else if (k === 'ArrowDown' || k === 's') turn(-1)
    else if (k === 'ArrowLeft' || k === 'a') step(-1)
    else if (k === 'ArrowRight' || k === 'd' || k === 'Tab') step(1)
    else return
    ev.preventDefault()
    ev.stopPropagation()
  }
  /** Click the upper half of a dial to turn it up, the lower half to turn it down. */
  const press = (ev: PointerEvent): void => {
    spotsOf(o.code, values()).forEach((d, i) => {
      const b = e.box(d.line, d.c0, d.c1)
      if (!b || ev.clientX < b.x0 - 12 || ev.clientX > b.x1 + 12 || ev.clientY < b.y0 - 14 || ev.clientY > b.y1 + 14) return
      on = i
      ev.preventDefault()
      turn(ev.clientY < (b.y0 + b.y1) / 2 ? 1 : -1)
    })
  }
  const wheel = (ev: WheelEvent): void => {
    turn(ev.deltaY < 0 ? 1 : -1)
    ev.preventDefault()
  }
  addEventListener('keydown', key, true)
  stage.code.addEventListener('pointerdown', press, true)
  stage.code.addEventListener('wheel', wheel, { passive: false })
  caps()
  s.glim([spec.tell[0], o.ask].filter(Boolean).join(' '))
  try {
    await show()
    await s.until(won)
    host.sound('right')
    host.board.solid(true)
    over = true
    mark()
    stage.flame.mood = 'proud'
    stage.prompt([])
    await s.rest(700)
  } finally {
    clearTimeout(still)
    removeEventListener('keydown', key, true)
    stage.code.removeEventListener('pointerdown', press, true)
    stage.code.removeEventListener('wheel', wheel)
    // What came out stays up and burns while Glim says why. floor.ts takes it down.
    if (s.signal.aborted) { host.board.solid(false); host.board.want(null) }
    stage.flame.mood = 'calm'
  }
  // Fishing around is a fine way to find out. Fishing for very long earns the scrap.
  return turns <= dials.reduce((n, d) => n + d.options.length, 0) * 2 + 4
}
