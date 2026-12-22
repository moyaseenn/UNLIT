// Turns dist/index.html into one file that opens by double-click on any laptop.
// Every file in public/assets goes in as a gzipped, base64 script tag that
// src/platform/assets.ts knows how to read.
import { readFileSync, writeFileSync, readdirSync, statSync, rmSync, existsSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { join, relative } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const from = join(root, 'public/assets')
const walk = dir => readdirSync(dir).flatMap(f => {
  const p = join(dir, f)
  return statSync(p).isDirectory() ? walk(p) : [p]
})
// squeezing takes long and the files hardly ever change, so what's squeezed is kept by its content
const kept = join(root, 'node_modules/.cache/unlit-pack')
mkdirSync(kept, { recursive: true })
const squeeze = data => {
  const at = join(kept, createHash('sha1').update(data).digest('hex'))
  if (!existsSync(at)) writeFileSync(at, gzipSync(data, { level: 9 }).toString('base64'))
  return readFileSync(at, 'latin1')
}
let html = readFileSync(join(root, 'dist/index.html'), 'utf8')
const tags = walk(from).filter(p => !p.endsWith('.DS_Store')).map(p => {
  const name = relative(from, p)
  const body = squeeze(readFileSync(p))
  console.log(name.padEnd(34), (statSync(p).size / 1e6).toFixed(2) + ' MB ->', (body.length / 1e6).toFixed(2) + ' MB')
  return `<script type="unlit/asset" data-name="${name}">${body}</script>`
})
// The minute this file was made, by the clock where the players live. It tells an older file from a newer one (src/play/made.ts).
const made = new Date().toLocaleString('sv', { timeZone: 'America/Chicago' }).replace(/\D/g, '').slice(0, 12)
html = html.replace('<meta charset="utf-8" />', `$&\n    <meta name="made" content="${made}" />`)
if (!html.includes(`content="${made}"`)) throw new Error('There is no <meta charset="utf-8" /> in index.html to put the minute behind.')
// What's seen first comes first. The build puts the whole game into the head, and a browser runs all of that (15 MB) before it draws anything: for seconds there was only an empty blue window. So the picture with
// the lantern (index.html) stands ahead of it, and the game is only text at first. As soon as that picture has been drawn it's made into a script, or after a second and a half if nobody looks at the window
const cut = (from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a) + to.length; if (a < 0 || b < a) throw new Error(`There is no ${from} in dist/index.html any more.`); const piece = html.slice(a, b); html = html.slice(0, a) + html.slice(b); return piece }
const game = cut('<script type="module"', '</script>').replace(/^<script[^>]*>/, '<script type="unlit/game">'), looks = cut('<style rel="stylesheet"', '</style>')
const begin = `<script>{
  const text = document.querySelector('script[type="unlit/game"]'), go = () => { if (!text.isConnected) return; const s = document.createElement('script'); s.type = 'module'; s.textContent = text.textContent; text.remove(); document.body.append(s) }
  Promise.all([...document.querySelectorAll('#first img')].map(i => i.decode().catch(() => 0))).then(() => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(go)))); setTimeout(go, 1500)
}</script>`
const at = html.lastIndexOf('</body>'); if (!html.slice(0, at).includes('id="first"')) throw new Error('The picture with the lantern is missing in index.html.')
html = html.slice(0, at) + [looks, game, ...tags, begin].join('\n') + '\n' + html.slice(at)
writeFileSync(join(root, 'dist/UNLIT.html'), html)
rmSync(join(root, 'dist/index.html'))
console.log('\ndist/UNLIT.html', (html.length / 1e6).toFixed(1) + ' MB')
