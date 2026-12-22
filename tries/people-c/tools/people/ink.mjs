// Pictures and films of the ink test: node tools/people/ink.mjs <out folder> <plan.json or inline JSON>
// A plan is a list of { name, w, h, cells: [{ shape, way, rect }], at: seconds, film: seconds, fps, still, eval }
import { chromium } from 'playwright'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const [out, arg] = process.argv.slice(2), plan = JSON.parse(existsSync(arg) ? readFileSync(arg, 'utf8') : arg)
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } })
p.on('pageerror', e => console.log('ERROR', e.message.slice(0, 900))); let said = 0; p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && said++ < 4) console.log(m.type(), m.text().slice(0, 1600)) })
const save = async (name, kind = 'png') => writeFileSync(`${out}/${name}.${kind === 'png' ? 'png' : 'jpg'}`, Buffer.from((await p.evaluate(k => document.getElementById('view').toDataURL('image/' + k, 0.96), kind)).split(',')[1], 'base64'))
try {
  await p.goto('http://127.0.0.1:4172/dev/ink.html'); await p.waitForFunction('window.ready', null, { timeout: 120000 })
  for (const s of plan) {
    if (s.cells) console.log(s.name, 'tris', (await p.evaluate(s => window.set(s.cells, s.w, s.h), s)).join(' '))
    await p.evaluate(on => window.still(on), !!s.still); await p.evaluate(t => window.go(t), s.at ?? 0)
    if (s.eval) console.log(JSON.stringify(await p.evaluate(s.eval)))
    if (!s.film) { await save(s.name); continue }
    const fps = s.fps ?? 30; for (let i = 0; i < s.film * fps; i++) { await p.evaluate(dt => window.step(dt), 1 / fps); await save(`${s.name}-${String(i).padStart(4, '0')}`, s.kind) }
  }
} finally { await b.close() }
