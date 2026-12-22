// The landing goes first: while a piece is on its way into the real game (.cache/turn/landing is there) every other test browser,
// type check and build of ours goes into the system's background class, and comes back out of it right after. No renice any more:
// with everything at nice 15 macOS only gave us 6 of 12 cores (Dec 22, 9:17 AM), packing took 169 s instead of 23.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
const back = new Set(), landing = new URL('./turn/landing', import.meta.url)
const policy = (how, pid) => { try { execFileSync('taskpolicy', [how, '-p', pid], { stdio: 'ignore' }) } catch {} }
const once = () => {
  const rows = execFileSync('ps', ['-Ao', 'pid=,ppid=,nice=,command='], { maxBuffer: 1 << 26 }).toString().split('\n').map(l => l.match(/^\s*(\d+)\s+(\d+)\s+(-?\d+)\s+(.*)$/)).filter(Boolean).map(m => ({ pid: +m[1], up: +m[2], nice: +m[3], cmd: m[4] }))
  const by = new Map(rows.map(r => [r.pid, r])), first = r => { for (let q = r, i = 0; q && i < 12; q = by.get(q.up), i++) if (/tools\/land\.mjs|tools\/opens\.mjs|tools\/release\.mjs|--port 4176/.test(q.cmd)) return true; return false }
  const ours = rows.filter(r => /chrome-headless-shell|ms-playwright|unlit-try|\/unlit\/|tools\/watch|\.cache\/\w+\.mjs|\/tsc |vitest/.test(r.cmd) && !/polite\.mjs|Claude/.test(r.cmd) && !first(r))
  const now = existsSync(landing)
  if (now) for (const r of ours) { if (!back.has(r.pid)) { policy('-b', String(r.pid)); back.add(r.pid) } }
  else { for (const pid of back) if (by.has(pid)) policy('-B', String(pid)); back.clear() }
}
process.on('SIGTERM', () => { for (const pid of back) policy('-B', String(pid)); process.exit() })
for (;;) { try { once() } catch {} await new Promise(r => setTimeout(r, 4000)) }
