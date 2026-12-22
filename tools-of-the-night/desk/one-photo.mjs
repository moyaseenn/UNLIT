// one search, a few pictures, slowly
import { writeFileSync } from 'node:fs'
const [, , D, name, q, n = '2', from = '0'] = process.argv, H = { headers: { 'User-Agent': 'building-reference-lookup/1.0' } }, nap = s => new Promise(r => setTimeout(r, s * 1000))
const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrsearch: q + ' filetype:bitmap', gsrnamespace: '6', gsrlimit: '6', prop: 'imageinfo', iiprop: 'url|size', iiurlwidth: '640' })
const t = await (await fetch(u, H)).text(); let r; try { r = JSON.parse(t) } catch { console.log(name, 'said:', t.slice(0, 90)); process.exit() }
let k = 0; for (const p of Object.values(r.query?.pages ?? {}).slice(+from)) { if (k >= +n) break; const ii = p.imageinfo[0]; await nap(5); const x = await fetch(ii.thumburl ?? ii.url, H); if (!x.ok) { console.log(name, x.status); break } writeFileSync(`${D}/dl/${name}-${k}.jpg`, Buffer.from(await x.arrayBuffer())); k++; console.log(`${name}-${k - 1}.jpg`, p.title, ii.descriptionurl) }
