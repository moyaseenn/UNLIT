/** Which name did the player mean? Compared with the names in their own code and the ones every Java program uses. */
import type { SyntaxNode } from '@lezer/common'
import { children, parse } from './source.ts'

const COMMON = (
  'System String Integer Double Boolean Character Long Object Math Scanner ArrayList List Map HashMap TreeMap Set HashSet TreeSet LinkedHashMap LinkedHashSet ' +
  'Arrays Collections Comparator Comparable Iterator Iterable Optional Random StringBuilder StringJoiner BufferedReader InputStreamReader StringReader StringWriter ' +
  'IOException Exception RuntimeException IllegalArgumentException IllegalStateException Override Runnable Function Predicate Supplier Consumer ' +
  'out in err println print printf length size add get set put remove contains containsKey getOrDefault indexOf charAt substring equals equalsIgnoreCase compareTo ' +
  'hashCode toString isEmpty trim split toUpperCase toLowerCase replace append insert reverse sort stream map filter collect sum max min abs pow sqrt ' +
  'nextInt nextLine nextDouble hasNext hasNextInt hasNextLine readLine write close parseInt parseDouble valueOf keySet values entrySet getKey getValue forEach format join main args'
).split(' ')

/** How many letters have to be added, dropped, changed or swapped, up to `most`. */
function apart(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1
  let before: number[] = []
  let last = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1]
      let n = Math.min((last[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, (last[j - 1] ?? 0) + (same ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n = Math.min(n, (before[j - 2] ?? 0) + 1)
      row.push(n)
    }
    before = last
    last = row
  }
  return last[b.length] ?? most + 1
}

function declared(code: string): string[] {
  const names: string[] = []
  const walk = (n: SyntaxNode) => {
    if (n.name === 'Definition') names.push(code.slice(n.from, n.to))
    children(n).forEach(walk)
  }
  // The code may be the inside of a class or of a method. The parser copes with either.
  walk(parse(code))
  return names
}

/** The name closest to one that does not exist, or undefined when none is close. */
export function closest(name: string, code: string): string | undefined {
  const most = name.length > 4 ? 2 : 1
  let best: string | undefined
  let distance = most + 1
  for (const other of [...declared(code), ...COMMON]) {
    if (other === name) continue
    const n = other.toLowerCase() === name.toLowerCase() ? 0 : apart(name, other, most)
    if (n < distance) [best, distance] = [other, n]
  }
  return best
}
