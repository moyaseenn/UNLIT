/**
 * Where could the flame go from this line? Used when the player carries it: the
 * true next line comes from the run, the others are roads a person could
 * reasonably believe in.
 */
const depth = (line: string): number => line.length - line.trimStart().length
const blank = (line: string): boolean => !line.trim() || /^\s*(#|\/\/)/.test(line) || /^\s*[})\]]+;?\s*$/.test(line)

/**
 * Lines the player may choose between, in reading order, the true one included.
 * 0 means the program ends here.
 */
export function roadsFrom(lines: readonly string[], line: number, truth: number, most = 3): number[] {
  const text = (n: number): string => lines[n - 1] ?? ''
  const found = new Set<number>([truth])
  const add = (n: number): void => {
    if (found.size < most) found.add(n)
  }
  const after = (n: number): number => {
    for (let i = n + 1; i <= lines.length; i++) if (!blank(text(i))) return i
    return 0
  }
  const here = depth(text(line))
  // Straight down, into the block if there is one.
  add(after(line))
  // Around the block: the next line that is not deeper than this one.
  let past = after(line)
  while (past && depth(text(past)) > here) past = after(past)
  if (past && /^\s*\}?\s*(else|elif|except|finally|catch)\b/.test(text(past))) {
    add(after(past) || past)
    while (past && (depth(text(past)) > here || /^\s*\}?\s*(else|elif|except|finally|catch)\b/.test(text(past)))) past = after(past)
  }
  add(past)
  // Back up to the loop this line is in.
  for (let i = line - 1, d = here; i >= 1 && found.size < most; i--) {
    if (blank(text(i)) || depth(text(i)) >= d) continue
    d = depth(text(i))
    if (/^\s*(for|while)\b/.test(text(i))) add(i)
  }
  // Nothing to choose between: one line further on, or the end, is what a
  // person new to this could still believe.
  if (found.size < 2) add(truth ? after(truth) : line)
  return [...found].sort((a, b) => (a || 1e9) - (b || 1e9))
}
