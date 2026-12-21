/**
 * Values on the stage are written the way the player writes them. Python likes
 * single quotes around text, every program in this game uses double ones, and
 * nobody should wonder about the difference on their second night.
 */
export const shown = (r: string): string =>
  r.replace(/"(?:[^"\\]|\\.)*"|'((?:[^'\\]|\\.)*)'/g, (all, inside: string | undefined) => (inside === undefined || /["\\]/.test(inside) ? all : `"${inside}"`))

export const short = (r: string, max = 26): string => {
  const s = shown(r)
  return s.length > max ? `${s.slice(0, max - 1)}…` : s
}
