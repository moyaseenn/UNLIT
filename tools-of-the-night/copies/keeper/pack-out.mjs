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
let html = readFileSync(join(root, '.cache/out/index.html'), 'utf8')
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
const at = html.lastIndexOf('</body>')
html = html.slice(0, at) + tags.join('\n') + '\n' + html.slice(at)
writeFileSync(join(root, '.cache/out/UNLIT.html'), html)
rmSync(join(root, '.cache/out/index.html'))
console.log('\ndist/UNLIT.html', (html.length / 1e6).toFixed(1) + ' MB')
