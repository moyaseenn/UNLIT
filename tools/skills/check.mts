/**
 * Checks the skill maps:  node tools/skills/check.mts [65 ai ...]
 * Nothing may be asked for before it is taught, nothing taught may be left unused,
 * builds have to grow, and every topic of the real course has to land somewhere.
 */
import { readdirSync } from 'node:fs'
import type { Course, Skill } from '../../src/content/skills/types.ts'

const dir = new URL('../../src/content/skills/', import.meta.url), courses: Course[] = []
for (const f of readdirSync(dir).filter(f => f.endsWith('.ts') && !['types.ts', 'all.ts'].includes(f))) courses.push((await import(new URL(f, dir).href)).course)
const only = process.argv.slice(2), wrong: string[] = [], notes: string[] = []
const skills = new Map<string, Skill & { course: string; order: number }>()
let order = 0
for (const c of courses) for (const s of c.streets) for (const l of s.lessons) for (const k of l.skills) { if (skills.has(k.id)) wrong.push(`${k.id} is there twice`); skills.set(k.id, { ...k, course: c.id, order: order++ }) }
const all = (ids: string[], seen = new Set<string>()): Set<string> => { for (const i of ids) if (!seen.has(i)) { seen.add(i); all(skills.get(i)?.needs ?? [], seen) } return seen }
for (const [id, k] of skills) {
  for (const n of k.needs) { const q = skills.get(n); if (!q) { if (!n.startsWith('base.') || courses.some(c => c.id === 'base')) wrong.push(`${id} needs ${n}, which nobody teaches`) } else if (q.course === k.course && q.order >= k.order) wrong.push(`${id} needs ${n}, which comes later`) }
  for (const n of k.mixes ?? []) if (!skills.has(n)) notes.push(`${id} is mixed up with ${n}, which does not exist`)
  if (all(k.needs).has(id)) wrong.push(`${id} needs itself in the end`)
}
for (const c of courses) {
  if (only.length && !only.includes(c.id)) continue
  const lessons = c.streets.flatMap(s => s.lessons), ids = new Set(lessons.map(l => l.id)), used = new Set<string>(), mine = [...skills.values()].filter(k => k.course === c.id)
  let taught = new Set<string>(), last = 0
  for (const s of c.streets) {
    for (const l of s.lessons) { if (l.skills.length < 1 || l.skills.length > 6) wrong.push(`${l.id} teaches ${l.skills.length} skills, a house carries 2 to 6`); for (const k of l.skills) taught.add(k.id) }
    for (const u of s.build.uses) { used.add(u); if (!skills.has(u)) wrong.push(`build ${s.build.id} uses ${u}, which nobody teaches`); else if (skills.get(u)!.course === c.id && !taught.has(u)) wrong.push(`build ${s.build.id} uses ${u} before it is taught`) }
    if (s.build.lines < last && c.id !== 'base') wrong.push(`build ${s.build.id} (${s.build.lines} lines) is smaller than the one before it (${last})`); last = s.build.lines
  }
  if (c.id !== 'base' && c.finals.length < 4) wrong.push(`${c.id} has ${c.finals.length} finals, it needs at least 4`)
  const inFinals = new Set<string>()
  for (const f of c.finals) for (const u of f.uses) { inFinals.add(u); used.add(u); if (!skills.has(u)) wrong.push(`final ${f.id} uses ${u}, which nobody teaches`) }
  const deep = all([...used]), left = mine.filter(k => !deep.has(k.id)), notFinal = mine.filter(k => !all([...inFinals]).has(k.id))
  if (left.length) notes.push(`${c.id}: ${left.length} skills are in no build and no final: ${left.map(k => k.id).join(' ')}`)
  if (c.id !== 'base' && notFinal.length > mine.length * 0.15) wrong.push(`${c.id}: the finals only prove ${mine.length - notFinal.length} of ${mine.length} skills, missing: ${notFinal.map(k => k.id).join(' ')}`)
  for (const t of c.topics) { if (!t.lessons.length && !t.why) wrong.push(`topic "${t.topic}" (${t.from}) is taught nowhere`); for (const l of t.lessons) if (!ids.has(l) && ![...courses].some(q => q.streets.some(s => s.lessons.some(x => x.id === l)))) wrong.push(`topic "${t.topic}" points at ${l}, which does not exist`) }
  const fresh = lessons.filter(l => l.isNew === true).length, grow = lessons.filter(l => l.isNew === 'grow').length
  console.log(`${c.id}  ${c.streets.length} streets, ${lessons.length} houses (${fresh} new, ${grow} grow), ${mine.length} skills, builds ${c.streets.map(s => s.build.lines).join(' → ')} lines, ${c.finals.length} finals (${c.finals.map(f => f.lines).join(', ')} lines), ${c.topics.filter(t => t.from === 'drake').length} Drake topics, ${c.topics.filter(t => t.from === 'top').length} more`)
}
for (const n of notes) console.log('note   ' + n)
for (const w of wrong) console.log('WRONG  ' + w)
console.log(wrong.length ? `${wrong.length} things to fix` : 'The map holds.')
process.exit(wrong.length ? 1 : 0)
