import fs from 'node:fs'
const OUT = '/Users/yaseenmo/Developer/unlit-try/shots/fresh-alone'
const wait = ms => new Promise(r => setTimeout(r, ms))
export function make({ p, ctx, log, HOME, st }) {
  const cdp = async () => st.cdp ??= await ctx.newCDPSession(p)
  const shot = async (name, clip) => { const f = `${OUT}/${name}.${clip ? 'png' : 'jpg'}`; await p.screenshot({ path: f, ...(clip ? { clip } : { type: 'jpeg', quality: 88 }), timeout: 60000 }); return f }
  // hold a key down like a finger does: the first press, half a second, then the key repeats
  const hold = async (keys, ms) => {
    const t0 = Date.now()
    for (const k of keys) await p.keyboard.down(k)
    while (Date.now() - t0 < ms) {
      await wait(Math.min(60, ms - (Date.now() - t0)) || 1)
      if (Date.now() - t0 > 500 && Date.now() - t0 < ms) await p.keyboard.down(keys[keys.length - 1])
    }
    for (const k of [...keys].reverse()) await p.keyboard.up(k)
    return Date.now() - t0
  }
  const recStart = async name => {
    const c = await cdp()
    st.rec = { name, frames: [], t0: Date.now() }
    st.onFrame ??= async e => { if (st.rec) st.rec.frames.push([e.metadata.timestamp, e.data]); try { await c.send('Page.screencastFrameAck', { sessionId: e.sessionId }) } catch {} }
    if (!st.bound) { c.on('Page.screencastFrame', st.onFrame); st.bound = true }
    await c.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: 1366, maxHeight: 768, everyNthFrame: 1 })
  }
  const recStop = async () => {
    const c = await cdp()
    await c.send('Page.stopScreencast')
    const r = st.rec; st.rec = null
    const dir = `${HOME}/rec/${r.name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
    const t0 = r.frames[0]?.[0] ?? 0
    r.frames.forEach(([t, d], i) => fs.writeFileSync(`${dir}/${String(i).padStart(4, '0')}_${(t - t0).toFixed(3)}.jpg`, Buffer.from(d, 'base64')))
    return `${r.frames.length} pictures in ${((r.frames.at(-1)?.[0] ?? t0) - t0).toFixed(1)}s -> ${dir}`
  }
  const run = async (line, res) => {
    const [cmd, ...a] = line.split(' ')
    const rest = line.slice(cmd.length + 1)
    if (cmd === 'open') { await p.goto(rest.startsWith('file:') || rest.startsWith('about:') ? rest : 'file://' + HOME + '/UNLIT.html' + rest, { waitUntil: 'commit', timeout: 120000 }); res.push('opened ' + p.url().slice(-60)) }
    else if (cmd === 'reload') { await p.reload({ waitUntil: 'commit', timeout: 120000 }) }
    else if (cmd === 'shot') res.push(await shot(a[0]))
    else if (cmd === 'clip') res.push(await shot(a[0], { x: +a[1], y: +a[2], width: +a[3], height: +a[4] }))
    else if (cmd === 'wait') await wait(+a[0])
    else if (cmd === 'down') await p.keyboard.down(a[0])
    else if (cmd === 'up') await p.keyboard.up(a[0])
    else if (cmd === 'press') { await p.keyboard.down(a[0]); await wait(+(a[1] ?? 80)); await p.keyboard.up(a[0]) }
    else if (cmd === 'hold') res.push('held ' + await hold(a[0].split('+'), +a[1]))
    // go ArrowLeft 900 400:160 : hold a direction, press space after 400 ms for 160 ms (several at:len possible)
    else if (cmd === 'go') {
      const t0 = Date.now(), key = a[0], ms = +a[1]; const js = a.slice(2).map(x => x.split(':').map(Number)); let on = -1
      await p.keyboard.down(key)
      while (Date.now() - t0 < ms) {
        const t = Date.now() - t0
        for (let i = 0; i < js.length; i++) { const [at, len] = js[i]; if (t >= at && t < at + len && on !== i) { await p.keyboard.down('Space'); on = i } if (on === i && t >= at + len) { await p.keyboard.up('Space'); on = -2 - i; js[i][0] = 1e9 } }
        await wait(12)
      }
      if (on >= 0) await p.keyboard.up('Space')
      await p.keyboard.up(key)
      res.push('went ' + (Date.now() - t0))
    }
    // walk ArrowLeft 450 10:300 : like go, but the finger lets go on time even when the Mac is slow:
    // the key goes down for real, the page's own clock lifts it again (normal key events, nothing of the game's inside)
    else if (cmd === 'walk') {
      const key = a[0], ms = +a[1], jumps = a.slice(2).map(x => x.split(':').map(Number))
      await p.evaluate(({ key, ms, jumps }) => {
        const C = { Space: [' ', 32], ArrowLeft: ['ArrowLeft', 37], ArrowRight: ['ArrowRight', 39], ArrowUp: ['ArrowUp', 38], ArrowDown: ['ArrowDown', 40] }
        const send = (type, k) => { const el = document.activeElement ?? document.body; el.dispatchEvent(new KeyboardEvent(type, { key: C[k][0], code: k, keyCode: C[k][1], which: C[k][1], bubbles: true, cancelable: true })) }
        window.__finger = new Promise(done => {
          const h = e => {
            if (e.code !== key) return
            window.removeEventListener('keydown', h, true)
            const t0 = performance.now(), plan = [[ms, 'keyup', key], ...jumps.flatMap(([x, l]) => [[x, 'keydown', 'Space'], [x + l, 'keyup', 'Space']])].sort((x, y) => x[0] - y[0])
            const step = () => { const t = performance.now() - t0; while (plan.length && t >= plan[0][0]) { const [, ty, k] = plan.shift(); send(ty, k) } if (plan.length) requestAnimationFrame(step); else done(Math.round(performance.now() - t0)) }
            requestAnimationFrame(step)
          }
          window.addEventListener('keydown', h, true)
        })
      }, { key, ms, jumps })
      await p.keyboard.down(key)
      const took = await p.evaluate(() => window.__finger)
      await p.keyboard.up(key)
      res.push('walked ' + took)
    }
    else if (cmd === 'type') { for (const ch of rest) { await p.keyboard.type(ch); await wait(90 + Math.random() * 90) } }
    else if (cmd === 'click') { await p.mouse.move(+a[0], +a[1], { steps: 6 }); await wait(120); await p.mouse.down(); await wait(70); await p.mouse.up() }
    else if (cmd === 'move') await p.mouse.move(+a[0], +a[1], { steps: 8 })
    else if (cmd === 'wheel') await p.mouse.wheel(0, +a[0])
    else if (cmd === 'text') res.push('TEXT: ' + (await p.evaluate(() => document.body?.innerText ?? '')).replace(/\n{2,}/g, '\n').slice(0, +(a[0] ?? 3000)))
    else if (cmd === 'title') res.push(await p.title())
    else if (cmd === 'rec') await recStart(a[0])
    else if (cmd === 'stop') res.push(await recStop())
    // film mode: n steps of 1/60 s, a picture every k steps, short pause every 15 steps
    else if (cmd === 'tick') { // tick name n every
      const dir = `${HOME}/rec/${a[0]}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
      const n = +a[1], every = +(a[2] ?? 4)
      const off = +(a[3] ?? 0)
      for (let i = 0; i <= n; i += every) {
        await p.screenshot({ path: `${dir}/${String(i / every).padStart(4, '0')}_${(off + i / 60).toFixed(3)}.jpg`, type: 'jpeg', quality: 85, timeout: 60000 })
        if (i < n) await p.evaluate(async k => { for (let j = 0; j < k; j++) { window.tick(1 / 60); } }, every)
        if ((i / every) % 5 === 4) await wait(60)
      }
      res.push(`${n} ticks -> ${dir}`)
    }
    else if (cmd === 'ticks') { const n = +a[0]; for (let i = 0; i < n; i += 15) { await p.evaluate(k => { for (let j = 0; j < k; j++) window.tick(1 / 60) }, Math.min(15, n - i)); await wait(25) } }
    else if (cmd === 'js') res.push(JSON.stringify(await p.evaluate(rest))?.slice(0, 4000) ?? 'undefined')
    else if (cmd === 'jsf') res.push(JSON.stringify(await p.evaluate(fs.readFileSync(HOME + '/' + a[0], 'utf8')))?.slice(0, 12000) ?? 'undefined')
    else if (cmd === 'size') await p.setViewportSize({ width: +a[0], height: +a[1] })
    else if (cmd === 'close') { res.push('closing'); setTimeout(async () => { await ctx.close(); process.exit(0) }, 100) }
    else res.push('? ' + line)
  }
  return { run }
}
