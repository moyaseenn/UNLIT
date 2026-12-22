// many small pictures of the same or different people on one sheet, through the real game
// node .cache/cast.mjs out.png id:pose[:yaw],id:pose... [dist=5.4] [cell=300x400] [cols=4] [frames=100] [dark] [up=1.2] [aim=.85] [look] [gap=n: film frames of the first one] [x=0]
import { chromium } from 'playwright'
const [out, list, ...o] = process.argv.slice(2), opt = Object.fromEntries(o.map(s => { const i = s.indexOf('='); return i < 0 ? [s, true] : [s.slice(0, i), s.slice(i + 1)] }))
const [w, h] = (opt.cell ?? '300x400').split('x').map(Number), dist = +(opt.dist ?? 5.4), frames = +(opt.frames ?? 100), up = +(opt.up ?? 1.2), aim = +(opt.aim ?? 0.85), film = +(opt.gap ?? 0), n = +(opt.n ?? 8)
const people = list.split(',').map(s => { const [id, pose, yaw] = s.split(':'); return { id, pose, yaw: yaw === undefined ? 0.35 : +yaw } }), ids = [...new Set(people.map(p => p.id))]
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), shots = []
try {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  p.on('pageerror', e => console.log('page error:', e.message.slice(0, 600))); p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 700)) })
  await p.goto(`http://127.0.0.1:4171/dev/world.html?at=${opt.at ?? 'h0'}&near=1&hold&q=5&cs=-0.4&${opt.dark ? '' : 'lit=all&'}cast=${ids.map(i => i + ':idle').join(',')}&gap=0.001&ds=-1`)
  await p.waitForFunction(() => window.ready, null, { timeout: 120000 })
  await p.evaluate(({ k, silhouette }) => { world.kid.group.visible = false; world.spot.visible = false; window.cast = world.folk.slice(-k); for (const f of world.folk) f.mesh.visible = false; if (silhouette) window.only = true }, { k: ids.length, silhouette: !!opt.black })
  for (const q of people) {
    await p.evaluate(({ i, pose, yaw, dist, up, aim, look, side }) => {
      cast.forEach((f, j) => { f.home ??= f.at.y; f.at.y = f.home - (j === i ? 0 : 60) }); const f = cast[i], P = world.now; f.pose = pose; f.voice = pose === 'talk' ? 0.7 : 0; f.pace = pose === 'walk' ? 1.2 : 0
      const u = f.at.clone().setY(0), len = u.length(); u.divideScalar(len); const face = Math.atan2(u.x, u.z); f.yaw = face + yaw * 1 + Math.PI * (u.dot(P.eye.clone().setY(0)) < u.dot(f.at) ? 1 : 0)
      const toward = u.clone().multiplyScalar(P.eye.clone().setY(0).dot(u) < len ? -1 : 1), right = toward.clone().set(toward.z, 0, -toward.x)
      f.yaw = Math.atan2(toward.x, toward.z) + yaw
      const eye = f.at.clone().addScaledVector(toward, dist).addScaledVector(right, side).setY(f.at.y + up), at = f.at.clone().setY(f.at.y + aim)
      world.go({ k: 'pose', pose: { eye, look: at, fov: 35 } }, 0.001); f.look = look ? f.at.clone().addScaledVector(toward, 2).addScaledVector(right, look).setY(f.at.y + 0.9) : null
      window.tick = n => { for (let k = 0; k < n; k++) { world.update(1 / 60, keys); if (window.only) { world.scene.traverse(m => { if (m.isMesh || m.isPoints || m.isLine) m.visible = m === f.mesh }) } else for (const g of world.folk) g.mesh.visible = g === f } }
    }, { i: ids.indexOf(q.id), pose: q.pose, yaw: q.yaw, dist, up, aim, look: +(opt.look ?? 0), side: +(opt.x ?? 0) })
    await p.evaluate(n => tick(n), frames)
    if (opt.turn) await p.evaluate(({ i, by }) => { cast[i].yaw += by }, { i: ids.indexOf(q.id), by: +opt.turn }); if (opt.then) await p.evaluate(({ i, pose }) => { cast[i].pose = pose; cast[i].pace = pose === 'walk' ? 1.2 : 0 }, { i: ids.indexOf(q.id), pose: opt.then })
    for (let i = 0; i < (film ? n : 1); i++) { if (film) await p.evaluate(n => tick(n), film); shots.push([(await p.screenshot({ type: 'png' })).toString('base64'), film ? '' : `${q.id.replace('65-', '')} ${q.pose}`]) }
  }
  console.log(await p.evaluate(() => cast.map(f => `${f.mesh.geometry.drawRange.count / 3} tris`).join(', ')))
  const cols = +(opt.cols ?? Math.min(4, shots.length)); await p.setViewportSize({ width: cols * w, height: Math.ceil(shots.length / cols) * h })
  await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px)">${shots.map(([s, t]) => `<div style="position:relative;height:${h}px"><img width=${w} src="data:image/png;base64,${s}">${t ? `<b style="position:absolute;left:4px;top:2px;font:11px sans-serif;background:#fffb;padding:0 3px">${t}</b>` : ''}</div>`).join('')}</body>`)
  await p.screenshot({ path: out })
} finally { await b.close() }
