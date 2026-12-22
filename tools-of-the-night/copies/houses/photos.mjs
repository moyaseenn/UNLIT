// Opens real photos from Wikimedia Commons as one sheet, so I can look at them. node .cache/photos.mjs <out.png> <cols> <thumb width> "query" ["query" ...]
import { chromium } from 'playwright'
const [out, cols, width, per, ...qs] = process.argv.slice(2)
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: Number(cols) * (Number(width) + 8) + 8, height: 900 } })
const all = []
for (const q of qs) { await new Promise(r => setTimeout(r, 2500))
  const m = q.match(/^file:(.+)$/i), c = q.match(/^cat:(.+)$/i)
  const u = c ? `https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtype=file&gcmlimit=${per}&gcmtitle=${encodeURIComponent('Category:' + c[1])}&prop=imageinfo&iiprop=url|size&iiurlwidth=${width}&format=json` : m ? `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(m[1].split('|').map(t => 'File:' + t).join('|'))}&prop=imageinfo&iiprop=url|size&iiurlwidth=${width}&format=json`
    : `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=${per}&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}&prop=imageinfo&iiprop=url|size&iiurlwidth=${width}&format=json`
  const r = await fetch(u, { headers: { 'user-agent': 'photo-sheet/1.0' } }).then(r => r.json()).then(r => { if (r.error) console.log('ERR', r.error.code); return r }).catch(e => (console.log('ERR', e.message), {}))
  const list = Object.values(r.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
  console.log('#', q, list.length)
  for (const f of list) { const i = f.imageinfo?.[0]; if (i) all.push({ t: f.title, u: i.thumburl, page: i.descriptionurl }) }
}
all.forEach((f, i) => console.log(i + 1, f.page))
await p.setContent(`<body style="margin:4px;background:#222;font:12px sans-serif;color:#fff"><div style="columns:${cols};column-gap:6px">${all.map((f, i) => `<div style="break-inside:avoid;margin:0 0 6px;position:relative"><img src="${f.u}" style="width:100%;display:block"><b style="position:absolute;left:0;top:0;background:#000c;padding:1px 5px">${i + 1}</b></div>`).join('')}</div>`)
await p.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {})
await p.screenshot({ path: out, fullPage: true }); await b.close()
