// node .cache/wrong.mjs 67-scan floor2 0 out.png : types wrong program number n on the bench, runs it, takes a picture
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const jobs = process.argv.slice(2)
for (const j of jobs) {
  const [id, step, n] = j.split('/')
  const { place } = await import(pathToFileURL(`src/content/town/places/${id}.ts`).href)
  const it = step === 'beacon' ? place.beacon : step.startsWith('floor') ? place.floors[+step[5]] : place.returns[+step[6]]
  const p = await b.newPage({ viewport: { width: +(process.env.W ?? 1366), height: +(process.env.H ?? 768) } })
  p.on('pageerror', e => console.log(j, 'pageerror', e.message))
  await p.goto(`http://127.0.0.1:4185/dev/floor.html?id=${id}&step=${step}&write`)
  await p.waitForFunction(() => window.ready, null, { timeout: 90000 }).catch(() => console.log(j, 'not ready'))
  await p.waitForTimeout(3000)
  await p.keyboard.press('Meta+a')
  await p.evaluate(t => { const ta = document.activeElement; ta.focus(); document.execCommand('insertText', false, t) }, it.task.wrong[+n].code)
  await p.waitForTimeout(800)
  await p.keyboard.press('Meta+Enter')
  await p.waitForTimeout(+(process.env.T ?? 15000))
  await p.screenshot({ path: `.cache/houses/wrong-${id}-${step}-${n}.png` })
  await p.close()
}
await b.close()
