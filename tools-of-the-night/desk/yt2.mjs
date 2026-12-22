// yt2.mjs "words" ... : films with their titles, lengths and ids. Only reading.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const b = await chromium.launch({ args: ['--use-angle=metal'] })
try {
  await Promise.all(process.argv.slice(2).map(async q => {
    const p = await b.newPage({ locale: 'en-US' })
    try {
      await p.goto('https://www.youtube.com/results?search_query=' + encodeURIComponent(q), { waitUntil: 'domcontentloaded', timeout: 30000 }); await p.waitForTimeout(4000)
      const r = await p.evaluate(() => {
        const d = window.ytInitialData, out = [], seen = new Set()
        const walk = o => { if (!o || typeof o !== 'object') return; if (o.videoRenderer) { const v = o.videoRenderer; if (!seen.has(v.videoId)) { seen.add(v.videoId); out.push(v.videoId + '  ' + (v.lengthText?.simpleText ?? '?') + '  ' + (v.title?.runs?.map(x => x.text).join('') ?? '')) } } else if (o.lockupViewModel) { const v = o.lockupViewModel; if (!seen.has(v.contentId)) { seen.add(v.contentId); out.push(v.contentId + '  ?  ' + (v.metadata?.lockupMetadataViewModel?.title?.content ?? '')) } } else for (const k in o) walk(o[k]) }
        walk(d); return out.slice(0, 9)
      })
      console.log('# ' + q + '\n' + r.join('\n'))
    } catch (e) { console.log('# ' + q + '\n' + String(e).slice(0, 120)) }
    await p.close()
  }))
} finally { await b.close() }
