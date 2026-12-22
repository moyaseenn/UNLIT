/** draft for the lab */
import { DIAL } from './dials.ts'
import { recall, review } from './fsrs.ts'
import type { Job, Town } from './jobs.ts'
import { DAY, eveningOf, type Entry } from './log.ts'
import { readSkills, type Known } from './skill.ts'

export function mixups(log: readonly Entry[], town: Town, conf = new Map<string, number>()): Map<string, number> {
  const get = (id: string): number => conf.get(id) ?? .35
  for (const e of log) {
    const clean = e.ran && !e.broke.some(b => !b.typo)
    const mains = Object.keys(e.uses).filter(id => e.uses[id] === 1 && town.skills.get(id)?.mixes?.length)
    if (clean) for (const id of Object.keys(e.uses)) if (town.skills.get(id)?.mixes?.length) conf.set(id, get(id) * .95)
    for (const t of e.took) conf.set(t.meant, Math.min(1, get(t.meant) + .2))
    if (mains.length === 2 && !e.taught?.length) for (const id of mains) conf.set(id, get(id) * (clean ? .6 : .9))
  }
  return conf
}

export interface Cache { mains: Map<Job, string[]>; guests: Map<Job, [string, number][]> }
const caches = new WeakMap<Town, Cache>()
const cacheOf = (town: Town): Cache => {
  let c = caches.get(town)
  if (!c) {
    c = { mains: new Map(), guests: new Map() }
    for (const j of town.jobs) { c.mains.set(j, Object.keys(j.uses).filter(id => j.uses[id] === 1)); c.guests.set(j, Object.entries(j.uses).filter(([, w]) => w < 1)) }
    caches.set(town, c)
  }
  return c
}

export interface Mind { held: Map<string, Known>; conf: Map<string, number>; tonight: Entry[]; worn: Map<string, number> }
export function pick(log: readonly Entry[], town: Town, now: number, mind?: Mind): { job: Job; value: number } | null {
  const held = mind?.held ?? readSkills(log, town.skills, now), conf = mind?.conf ?? mixups(log, town), { mains, guests } = cacheOf(town)
  const tonight = mind?.tonight ?? log.filter(e => eveningOf(e.at) === eveningOf(now))
  const done = new Set(tonight.filter(e => e.kind !== 'floor').flatMap(e => Object.keys(e.uses).filter(id => e.uses[id] === 1)))
  const fresh = new Set(tonight.flatMap(e => e.kind === 'floor' ? [e.place] : []))
  const spentOld = tonight.reduce((n, e) => n + (e.kind === 'floor' ? 0 : e.minutes), 0), spentNew = tonight.some(e => e.kind === 'floor')
  const worn = mind?.worn ?? new Map<string, number>(); if (!mind) for (const e of log) worn.set(e.job, (worn.get(e.job) ?? 0) + 1)
  const memo = new Map<string, { r: number; g: number }>()
  const worth = (k: Known['memory'], days: number): number => recall(k, days) ** DIAL.power
  const gain = (id: string): { r: number; g: number } => {
    let x = memo.get(id)
    if (!x) {
      const k = held.get(id)!, days = Math.max(0, (now - k.since) / DAY), r = recall(k.memory, days)
      const g = r * worth(review(k.memory, days, 'well'), DIAL.H) + (1 - r) * worth(review(k.memory, days, 'gone'), DIAL.H) - worth(k.memory, DIAL.H + days)
      memo.set(id, x = { r, g: Math.max(0, g) })
    }
    return x
  }
  let best: { job: Job; value: number } | null = null
  const offer = (job: Job, value: number): void => { if (value > (best?.value ?? 0)) best = { job, value } }
  for (const job of town.jobs) {
    if (job.kind === 'floor') continue
    const about = mains.get(job)!
    if (about.some(id => !held.has(id) || done.has(id) || (DIAL.rest && fresh.has(id)))) continue
    const pair = about.length === 2, rs = about.map(gain)
    if (DIAL.rule !== 'gain') {
      if (pair ? !DIAL.twinGain || conf.get(about[0]!)! + conf.get(about[1]!)! <= DIAL.twinOff : rs[0]!.r > DIAL.line) continue
      let value = pair ? .3 : 0
      for (const [id, w] of Object.entries(job.uses)) if (held.has(id)) { const { r } = gain(id); value += (w === 1 ? 1 : DIAL.inside * w) * (DIAL.rule === 'fading' ? 1 - r : r < DIAL.line ? 1 : 0) }
      offer(job, value / job.minutes * DIAL.wear ** (worn.get(job.id) ?? 0))
      continue
    }
    if (pair) { if (!DIAL.twinGain || conf.get(about[0]!)! + conf.get(about[1]!)! <= DIAL.twinOff) continue }
    else if (rs[0]!.r > DIAL.line) continue
    let value = rs.reduce((n, x) => n + x.g, 0), low = Math.min(...rs.map(x => x.r)), miss = rs.reduce((n, x) => n + 1 - x.r, 0)
    if (pair) value += DIAL.twinGain * ((conf.get(about[0]!) ?? .35) * rs[1]!.r + (conf.get(about[1]!) ?? .35) * rs[0]!.r)
    for (const [id, w] of guests.get(job)!) if (held.has(id)) { const { r, g } = gain(id); value += DIAL.inside * w * g; low = Math.min(low, r); miss += w * (1 - r) }
    value /= job.minutes * (1 + .6 * (1 - low)) + DIAL.miss * miss
    offer(job, value * DIAL.wear ** (worn.get(job.id) ?? 0))
  }
  if (!(spentOld > DIAL.share * 60 && !spentNew)) {
    const open = lessons(town, held)
    if (DIAL.rule !== 'gain') {
      open.forEach((job, i) => {
        let value = DIAL.price * job.teaches!.length
        for (const [id, w] of guests.get(job)!) if (held.has(id)) { const { r } = gain(id); value += DIAL.inside * w * (DIAL.rule === 'fading' ? 1 - r : r < DIAL.line ? 1 : 0) }
        if (town.skills.get(job.teaches![0]!)!.needs.some(id => gain(id).r < DIAL.gate)) value *= .5
        offer(job, value / job.minutes * (1 - .01 * i))
      })
    } else open.forEach((job, i) => {
      let value = DIAL.price * job.teaches!.length, miss = 0
      for (const id of town.skills.get(job.teaches![0]!)!.needs) { const { r } = gain(id); if (r < DIAL.gate) value *= .5; miss += 1 - r }
      for (const [id, w] of guests.get(job)!) if (held.has(id)) value += DIAL.inside * w * gain(id).g
      offer(job, value / (job.minutes + 2 * miss) * (1 - .01 * i))
    })
    if (!best && open[0]) best = { job: open[0], value: 0 }
  } else best = null as never
  if (!best) { const open = lessons(town, held); if (open[0]) best = { job: open[0], value: 0 } }
  return best
}

const teachers = new WeakMap<Town, Map<string, Job>>()
function lessons(town: Town, held: ReadonlyMap<string, Known>): Job[] {
  let teacher = teachers.get(town)
  if (!teacher) { teacher = new Map(town.jobs.flatMap(j => (j.teaches ?? []).map(id => [id, j] as const))); teachers.set(town, teacher) }
  const out: Job[] = []
  let first = -1, i = -1
  for (const job of town.jobs) {
    if (job.kind !== 'floor') break
    i++
    if (job.uses && job.place.startsWith('base.')) continue
    if (held.has(job.teaches![0]!)) continue
    if (first < 0) first = Math.floor(i / DIAL.street)
    if (Math.floor(i / DIAL.street) !== first) break
    const stack = [job], seen = new Set<Job>()
    while (stack.length) {
      const j = stack.pop()!
      if (seen.has(j)) continue
      seen.add(j)
      const low = town.skills.get(j.teaches![0]!)!.needs.filter(id => !held.has(id))
      if (low.length) stack.push(...low.map(id => teacher.get(id)!))
      else if (!out.includes(j)) out.push(j)
    }
    if (out.length > DIAL.ahead) break
  }
  return out
}
