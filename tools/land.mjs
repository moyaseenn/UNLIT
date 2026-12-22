// Brings pieces into the real game, one at a time, and takes a piece right back out when the game
// doesn't open with it. Every version that opens is saved with a tag (git tag -l 'opens-*') and
// packed into dist/UNLIT.html, the one file to double-click.
//   node tools/land.mjs            works through the line forever (.cache/queue, see tools/ready.mjs)
// Who goes first is decided by .cache/order.txt: one name per line, everybody else by time.
import { execFile, execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, copyFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const real = join(homedir(), 'Developer/unlit'), check = join(homedir(), 'Developer/unlit-try/live/check'), line = join(real, '.cache/queue')
const me = ['-c', 'user.name=moyaseenn', '-c', 'user.email=233395818+moyaseenn@users.noreply.github.com']
const run = (cmd, args, cwd = real, ms = 240000) => { try { return { ok: true, out: execFileSync(cmd, args, { cwd, encoding: 'utf8', timeout: ms, stdio: ['ignore', 'pipe', 'pipe'] }) } } catch (e) { return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}` || String(e.message) } } }
const start = (cmd, args, cwd, ms = 400000) => new Promise(r => execFile(cmd, args, { cwd, encoding: 'utf8', timeout: ms, maxBuffer: 1 << 26 }, (e, out, err) => r({ ok: !e, out: `${out ?? ''}${err ?? ''}` })))
const git = (cwd, ...a) => { const r = run('git', [...me, ...a], cwd); if (!r.ok) throw new Error(`git ${a[0]}: ${r.out.slice(0, 600)}`); return r.out.trim() }
const sleep = ms => new Promise(r => setTimeout(r, ms))
const clock = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
/** type errors, without the 32 old ones in the memory folder that nobody ships */
const types = async cwd => (await start('npx', ['tsc', '--noEmit'], cwd)).out.split('\n').filter(l => l.includes('error TS') && !/^(src\/memory\/doors|tools\/memory\/)/.test(l))

let took = ''
/** Opens the game and looks at it. A Mac that's too full for the check says nothing about the piece, so then it's looked at once more. */
const opens = (cwd, ...args) => { const go = () => run('node', ['tools/opens.mjs', ...args], cwd, 330000), r = go(); return !r.ok && /ETIMEDOUT|Timeout \d+ms/.test(r.out) ? go() : r }
/** The piece on top of main, in a copy of its own, looked at there first. Returns the new commit, or throws the reason. */
async function trial(t) {
  git(check, 'checkout', '-q', '-f', '--detach', 'main'); git(check, 'clean', '-fdq', '-e', 'node_modules', '-e', '.cache')
  const m = run('git', [...me, 'merge', '--no-ff', '-q', '-m', `${t.what}\n\nFrom ${t.who}'s copy, on its own, and the game opened with it.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`, t.commit], check)
  if (!m.ok) { const files = run('git', ['diff', '--name-only', '--diff-filter=U'], check).out.trim(); run('git', ['merge', '--abort'], check); throw new Error(`doesn't fit on what's in the game now. In your copy: git merge main, sort these out, try again:\n${files || m.out.slice(0, 500)}`) }
  // types and the one file at the same time. The one file, the way a player opens it: that's what has to work, and it needs no server
  const t1 = Date.now(), typing = types(check), b = await start('npm', ['run', '-s', 'build'], check), t2 = Date.now(), wrong = await typing
  if (wrong.length) throw new Error('new type errors:\n' + wrong.slice(0, 8).join('\n'))
  if (!b.ok) throw new Error('it can\'t be packed into one file:\n' + b.out.slice(-900))
  const t3 = Date.now(), r = opens(check, `file://${check}/dist/UNLIT.html`, join(real, '.cache/opens'))
  took = `pack ${Math.round((t2 - t1) / 1000)}, types ${Math.round((t3 - t1) / 1000)}, open ${Math.round((Date.now() - t3) / 1000)}`
  if (!r.ok) throw new Error('the game doesn\'t open with it:\n' + r.out.slice(0, 1200))
  return git(check, 'rev-parse', 'HEAD')
}

async function land(t) {
  if (git(real, 'status', '--porcelain', '--', 'docs', 'tools')) { git(real, 'add', 'docs', 'tools'); git(real, 'commit', '-q', '-m', 'The notes', '--', 'docs', 'tools') }
  const code = ['--', '.', ':!docs', ':!tools'], stray = git(real, 'status', '--porcelain', '--untracked-files=no', ...code) // notes may be written at any second, they're never put aside
  if (stray) { const f = join(real, `.cache/stray-${Date.now()}.patch`); writeFileSync(f, run('git', ['diff', 'HEAD', ...code], real).out); git(real, 'checkout', '-q', 'HEAD', ...code); console.log(`careful: somebody edited in the real folder, put aside in ${f}: ${stray.replace(/\n/g, ' ')}`) }
  const before = git(real, 'rev-parse', 'HEAD'), next = await trial(t)
  git(real, 'merge', '-q', '--no-edit', next) // straight on, unless somebody wrote in the notes meanwhile
  if (/public\/|src\/content\//.test(git(real, 'diff', '--name-only', before, next))) run('sh', ['.cache/serve.sh']) // new pictures and lessons are only seen by a fresh server
  await sleep(2500)
  const r = opens(real, 'http://127.0.0.1:4176', '.cache/opens/real', '--short')
  if (!r.ok) { const team = join(real, 'docs/TEAM.md'), notes = readFileSync(team, 'utf8'); git(real, 'reset', '-q', '--hard', before); writeFileSync(team, notes); run('sh', ['.cache/serve.sh']); throw new Error('the real game didn\'t open with it, so it came right back out:\n' + r.out.slice(0, 1200)) }
  mkdirSync(join(real, 'dist'), { recursive: true }); copyFileSync(join(check, 'dist/UNLIT.html'), join(real, 'dist/new.html')); renameSync(join(real, 'dist/new.html'), join(real, 'dist/UNLIT.html'))
  run('git', ['tag', '-f', `opens-${new Date().toTimeString().slice(0, 5).replace(':', '')}`], real)
}

/** Somebody measures how smooth it runs right now (tools/turnstile.mjs quiet): the next piece waits until they're done, five minutes at most. */
const quiet = () => { try { const f = join(real, '.cache/turn/quiet'); return Date.now() < Math.min(Number(readFileSync(f, 'utf8').trim().split(' ')[1]), statSync(f).mtimeMs + 300e3) } catch { return false } }
for (;;) {
  const order = existsSync(join(real, '.cache/order.txt')) ? readFileSync(join(real, '.cache/order.txt'), 'utf8').split('\n').map(x => x.trim()).filter(Boolean) : []
  const rank = w => { const i = order.indexOf(w); return i < 0 ? 99 : i }
  const list = readdirSync(line).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(join(line, f), 'utf8'))).sort((a, b) => rank(a.who) - rank(b.who) || (a.id < b.id ? -1 : 1))
  const t = list[0]
  if (!t || quiet()) { await sleep(2000); continue }
  writeFileSync(join(real, '.cache/turn/landing'), t.who)
  const t0 = Date.now(); let said
  try { await land(t); said = `IN  ${t.who}: ${t.what}` } catch (e) { said = `OUT ${t.who}: ${t.what}\n${e.message}` }
  rmSync(join(real, '.cache/turn/landing'), { force: true })
  renameSync(join(line, t.id + '.json'), join(line, t.id + '.past')); writeFileSync(join(line, t.id + '.done'), said)
  appendFileSync(join(real, 'docs/TEAM.md'), `- ${clock()} **Real game** ${said.startsWith('IN') ? 'done' : 'careful'}: ${said.replace(/\s+/g, ' ').slice(0, 400)}\n`)
  console.log(`${clock()} ${said.replace(/\n/g, ' ').slice(0, 500)} (${Math.round((Date.now() - t0) / 1000)} s: ${took})`)
}
