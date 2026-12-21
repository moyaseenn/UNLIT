/** Every building and every Great Moth, by id. */
import type { GreatMoth, Place } from '../town'

const placeFiles = import.meta.glob<{ place: Place }>('./places/*.ts', { eager: true })
const mothFiles = import.meta.glob<{ moth: GreatMoth }>('./moths/*.ts', { eager: true })
const id = (f: string): string => f.replace(/^.*\/|\.ts$/g, '')

export const places = new Map(Object.entries(placeFiles).map(([f, m]) => [id(f), m.place]))
export const moths = new Map(Object.entries(mothFiles).map(([f, m]) => [id(f), m.moth]))
export const nameOf = (lesson: string): string => places.get(lesson)?.name ?? lesson.replace(/^[^-]+-/, '').replace(/^./, c => c.toUpperCase())
