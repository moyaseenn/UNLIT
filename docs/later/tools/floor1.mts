// The first floor of a house: story, job, frame, answers, what's known already. node .cache/floor1.mts 65-names …
for (const id of process.argv.slice(2)) {
  const p = (await import(process.cwd() + `/src/content/town/places/${id}.ts`)).place, f = p.floors[0], j = f.task
  if (typeof j === 'string') { console.log(`\n######## ${id} deck ${j}`); continue }
  console.log(`\n######## ${id}  ${p.name}, ${p.owner.name}\nask: "${f.ask}"\nJOB: ${f.job}\ngiven: ${JSON.stringify(f.given ?? {})}\nFRAME (mode ${j.mode})\n${(j.frame ?? '-').split('\n').map((l: string) => '    ' + l).join('\n')}\nchecks: ${(j.checks ?? []).slice(0, 3).map((c: any) => `${(c.setup ?? '').replace(/\n/g, ' ⏎ ')} ${c.call ?? ''} -> ${JSON.stringify(c.want)}`).join('  ||  ')}\nanswers: ${(j.answers ?? []).map((a: string) => JSON.stringify(a)).join('   ')}\nwrong:\n${(j.wrong ?? []).map((w: any) => `    ${JSON.stringify(w.code)}  :: ${w.slip}`).join('\n')}${j.fills ? '\nfills: ' + JSON.stringify(j.fills) : ''}`)
}
