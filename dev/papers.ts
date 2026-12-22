import '../src/ui/fonts.css'
import '../src/stage/stage.css'
import '../src/ui/hud.css'
import '../src/ui/small.css'
import '../src/game/ferry.css'
import { peg, sheet, seedOf, words } from '../src/stage/paper'

// Every paper, card, note, board and key of the page at once, half of it on a warm lit wall and half on the dark street, so that one look shows all of them (node .cache/title-many.mjs, or by hand in the browser).
const U = innerHeight / 100, root = document.createElement('div'); root.className = 'stage'; root.style.setProperty('--u', `${U}px`); root.style.background = 'linear-gradient(90deg, #a8693a 0 50%, #171c46 50%)'; document.body.style.margin = '0'; document.body.append(root)
const svg = (): SVGSVGElement => document.createElementNS('http://www.w3.org/2000/svg', 'svg')
const at = (el: HTMLElement, x: number, y: number): void => { el.style.position = 'absolute'; el.style.left = `${x}vw`; el.style.top = `${y}vh` }
const put = (cls: string, html: string, x: number, y: number, css = ''): HTMLElement => { const el = document.createElement('div'); el.className = cls; el.innerHTML = html; el.style.cssText = css; root.append(el); at(el, x, y); return el }
await document.fonts.load('700 20px "Unlit Code"'); await document.fonts.load('600 20px "Unlit Voice"'); await document.fonts.load('400 20px "Unlit Hand"')
const size = Math.max(15, U * 2.6)
for (const [n, x] of [2, 52].entries()) {
  // cards to choose from: the second is the chosen one, the third was wrong
  ['cat = "Pickles"', 'print("cat")', 'print(cat)', 'for name in names:\n    print(name)'].forEach((t, i) => { const el = put(`ticket${i === 1 ? ' on' : ''}${i === 2 ? ' no' : ''}`, `<i>${i + 1}</i><span></span>`, x, 4 + i * 8, `font-size:${size}px`); el.querySelector('span')!.textContent = t; const s = svg(); el.prepend(s); s.innerHTML = sheet(el.offsetWidth, el.offsetHeight, seedOf(t) + i, 'r', Math.max(2, size * 0.11)) })
  for (const [i, k] of ['', ' right', ' wrong'].entries()) { const el = put('answer' + k, `<span><textarea rows="1"></textarea><i></i></span>${i === 2 ? '<b>Pickles</b>' : ''}`, x + i * 11, 42, `font-size:${size * 1.12}px`), t = el.querySelector('textarea')!; t.value = ['', 'Pickles', 'cat'][i]!; t.style.width = `${Math.max(5, t.value.length + 1)}ch`; const s = svg(); el.prepend(s); s.innerHTML = sheet(el.offsetWidth, el.offsetHeight, 5 + i, 'r', Math.max(2, size * 0.12)) }
  { const el = put('scrap', '<svg class="sheet"></svg><div class="words"></div>', x + 23, 4, 'width:22vw;transform:rotate(1.4deg)'), w = el.querySelector('.words')!; w.append(words('Every name in the box gets its own turn. `name` is the one whose turn it is right now.')); const p = document.createElement('pre'); p.textContent = 'for name in names:\n    print(name)'; w.append(p); const b = document.createElement('span'); b.className = 'by whole'; b.textContent = 'Nura'; w.append(b); el.firstElementChild!.innerHTML = sheet(el.offsetWidth, el.offsetHeight, 77, 'tlr', Math.max(2, U * 0.34)) }
  { const el = put('slip', '<div class="words"><div class="beside"><div class="like"><b>HELLO</b><b>I am Nura</b><b class="none"></b><b>Bye</b></div></div></div>', x + 32, 38, '--words:19px'); void el }
  { const el = put('ticket end', '<span>the end</span>', x + 20, 50, `font-size:${size}px`), s = svg(); el.prepend(s); s.innerHTML = sheet(el.offsetWidth, el.offsetHeight, seedOf('the end'), 'r', Math.max(2, size * 0.11)) }
  { const el = put('news on', '<svg></svg><b>Mia lit the Radio Tower. All of it is in your town too now.</b>', x + 22, 60, 'transform:none;transition:none'), b = el.querySelector('b')!; el.firstElementChild!.innerHTML = sheet(b.offsetWidth, b.offsetHeight, 88, 'b', Math.max(2, b.offsetHeight * 0.05)) }
  { const el = put('flag on', '<svg></svg><b>Mia, writing</b>', x + 2, 56, 'transition:none'), b = el.querySelector('b')!; el.firstElementChild!.innerHTML = sheet(b.offsetWidth, b.offsetHeight, 23, '', Math.max(2, b.offsetHeight * 0.07)) }
  { const el = put('meet', '<div class="paper"><svg></svg><div class="in"><b>If you’ve been here before, I can’t get at your lights right now. They should be back when you open UNLIT once more.</b></div></div><div class="does board"><button><span class="cap">Enter</span> <span>Open it once more</span></button><button><span class="cap">Esc</span> <span>I’m new here</span></button></div>', x, 68, 'inset:auto;width:44vw;padding:0'); el.classList.add('asks'); at(el, x, 68); const p = el.firstElementChild as HTMLElement; p.style.width = '40vw'; p.firstElementChild!.innerHTML = sheet(p.offsetWidth, p.offsetHeight, 59, 'b', Math.max(2, U * 0.45)) + peg(p.offsetWidth * 0.13, U) + peg(p.offsetWidth * 0.87, U) }
  { const el = put('keys', '<button><span class="cap">Enter</span>Go on</button><button><span class="cap">?</span>Why?</button>', x + 2, 62); void el; const e2 = put('keys board', '<button><span class="cap">Enter</span>Go on</button><button><span class="cap">?</span>Why?</button>', x + 2, 94); void e2; void n }
}
Object.assign(window, { ready: true, tick: () => undefined, game: { world: {} } })
