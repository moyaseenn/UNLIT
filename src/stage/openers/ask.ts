/**
 * A question of Glim's that you answer by typing. A slip of paper lies under the
 * code, you write on it and press Enter. Who has the right thing in mind is right,
 * and the paper shows beside it how it is really written, with a word about that
 * the first time. If it was something else, the paper says what it really is, Glim
 * says why wherever one can see how somebody gets there, and the program shows it.
 */
import { read } from '../alike'
import { seedOf, sheet } from '../paper'
import { leave } from '../pick'
import type { Scene } from '../scene'
import { shown } from '../shown'
import { ticketSize } from './tickets'

const LONGEST = 34

export interface Asked {
  /** the answer goes up on the sign, so it has no quotes round it */
  up?: boolean
  /** what the answer hangs under */
  name?: string
  /** big letters and spaces are what the line is about */
  exact?: boolean
  /** why it isn't what somebody typed, when that can be seen */
  why?(typed: string): string | undefined
}

export async function ask(s: Scene, question: string, truth: string, o: Asked = {}): Promise<boolean> {
  return (await slip(s, question, truth, o)).ok
}
/** Somebody only says what they think will come. Nothing says yet whether it's right. */
export const typeIn = async (s: Scene, question: string): Promise<string> => (await slip(s, question, null)).said

async function slip(s: Scene, question: string, truth: string | null, o: Asked = {}): Promise<{ ok: boolean; said: string }> {
  const { stage } = s
  const size = ticketSize(stage) * 1.12
  const at = s.asks(question, size * 2.2, size * 7)
  const el = document.createElement('div')
  el.className = 'answer'
  el.style.cssText = `left:${at.x}px;top:${at.y}px;font-size:${size}px`
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const box = document.createElement('textarea')
  box.rows = 1
  box.maxLength = LONGEST
  box.spellcheck = false
  box.autocapitalize = 'off'
  box.setAttribute('aria-label', question)
  // the line where one writes, as thick as the letters (stage.css). The browser's own is one dot wide and nobody sees it
  const here = document.createElement('i'), field = document.createElement('span')
  field.append(box, here)
  el.append(svg, field)
  stage.el.append(el)
  const caret = (): void => { here.style.left = `${box.selectionStart}ch`; here.getAnimations().forEach(a => (a.currentTime = 0)) }
  for (const e of ['keyup', 'click', 'focus', 'select']) box.addEventListener(e, caret)
  const fit = (): void => {
    caret()
    box.style.width = `${Math.max(5, box.value.length + 1)}ch`
    svg.innerHTML = sheet(el.offsetWidth, el.offsetHeight, seedOf(question), 'r', Math.max(2, size * 0.11))
  }
  box.addEventListener('input', fit)
  fit()
  el.animate([{ transform: 'translateY(14px) rotate(3deg)', opacity: 0 }, { transform: 'rotate(-1deg)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' })
  box.focus()
  try {
    const said = await s.until(typed(s, box))
    if (truth === null) { box.blur(); s.host.sound('paper'); await s.rest(240); return { ok: true, said: said.trim() } }
    const got = read(said, truth, o), ok = got !== null
    s.host.sound(ok ? 'right' : 'wrong')
    stage.flame.mood = ok ? 'proud' : 'flat'
    el.classList.add(ok ? 'right' : 'wrong')
    here.remove()
    // how it is really written: also when it was right, but without its brackets or quotes
    const near = got && got !== 'same' ? got : null
    if (!ok || near) {
      if (near) el.classList.add('near')
      const real = document.createElement('b')
      real.textContent = shown(truth)
      box.style.width = `${Math.max(1, said.length)}ch`
      el.append(real)
      svg.innerHTML = sheet(el.offsetWidth, el.offsetHeight, seedOf(question), 'r', Math.max(2, size * 0.11))
    }
    box.blur()
    // Right: a good look at it, or a key. How it is really written is said the first time, and then the paper is enough. Wrong: the real answer stays until
    // you have seen why.
    const b = el.getBoundingClientRect(), home = stage.el.getBoundingClientRect(), paper = { x0: b.left - home.left, y0: b.top - home.top, x1: b.right - home.left, y1: b.bottom - home.top }
    const says = near ? (!s.host.once || s.host.once(`looks.${near.look}`) ? near.says : undefined) : ok ? undefined : o.why?.(said)
    if (says) s.glim(says, [paper])
    if (says || !ok) await s.stay()
    else await s.rest(near ? 2400 : 1200)
    await s.hush()
    return { ok, said }
  } finally {
    void leave(el)
    stage.glim.hide()
    stage.prompt([])
    stage.flame.mood = 'calm'
  }
}

/** Enter says it, Escape walks away. An empty slip isn't an answer yet. */
export function typed(s: Scene, box: HTMLTextAreaElement): Promise<string> {
  return new Promise(done => {
    const end = (): void => {
      if (!box.value.trim()) return
      box.removeEventListener('keydown', key)
      box.readOnly = true
      done(box.value)
    }
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') return s.leave()
      if (e.key !== 'Enter') return
      const row = box.value.slice(0, box.selectionStart).split('\n').length
      if (row < box.rows && !e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      end()
    }
    box.addEventListener('keydown', key)
    s.stage.prompt([{ key: 'Enter', label: "That's my answer", run: end }])
  })
}
