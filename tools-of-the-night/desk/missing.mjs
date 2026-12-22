import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://127.0.0.1:4174/dev/parts.html?what=sheets'); await p.waitForFunction(() => window.names, null, { timeout: 60000 })
console.log(await p.evaluate(async () => {
  const { places } = await import('/src/content/town/all.ts'), { islands, ISLANDS } = await import('/src/world/islands/index.ts'), names = new Set(window.names), out = []
  for (const id of ISLANDS) { const isl = islands[id](); isl.lots.forEach((l, i) => { if (l.kind !== 'set' && !names.has(l.id)) out.push([id, i, l.kind, l.id, !!places.get(l.id)?.owner?.look].join(' ')) }) }
  const seen = {}; return out.join('\n') + '\n' + window.names.length + ' names, twice: ' + window.names.filter(n => (seen[n] = (seen[n] ?? 0) + 1) === 2).join(' ')
})); await b.close()
