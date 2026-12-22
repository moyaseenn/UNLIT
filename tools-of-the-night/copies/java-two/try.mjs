// node .cache/try.mjs <file with java snippets separated by lines of ===>   runs each through loose() (or as members when it starts with //members)
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { loose } from '../src/stage/tongue.ts'
const src = readFileSync(process.argv[2], 'utf8').split(/^===.*\n/m).filter(s => s.trim())
const b = await chromium.launch()
const p = await b.newPage()
p.on('pageerror', e => console.log('page', e.message))
await p.goto('http://127.0.0.1:4186/dev/java-lab.html')
await p.waitForFunction(() => window.java, null, { timeout: 60000 })
for (const s of src) {
  const code = s.replace(/\n$/, '')
  const it = code.startsWith('//members') ? { mode: 'members', code } : loose('java', code)
  const call = /\/\/call (.*)/.exec(code)?.[1]
  const r = await p.evaluate(async ([m, c, k]) => await window.java.demo(m, c, k ? { call: k } : {}), [it.mode, it.code, call])
  console.log('-----', code.split('\n')[0].slice(0, 70))
  console.log(r.out.trimEnd())
  if (r.error) console.log('ERROR', r.error.kind, 'line', r.error.line, r.error.message)
  if (process.argv.includes('-t')) console.log(r.trace.map(e => e.k === 'line' ? `L${e.l}` : e.k === 'set' ? `${e.n}=${e.v.r}` : e.k === 'calc' ? `<${e.v.r}>` : e.k === 'call' ? `call ${e.fn}(${e.args.map(a=>a[0]+'='+a[1].r)})` : e.k === 'ret' ? `ret ${e.v.r}` : e.k === 'out' ? `out ${JSON.stringify(e.s)}` : e.k).join(' ').slice(0, 1200))
}
await b.close()
