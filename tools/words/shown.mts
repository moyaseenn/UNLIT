/**
 * What the houses on the road have really shown before a place, and what a program needs that none of them did. The map of skills only says
 * what should be taught, this reads the houses themselves: every opener, scrap, frame and answer.
 *
 *   node tools/words/shown.mts            every build
 *   node tools/words/shown.mts build-65-1 --say    and what has been shown until there
 */
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { slicesOf, type BuildPlan } from '../../src/content/build.ts'
import { road } from '../../src/content/path.ts'
import type { Place } from '../../src/content/town.ts'

const src = new URL('../../src/content/', import.meta.url)
/** All programs somebody has seen or written who has done every house up to and with this street. */
export async function shownUpTo(last: string): Promise<string[]> {
  const codes: string[] = []
  for (const s of road) {
    for (const id of s.lessons) {
      const f = new URL(`town/places/${id}.ts`, src); if (!existsSync(f)) continue
      const { place: p } = (await import(f.href)) as { place: Place }
      for (const t of [...p.floors, p.beacon, ...(p.returns ?? [])] as unknown as Record<string, unknown>[]) dig(t, codes)
    }
    if (s.lessons.includes(last)) break
  }
  return codes
}
/** every text in a step that is a program: code, scraps, frames, answers. The wrong ones don't count */
function dig(x: unknown, out: string[], key = ''): void {
  if (key === 'wrong' || key === 'given' || key === 'uses') return
  if (typeof x === 'string') { if (['code', 'answers', 'frame', 'starter'].includes(key)) out.push(x.replace(/«\s*([^»]*?)\s*»/g, '$1').replace(/\{\{([^|}]*)\|[^}]*\}\}/g, '$1')) }
  else if (Array.isArray(x)) for (const y of x) dig(y, out, key)
  else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) dig(y, out, k)
}
export function missing(shown: string[], needs: Record<string, string>): { missing: Record<string, string[]>; shown: string[] } {
  const r = spawnSync('python3', ['-I', new URL('shown.py', import.meta.url).pathname], { input: JSON.stringify({ shown, needs }), encoding: 'utf8' })
  if (r.status) throw new Error(r.stderr); return JSON.parse(r.stdout) as { missing: Record<string, string[]>; shown: string[] }
}
/** The last house before a build: 'build-65-1' stands at the end of the first street of CS 65. Only streets on the road count. */
export const lastBefore = (build: string): string => {
  const [, course, n] = build.split('-'), island = course === '65' ? 'saltwick' : 'deepwick', street = road.filter(s => s.island === island)[Number(n) - 1]
  if (!street) throw new Error(`${build}: the road has no such street`); return street.lessons.at(-1)!
}

if (process.argv[1]?.endsWith('shown.mts')) {
  const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), dir = new URL('builds/', src); let bad = 0
  for (const f of readdirSync(dir).filter(f => f.endsWith('.ts') && f !== 'index.ts')) {
    const { build: b } = (await import(new URL(f, dir).href)) as { build: BuildPlan }; if (only.length && !only.includes(b.id)) continue
    const needs: Record<string, string> = { sister: b.sister.code }
    slicesOf(b).forEach((s, i) => { if (s.bit) needs[`piece ${i + 1}, bit`] = s.bit; s.answers.forEach((a, k) => (needs[`piece ${i + 1}, answer ${k + 1}`] = a)); s.help.forEach((h, k) => { const c = [...h.matchAll(/`([^`]+)`/g)].map(m => m[1]!).filter(c => /[(=:]/.test(c)).map(c => (c.endsWith(':') ? `${c}\n    x = 1` : c)); if (c.length) needs[`piece ${i + 1}, help ${k + 1}`] = c.filter(q => !/^el/.test(q)).join('\n') }) })
    const r = missing(await shownUpTo(lastBefore(b.id)), needs)
    console.log(`${b.id}, after ${lastBefore(b.id)}`)
    for (const [k, m] of Object.entries(r.missing)) if (m.length) { bad++; console.log(`  NEVER SHOWN  ${k}: ${m.join(', ')}`) }
    if (args.includes('--say')) console.log(`  shown: ${r.shown.join(', ')}`)
  }
  console.log(bad ? `${bad} programs need something nobody has shown` : 'nothing is asked that no house has shown'); process.exit(bad ? 1 : 0)
}
