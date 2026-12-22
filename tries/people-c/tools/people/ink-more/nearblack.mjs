// How much of a person is darker than lightness 15, outline included, for every dial, large and at the true size of the street.
// node tools/people/ink-more/nearblack.mjs
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
const src = readFileSync(new URL('../ink-measure.mjs', import.meta.url), 'utf8'), lap = src.slice(src.indexOf('const lap = ') + 12, src.indexOf('\ntry {'))
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] }), p = await b.newPage()
const count = ({ way, dial, H, tall, shape, wall, warm }) => {
  const W = Math.round(H * .72); window.set([{ shape, way, dial, rect: [0, 0, W, H], tall, middle: .9, ...(wall ? { wall } : {}) }], W, H); window.still(false); Object.assign(window.swing, { size: .03, round: 1, from: .9, row: 0 }); if (!warm) Object.assign(window.swing, { row: 4, wide: 60 })
  const gl = window.gl.getContext(), px = new Uint8Array(W * H * 4), mask = new Uint8Array(W * H * 4), Y = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }, all = [], own = []; window.shared.uShow.value = 0; window.go(0)
  for (let f = 0; f < 32; f++) {
    window.shared.uShow.value = 0; window.step(1 / 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); window.shared.uShow.value = 1; window.step(0); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, mask); let body = 0, dark = 0, black = 0
    for (let i = 0; i < W * H; i++) { const r = mask[i * 4], g = mask[i * 4 + 1], bl = mask[i * 4 + 2], line = r > 200 && g < 60 && bl < 60, skin = bl > 200 && Math.abs(r - g) < 40; if (!line && !skin) continue; body++; if (r > 200 && skin) black++; if (.2126 * Y(px[i * 4]) + .7152 * Y(px[i * 4 + 1]) + .0722 * Y(px[i * 4 + 2]) < .01914) dark++ } // .01914 = lightness 15
    all.push(dark / body); own.push(black / body)
  }
  window.shared.uShow.value = 0; const m = a => a.reduce((x, y) => x + y, 0) / a.length; return { dark: m(all), least: Math.min(...all), most: Math.max(...all), own: m(own) }
}
try {
  await p.goto('http://127.0.0.1:4172/dev/ink.html'); await p.waitForFunction('window.ready', null, { timeout: 120000 }); const pc = x => (x * 100).toFixed(1).padStart(5) + ' %'
  for (const [name, H, tall, shape] of [['LARGE, 700 dots tall, lamp once round', 850, 2.02, 'man'], ['TRUE SIZE, 110 dots tall, lamp once round', 133, 2.02, 'light']]) { console.log('\n' + name + ': way dial | darker than L 15, outline included (least, most) | black inside the body')
    for (const [way, dials] of [[2, [-.1, 0, .1, .2]], [3, [0, .1, .2, .3, .4]]]) for (const dial of dials) { const r = await p.evaluate(count, { way, dial, H, tall, shape, warm: true }); console.log(' AB'[way - 1], String(dial).padStart(5), '|', pc(r.dark), pc(r.least), pc(r.most), '|', pc(r.own)) } }
  console.log('\nTRUE SIZE, NO LAMP, wall L 21'); for (const [way, dial] of [[2, 0], [3, 0], [3, .1], [3, .2]]) { const r = await p.evaluate(count, { way, dial, H: 133, tall: 2.02, shape: 'light', wall: '#272b68', warm: false }); console.log(' AB'[way - 1], String(dial).padStart(5), '|', pc(r.dark), pc(r.least), pc(r.most), '|', pc(r.own)) }
  const small = lap.replace("const W = 400, H = shape === 'ball' || shape === 'arm' ? 400 : 560;", 'const W = 92, H = 134;'); if (small === lap) throw new Error('size not found')
  console.log('\nTRUE SIZE, WALKING, COUNTED ON THE SKIN: way dial | black least most | pieces biggest | changes a dot | quick back a frame')
  for (const [way, dial] of [[1, 0], [2, 0], [2, .1], [3, 0], [3, .1], [3, .2]]) { const r = await p.evaluate(`(() => { window.shared.uDial.value = ${dial}; Object.assign(window.swing, { size: .03, round: 1, from: .9, row: 0 }); return (${small})({ shape: 'light', way: ${way}, still: 'skin', fps: 30 }) })()`); console.log(way, String(dial).padStart(5), '|', pc(r.black), pc(r.least), pc(r.most), '|', r.pieces.toFixed(1), pc(r.big), '|', r.flips.toFixed(2), '|', r.quick.toFixed(1)) }
} finally { await b.close() }
