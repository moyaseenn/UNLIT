// play.mjs outdir : opens the whole game of my live copy like a player, goes in with Enter and runs about with the arrow keys. A picture after every bit
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const out = process.argv[2]; mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), bad = []
p.setDefaultNavigationTimeout(180000)
p.on('pageerror', e => bad.push(String(e.stack ?? e).slice(0, 500))); p.on('console', m => { if (m.type() === 'error') bad.push(m.text().slice(0, 300)) })
let n = 0; const shot = async () => p.screenshot({ path: `${out}/p-${n++}.png` }), hold = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms); await p.keyboard.up(k) }
try {
  await p.goto(`http://127.0.0.1:${process.argv[3] ?? 4194}/${process.argv[4] ?? '?full'}`); await p.waitForTimeout(12000); await shot()
  await p.keyboard.press('Enter'); await p.waitForTimeout(4000); await shot(); for (let i = 0; i < 4; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(2500) } await shot()
  await hold('ArrowRight', 1500); await shot(); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(400); await p.keyboard.press('Space'); await p.waitForTimeout(250); await shot(); await p.waitForTimeout(900); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(700); await shot(); await hold('ArrowLeft', 700); await shot()
  console.log('errors:', bad.length ? [...new Set(bad)] : 'none'); console.log(await p.evaluate(() => { const w = window.world ?? window.game?.world; return w ? { x: w.body.x, who: w.kid?.who, fps: 0 } : Object.keys(window).filter(k => /game|world|unlit/i.test(k)) }))
} finally { await b.close() }
