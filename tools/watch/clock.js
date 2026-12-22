/**
 * Runs inside the page before everything else. Until film.start() is called the page lives in real time, after that every
 * clock in it (timers, animation frames, CSS, Date, the game) only moves when film.tick() is called, by a sixtieth of a second.
 * So a slow machine makes the same smooth film as a fast one, and every sound can be written down with its exact picture.
 */
(() => {
  const real = { set: setTimeout.bind(window), clear: clearTimeout.bind(window), every: setInterval.bind(window), raf: requestAnimationFrame.bind(window), caf: cancelAnimationFrame.bind(window), now: performance.now.bind(performance), date: Date.now.bind(Date) }
  const MS = 1000 / 60, timers = new Map(), frames = new Map(), moving = new Map(), over = new WeakSet()
  let t = 0, t0 = 0, d0 = 0, id = 1e7
  const film = (window.film = { on: false, n: 0, start() { t0 = real.now(); d0 = real.date(); film.on = true }, async tick(times = 1) { for (let i = 0; i < times; i++) { one(); await new Promise(done => real.set(done, 0)) } } })
  window.setTimeout = (f, ms = 0, ...a) => { if (!film.on) return real.set(f, ms, ...a); timers.set(++id, { at: t + Math.max(0, +ms || 0), f, a }); return id }
  window.setInterval = (f, ms = 0, ...a) => { if (!film.on) return real.every(f, ms, ...a); const every = Math.max(1, +ms || 0); timers.set(++id, { at: t + every, every, f, a }); return id }
  window.clearTimeout = window.clearInterval = i => { if (!timers.delete(i)) real.clear(i) }
  window.requestAnimationFrame = f => { if (!film.on) return real.raf(f); frames.set(++id, f); return id }
  window.cancelAnimationFrame = i => { if (!frames.delete(i)) real.caf(i) }
  performance.now = () => (film.on ? t0 + t : real.now())
  Date.now = () => (film.on ? d0 + t : real.date())
  // Something that starts to move between two pictures (after an answer came back, say) waits for the next one too. Otherwise it runs on by the real clock and is over before anybody looks
  const born = Element.prototype.animate; Element.prototype.animate = function (...a) { const q = born.apply(this, a); if (film.on) { q.pause(); moving.set(q, { t: 0, end: Number(q.effect?.getComputedTiming().endTime ?? Infinity) }) } return q }
  // Nobody hears it in here anyway: the sounds are written down and played again outside (tests/audio/bench.ts).
  window.AudioContext = window.webkitAudioContext = undefined

  function one() {
    t += MS
    for (let guard = 0; guard < 500; guard++) {
      let first = null, key = 0; for (const [k, q] of timers) if (q.at <= t && (!first || q.at < first.at)) { first = q; key = k }
      if (!first) break
      if (first.every) first.at += first.every; else timers.delete(key)
      if (typeof first.f === 'function') first.f(...first.a)
    }
    const now = [...frames.values()]; frames.clear(); for (const f of now) f(t0 + t)
    window.tick?.(1 / 60)
    for (const a of document.getAnimations()) {
      if (over.has(a)) continue
      let q = moving.get(a)
      if (!q) { if (a.playState === 'paused') { over.add(a); continue } a.pause(); q = { t: 0, end: Number(a.effect?.getComputedTiming().endTime ?? Infinity) }; moving.set(a, q) } else q.t += MS * (a.playbackRate || 1)
      try { if (q.t >= q.end) { moving.delete(a); over.add(a); a.finish() } else a.currentTime = q.t } catch { over.add(a) }
    }
    film.n++
  }
})()
