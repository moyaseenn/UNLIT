import type { Json, Val } from '../engine/types'

/**
 * Values on the stage are written the way the player writes them. Python likes
 * single quotes around text, every program in this game uses double ones, and
 * nobody should wonder about the difference on their second night. What `type` says
 * stays as it is, because `<class 'str'>` goes up on the sign like that.
 */
export const shown = (r: string): string =>
  r.replace(/<class '[^']*'>|"(?:[^"\\]|\\.)*"|'((?:[^'\\]|\\.)*)'/g, (all, inside: string | undefined) => (inside === undefined || /["\\]/.test(inside) ? all : `"${inside}"`))

/** What an answer of the job looks like when somebody writes it: `[True, 4]`. */
export function written(v: Json): string {
  if (v === null) return 'None'
  if (typeof v === 'boolean') return v ? 'True' : 'False'
  if (typeof v !== 'object') return JSON.stringify(v)
  return Array.isArray(v) ? `[${v.map(written).join(', ')}]` : `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${written(x)}`).join(', ')}}`
}

/** Too long for its place. A row is cut between two things and keeps its bracket: `["Bo", "Wen", …]`. */
export const short = (r: string, max = 26): string => {
  const s = shown(r); if (s.length <= max) return s
  const cut = /^[[({]/.test(s) ? s.slice(0, max - 2).lastIndexOf(', ') : -1, whole = cut > 0 && (s.slice(0, cut).split('"').length - 1) % 2 === 0
  return whole ? `${s.slice(0, cut)}, …${s.at(-1)}` : `${s.slice(0, max - 1)}…`
}

/**
 * `total([3, 5], 2)`, for a board on the rope. A value that is too long for it goes by its name, `who(text)`, because the
 * whole of it hangs right beside the board. So does everything that `named` says.
 */
export function board(fn: string, args: readonly [string, Val][], named: (n: string) => boolean = () => false): string {
  const most = args.length > 3 ? 7 : args.length > 1 ? 11 : 18
  return `${fn}(${args.map(([n, v]) => (n && (named(n) || shown(v.r).length > most) ? n : short(v.r, most))).join(', ')})`
}
