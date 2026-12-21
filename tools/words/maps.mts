/** The skill maps in src/content/skills, asked the way the writers' tools need it: which house teaches what, and what was taught before it. */
import { readdirSync } from 'node:fs'
import type { Course, Lesson, Skill, Street } from '../../src/content/skills/types.ts'

const dir = new URL('../../src/content/skills/', import.meta.url)
const courses: Course[] = []
for (const f of readdirSync(dir).filter(f => f.endsWith('.ts') && f !== 'types.ts')) {
  const m = (await import(new URL(f, dir).href)) as { course?: Course }
  if (m.course) courses.push(m.course)
}

export const skills = new Map<string, Skill & { house: string }>()
export const houses = new Map<string, { lesson: Lesson; street: Street; course: Course }>()
for (const course of courses)
  for (const street of course.streets)
    for (const lesson of street.lessons) {
      houses.set(lesson.id, { lesson, street, course })
      for (const s of lesson.skills) skills.set(s.id, { ...s, house: lesson.id })
    }

/** Everything somebody has met when they stand in front of this house: what came before it on its own island, and all that it leans on elsewhere. */
export function metBefore(house: string): Set<string> {
  const here = houses.get(house)
  const met = new Set<string>()
  if (!here) return met
  const add = (id: string): void => {
    if (met.has(id)) return
    met.add(id)
    skills.get(id)?.needs.forEach(add)
  }
  for (const l of here.course.streets.flatMap(s => s.lessons)) {
    if (l.id === house) break
    l.skills.forEach(s => add(s.id))
  }
  for (const s of here.lesson.skills) s.needs.forEach(add)
  return met
}

/** Skill ids a job may use at this house: met before, or taught right here. */
export const allowedAt = (house: string): Set<string> => new Set([...metBefore(house), ...(houses.get(house)?.lesson.skills.map(s => s.id) ?? [])])
