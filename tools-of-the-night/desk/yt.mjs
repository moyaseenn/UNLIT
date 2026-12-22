// yt.mjs "words" ... : what films there are (title, length, id). Only reading.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const b = await chromium.launch({ args: ['--use-angle=metal'] })
try {
  await Promise.all(process.argv.slice(2).map(async q => {
    const p = await b.newPage({ locale: 'en-US' }); await p.goto('https://www.youtube.com/results?search_query=' + encodeURIComponent(q), { waitUntil: 'domcontentloaded', timeout: 30000 }); await p.waitForTimeout(3500)
    const r = await p.evaluate(() => { const out = [], seen = new Set(); for (const a of document.querySelectorAll('a#video-title, a.ytLockupMetadataViewModelTitle, a[href*="watch?v="]')) { const id = new URL(a.href, location.href).searchParams.get('v'), t = (a.getAttribute('aria-label') || a.title || a.textContent || '').trim(); if (id && t.length > 8 && !seen.has(id)) { seen.add(id); out.push(id + '  ' + t.slice(0, 110)) } } return out.slice(0, 9) })
    console.log('# ' + q + '\n' + r.join('\n')); await p.close()
  }))
} finally { await b.close() }
