// node .cache/find.mjs "<words>" ...   what YouTube finds for each, id and title and length
import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--mute-audio'] }), c = await b.newContext({ locale: 'en-US', viewport: { width: 1280, height: 900 } }), p = await c.newPage()
for (const q of process.argv.slice(2)) {
  await p.goto('https://www.youtube.com/results?search_query=' + encodeURIComponent(q), { waitUntil: 'domcontentloaded' })
  await p.waitForSelector('ytd-video-renderer a#video-title, form[action*="consent"]', { timeout: 20000 }).catch(() => {})
  const no = await p.$('button[aria-label*="Reject"]'); if (no) { await no.click(); await p.waitForSelector('ytd-video-renderer a#video-title', { timeout: 20000 }).catch(() => {}) }
  await p.waitForTimeout(700)
  const all = await p.$$eval('ytd-video-renderer', e => e.slice(0, 7).map(v => { const a = v.querySelector('a#video-title'); return (new URL(a.href).searchParams.get('v') ?? a.href) + '  ' + (v.querySelector('badge-shape .yt-badge-shape__text, ytd-thumbnail-overlay-time-status-renderer')?.textContent.trim().replace(/\s+/g, ' ') ?? '') + '  ' + a.title + '  /  ' + (v.querySelector('ytd-channel-name a')?.textContent ?? '') }))
  console.log('## ' + q + '\n' + all.join('\n'))
}
await b.close()
