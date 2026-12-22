import '../src/ui/fonts.css'
import '../src/stage/stage.css'
import '../src/ui/hud.css'
import '../src/ui/small.css'
import '../src/game/ferry.css'
import { hanging, sheet, seedOf, words } from '../src/stage/paper'
import { Keys } from '../src/stage/keys'

// Every paper, card, note, board and key of the page at once, half of it on a warm lit wall and half on the dark street, so that one look shows all of them (node .cache/title-many.mjs, or by hand in the browser).
const U = innerHeight / 100, root = document.createElement('div'); root.className = 'stage'; root.style.setProperty('--u', `${U}px`); root.style.background = 'linear-gradient(90deg, #a8693a 0 50%, #171c46 50%)'; document.body.style.margin = '0'; document.body.append(root)
const svg = (): SVGSVGElement => document.createElementNS('http://www.w3.org/2000/svg', 'svg')
const at = (el: HTMLElement, x: number, y: number): void => { el.style.position = 'absolute'; el.style.left = `${x}vw`; el.style.top = `${y}vh` }
const put = (cls: string, html: string, x: number, y: number, css = '', into: HTMLElement = root): HTMLElement => { const el = document.createElement('div'); el.className = cls; el.innerHTML = html; el.style.cssText = css; into.append(el); at(el, x, y); return el }
await document.fonts.load('700 20px "Unlit Code"'); await document.fonts.load('600 20px "Unlit Voice"'); await document.fonts.load('400 20px "Unlit Hand"')
const size = Math.max(15, U * 2.6)
for (const [n, x] of [2, 52].entries()) {
  const cards = document.createElement('div'); cards.className = 'tickets looks'; root.append(cards);
  // cards to choose from: the second is the chosen one, the third was wrong
  ['cat = "Pickles"', 'print("cat")', 'print(cat)', 'for name in names:\n    print(name)'].forEach((t, i) => { const el = put(`ticket${i === 1 ? ' on' : ''}${i === 2 ? ' no' : ''}`, `<i class="cap">${i + 1}</i><span></span>`, x, 4 + i * 8, `font-size:${size}px`, cards); el.querySelector('span')!.textContent = t; const s = svg(); el.prepend(s); s.innerHTML = sheet(el.offsetWidth, el.offsetHeight, seedOf(t) + i, 'r', Math.max(2, size * 0.11)) })
  for (const [i, k] of ['', ' right', ' wrong'].entries()) { const el = put('answer' + k, `<span><textarea rows="1"></textarea><i></i></span>${i === 2 ? '<b>Pickles</b>' : ''}`, x + i * 11, 42, `font-size:${size * 1.12}px`), t = el.querySelector('textarea')!; t.value = ['', 'Pickles', 'cat'][i]!; t.style.width = `${Math.max(5, t.value.length + 1)}ch`; const s = svg(); el.prepend(s); s.innerHTML = sheet(el.offsetWidth, el.offsetHeight, 5 + i, 'r', Math.max(2, size * 0.12)) }
  { const el = put('scrap', '<svg class="sheet"></svg><div class="words"></div>', x + 23, 4, 'width:22vw;transform:rotate(1.4deg)'), w = el.querySelector('.words')!; w.append(words('Every name in the box gets its own turn. `name` is the one whose turn it is right now.')); const p = document.createElement('pre'); p.textContent = 'for name in names:\n    print(name)'; w.append(p); const b = document.createElement('span'); b.className = 'by whole'; b.textContent = 'Nura'; w.append(b); el.firstElementChild!.innerHTML = sheet(el.offsetWidth, el.offsetHeight, 77, 'tlr', Math.max(2, U * 0.34)) }
  put('slip', '<div class="words" style="padding:0"><div class="like"><b>HELLO</b><b>I am Nura</b><b class="none"></b><b>Bye</b></div></div>', x + 34, 41, '--words:19px')
  { const el = put('ticket end', '<span>the end</span>', x + 20, 50, `font-size:${size}px`), s = svg(); el.prepend(s); s.innerHTML = sheet(el.offsetWidth, el.offsetHeight, seedOf('the end'), 'r', Math.max(2, size * 0.11)) }
  { const el = put('news on', '<svg></svg><b>Mia lit the Radio Tower.</b>', x + 22, 62, 'transform:none;transition:none'), b = el.querySelector('b')!; el.firstElementChild!.innerHTML = hanging(b.offsetWidth, b.offsetHeight, 88, innerHeight * 0.0056) }
  { const el = put('words-slip on', '<svg></svg><b>amber otter 47</b><span>read this to the other one</span>', x + 32, 72, 'right:auto;transition:none'); el.firstElementChild!.innerHTML = hanging(el.offsetWidth, el.offsetHeight, 37, innerHeight * 0.0062) }
  { const el = put('flag on', '<svg></svg><b>Mia, writing</b>', x + 2, 56, 'transition:none'), b = el.querySelector('b')!; el.firstElementChild!.innerHTML = sheet(b.offsetWidth, b.offsetHeight, 23, '', Math.max(2, b.offsetHeight * 0.07)) }
  { const el = put('meet', '<div class="paper"><svg></svg><div class="in"><b>If you’ve been here before, I can’t get at your lights right now. They should be back when you open UNLIT once more.</b></div></div><div class="does board"><button><span class="cap">Enter</span> <span>Open it once more</span></button><button><span class="cap">Esc</span> <span>I’m new here</span></button></div>', x, 70, 'inset:auto;width:30vw;padding:0;font-size:15px'); el.classList.add('asks'); at(el, x, 70); const p = el.firstElementChild as HTMLElement; p.style.width = '30vw'; p.firstElementChild!.innerHTML = hanging(p.offsetWidth, p.offsetHeight, 59, U) }
  if (!n) { const keys = new Keys(() => false); root.append(keys.el); keys.el.style.right = `${U * 2.4}px`; keys.el.style.bottom = `${U * 1.3}px`; keys.set([{ key: '\u2191', label: '', run: () => 0 }, { key: '\u2193', label: 'another one', run: () => 0 }, { key: 'Enter', label: 'this one', run: () => 0 }]); Object.assign(window, { keys }) }
}
Object.assign(window, { ready: true, tick: () => undefined, game: { world: {} } })
