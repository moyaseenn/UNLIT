// Prints whole houses the way a player meets them, then the answers. node .cache/read.mts 66-sets [--bare]
import { readdirSync, readFileSync } from 'node:fs'
const ids = process.argv.slice(2).filter(a => !a.startsWith('--')), bare = process.argv.includes('--bare'), short = process.argv.includes('--short')
const deck = readdirSync('src/content/deck').filter(f => f.endsWith('.json') && f !== 'outline.json').flatMap(f => JSON.parse(readFileSync('src/content/deck/' + f, 'utf8'))).flatMap((l: any) => [...l.steps, ...l.practice])
const ind = (t: string) => t.split('\n').map(l => '    ' + l).join('\n')
for (const id of ids) {
  const p = (await import(process.cwd() + `/src/content/town/places/${id}.ts`)).place
  console.log(`\n######## ${id}  ${p.name} (${p.kind}) idea: ${p.idea}\n${p.owner.name}, ${p.owner.habit}\n  features: ${p.features.join(' / ')}\n  alive: ${p.alive}\n  "${p.arrive}" ... lit: "${p.lit}"`)
  const steps: [string, any][] = [...p.floors.map((f: any, i: number) => [`FLOOR ${i + 1}`, f]), ['BEACON', p.beacon], ...p.returns.map((r: any, i: number) => [`RETURN ${i + 1} ${r.who}`, r])] as any
  for (const [n, s] of steps) {
    const j = typeof s.task === 'string' ? deck.find((x: any) => x.id === s.task) : s.task
    console.log(`\n== ${n}${typeof s.task === 'string' ? ` (deck ${s.task})` : ''}`)
    if (s.opener) {
      const o = s.opener
      console.log(`GLIM 1: ${s.tell[0]}\n[${o.kind}]${o.claim ? ' claims: ' + o.claim + ' | ' + o.night + ' proofs ' + o.proofs.join(' / ') : ''}${o.ask ? ' ' + o.ask : ''}${o.goal ? ' goal: ' + JSON.stringify(o.goal) : ''}${o.stops ? ' stops: ' + o.stops.map((x: any) => `line ${x.line}${x.visit ? ' visit ' + x.visit : ''} ${x.pick}`).join(', ') : ''}${o.planks ? ' planks: ' + o.planks.map((x: string) => JSON.stringify(x)).join(' ') + ' right ' + (o.right + 1) : ''}${o.why ? ' why: ' + o.why : ''}`)
      if (o.code) console.log(ind(o.code))
      if (s.tell[1]) console.log(`GLIM 2: ${s.tell[1]}`)
    }
    console.log(`"${s.ask}"\nJOB: ${s.job}\n  ${Object.entries(s.given ?? {}).map(([k, v]) => `${k}: ${v}`).join(' | ')}`)
    if (j.starter) console.log('STARTER\n' + ind(j.starter))
    if (j.frame) console.log('FRAME\n' + ind(j.frame))
    for (const c of j.checks.slice(0, bare ? 2 : 9)) console.log(`  . ${[c.setup, c.call].filter(Boolean).join(' ; ').replace(/\n/g, ' ⏎ ')} -> ${JSON.stringify(c.want)}`)
    if (s.scrap && !bare) console.log(`SCRAP 1: ${s.scrap.notes[0]}\nSCRAP 2: ${s.scrap.notes[1]}\n${ind(s.scrap.code)}\nSCRAP 3:\n${ind(s.scrap.notes[2])}\nDEEP: ${s.deep}`)
    if (!bare) (short ? j.answers.slice(0, 1) : j.answers).forEach((a: string, i: number) => console.log(`ANSWER ${i + 1}\n${ind(a)}`))
    if (!bare && !short && j.wrong) console.log(`WRONG: ${j.wrong.map((w: any) => w.slip).join(' / ')}`)
    console.log(`DONE: "${s.done}"`)
  }
  if (p.another) console.log(`\nN.'s own way (line ${p.another.line}): ${p.another.says}\n${ind(p.another.code)}`)
}
