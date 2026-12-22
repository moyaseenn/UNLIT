#!/usr/bin/env node
// One practice house, many hands. Everybody works in their own copy (<your worktree>/house) and meets on the table (unlit-try/table/house).
//   node ~/Developer/unlit-try/table/sync.mjs pull                    the newest of everybody else, my own changes stay
//   node ~/Developer/unlit-try/table/sync.mjs push "what is better"   pull, type check, then my changes go on the table
//   node ~/Developer/unlit-try/table/sync.mjs log                     the last pushes
// If two people changed the same file it is merged line by line. If that fails nothing is lost: yours stays, theirs lies next to it as <file>.theirs.
import { execFileSync, spawnSync } from 'node:child_process'
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmdirSync, statSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const TRY = join(homedir(), 'Developer/unlit-try'), TABLE = join(TRY, 'table/house'), LOG = join(TRY, 'table/log.txt'), LOCK = join(TRY, 'table/.lock')
const PORTS = { 'people-a': 4170, 'people-b': 4171, 'people-c': 4172, 'art-a': 4173, 'art-b': 4174, street: 4182, attached: 4185, garden: 4186, engine: 4187, tower: 4188 }
const [cmd = 'pull', ...rest] = process.argv.slice(2), what = rest.join(' ')
if (cmd === 'log') { console.log(existsSync(LOG) ? readFileSync(LOG, 'utf8').trim().split('\n').slice(-25).join('\n') : 'nothing yet'); process.exit(0) }
const me = process.cwd().startsWith(TRY + '/') ? process.cwd().slice(TRY.length + 1).split('/')[0] : ''
if (!PORTS[me]) { console.error('Run this from inside your own worktree, for example ~/Developer/unlit-try/art-a'); process.exit(1) }
const HOME = join(TRY, me, 'house'), BASE = join(HOME, '.base')
for (const d of [HOME, BASE, join(HOME, 'src'), join(HOME, 'sheets')]) mkdirSync(d, { recursive: true })
/** everything that is shared: code, the page, the tools, the soft light. The painted sheets are not, everybody paints them from the code. */
const shared = root => { const out = []; for (const d of ['', 'src', 'tools', 'data']) { const p = join(root, d); if (!existsSync(p)) continue; for (const f of readdirSync(p)) { if (f.startsWith('.') || f.endsWith('.theirs')) continue; if (statSync(join(p, f)).isFile()) out.push(d ? d + '/' + f : f) } } for (const f of ['sheets/soft.png', 'sheets/soft.json']) if (existsSync(join(root, f))) out.push(f); return out }
const read = f => existsSync(f) ? readFileSync(f) : null, same = (a, b) => a && b ? a.equals(b) : a === b, put = (f, b) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, b) }, text = f => /\.(ts|mjs|json|html|md|py|txt)$/.test(f)
const now = () => new Date().toLocaleString('sv').replace(' ', '_').replace(/:/g, '')

for (let i = 0; ; i++) { try { mkdirSync(LOCK); break } catch { if (existsSync(LOCK) && Date.now() - statSync(LOCK).mtimeMs > 120000) { try { rmdirSync(LOCK) } catch { /* somebody else did */ } } else if (i > 400) { console.error('The table is busy for too long.'); process.exit(1) } else execFileSync('sleep', ['0.3']) } }
let bad = 0, code = 0
try {
  let took = 0, merged = 0
  for (const f of shared(TABLE)) {
    const t = read(join(TABLE, f)), m = read(join(HOME, f)), b = read(join(BASE, f))
    if (same(t, m)) { if (!same(b, t)) put(join(BASE, f), t); continue }
    if (!m || same(m, b)) { put(join(HOME, f), t); put(join(BASE, f), t); took++; continue }
    if (same(t, b)) continue // only I changed it
    if (!text(f) || !b) { if (f.startsWith('sheets/')) { put(join(HOME, f), t); put(join(BASE, f), t); took++; continue } put(join(HOME, f + '.theirs'), t); console.log('BOTH CHANGED, look yourself:', f, '(theirs is in ' + f + '.theirs)'); bad++; continue }
    const r = spawnSync('git', ['merge-file', '-p', join(HOME, f), join(BASE, f), join(TABLE, f)], { maxBuffer: 1 << 28 })
    if (r.status === 0) { put(join(HOME, f), r.stdout); put(join(BASE, f), t); merged++; console.log('merged', f) }
    else { put(join(HOME, f + '.theirs'), t); console.log('BOTH CHANGED THE SAME LINES:', f, '— yours stays, theirs is in ' + f + '.theirs. Put them together by hand, then copy ' + f + '.theirs over .base/' + f + ' and push again.'); bad++ }
  }
  put(join(HOME, '.me.json'), JSON.stringify({ name: me, port: PORTS[me] }))
  console.log(`pulled: ${took} new, ${merged} merged${bad ? ', ' + bad + ' to look at' : ''}`)
  if (cmd === 'push') {
    if (!what) { console.error('Say what is better: push "..."'); code = 1 }
    else if (bad) { console.error('Not pushed, first look at the files above.'); code = 1 }
    else {
      const t = spawnSync('npx', ['tsc', '--noEmit', '-p', 'house/tsconfig.json'], { cwd: join(TRY, me), encoding: 'utf8' })
      if (t.status) { console.error((t.stdout + t.stderr).split('\n').slice(0, 25).join('\n')); console.error('Not pushed: it does not type-check.'); code = 1 }
      else {
        const mine = shared(HOME).filter(f => !same(read(join(HOME, f)), read(join(TABLE, f)))), at = now()
        for (const f of mine) { if (existsSync(join(TABLE, f)) && text(f)) { const h = join(TRY, 'table/before', `${at}_${me}_${f.replace(/\//g, '-')}`); copyFileSync(join(TABLE, f), h) } put(join(TABLE, f), read(join(HOME, f))); put(join(BASE, f), read(join(HOME, f))) }
        appendFileSync(LOG, `${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}  ${me}: ${what}  [${mine.join(', ') || 'nothing changed'}]\n`); console.log('pushed', mine.length, 'files:', mine.join(', '))
      }
    }
  }
} finally { try { rmdirSync(LOCK) } catch { /* gone */ } }
void tmpdir
process.exit(code || (bad ? 2 : 0))
