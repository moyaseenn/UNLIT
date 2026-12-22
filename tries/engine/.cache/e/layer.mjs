import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 800, height: 450 } })
await p.goto('http://127.0.0.1:4187/dev/paint.html?hold&what=plank'); await p.waitForFunction(() => window.ready)
const d = await p.evaluate(() => { const r = ink.gl, gl = r.getContext(), t = r.properties.get(ink.shared.tPaint.value).__webglTexture, f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, 17); const a = new Uint8Array(1024 * 256 * 4); gl.readPixels(0, 0, 1024, 256, gl.RGBA, gl.UNSIGNED_BYTE, a); return [gl.checkFramebufferStatus(gl.FRAMEBUFFER), Array.from(a)] })
console.log(d[0]); writeFileSync('.cache/e/layer17.bin', Uint8Array.from(d[1])); await b.close()
