// Slips at most 14 words, notes and lines read in a row: node .cache/slips.mjs 67-a 67-b
import { pathToFileURL } from 'node:url'
const words = t => t.replace(/`[^`]*`/g, 'x').trim().split(/\s+/).length
for (const id of process.argv.slice(2)) {
  const { place: p } = await import(pathToFileURL(`src/content/town/places/${id}.ts`).href)
  const steps = [...p.floors, p.beacon, ...p.returns]
  steps.forEach((s, i) => { for (const w of s.task.wrong) { const n = words(w.slip); if (n > 14) console.log(`${id} ${i}: ${n} words: ${w.slip}`); if (/^(is|was|a|the|it)\b/i.test(w.slip)) console.log(`${id} ${i}: starts oddly: ${w.slip}`); if (w.slip.length > 78) console.log(`${id} ${i}: ${w.slip.length} letters: ${w.slip}`) } })
  if (process.env.READ) steps.forEach((s, i) => console.log(`${i} ASK ${s.ask}\n  JOB ${s.job}\n  DONE ${s.done}`))
}
