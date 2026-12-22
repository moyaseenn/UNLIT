/**
 * One failed night laid out for the rules, and the small tools every rule needs.
 */
import type { CheckResult, Json } from '../types'
import { typed, type Given, type Walk } from './evidence'
import type { Heard } from './heard'
import type { Rehearsal } from './mini/slips'
import { short, tick, type Case, type Finding, type Ways } from './say'

export interface Look {
  c: Case
  walk: Walk
  /** the run that was tried here first, when it could be trusted */
  r?: Rehearsal | undefined
  /** the same run once more, with everything that happened in it written down */
  heard(): Heard | undefined
  /** the two texts, and their rows; in a night with a value, the texts inside the quotes */
  got: string
  want: string
  g: string[]
  w: string[]
  /** every night that ran to its end and came out wrong, this one first */
  wrong: CheckResult[]
  /** 'Line 3 printed' or '`fare(6, 3)` gave', for this place in what came out */
  came(row?: number, col?: number): string
  /** the line to sit on */
  line(row?: number, col?: number): number | undefined
  given: Given[]
}
export type Rule = (k: Look) => Finding | undefined
export const stumbled: string[] = []
/** A rule that stumbles over a program nobody has thought of finds nothing: nobody's game stands still because of it. tests/explain/ten.test.ts hears about it. */
export function quietly<T>(name: string, rule: () => T | undefined): T | undefined { try { return rule() } catch (e) { stumbled.push(`${name}: ${String(e)}`); return undefined } }
/** What the first of these rules finds that finds anything. */
export function ask(rules: readonly Rule[], k: Look): Finding | undefined { for (const rule of rules) { const found = quietly(rule.name, () => rule(k)); if (found) return found } return undefined }

export const isNumber = (text: string): boolean => /^-?\d+(\.\d+)?(e[-+]?\d+)?$/.test(text)
export const isList = (v: Json | undefined): v is Json[] => Array.isArray(v)
export const quoted = (text: string): boolean => /^['"]/.test(text)
/** the text of a value, without quotes */
export const bare = (text: string): string => (/^(['"]).*\1$/s.test(text) ? text.slice(1, -1).replace(/\\n/g, '\n').replace(/\\(['"\\])/g, '$1') : text)
/** code with its texts emptied and its comments gone */
export const noText = (row: string): string => row.replace(/(["'])(?:\\.|(?!\1).)*\1/g, '""').replace(/#.*|\/\/.*/, '')

export const finding = (k: Look, species: string, say: Ways, more?: Ways, extra: Partial<Finding> & { row?: number; col?: number } = {}): Finding => {
  const { row, col, ...rest } = extra, line = rest.line ?? k.line(row, col)
  return { species, say, ...(more && { more }), ...rest, ...(line && { line }) }
}
export const needs = (k: Look, text: string): string => (k.c.value ? `${text} was needed.` : `The sign needs ${text}.`)
/** the first row in which the two differ, when the rows stand across from each other */
export const firstRow = (k: Look): number => k.g.findIndex((r, i) => r !== k.w[i])
export const texts = (k: Look): boolean => !k.c.value || (quoted(k.c.bad.gotText) && quoted(k.c.bad.wantText))

/** a value from a check, the way the language writes it */
export const written = (k: Look, v: Json): string => {
  const json = JSON.stringify(v)
  if (k.c.lang !== 'python') return json
  return json.replace(/"((?:\\.|[^"\\])*)"|\btrue\b|\bfalse\b|\bnull\b|[,:](?=\S)/g, (all, s: string | undefined) =>
    s !== undefined ? (s.includes("'") ? all : `'${s.replace(/\\"/g, '"')}'`) : all === 'true' ? 'True' : all === 'false' ? 'False' : all === 'null' ? 'None' : all + ' ')
}

/** the values of tonight, in one sentence */
export function tonight(k: Look): Ways {
  const asked = typed(k.c.check)
  if (asked.length) return [`Tonight somebody types ${asked.slice(0, 4).map(t => (t ? tick(short(t, 14)) : 'nothing')).join(', then ')}.`]
  const all = k.given.filter(g => g.name).map(g => `\`${g.name}\` is ${tick(short(g.text, 30))}`)
  const join = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
  return [all.length ? `Tonight ${join(all)}.` : '', all.length > 1 ? `Tonight ${join(all.slice(0, 2))}.` : '', all.length ? `Tonight ${all[0]}.` : '', 'Hold what came out beside what the order wants, line by line, until the first place where they part.']
}
