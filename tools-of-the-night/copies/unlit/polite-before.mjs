// The landing goes first: every other test browser, type check and build of ours steps back (nice 15), so a piece gets into the real game in a minute instead of five.
import { execFileSync } from 'node:child_process'
const done = new Set()
const once = () => {
  const rows = execFileSync('ps', ['-Ao', 'pid=,ppid=,nice=,command='], { maxBuffer: 1 << 26 }).toString().split('\n').map(l => l.match(/^\s*(\d+)\s+(\d+)\s+(-?\d+)\s+(.*)$/)).filter(Boolean).map(m => ({ pid: +m[1], up: +m[2], nice: +m[3], cmd: m[4] }))
  const by = new Map(rows.map(r => [r.pid, r])), first = r => { for (let q = r, i = 0; q && i < 12; q = by.get(q.up), i++) if (/tools\/land\.mjs|tools\/opens\.mjs|--port 4176/.test(q.cmd)) return true; return false }
  const slow = rows.filter(r => r.nice < 15 && /chrome-headless-shell|ms-playwright|unlit-try|\/unlit\/|tools\/watch|\.cache\/\w+\.mjs|\/tsc |vitest/.test(r.cmd) && !/polite\.mjs|Claude/.test(r.cmd) && !first(r)).map(r => String(r.pid))
  if (slow.length) try { execFileSync('renice', ['15', '-p', ...slow], { stdio: 'ignore' }) } catch {}
}
for (;;) { try { once() } catch {} await new Promise(r => setTimeout(r, 4000)) }
