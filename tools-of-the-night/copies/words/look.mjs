// node .cache/look.mjs <out prefix> '<steps>' [WxH,WxH]   looks at floors in the real game, one browser, and closes it again
// steps: at <house> <light 0..3>; open; wait 500 (game time and real time); shot a (once per size); key Enter; type print("hi"); until <expr>; eval <expr>; lamp
import { chromium } from 'playwright'
const [out, steps = 'open; wait 2500; shot a', sizes = '1366x768'] = process.argv.slice(2)
const list = sizes.split(',').map(s => s.split('x').map(Number)), b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const say = e => console.log(e)
try {
  const p = await b.newPage({ viewport: { width: list[0][0], height: list[0][1] } }); p.setDefaultTimeout(90000)
  p.on('pageerror', e => say('error ' + e.message.slice(0, 300) + ' ' + (e.stack ?? '').split('\n').slice(1, 4).join(' | '))); p.on('console', m => { if (m.type() === 'error') say('console ' + m.text().slice(0, 300)) })
  const at = async (id, n) => {
    await p.goto(`http://127.0.0.1:4196/?at=${id}&film`)
    await p.waitForFunction(() => window.game?.world?.island && window.tick, null, { timeout: 90000 })
    await p.evaluate(([id, n]) => {
      const g = game, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), flip = w.island.lots[i].flip
      window.look = { i, n, flip, time: 0 }
      for (let k = 0; k < 4; k++) if (k < n) g.book.win(id, k, null, '')
      if (n) { w.light(i, n, false) }
      const S = [[3.45, 0], [3.75, 3.6], [-3.75, 7.2], [1.9, 10.8]][n]
      w.put(l.s + S[0] * flip, l.y + S[1])
      window.beat = setInterval(() => { const a = performance.now(); window.tick(1 / 30); look.time += 1 / 30; if (performance.now() - a < 20) { window.tick(1 / 30); look.time += 1 / 30 } }, 34)
    }, [id, n])
  }
  const wait = async ms => { const t = await p.evaluate(() => look.time); await p.waitForTimeout(ms); await p.waitForFunction(t => look.time > t, t + ms / 1000, { timeout: 60000, polling: 50 }) }
  for (const s of steps.split(';').map(x => x.trim()).filter(Boolean)) {
    const [cmd, ...rest] = s.split(' '), arg = rest.join(' ')
    if (cmd === 'at') { await at(rest[0], +(rest[1] ?? 0)); await wait(500) }
    else if (cmd === 'open') { await p.evaluate(() => { if (!game.busy) void game.open(look.i, look.n) }); await p.waitForFunction(() => window.game.busy && !game.stage.el.classList.contains('away')); await wait(300) }
    else if (cmd === 'skip') await p.evaluate(() => game.book.keep(`${game.world.island.lots[look.i].id}/${['floor0', 'floor1', 'floor2', 'beacon'][look.n]}`, '')) // as if somebody had been here before: no wish, no small game
    else if (cmd === 'climb') { await p.waitForFunction(() => /Climb it/.test(game.stage.keys.textContent), null, { timeout: 60000 }).catch(() => say('nobody climbs')); await wait(+(arg || 300)) }
    else if (cmd === 'wait') await wait(+arg)
    else if (cmd === 'shot') for (const [w, h] of list) { if (list.length > 1) { await p.setViewportSize({ width: w, height: h }); await wait(700) } await p.screenshot({ path: `${out}-${arg}${list.length > 1 ? `-${w}` : ''}.png` }) }
    else if (cmd === 'key') { await p.keyboard.press(arg); await wait(350) }
    else if (cmd === 'type') await p.keyboard.type(arg.replace(/\\n/g, '\n').replace(/\\s/g, ';'), { delay: 20 })
    else if (cmd === 'lamp') say(arg + ' ' + JSON.stringify(await p.evaluate(() => { const w = game.world, k = w.kid.group.position, b = w.kid.lamp, l = w.lot(look.i), r = w.out(l, 1, 0, 0), o = w.out(l, 0, 0, 0), t = [r[0] - o[0], r[2] - o[2]]; return { right: +((b[3] - k.x) * t[0] + (b[11] - k.z) * t[1]).toFixed(2), up: +(b[7] - k.y).toFixed(2), raise: w.raise, jump: w.glim.raise, box: game.stage.glim.box } })))
    else if (cmd === 'eval') say(JSON.stringify(await p.evaluate(arg)))
    else if (cmd === 'until') await p.waitForFunction(arg, null, { timeout: 40000 }).catch(() => say('never: ' + arg))
    else if (cmd === 'stay') { await p.waitForFunction(() => /Go on|Climb it|Light it/.test(game.stage.keys.textContent) , null, { timeout: 40000 }).catch(() => say('nobody waits')); await wait(+(arg || 400)) } // until somebody waits for a key
    else say('? ' + cmd)
  }
} catch (e) { say('STOPPED ' + String(e).slice(0, 400)) } finally { await b.close() }
