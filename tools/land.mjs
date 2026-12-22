// Brings pieces into the real game, one at a time, and takes a piece right back out when the game
// doesn't open with it. Every version that opens is saved with a tag: git tag -l 'opens-*'.
//   node tools/land.mjs            works through the line forever (.cache/queue, see tools/ready.mjs)
// Who goes first is decided by .cache/order.txt: one name per line, everybody else by time.
import { execFileSync, spawn } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, copyFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const real = join(homedir(), 'Developer/unlit'), check = join(homedir(), 'Developer/unlit-try/live/check'), line = join(real, '.cache/queue')
const me = ['-c', 'user.name=moyaseenn', '-c', 'user.email=233395818+moyaseenn@users.noreply.github.com']
const run = (cmd, args, cwd = real, ms = 240000) => { try { return { ok: true, out: execFileSync(cmd, args, { cwd, encoding: 'utf8', timeout: ms, stdio: ['ignore', 'pipe', 'pipe'] }) } } catch (e) { return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}` || String(e.message) } } }
const git = (cwd, ...a) => { const r = run('git', [...me, ...a], cwd); if (!r.ok) throw new Error(`git ${a[0]}: ${r.out.slice(0, 600)}`); return r.out.trim() }
const sleep = ms => new Promise(r => setTimeout(r, ms))
const clock = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
/** type errors, without the 32 old ones in the memory folder that nobody ships */
const types = cwd => run('npx', ['tsc', '--noEmit'], cwd).out.split('\n').filter(l => l.includes('error TS') && !/^(src\/memory\/doors|tools\/memory\/)/.test(l))

/** The piece on top of main, in a copy of its own, looked at there first. Returns the new commit, or throws the reason. */
async function trial(t) {
  git(check, 'checkout', '-q', '-f', '--detach', 'main'); git(check, 'clean', '-fdq', '-e', 'node_modules', '-e', '.cache')
  const m = run('git', [...me, 'merge', '--no-ff', '-q', '-m', `${t.what}\n\nFrom ${t.who}'s copy, on its own, and the game opened with it.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`, t.commit], check)
  if (!m.ok) { const files = run('git', ['diff', '--name-only', '--diff-filter=U'], check).out.trim(); run('git', ['merge', '--abort'], check); throw new Error(`doesn't fit on what's in the game now. In your copy: git merge main, sort these out, try again:\n${files || m.out.slice(0, 500)}`) }
  const wrong = types(check); if (wrong.length) throw new Error('new type errors:\n' + wrong.slice(0, 8).join('\n'))
  const s = spawn('npx', ['vite', '--port', '4179', '--strictPort', '--host', '127.0.0.1'], { cwd: check, stdio: 'ignore', detached: true })
  try {
    for (let i = 0; i < 60; i++) { if (run('curl', ['-s', '-o', '/dev/null', '-m', '2', 'http://127.0.0.1:4179/']).ok) break; await sleep(300) }
    let r = run('node', ['tools/opens.mjs', 'http://127.0.0.1:4179', join(real, '.cache/opens')], check)
    if (!r.ok) r = run('node', ['tools/opens.mjs', 'http://127.0.0.1:4179', join(real, '.cache/opens')], check) // a slow moment counts once
    if (!r.ok) throw new Error('the game doesn\'t open with it:\n' + r.out.slice(0, 1200))
  } finally { try { process.kill(-s.pid) } catch { /* gone already */ } }
  return git(check, 'rev-parse', 'HEAD')
}

async function land(t) {
  if (git(real, 'status', '--porcelain', '--untracked-files=no', '--', 'docs')) { git(real, 'add', 'docs'); git(real, 'commit', '-q', '-m', 'The notes', '--', 'docs') }
  const stray = git(real, 'status', '--porcelain', '--untracked-files=no')
  if (stray) { const f = join(real, `.cache/stray-${Date.now()}.patch`); writeFileSync(f, run('git', ['diff', 'HEAD'], real).out); git(real, 'checkout', '-q', 'HEAD', '--', '.'); console.log(`careful: somebody edited in the real folder, put aside in ${f}: ${stray.replace(/\n/g, ' ')}`) }
  const before = git(real, 'rev-parse', 'HEAD'), next = await trial(t)
  git(real, 'merge', '--ff-only', '-q', next)
  if (git(real, 'diff', '--name-only', before, next).includes('public/')) run('sh', ['.cache/serve.sh'])
  await sleep(2500)
  const r = run('node', ['tools/opens.mjs', 'http://127.0.0.1:4176', '.cache/opens/real', '--short'], real)
  if (!r.ok) { git(real, 'reset', '-q', '--hard', before); run('sh', ['.cache/serve.sh']); throw new Error('the real game didn\'t open with it, so it came right back out:\n' + r.out.slice(0, 1200)) }
  run('git', ['tag', '-f', `opens-${new Date().toTimeString().slice(0, 5).replace(':', '')}`], real)
}

/** The one file to double-click, always from the last version that opened. */
function pack() {
  git(check, 'checkout', '-q', '-f', '--detach', 'main')
  const r = run('npm', ['run', '-s', 'build'], check); if (!r.ok) return console.log('careful: packing failed: ' + r.out.slice(-400).replace(/\n/g, ' '))
  mkdirSync(join(real, 'dist'), { recursive: true }); copyFileSync(join(check, 'dist/UNLIT.html'), join(real, 'dist/new.html')); renameSync(join(real, 'dist/new.html'), join(real, 'dist/UNLIT.html'))
  console.log(`${clock()} packed: dist/UNLIT.html`)
}

let unpacked = !existsSync(join(real, 'dist/UNLIT.html'))
for (;;) {
  const order = existsSync(join(real, '.cache/order.txt')) ? readFileSync(join(real, '.cache/order.txt'), 'utf8').split('\n').map(x => x.trim()).filter(Boolean) : []
  const rank = w => { const i = order.indexOf(w); return i < 0 ? 99 : i }
  const list = readdirSync(line).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(join(line, f), 'utf8'))).sort((a, b) => rank(a.who) - rank(b.who) || (a.id < b.id ? -1 : 1))
  const t = list[0]
  if (!t) { if (unpacked) { unpacked = false; pack() } await sleep(2000); continue }
  const t0 = Date.now(); let said
  try { await land(t); said = `IN  ${t.who}: ${t.what}`; unpacked = true } catch (e) { said = `OUT ${t.who}: ${t.what}\n${e.message}` }
  renameSync(join(line, t.id + '.json'), join(line, t.id + '.past')); writeFileSync(join(line, t.id + '.done'), said)
  appendFileSync(join(real, 'docs/TEAM.md'), `- ${clock()} **Real game** ${said.startsWith('IN') ? 'done' : 'careful'}: ${said.replace(/\s+/g, ' ').slice(0, 400)}\n`)
  console.log(`${clock()} ${said.replace(/\n/g, ' ').slice(0, 500)} (${Math.round((Date.now() - t0) / 1000)} s)`)
}
