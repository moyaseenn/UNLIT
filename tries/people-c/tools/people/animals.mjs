// Pictures and films of gull and cat from the bench page dev/animals.html.
//   node tools/people/animals.mjs plan.json     plan: { page: "where=plain&...", size: [w, h], shots: [{ out, js?, t?, view?: { eye, look, fov }, lit?, words? }], film?: { out, from, to, fps, ... } }
// js runs in the page before the picture (for trying a pose: "both.pose = ...").
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const plan = JSON.parse(readFileSync(process.argv[2], 'utf8')), [w, h] = plan.size ?? [1280, 720]
const browser = await chromium.launch({ args: ['--use-angle=metal'] }), page = await browser.newPage({ viewport: { width: w, height: h } })
page.on('pageerror', e => console.log('page error:', String(e).slice(0, 600))); page.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 900)) })
try {
  await page.goto('http://127.0.0.1:4172/dev/animals.html?hold&' + (plan.page ?? '')); await page.waitForFunction(() => window.ready, null, { timeout: 40000 })
  console.log(JSON.stringify(await page.evaluate(() => window.info())))
  const at = async s => {
    if (s.size) { await page.setViewportSize({ width: s.size[0], height: s.size[1] }) }
    return page.evaluate(s => { if (s.js) new Function(s.js)(); if (s.view) { if (s.view.eye) window.view.eye = s.view.eye; if (s.view.look) window.view.look = s.view.look; if (s.view.fov) { window.camera.fov = s.view.fov } } window.size(); window.draw(s.t ?? 0, s); return window.ink.gl.domElement.toDataURL('image/png').slice(22) }, s)
  }
  for (const s of plan.shots ?? []) writeFileSync(s.out, Buffer.from(await at(s), 'base64'))
  for (const f of plan.films ?? []) {
    const fps = f.fps ?? 30, n = Math.round((f.to - f.from) * fps), ff = spawn('/opt/homebrew/bin/ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'slow', '-movflags', '+faststart', f.out], { stdio: ['pipe', 'inherit', 'inherit'] })
    for (let i = 0; i < n; i++) { const png = Buffer.from(await at({ ...f, t: f.from + i / fps }), 'base64'); if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r)) }
    ff.stdin.end(); await new Promise(r => ff.on('close', r))
  }
} finally { await browser.close() }
