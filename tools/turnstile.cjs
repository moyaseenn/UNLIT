// One line for everything heavy on this Mac: a few test browsers, and a few type checks, test runs and
// packings, run at the same time, and everybody else waits for their turn. Without it 17 helpers push the
// Mac into swap and nobody gets anything done. The landing (tools/land.mjs) never waits.
// Switched on and off with: node tools/turnstile.mjs on | off | show. Quiet for measuring: node tools/turnstile.mjs quiet <copy> <minutes>
const fs = require('node:fs'), path = require('node:path')
const home = path.join(__dirname, '../.cache/turn')
/** how many at the same time */
const ROOM = { browser: 5, heavy: 2 }
/** The numbers can change while programs wait: .cache/turn/room says them again, as "browser 5" and "heavy 2". */
const room = line => { try { return Number(new RegExp(`${line} (\\d+)`).exec(fs.readFileSync(path.join(home, 'room'), 'utf8'))[1]) } catch { return ROOM[line] } }
const alive = pid => { try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }
/** the landing works in these two folders, and it goes first */
const landing = () => /\/unlit-try\/live\/check$|\/Developer\/unlit$/.test(process.cwd())
const mine = new Map() // line → my ticket in it

/** Everybody in this line who's still alive, in order. A ticket is a file "<rank><time>-<process>": empty while its program waits, "in" once it's at work. */
function queue(line) {
  const at = path.join(home, line); fs.mkdirSync(at, { recursive: true })
  return fs.readdirSync(at).sort().filter(t => { if (alive(Number(t.split('-')[1]))) return true; fs.rmSync(path.join(at, t), { force: true }); return false })
}
const working = (line, t) => { try { return fs.statSync(path.join(home, line, t)).size > 0 } catch { return false } }
/** Whoever has been at work for more than ten minutes keeps going, but somebody else may start next to them. At most two are that much over. */
const LONG = 600e3, OVER = 2
const long = (line, t) => { try { return Date.now() - fs.statSync(path.join(home, line, t)).mtimeMs > LONG } catch { return false } }
/**
 * Who goes first (Mo, December 22: the lessons first, and houses 1 to 10 before everything else): whoever measures how
 * smooth it runs, then the beginners, then everybody else, and Deepwick at the end of the line.
 */
const rank = () => { const at = process.cwd(); return /\/live\/smooth(\/|$)/.test(at) ? 0 : /\/scratchpad\/drive\d(\/|$)/.test(at) ? 1 : /\/live\/(java|deep)-/.test(at) ? 3 : 2 }
/** The beginners' two browsers stay open while they think, and their clock stands still. They start at once and take nobody's place. */
const still = t => /^1\d{13}-|^9?0-/.test(t)
function ticket(line) { queue(line); const t = `${rank()}${Date.now()}-${process.pid}`; fs.writeFileSync(path.join(home, line, t), ''); mine.set(line, t); return t }
function leave(line) { const t = mine.get(line); if (t) { fs.rmSync(path.join(home, line, t), { force: true }); mine.delete(line) } }
/** How many are still in front of me before there's room. 0: my turn, and whoever is at work keeps the place even when somebody more important comes later. */
function before(line, t) {
  if (hush()) return 99
  const all = queue(line).filter(x => x === t || !still(x)), i = all.indexOf(t), at = all.filter(x => x !== t && working(line, x)), busy = at.length - Math.min(OVER, at.filter(x => long(line, x)).length), ahead = all.slice(0, Math.max(0, i)).filter(x => !working(line, x)).length
  const n = still(t) ? 0 : Math.max(0, busy + (urgent() ? 0 : ahead) - room(line) + 1)
  if (!n) fs.writeFileSync(path.join(home, line, t), 'in')
  return n
}
/** Something that stops everybody from playing gets fixed first: the file says a part of that copy's path, and it goes to the front of both lines. */
function urgent() { try { return process.cwd().includes(fs.readFileSync(path.join(home, 'first'), 'utf8').trim() || '?') } catch { return false } }
/** Quiet, please: for a few minutes only one of us starts anything, so that what's measured is true. The file says who and until when, never longer than five minutes. */
function hush() {
  const f = path.join(home, 'quiet')
  try { const [who, until] = fs.readFileSync(f, 'utf8').trim().split(' '); return Date.now() < Math.min(Number(until), fs.statSync(f).mtimeMs + 300e3) && !process.cwd().includes(`/live/${who}`) } catch { return false }
}
const tell = (line, n) => process.stderr.write(`In line for ${line === 'browser' ? 'a test browser' : 'a type check, test run or packing'}: ${n} before you. It starts by itself, please don't start it twice.\n`)
process.on('exit', () => { for (const l of [...mine.keys()]) leave(l) })

/** Waits right here, for programs that haven't started anything yet. */
exports.wait = line => {
  if (landing()) { while (hush()) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 400); return }
  if (mine.has(line)) return
  const t = ticket(line); let n = before(line, t); if (n) tell(line, n)
  while (n) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 400); n = before(line, t) }
}

/** Every browser a script opens waits for its turn. A script with several browsers has one place for all of them. */
exports.browsers = playwright => {
  for (const kind of [playwright.chromium, playwright.firefox, playwright.webkit]) for (const how of ['launch', 'launchPersistentContext']) {
    const open = kind[how].bind(kind)
    kind[how] = async (...a) => {
      if (landing()) { while (hush()) await new Promise(r => setTimeout(r, 400)); return open(...a) }
      if (!mine.has('browser')) { const t = ticket('browser'); let n = before('browser', t); if (n) tell('browser', n); while (n) { await new Promise(r => setTimeout(r, 400)); n = before('browser', t) } }
      try { const b = await open(...a); exports.open = (exports.open || 0) + 1; b.on(how === 'launch' ? 'disconnected' : 'close', () => { if (!--exports.open) leave('browser') }); return b } catch (e) { if (!exports.open) leave('browser'); throw e }
    }
  }
}
exports.busy = () => Object.keys(ROOM).reduce((n, l) => n + queue(l).filter(t => working(l, t)).length, 0)
exports.show = () => Object.keys(ROOM).map(l => { const all = queue(l), q = all.filter(t => !still(t)), n = q.filter(t => working(l, t)).length; return `${l}: ${n} of ${room(l)} at work, ${q.length - n} waiting${all.length > q.length ? `, and ${all.length - q.length} for the beginners` : ''}` }).join('\n')
