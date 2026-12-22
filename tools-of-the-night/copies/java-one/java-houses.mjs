// Runs every program of the Cogwick houses through the game's own Java, in a headless browser.
//   node .cache/java-houses.mjs 67-division 67-decisions     (nothing named: every 67 house there is)
//   -v  also shows what every wrong program says, and on which night
// Needs the bench on 4185 (.cache/serve.sh). Right answers have to pass, wrong ones to fail, starters to fail,
// openers to work, scraps to run, and every lantern has to be explained and named in the order.
import { chromium } from 'playwright'
import { readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { loose } from '../src/stage/tongue.ts'
import { dialsOf, fill, settings } from '../src/stage/dials.ts'
import { roadsFrom } from '../src/stage/roads.ts'
import { givenNames, askedOf, namesOf } from '../src/stage/given.ts'

const root = new URL('..', import.meta.url).pathname
const dir = root + 'src/content/town/places/'
const args = process.argv.slice(2)
const loud = args.includes('-v')
const ids = args.filter(a => !a.startsWith('-'))
const all = ids.length ? ids : readdirSync(dir).filter(f => /^67-.*\.ts$/.test(f)).map(f => f.slice(0, -3))
let bad = 0, ran = 0
const no = (at, m) => { bad++; console.log(`  WRONG    ${at}: ${m}`) }
const hmm = (at, m) => console.log(`  look at  ${at}: ${m}`)

const b = await chromium.launch()
const TABS = 4
const tabs = await Promise.all(Array.from({ length: TABS }, async () => {
  const p = await b.newPage()
  p.on('pageerror', e => console.log('page', e.message))
  await p.goto('http://127.0.0.1:4185/dev/java-lab.html')
  await p.waitForFunction(() => window.java, null, { timeout: 60000 })
  return p
}))
const jobs = []
const later = (what, then) => jobs.push({ what, then })
const run = (task, code, then) => later({ run: [task, code] }, then)
const demo = (code, check, then) => { const it = loose('java', code); later({ demo: [it.mode, it.code, check ?? {}] }, then) }

const one = s => JSON.stringify(s ?? '').slice(0, 150)
function step(at, s, floor) {
  const job = s.task
  if (typeof job === 'string') return
  const { mode, checks, form, memberRule } = job
  const task = { id: at, mode, checks, form, memberRule }
  if (checks.length < 3) hmm(at, `only ${checks.length} nights`)
  if (s.ride) return hmm(at, 'a ride: not run here')
  job.answers.forEach((code, i) => {
    run(task, code, r => { if (!r.ok) { const c = r.checks.find(x => !x.ok); no(at, `answer ${i + 1} fails: ${r.error ? `${r.error.kind} line ${r.error.line}: ${r.error.message}` : r.rule ? r.rule.message : `night ${c.index + 1} says ${one(c.gotText)} and not ${one(c.wantText)}${c.error ? ` (${c.error.kind}: ${c.error.message})` : ''}`}`) } })
    const n = code.split('\n')
    if (n.length > 16) hmm(at, `answer ${i + 1} has ${n.length} lines`)
    const long = n.find(l => l.length > 58)
    if (long) hmm(at, `a line of ${long.length} letters: ${long}`)
  })
  for (const w of job.wrong ?? []) run(task, w.code, r => {
    if (r.ok) no(at, `the wrong program that "${w.slip}" passes`)
    else if (loud || r.error) { const c = r.checks.find(x => !x.ok); console.log(`  ${r.error ? 'stops   ' : 'slips   '} ${at}: "${w.slip}" -> ${r.error ? `${r.error.kind} line ${r.error.line}: ${r.error.message}` : `night ${c.index + 1}: ${one(c.gotText)} not ${one(c.wantText)}${c.error ? ` (${c.error.kind}: ${c.error.message})` : ''}`}`) }
  })
  if (job.starter?.trim()) run(task, job.starter, r => { if (r.ok) no(at, 'the program that is there already does the job') })
  if (job.frame) {
    const like = new RegExp(`^${job.frame.split(/«[^»]*»/).map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([^]*?)')}$`)
    if (!job.answers.some(a => like.test(a))) no(at, 'no answer fits into the frame')
  }
  for (const c of checks) if (c.want !== undefined) { const rows = String(c.want).split('\n'); if (rows.length > 9) no(at, `${rows.length} lines on the sign`); if (rows.some(l => l.length > 34)) no(at, `more than 34 letters on a line: ${rows.find(l => l.length > 34)}`) }
  const names = mode === 'java-file' ? [] : [...givenNames(checks[0], 'java').keys()]
  const asked = askedOf(checks[0]?.call, 'java')
  const theirs = asked ? namesOf(job.answers[0], asked.fn) : []
  if (mode === 'members' && asked && !theirs.length && asked.args?.length) hmm(at, `cannot read the names of ${asked.fn}`)
  for (const n of [...names, ...theirs]) { if (!s.given?.[n]) no(at, `the lantern ${n} is not explained in given`); if (!s.job.includes(n) && !(job.starter ?? '').includes(n) && !(job.frame ?? '').includes(n)) no(at, `the order never says ${n}`) }
  for (const n of Object.keys(s.given ?? {})) if (![...names, ...theirs].includes(n)) no(at, `given explains ${n}, which is not hanging there`)
  const setup = (checks[0]?.setup ?? '').split('\n').filter(l => l.trim()).length
  if (mode !== 'java-file' && setup && names.length < setup) hmm(at, `only ${names.length} of ${setup} setup lines hang as lanterns`)
  const always = checks.map(c => String(c.want ?? '').split('\n')).reduce((a, q) => a.filter(l => q.includes(l)))
  for (const l of always) if (/[A-Za-z]/.test(l) && !['true', 'false'].includes(l) && !s.job.includes(l)) no(at, `the sign always says "${l}" but the order never does`)
}

function opener(at, o) {
  if (o.kind === 'toy') {
    const dials = dialsOf(o.code), every = settings(dials)
    const some = every.length > 150 ? every.filter((_, i) => i % Math.ceil(every.length / 150) === 0) : every
    let wins = 0, left = some.length, broken = 0
    demo(fill(o.code, dials.map(d => d.start)), null, r => { if (r.error) no(at, `toy: at the start ${r.error.kind}: ${r.error.message}`); if (r.out.trimEnd() === o.goal) no(at, 'toy: it says the goal at the start') })
    for (const v of some) demo(fill(o.code, v), null, r => { if (r.error) broken++; if (r.out.trimEnd() === o.goal) wins++; if (!--left) { if (!wins) (some === every ? no : hmm)(at, `toy: no setting says ${one(o.goal)}`); console.log(`  toy      ${at}: ${wins} of ${some.length} settings win${broken ? `, ${broken} stop` : ''}`) } })
  }
  if (o.kind === 'leap') demo(o.code, null, r => { const said = r.error ? 'Error' : r.out.trimEnd(); if (said !== o.planks[o.right]) no(at, `leap: says ${one(said)}, the right plank ${one(o.planks[o.right])} ${r.error?.message ?? ''}`) })
  if (o.kind === 'point') demo(o.code, null, r => { if (!r.error && r.out.trimEnd() === o.want) no(at, 'point: nothing goes wrong'); console.log(`  point    ${at}: ${r.error ? `${r.error.kind} line ${r.error.line}: ${r.error.message}` : one(r.out)} (hole on line ${o.line}, wants ${one(o.want)})`) })
  if (o.kind === 'argue') for (const p of o.proofs) {
    const night = o.night.replace(/«[^»]*»/, p)
    demo(`${night}\n${o.code}`, null, r => { if (r.error) return console.log(`  argue    ${at}: ${p} stops: ${r.error.message}`); demoNow(`${night}\nvar got = ${JSON.stringify(r.out.trimEnd())};\nSystem.out.println(${o.holds});`, x => { if (x.error) no(at, `argue: holds stops: ${x.error.message}`); else if (x.out.trim() === 'true') no(at, `argue: ${p} proves nothing`) }) })
  }
  if (o.kind === 'carry') demo(o.code, null, r => {
    if (r.error) return no(at, `carry: stops with ${r.error.kind} line ${r.error.line}: ${r.error.message}`)
    const lines = o.code.split('\n')
    for (const st of o.stops) {
      let seen = 0
      const i = r.trace.findIndex(e => e.k === 'line' && e.l === st.line && ++seen === (st.visit ?? 1))
      if (i < 0) { no(at, `carry: line ${st.line} is not reached ${st.visit ?? 1} time(s)`); continue }
      const rest = r.trace.slice(i + 1), k = rest.findIndex(e => ['line', 'call', 'ret'].includes(e.k)), own = k < 0 ? rest : rest.slice(0, k)
      const next = rest.find(e => e.k === 'line')
      if (st.pick === 'value') { const out = own.filter(e => e.k === 'out').map(e => e.s).join('').replace(/\n$/, ''), set = own.find(e => e.k === 'set'), calc = own.filter(e => e.k === 'calc').pop(); const truth = out || (set ? set.v.r : rest[k]?.k === 'ret' ? rest[k].v.r : calc?.v.r ?? ''); if (!truth) no(at, `carry: line ${st.line} makes nothing`); console.log(`  carry    ${at}: line ${st.line} -> ${one(truth)}`) }
      else if (st.pick !== 'lantern') { const roads = roadsFrom(lines, st.line, next?.l ?? 0); if (roads.length < 2) no(at, `carry: only one road from line ${st.line}`); console.log(`  carry    ${at}: line ${st.line} -> ${next?.l ?? 'the end'} of ${roads}`) }
    }
  })
}
const extra = []
const demoNow = (code, then) => { const it = loose('java', code); extra.push({ what: { demo: [it.mode, it.code, {}] }, then }) }

for (const id of all) {
  let place
  try { place = (await import(`${pathToFileURL(dir + id + '.ts').href}?${Date.now()}`)).place } catch (e) { no(id, `cannot be read: ${e.message}`); continue }
  place.floors.forEach((f, i) => { const at = `${id} floor ${i}`; step(at, f, true); opener(at, f.opener); if (!f.scrap.code.includes('System.in')) demo(f.scrap.code, null, r => { if (r.error) no(at, `the scrap stops: line ${r.error.line} ${r.error.message}`); else if (loud) console.log(`  scrap    ${at}: ${one(r.out)}`) }); if (f.opener.kind === 'set' && f.task.checks.length < 3) no(at, 'set needs a third night') })
  step(`${id} beacon`, place.beacon)
  place.returns.forEach((r, i) => step(`${id} return ${i}`, r))
  if (place.another && typeof place.beacon.task !== 'string') { const { mode, checks, form, memberRule } = place.beacon.task; run({ id, mode, checks, form, memberRule }, place.another.code, r => { if (!r.ok) no(id, `N.'s own way fails: ${r.error?.message ?? one(r.checks.find(c => !c.ok)?.gotText)}`) }) }
}
async function work(p) {
  for (;;) {
    const j = jobs.shift() ?? extra.shift()
    if (!j) return
    ran++
    const r = await p.evaluate(async w => { const strip = r => ({ ...r }); if (w.run) { const { trace, ...r } = await window.java.run(w.run[0], { code: w.run[1] }, { trace: false }); return r } return strip(await window.java.demo(w.demo[0], w.demo[1], w.demo[2])) }, j.what).catch(e => ({ ok: false, checks: [], out: '', trace: [], error: { kind: 'Page', message: e.message } }))
    j.then(r)
  }
}
const t0 = Date.now()
await Promise.all(tabs.map(work))
while (extra.length) await Promise.all(tabs.map(work))
await b.close()
console.log(`${all.length} house${all.length === 1 ? '' : 's'}, ${ran} programs in ${Math.round((Date.now() - t0) / 1000)} s, ${bad} wrong`)
process.exit(bad ? 1 : 0)
