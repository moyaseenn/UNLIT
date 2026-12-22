import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 900, height: 600 } })
await p.goto((process.argv[2] ?? 'http://127.0.0.1:4176') + '/?at=65-strings')
for (let i = 0; i < 300 && !(await p.evaluate(() => !!window.game?.world?.island?.lots)); i++) await new Promise(r => setTimeout(r, 200))
console.log(await p.evaluate(async () => {
  const { places } = await import('/src/content/town/all.ts'), { dialsOf, fill, settings } = await import('/src/stage/dials.ts'), { engineFor } = await import('/src/game/door.ts')
  const out = []
  for (const [id, k] of [['67-division', null]]) for (const f of places.get(id).floors) if (f.opener.kind === 'toy') {
    const o = f.opener, e = await engineFor(id), d = dialsOf(o.code), all = settings(d)
    out.push(o.code, JSON.stringify(o.goal))
    for (const v of all.slice(0, 3)) { const r = await e.demo('stdout', fill(o.code, v)); out.push(JSON.stringify([v, r.out, r.error])) }
  }
  return out.join('\n')
}))
await b.close()
