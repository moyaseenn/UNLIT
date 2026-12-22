(() => {
  const u = window.game.world.ink.shared, was = {}
  window.vary = (name, make) => {
    for (const k in was) { delete u[k].value; u[k].value = was[k]; delete was[k] }
    if (!name) return 'as it is'
    const v = make(u[name].value); was[name] = u[name].value
    Object.defineProperty(u[name], 'value', { get: () => v, set() {}, configurable: true, enumerable: true }); return name
  }
  return 'ready'
})()
