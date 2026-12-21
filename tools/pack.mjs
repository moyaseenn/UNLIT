// Turns dist/index.html into one file that opens by double-click on any laptop.
// Every file in public/assets goes in as a gzipped, base64 script tag that
// src/platform/assets.ts knows how to read.
import { readFileSync, writeFileSync, readdirSync, statSync, rmSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join, relative } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const from = join(root, 'public/assets')
const walk = dir => readdirSync(dir).flatMap(f => {
  const p = join(dir, f)
  return statSync(p).isDirectory() ? walk(p) : [p]
})
let html = readFileSync(join(root, 'dist/index.html'), 'utf8')
const tags = walk(from).filter(p => !p.endsWith('.DS_Store')).map(p => {
  const name = relative(from, p)
  const body = gzipSync(readFileSync(p), { level: 9 }).toString('base64')
  console.log(name.padEnd(34), (statSync(p).size / 1e6).toFixed(2) + ' MB ->', (body.length / 1e6).toFixed(2) + ' MB')
  return `<script type="unlit/asset" data-name="${name}">${body}</script>`
})
const at = html.lastIndexOf('</body>')
html = html.slice(0, at) + tags.join('\n') + '\n' + html.slice(at)
writeFileSync(join(root, 'dist/UNLIT.html'), html)
rmSync(join(root, 'dist/index.html'))
console.log('\ndist/UNLIT.html', (html.length / 1e6).toFixed(1) + ' MB')
