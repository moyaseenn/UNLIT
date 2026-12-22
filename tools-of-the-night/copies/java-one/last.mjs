import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
await Promise.all([['67-driver', 'floor0', 1], ['67-equality', 'floor0', 1], ['67-order', 'floor0', 1], ['67-driver', 'floor1', 0]].map(async ([id, step, write]) => {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } })
  p.on('pageerror', e => console.log(id, step, 'pageerror', e.message))
  await p.goto(`http://127.0.0.1:4185/dev/floor.html?id=${id}&step=${step}${write ? '&write&fill' : ''}`)
  await p.waitForFunction(() => window.ready, null, { timeout: 60000 }).catch(() => console.log(id, 'not ready'))
  await p.waitForTimeout(3000)
  if (write) await p.keyboard.press('Meta+Enter')
  await p.waitForTimeout(16000)
  await p.screenshot({ path: `.cache/houses/last-${id}-${step}.png` })
}))
await b.close()
