/** Does a house recognise its own mistakes, also when somebody writes them with other names? node .cache/known.mts 66-cost …
 *  Runs everything in the small rehearsal room, so there's no browser and no Python in it. */
import { mistakes } from '../src/content/mistakes.ts'
import { known } from '../src/engine/explain/known.ts'
import { javaRoom, pythonRoom, passes } from '../src/engine/explain/mini/rehearse.ts'
import { STEPS } from '../src/engine/explain/mini/slips.ts'
import { lettersOf, Real, Seq, Dict } from '../src/engine/explain/mini/machine.ts'
const json = (v: any): any => v instanceof Real ? v.v : lettersOf(v) ?? (v instanceof Seq ? v.xs.map(json) : v instanceof Dict ? Object.fromEntries([...v.m.values()].map(([k, x]: any) => [String(json(k)), json(x)])) : v)
let n = 0, hit = 0, beyond = 0, slow = 0
for (const id of process.argv.slice(2).filter(a => !a.startsWith('--'))) {
  const { place } = await import(new URL(`../src/content/town/places/${id}.ts`, import.meta.url).href)
  const lang = id.startsWith('67-') ? 'java' : 'python'
  for (const [name, s] of [...place.floors.map((f: any, i: number) => [`floor ${i + 1}`, f]), ['beacon', place.beacon], ...place.returns.map((r: any, i: number) => [`return ${i + 1}`, r])] as [string, any][]) {
    const t = s.task; if (typeof t === 'string') continue
    const all = mistakes(t)
    for (const w of all) {
      n++
      try {
        const room = lang === 'java' ? javaRoom(w.code, t) : pythonRoom(w.code, t, t.files ?? {})
        const checks = t.checks.map((c: any, index: number) => { const o = room.run(index, STEPS); const got = t.mode === 'function' ? json(o.value ?? null) : o.out; return { index, ok: passes(o, c, t), got, gotText: JSON.stringify(got), wantText: JSON.stringify(c.want), ...(o.error && { error: { kind: o.error, message: '' } }) } })
        if (checks.every((c: any) => c.ok)) { console.log(`${id} ${name}: IS RIGHT: ${w.slip}\n${w.code}`); continue }
        const t0 = performance.now(), said = known(lang, w.code, t, { ok: false, checks, trace: [], traceIndex: 0, work: 100, ms: 0 } as any, t.files ?? {}, all)
        slow = Math.max(slow, performance.now() - t0)
        if (said === `Your program ${w.slip}.`) hit++
        else console.log(`${id} ${name}: ${w.slip}\n     -> ${said}`)
      } catch (e: any) { beyond++; if (process.argv.includes('--beyond')) console.log(`${id} ${name}: BEYOND ${e.message}: ${w.slip}`) }
    }
  }
}
console.log(`${hit} of ${n} are recognised, ${beyond} are beyond the rehearsal room, the slowest took ${slow.toFixed(0)} ms`)
