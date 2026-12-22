// the numbers of the things and their depth, as a coloured picture: node ids.mjs out.png "<query>" w h x0 y0 x1 y1 (in dots from the top left) scale
import { chromium } from 'playwright'; import { writeFileSync } from 'node:fs'
const [out, q, w, h, x0, y0, x1, y1, k = 6] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => console.log(String(e).slice(0, 300)))
await p.goto('http://127.0.0.1:4187/dev/paint.html?hold&dpr=1&' + q); await p.waitForFunction(() => window.ready); await p.waitForTimeout(400)
const url = await p.evaluate(([x0, y0, x1, y1, k]) => {
  const { ink } = window, rt = ink.rt, s = rt.width / innerWidth, W = Math.round((x1 - x0) * s), H = Math.round((y1 - y0) * s), buf = new Uint8Array(W * H * 4), col = new Uint8Array(W * H * 4); window.draw(0)
  ink.gl.readRenderTargetPixels(rt, Math.round(x0 * s), rt.height - Math.round(y1 * s), W, H, buf, undefined, 1); ink.gl.readRenderTargetPixels(rt, Math.round(x0 * s), rt.height - Math.round(y1 * s), W, H, col, undefined, 0)
  const c = document.createElement('canvas'); c.width = W * k * 2 + 6; c.height = H * k; const g = c.getContext('2d'), seen = {}
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4, id = buf[i + 2]; seen[id] = (seen[id] ?? 0) + 1; g.fillStyle = `hsl(${(id * 47) % 360} 80% ${35 + (id * 13) % 40}%)`; g.fillRect(x * k, y * k, k, k); g.fillStyle = `rgb(${col[i]},${col[i + 1]},${col[i + 2]})`; g.fillRect(W * k + 6 + x * k, y * k, k, k) }
  return [c.toDataURL('image/png'), seen]
}, [+x0, +y0, +x1, +y1, +k])
writeFileSync(out, Buffer.from(url[0].slice(22), 'base64')); console.log(JSON.stringify(url[1])); await b.close()
