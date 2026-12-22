// node .cache/ten.mjs <like tools/watch/houses.mjs>: the same driver, but the painted sheets come from the disk (the server on 4182 only knows the ones that were there when it started)
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
const launch = chromium.launch.bind(chromium)
chromium.launch = async (...a) => {
  const b = await launch(...a), make = b.newContext.bind(b)
  b.newContext = async (...c) => { const x = await make(...c); await x.route('**/assets/paint/**', r => { const f = 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/assets/paint/')[1]; return f.endsWith('.webp') && existsSync(f) ? r.fulfill({ path: f, contentType: 'image/webp' }) : r.continue() }); return x }
  return b
}
await import('../tools/watch/houses.mjs')
