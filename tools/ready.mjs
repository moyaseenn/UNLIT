// A piece in your own copy works and should go into the real game:
//   git merge main                                  (in your copy, then look once more)
//   node tools/ready.mjs <your name> "what it does, in one line"
// It waits in line, says whether the piece went in or came back out, and why. One piece at a
// time goes in (tools/land.mjs), and the real game is opened right after each one.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const real = join(homedir(), 'Developer/unlit'), live = join(homedir(), 'Developer/unlit-try/live')
const [who, ...rest] = process.argv.slice(2), what = rest.join(' ').trim()
if (!who || !what || !existsSync(join(live, who))) { console.error('node tools/ready.mjs <your name, like the folder in unlit-try/live> "what it does"'); process.exit(1) }
const git = (...a) => execFileSync('git', ['-C', join(live, who), ...a], { encoding: 'utf8' }).trim()
const open = git('status', '--porcelain', '--untracked-files=no')
if (open) { console.error('Commit first, this is still open in your copy:\n' + open); process.exit(1) }
if (git('rev-list', '--count', 'main..HEAD') === '0') { console.error('Nothing new in your copy: no commit that the real game does not have.'); process.exit(1) }
const line = join(real, '.cache/queue'); mkdirSync(line, { recursive: true })
const id = `${Date.now()}-${who}`, ticket = join(line, id + '.json'), answer = join(line, id + '.done')
writeFileSync(ticket, JSON.stringify({ id, who, what, commit: git('rev-parse', 'HEAD') }))
console.log('In line. This waits for the answer, up to nine minutes.')
for (let i = 0; i < 270; i++) {
  if (existsSync(answer)) { const a = readFileSync(answer, 'utf8'); console.log(a); process.exit(a.startsWith('IN') ? 0 : 1) }
  await new Promise(r => setTimeout(r, 2000))
}
console.log('Still in line. Go on with your next piece, the answer will be in ' + answer)
