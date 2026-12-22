// What Glim says to every wrong program: node .cache/says.mjs 67-order 67-equality
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
const b = await chromium.launch()
const tabs = await Promise.all([0, 1, 2, 3].map(async () => {
  const p = await b.newPage()
  await p.goto('http://127.0.0.1:4185/dev/java-lab.html')
  await p.waitForFunction(() => window.java, null, { timeout: 60000 })
  await p.evaluate(async () => { window.explain = (await import('/src/engine/explain/index.ts')).explain })
  return p
}))
const jobs = []
for (const id of process.argv.slice(2)) {
  const { place } = await import(pathToFileURL(`src/content/town/places/${id}.ts`).href)
  const steps = [...place.floors, place.beacon, ...place.returns]
  steps.forEach((s, i) => { const { mode, checks, form, memberRule } = s.task; s.task.wrong.forEach((w, n) => jobs.push({ at: `${id} ${i < 3 ? `floor${i}` : i === 3 ? 'beacon' : `return${i - 4}`}/${n}`, task: { id, mode, checks, form, memberRule }, code: w.code, slip: w.slip })) })
}
const out = new Map(), order = jobs.map(j => j.at)
await Promise.all(tabs.map(async p => { for (let j; (j = jobs.shift());) {
  const r = await p.evaluate(async ({ task, code }) => { const report = await window.java.run(task, { code }); const e = explain({ task, code, report, lang: 'java', history: [] }); const c = report.checks.find(x => !x.ok); return { say: e.say, more: e.more, line: e.line, night: c?.index, got: c?.gotText ?? c?.got, ok: report.ok } }, j).catch(e => ({ say: 'BROKE ' + String(e.message).split('\n')[0] }))
  out.set(j.at, `${j.at}  (${j.slip})\n     night ${(r.night ?? 0) + 1}${r.line ? `, line ${r.line}` : ''}: ${r.say}${r.more ? `\n     why: ${r.more}` : ''}`)
} }))
for (const at of order) console.log(out.get(at))
await b.close()
