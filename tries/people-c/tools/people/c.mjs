// Pictures from the people bench: node tools/people/c.mjs <out folder> <plan.json or inline JSON>
// A plan is a list of shots: { name, w, h, set: [...], look: [x, y, dist, up, fov, side], steps, dark, sil, wire, eval }
import { chromium } from 'playwright'
import { mkdirSync, readFileSync, existsSync } from 'node:fs'
const [out, arg] = process.argv.slice(2), plan = JSON.parse(existsSync(arg) ? readFileSync(arg, 'utf8') : arg)
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] }), p = await b.newPage({ deviceScaleFactor: 1, viewport: { width: 1200, height: 800 } })
p.on('pageerror', e => console.log('ERROR', e.message.slice(0, 900))); const said = new Set(); p.on('console', m => { if (m.type() !== 'error' && m.type() !== 'warning') return; const t = m.text(), k = t.replace(/0x[0-9a-f]+/g, ''); if (said.has(k) || said.size > 5) return; said.add(k); console.log(m.type(), t.slice(0, 1800)) })
try {
  await p.goto(`http://127.0.0.1:4172/dev/people.html`); await p.waitForFunction('window.ready', null, { timeout: 60000 })
  for (const s of plan) {
    await p.setViewportSize({ width: s.w ?? 1200, height: s.h ?? 800 }); await p.evaluate(() => window.size())
    if (s.set) { const r = await p.evaluate(l => window.set(l), s.set); console.log(s.name, 'tris', r.tris.join(' '), 'ms', r.ms.join(' ')) }
    await p.evaluate(s => { window.wire(!!s.wire); window.sil(!!s.sil); if (!s.sil) window.light(!s.dark, !!s.dark); window.look(...(s.look ?? [0, 0.9, 9])); window.step(s.steps ?? 60) }, s)
    if (s.eval) console.log(await p.evaluate(s.eval))
    await p.screenshot({ path: `${out}/${s.name}.png` })
  }
} finally { await b.close() }
