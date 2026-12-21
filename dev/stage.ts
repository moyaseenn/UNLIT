import '../src/ui/fonts.css'
import '../src/stage/stage.css'
import { Editor } from '../src/stage/editor'
import { Flame } from '../src/stage/flame'
import { Performer, quiet, type Sign } from '../src/stage/perform'
import { toMoments } from '../src/stage/script'
import { Wire } from '../src/stage/wire'

// A bench for the stage on its own: recorded runs, no engine, no world.
await document.fonts.load('520 24px "Unlit Code"')
await document.fonts.load('24px "Unlit Sign"')
const demos = await (await fetch('/.cache/watch/demos.json')).json()
const pick = new URLSearchParams(location.search).get('d') ?? 'loop'
const d = demos[pick]

const stage = document.createElement('div')
stage.className = 'stage'
document.body.append(stage)
const throwEl = document.createElement('div')
throwEl.className = 'throw'
throwEl.style.cssText = 'left:14%;width:72%;top:44%;height:54%'
stage.append(throwEl)
stage.style.setProperty('--code', `${Math.round(Math.max(20, innerHeight * 0.036))}px`)

const wireBox = document.createElement('div')
wireBox.style.cssText = 'position:absolute;left:24%;width:56%;top:46%'
stage.append(wireBox)
const wire = new Wire(wireBox)
const code = document.createElement('div')
code.className = 'code'
code.style.cssText = 'left:24%;width:56%;top:62%'
stage.append(code)
const editor = new Editor(code, { code: d.code, enterRuns: true, onRun: () => play() })

const goal: string = d.out.replace(/\n$/, '')
const signEl = document.querySelector<HTMLElement>('.sign')!
signEl.replaceChildren(...[...goal].map(ch => (ch === '\n' ? document.createElement('br') : Object.assign(document.createElement('span'), { textContent: ch === ' ' ? '\u00a0' : ch }))))
const cells = [...signEl.childNodes].filter((n): n is HTMLElement => n instanceof HTMLElement)
const sign: Sign = {
  say: s => cells.forEach((c, i) => c.classList.toggle('on', i < s.length && s[i] === goal[i])),
  spot: s => {
    const r = (cells[Math.min(cells.length - 1, s.length)] ?? signEl).getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  },
}
const flame = new Flame(stage)
const perf = new Performer(editor, wire, flame, sign, quiet, stage)
const given = new Set<string>(d.setup ? [d.setup.split(' ')[0]] : [])
const events = d.trace
const moments = toMoments(events)
perf.load(moments, given)
perf.show(0)
const play = () => perf.play()
Object.assign(window, { perf, editor, flame, wire, moments, play })
if (new URLSearchParams(location.search).has('play')) void play()
editor.focus(true)
document.body.dataset.ready = '1'
