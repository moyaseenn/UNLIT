import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 400)))
await p.goto('http://127.0.0.1:4174/dev/person.html?none', { waitUntil: 'domcontentloaded', timeout: 90000 })
console.log(await p.evaluate(async () => {
  const { CAST } = await import('/dev/cast.ts'), { townPaint } = await import('/tools/paint/life/town.ts'), { paintClothes } = await import('/tools/paint/life/clothes.ts'), { featuresOf, OWN } = await import('/src/world/life/town/looks.ts'), { wearOf, OWN_WEAR } = await import('/src/world/life/town/wear.ts'); const out = []
  for (const name of ['s200', 's204', 's209']) { const c = CAST.find(x => x.name === name), looks = { ...featuresOf(c.look, c.seed), ...OWN[name] }, paint = townPaint(looks, c.colours, c.hat, c.trim), wear = { ...wearOf(c.look, c.seed, looks, c.colours), ...OWN_WEAR[name] }, t = performance.now(), e = paintClothes(wear, paint.face, c.seed), t1 = performance.now(), k = Object.getOwnPropertyNames(Object.getPrototypeOf(e)).join(' '); out.push(name + ' paint ' + Math.round(t1 - t) + ' ms ' + k) }
  return out.join('\n')
})); await b.close()
