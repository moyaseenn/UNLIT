// One line for everything heavy on this Mac: a few test browsers, and a few type checks, test runs and
// packings, run at the same time, and everybody else waits for their turn. Without it 17 helpers push the
// Mac into swap and nobody gets anything done. The landing (tools/land.mjs) never waits.
// Switched on and off with: node tools/turnstile.mjs on | off | show
const fs = require('node:fs'), path = require('node:path')
const home = path.join(__dirname, '../.cache/turn')
/** how many at the same time */
const ROOM = { browser: 5, heavy: 2 }
const alive = pid => { try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }
/** the landing works in these two folders, and it goes first */
const landing = () => /\/unlit-try\/live\/check$|\/Developer\/unlit$/.test(process.cwd())
const mine = new Map() // line → my ticket in it

/** Everybody in this line who's still alive, the longest waiting first. A ticket is an empty file "<time>-<process>". */
function queue(line) {
  const at = path.join(home, line); fs.mkdirSync(at, { recursive: true })
  return fs.readdirSync(at).sort().filter(t => { if (alive(Number(t.split('-')[1]))) return true; fs.rmSync(path.join(at, t), { force: true }); return false })
}
/** The beginners who play the lessons go to the front of the line: the lessons come first (Mo, December 22). */
const lessons = () => /\/scratchpad\/drive\d*(\/|$)/.test(process.cwd())
function ticket(line) { queue(line); const t = `${lessons() ? 0 : Date.now()}-${process.pid}`; fs.writeFileSync(path.join(home, line, t), ''); mine.set(line, t); return t }
function leave(line) { const t = mine.get(line); if (t) { fs.rmSync(path.join(home, line, t), { force: true }); mine.delete(line) } }
/** how many are still in front of me before there's room */
const before = (line, t) => { const i = queue(line).indexOf(t); return i < 0 ? 0 : Math.max(0, i - ROOM[line] + 1) }
const tell = (line, n) => process.stderr.write(`In line for ${line === 'browser' ? 'a test browser' : 'a type check, test run or packing'}: ${n} before you. It starts by itself, please don't start it twice.\n`)
process.on('exit', () => { for (const l of [...mine.keys()]) leave(l) })

/** Waits right here, for programs that haven't started anything yet. */
exports.wait = line => {
  if (landing() || mine.has(line)) return
  const t = ticket(line); let n = before(line, t); if (n) tell(line, n)
  while (n) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 400); n = before(line, t) }
}

/** Every browser a script opens waits for its turn. A script with several browsers has one place for all of them. */
exports.browsers = playwright => {
  for (const kind of [playwright.chromium, playwright.firefox, playwright.webkit]) for (const how of ['launch', 'launchPersistentContext']) {
    const open = kind[how].bind(kind)
    kind[how] = async (...a) => {
      if (landing()) return open(...a)
      if (!mine.has('browser')) { const t = ticket('browser'); let n = before('browser', t); if (n) tell('browser', n); while (n) { await new Promise(r => setTimeout(r, 400)); n = before('browser', t) } }
      try { const b = await open(...a); exports.open = (exports.open || 0) + 1; b.on(how === 'launch' ? 'disconnected' : 'close', () => { if (!--exports.open) leave('browser') }); return b } catch (e) { if (!exports.open) leave('browser'); throw e }
    }
  }
}
exports.show = () => Object.keys(ROOM).map(l => { const q = queue(l); return `${l}: ${Math.min(q.length, ROOM[l])} of ${ROOM[l]} at work, ${Math.max(0, q.length - ROOM[l])} waiting` }).join('\n')
