// Pictures of the tower, several at once, side by side:
//   node tower/shot.mjs out.png <view>:<look>[:x,y,w,h[,k]] ... [what=idea-a] [cols=3] [hers=front-shape:x,y,w,h,k]
// views: front left right flat back top street street-left street-right street-up street-top write0 write1 write2 write3   looks: gray ink black wire tint
import { chromium } from 'playwright'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
const args = process.argv.slice(2), out = args.find(a => a.endsWith('.png')) ?? 'now.png', opt = Object.fromEntries(args.filter(a => /^[a-z]+=/.test(a)).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]))
const jobs = args.filter(a => !a.endsWith('.png') && !/^[a-z]+=/.test(a)).map(a => { const [view, look = 'gray', crop] = a.split(':'), n = crop?.split(',').map(Number); return { view, look, ...(n && { x: n[0], y: n[1], w: n[2], h: n[3], k: n[4] ?? 1 }), label: a } })
const P = '/Users/yaseenmo/Developer/unlit/docs/pictures/teapot-live/srgb/'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); p.on('pageerror', e => { console.log('page error', e.message, e.stack?.split('\n').slice(1, 4).join(' ')) }); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 900)) })
  await p.goto(`http://127.0.0.1:4188/tower/index.html?what=${opt.what ?? 'tower'}${opt.only ? '&only=' + opt.only : ''}${opt.not ? '&not=' + opt.not : ''}`); await p.waitForFunction(() => window.ready, null, { timeout: 60000 })
  const info = await p.evaluate(() => window.info); console.log(info.pieces, 'pieces,', info.tris, 'triangles'); if (opt.per) console.log(info.per.sort((a, b) => b[1] - a[1]).slice(0, Number(opt.per)).map(q => q.join(' ')).join(', '))
  const pics = []
  if (opt.hers) for (const h of opt.hers.split('+')) { const [f, crop] = h.split(':'), n = (crop ?? '0,0,1172,937,1').split(',').map(Number); pics.push({ url: 'data:image/png;base64,' + readFileSync(P + f + '.png').toString('base64'), crop: n, label: 'hers ' + f }) }
  for (const j of jobs) pics.push({ url: await p.evaluate(j => window.take(j), j), label: j.label })
  const url = await p.evaluate(async ({ pics, cols, label }) => {
    const im = await Promise.all(pics.map(async q => { const i = await createImageBitmap(await (await fetch(q.url)).blob()); if (!q.crop) return i; const [x, y, w, h, k = 1] = q.crop, c = new OffscreenCanvas(w * k, h * k), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, x, y, w, h, 0, 0, w * k, h * k); return c }))
    const rows = []; for (let i = 0; i < im.length; i += cols) rows.push(im.slice(i, i + cols)); const gap = 8, W = Math.max(...rows.map(r => r.reduce((a, i) => a + i.width + gap, -gap))), H = rows.reduce((a, r) => a + Math.max(...r.map(i => i.height)) + gap, -gap)
    const c = new OffscreenCanvas(W, H), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); let y = 0, n = 0
    for (const r of rows) { let X = 0; for (const i of r) { x.drawImage(i, X, y); if (label) { x.font = '15px sans-serif'; x.fillStyle = '#000a'; const t = pics[n].label; x.fillRect(X, y, x.measureText(t).width + 12, 22); x.fillStyle = '#fff'; x.fillText(t, X + 6, y + 16) } X += i.width + gap; n++ } y += Math.max(...r.map(i => i.height)) + gap }
    const f = new FileReader(), done = new Promise(r => f.onload = () => r(f.result)); f.readAsDataURL(await c.convertToBlob({ type: 'image/png' })); return done
  }, { pics, cols: Number(opt.cols ?? 3), label: opt.label !== 'no' })
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log(out)
} finally { await b.close() }
