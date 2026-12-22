// do our two girls move exactly the same in two versions of the game? same.mjs <copy a> <copy b>: both get the same steps from one body, every bone is compared. STUB=1 node --import ./hook.mjs same.mjs …
const [a, b] = process.argv.slice(2), A = (await import(`${a}/src/world/life/player/player.ts`)).Player, Z = (await import(`${b}/src/world/life/player/player.ts`)).Player, { Body } = await import(`${b}/src/move/body.ts`)
const street = { id: 'street', x0: -50, x1: 60, y: 0, stone: true, lit: true }, hold = (k, s, e) => t => (t >= s && t < e ? { [k]: true } : {})
const roof = { id: 'roof', x0: -5, x1: 2, y: 3.5, lit: true }, high = { id: 'high', x0: 0.9, x1: 6, y: 3, lit: true, thick: 0.3 }
const S = { run: [[hold('right', 0.2, 1.8)], [], 0], left: [[hold('left', 0.2, 1.8)], [], 0], jump: [[hold('right', 0.2, 2.2), hold('jump', 0.9, 1.3)], [], 0], stand: [[hold('jump', 0.5, 1)], [], 0], edge: [[hold('right', 0.55, 1.6), hold('jump', 0.5, 1)], [high], 0], fall: [[hold('right', 0.2, 1.4)], [roof], 3.5] }
for (const who of ['match', 'drop']) for (const [name, [keys, ledges, y]] of Object.entries(S)) {
  const ground = { ledges: () => [street, ...ledges], ropes: () => [], lines: () => [], min: -40, max: 50 }, m = new Body(), k = [new A(null, who), new Z(null, who)]; m.put(0, y); let most = 0, when = 0, first = 0
  for (let i = 0; i < 150; i++) {
    const t = i / 60; m.move(1 / 60, Object.assign({ left: false, right: false, up: false, down: false, jump: false }, ...keys.map(f => f(t))), ground); const d = m.drawn(), q = m.on ? null : m.soon(0.2, ground), floor = m.on ? m.y : q.on ? q.y : undefined
    for (const p of k) { p.group.position.set(d.x, d.y, 0); p.update(1 / 60, t, { v: m.vx, vy: m.vy, air: !m.on, dir: m.face, raise: 0, yaw: 0, wind: 1.5, room: 9, floor, ground: m.on?.stone ? () => 0 : undefined }) }
    const [u, v] = k.map(p => p.body.bones); let far = 0; for (let j = 0; j < u.length; j++) for (let n = 0; n < 12; n++) far = Math.max(far, Math.abs(u[j][n] - v[j][n])); if (i < 6) first = Math.max(first, far); else if (far > most) { most = far; when = t }
  }
  console.log(who.padEnd(6), name.padEnd(6), 'biggest difference', most.toExponential(1), most > 1e-6 ? `at ${when.toFixed(2)} s` : '', '| first 0.1 s', first.toExponential(1))
}
