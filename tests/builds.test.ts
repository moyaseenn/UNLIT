/** Nothing a build says, asks or hints brings up a sign or a word about code that no house before it has taught (src/content/taught.ts knows what they did). */
import { describe, expect, it } from 'vitest'
import { slicesOf, type BuildPlan } from '../src/content/build'
import { road } from '../src/content/path'
import { metAt, strange } from '../src/content/taught'

/** every sentence, with the place it stands in. Programs, names and nights are checked by tools/words */
function* sentences(x: unknown, at = ''): Generator<[string, string]> {
  if (/(^|\.)(id|code|answers|bit|step|source|wrong|test|name|night|tonight|turns|came|want|uses|owner|teaches)(\.\d+)*$/.test(at)) return
  if (typeof x === 'string') yield [at, x]
  else if (Array.isArray(x)) for (const [i, y] of x.entries()) yield* sentences(y, `${at}.${i}`)
  else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) yield* sentences(y, at ? `${at}.${k}` : k)
}
/** the last house before it that is about Python: build-65-1 stands at the end of the first street of CS 65 */
const last = (id: string): string => { const [, course, n] = id.split('-'); return road.filter(s => s.island === (course === '65' ? 'saltwick' : 'deepwick'))[Number(n) - 1]!.lessons.filter(l => !l.startsWith('git-')).at(-1)! }

const files = import.meta.glob<{ build?: BuildPlan }>('../src/content/builds/*.ts', { eager: true })
describe('what a build says was taught before it', () => {
  for (const b of Object.values(files).flatMap(f => (f.build ? [f.build] : []))) it(b.id, () => {
    const met = metAt(last(b.id), 'return1' as never)!, own = new Set([...slicesOf(b).flatMap(s => s.answers).flatMap(a => a.match(/[A-Za-z_]\w*/g) ?? []), ...Object.keys(b.given)])
    expect([...sentences(b)].flatMap(([at, text]) => { const odd = strange(text, met).filter(w => !own.has(w)); return odd.length ? [`${at}: ${odd.join(', ')} (${text})`] : [] })).toEqual([])
  }, 60_000)
})
