/**
 * What happens to somebody's lights when the browser forgets everything, the way it went wrong on December 22: a private window, shut. It lights two houses and a half, kills Chrome from
 * one moment to the next, opens the file in a browser that has never seen the game, and looks if the first picture asks to go on from there and if all of it is back.
 *
 *   node tools/watch/forgets.mjs file:///…/UNLIT.html [--shot picture.png]
 *
 * It uses a helper of its own in a folder that's thrown away, so it never touches the real lights.
 */
import { spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'

const [url] = process.argv.slice(2), shot = process.argv[process.argv.indexOf('--shot') + 1], DOOR = 4195, home = mkdtempSync(join(tmpdir(), 'unlit-forgets-')), wait = ms => new Promise(r => setTimeout(r, ms))
copyFileSync(new URL('../play-unlit/give.py', import.meta.url), join(home, 'give.py')); const helper = spawn('python3', ['-I', join(home, 'give.py'), String(DOOR)], { stdio: 'inherit' }); await wait(700)
/** a browser with an empty memory, whose helper stands behind our own door */
const fresh = async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: 1366, height: 768 } })).newPage()
  await p.addInitScript(door => { const real = window.fetch; window.fetch = (to, how) => real(typeof to === 'string' ? to.replace('127.0.0.1:8481', `127.0.0.1:${door}`) : to, how) }, DOOR)
  p.on('pageerror', e => { console.log('an error in the game:', e.message); process.exitCode = 1 }); await p.goto(url, { timeout: 90_000 }); await p.waitForFunction(() => window.ready && window.game?.rope?.up, null, { timeout: 90_000 }); return { b, p }
}
const has = p => p.evaluate(() => { const g = window.game.book; return ['65-strings', '65-names', '65-variables'].map(h => g.level(h)).join(' ') })
try {
  let { b, p } = await fresh(); const first = await p.evaluate(() => [...document.querySelectorAll('.rope .note')].map(n => n.textContent).join(', '))
  await p.evaluate(() => { const g = window.game.book, sign = { kind: 'text', rows: [[...'LIGHT'].map(text => ({ text }))] }; g.see('opening'); g.see('name'); for (const [h, n] of [['65-strings', 4], ['65-names', 4], ['65-variables', 2]]) for (let i = 0; i < n; i++) g.win(h, i, sign, ''); g.rest({ island: 'saltwick', lot: '65-variables', x: 3.4, y: 0 }) })
  await wait(2500); const was = await has(p), files = existsSync(join(home, 'saves/here')) ? readdirSync(join(home, 'saves/here')).filter(f => f.endsWith('.unlit')).length : 0
  const dead = new Promise(r => b.on('disconnected', r)); (await b.newBrowserCDPSession()).send('Browser.crash').catch(() => undefined); await dead
  ;({ b, p } = await fresh()); await wait(4000); const now = await has(p), asks = await p.evaluate(() => document.querySelector('.over b')?.textContent ?? 'nothing'), papers = await p.evaluate(() => [...document.querySelectorAll('.rope .note')].map(n => n.textContent).join(', '))
  if (shot && process.argv.includes('--shot')) await p.screenshot({ path: shot })
  const fine = was === now && /go on from there/.test(asks) && papers.startsWith('Continue'); if (!fine) process.exitCode = 1
  console.log(`${fine ? 'fine' : 'LOST'}  before: ${was} (${first}), ${files} file outside. Chrome killed, empty memory. After: ${now} (${papers})\n      it asks: ${asks}`); await b.close()
} finally { helper.kill(); rmSync(home, { recursive: true, force: true }) }
