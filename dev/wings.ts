import '../src/ui/fonts.css'
import '../src/stage/stage.css'
import '../src/ui/hud.css'
import '../src/ui/small.css'
import { moths } from '../src/content/town/all'
import { Wings } from '../src/game/wings'

// The page of a Great Moth without its gate: ?moth=saltwick-1&eye=0&hit&said, to look at all of it in half a second (the real one is game/gate.ts).
const q = new URLSearchParams(location.search), m = moths.get(q.get('moth') ?? 'saltwick-1')!, e = Number(q.get('eye') ?? 0), eye = m.eyes[e]!, w = new Wings()
document.body.style.cssText = 'margin:0;height:100vh;background:linear-gradient(#1a1d52,#2b2a63 55%,#3a2f55)'
await document.fonts.load('700 20px "Unlit Code"'); await document.fonts.load('600 20px "Unlit Voice"')
w.eyes(m.eyes.length, e, m.name)
if (!q.has('hit')) {
  w.show(eye.read); w.keep([{ line: 1, set: 'n = 3' }, { line: 2, out: '3' }])
  w.ask(e ? 'Which lamps does it leave lit? Get on one of them.' : '`dark(1)` puts lamp 1 out. Get on a lamp that is still lit when all of this has run.')
  w.press([{ key: '0-6', label: 'Pick a lamp, or click it' }, { key: 'Enter', label: 'Let it run', run: () => undefined }, { key: 'Esc', label: 'Leave', run: () => undefined }])
  if (q.has('said')) { w.note(1, { set: 'n = 3' }); w.note(2, { out: '3' }); w.line(2); w.tell('Line 2 put lamp 3 out. Here it is once more, slower.', 'no') }
} else if (eye.hit.kind === 'throw') {
  w.show(eye.hit.code); w.ask(`It says: "${eye.hit.claim}" One of these stones proves it wrong. Which one do you throw?`); w.stones('n', eye.hit.values, n => w.used(n, 'now')); w.press([{ key: '1 2 3', label: 'Throw a stone' }, { key: 'Esc', label: 'Leave', run: () => undefined }])
  if (q.has('said')) { w.used(0, 'dull'); w.used(1, 'now'); w.tell(`With \`n = ${eye.hit.values[0]}\` it says \`4\`, and that's just what it claims. The stone bounces off.`, 'no') }
} else {
  w.show(eye.hit.code, { wrong: eye.hit.line, given: 'It runs with `n = 3`' }); w.ask(`${eye.hit.should} One line is wrong.`); w.press([{ key: 'Enter', label: 'Run it', run: () => undefined }, { key: 'Esc', label: 'Leave', run: () => undefined }]); w.field?.focus({ preventScroll: true })
  if (q.has('said')) w.tell('Now it says `4`. That\'s what it was meant to do.', 'yes')
}
Object.assign(window, { ready: true, tick: () => undefined, game: { world: w } })
