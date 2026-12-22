import '../src/ui/fonts.css'
import '../src/stage/stage.css'
import type { Place } from '../src/content/town'
import { python } from '../src/engine/python'
import { java } from '../src/engine/java'
import { git } from '../src/engine/git'
import { sound } from '../src/audio'
import { slicesOf, type BuildPlan } from '../src/content/build'
import { Floor, type Host } from '../src/stage/floor'
import { Site } from '../src/stage/site'
import { specOf, type StepName } from '../src/stage/spec'
import { Stage } from '../src/stage/stage'
import { FlatBoard } from './flat-board'

// One floor on its own, with the real engine: /dev/floor.html?id=65-names&step=floor0
const q = new URLSearchParams(location.search)
const id = q.get('id') ?? '65-names'
const places = import.meta.glob<{ place: Place }>('../src/content/town/places/*.ts')
const { place } = await places[`../src/content/town/places/${id}.ts`]!()
const spec = await specOf(place, (q.get('step') ?? 'floor0') as StepName)
if (q.has('write')) spec.opener = null
// &picture={"as":"tree","of":"tree"} tries a picture out before the house has one
if (q.has('picture')) spec.picture = JSON.parse(q.get('picture')!)
if (q.has('openPicture')) spec.openPicture = JSON.parse(q.get('openPicture')!)
/** ?build=quay plays a whole build instead, &slice=2 from a later piece on, &fill with that piece already written */
const builds = import.meta.glob<{ build: BuildPlan }>('../src/content/builds/*.ts')
const build = q.has('build') ? (await builds[`../src/content/builds/${q.get('build')}.ts`]!()).build : null
const slice = Number(q.get('slice') ?? 0)
const kept: Record<string, string> = build ? { [`${build.id}/at`]: String(slice), [build.id]: q.has('fill') ? slicesOf(build)[slice]!.answers[0] : (slicesOf(build)[slice - 1]?.answers[0] ?? '') } : {}
await Promise.all([document.fonts.load('700 24px "Unlit Code"'), document.fonts.load('600 24px "Unlit Voice"'), document.fonts.load('24px "Unlit Hand"')])

const stage = new Stage(document.body)
const front = document.querySelector<HTMLElement>('.front')!
const frame = () => {
  const f = stage.plan.front
  front.style.cssText = `left:${f.x0}px;top:${(f.y0 + f.y1) / 2 - (f.x1 - f.x0) * 0.27}px;width:${f.x1 - f.x0}px;height:${(f.x1 - f.x0) * 0.54}px`
}
frame()
addEventListener('resize', frame)
const board = new FlatBoard(document.body, () => stage.plan.front)
addEventListener('pointerdown', () => sound.unlock())
addEventListener('keydown', () => sound.unlock())
const host: Host = {
  board,
  engine: spec.lang === 'java' ? java : spec.lang === 'git' ? git : python,
  notes: sound.notes,
  sound: () => {},
  owner: () => ({ x: stage.plan.front.x0 + (stage.plan.front.x1 - stage.plan.front.x0) * 0.3, y: stage.plan.h * 0.24 }),
  lamp: () => ({ x: stage.plan.front.x1, y: stage.plan.h * 0.7 }),
  draft: id => (build ? (kept[id] ?? null) : q.has('fill') ? spec.answers[0]! : null),
  keep: (id, code) => void (kept[id] = code),
  hooks: (now, goal) => board.hooks(now, goal),
}
await host.engine.warm()
const floor = build ? new Site(stage, host, build) : new Floor(stage, host, spec)
Object.assign(window, { floor, stage, board, spec, ready: true })
const how = await floor.play()
document.title = how
Object.assign(window, { how })
