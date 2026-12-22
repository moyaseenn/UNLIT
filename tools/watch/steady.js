/**
 * Does anything on the coding screen get smaller while somebody works there? Put into the page while the houses are played: node tools/watch/houses.mjs <folder> --with tools/watch/steady.js --calm
 * On every floor it watches how big the letters are on the lanterns and under the sign, and says when they change or when nobody could read them. What it saw goes to <house>-heard.json.
 */
(() => {
  const READ = 12.5, done = []
  let need = null, floor = 0, lamp = [], small = [], wide = 0, names = ''
  const round = n => Math.round(n * 10) / 10
  /** what was wrong on this floor so far */
  const said = () => {
    const what = [], [a, b, c, d] = [Math.max(...lamp), Math.min(...lamp), Math.max(...small), Math.min(...small)]
    if (lamp.length && b < a * 0.97) what.push(`the letters of the lanterns go from ${round(a)} to ${round(b)}`)
    else if (lamp.length && b < READ) what.push(`letters of ${round(b)} on the lanterns`)
    if (small.length && d < c * 0.97) what.push(`the letters under the sign go from ${round(c)} to ${round(d)}`)
    return what.length ? [`light ${floor}: ${what.join(', ')}. The lanterns get ${round(wide)} letters wide, planned were ${round(need?.lamps ?? 0)}: ${names}`] : []
  }
  Object.defineProperty(window, 'heard', { get: () => [...done, ...said()] })
  const look = () => {
    requestAnimationFrame(look)
    const w = window.game?.world, st = window.game?.stage
    if (!st?.wire?.rooms || st.big) return
    if (st.need !== need) { if (need) done.push(...said()); need = st.need; floor++; lamp = []; small = []; wide = 0; names = '' }
    const room = st.wire.rooms.at(-1), lamps = room?.lamps ?? []
    if (lamps.length) {
      lamp.push(parseFloat(lamps[0].el.style.fontSize))
      const all = lamps.reduce((n, l) => n + l.d.w / 10 + 1.1, 0) + (room.call ? Math.min(30, room.call.length) * 0.6 + 3 : 0)
      if (all > wide) { wide = all; names = `${room.call ?? ''} ${lamps.map(l => l.names.join('=')).join(', ')}` }
    }
    if (w.easel) for (const all of w.answers.values()) for (const a of all) if (a?.peg && a.places.size) small.push(a.scale / w.easel.m)
  }
  look()
})()
