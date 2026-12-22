/**
 * A question of Glim's that you answer by typing. A slip of paper hangs on the
 * question, you write on it and press Enter. Who has the right thing in mind is right,
 * and the paper shows beside it how it is really written, with a word about that
 * the first time. If it was something else, the paper says what it really is, Glim
 * says why wherever one can see how somebody gets there, and the program shows it.
 */
import { read } from '../alike'
import { peg, seedOf, sheet } from '../paper'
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

/** The paper one writes on, with a line on it for every line of the answer. */
export interface Paper {
  box: HTMLTextAreaElement
  /** right in gold, or crossed out. `real` is how it is really written, or what it really was, behind an arrow, and the paper moves over when that makes it too wide for where it hangs. `off` are the lines that are wrong, when only some of them are */
  mark(how: 'right' | 'wrong', real?: string, off?: number[]): Promise<void>
  /** where it lies, so that what Glim says about it keeps off it */
  room(): { x0: number; y0: number; x1: number; y1: number }
  gone(): void
}

/** real: what will stand beside it in the end, how it is really written. There's room for that from the beginning. */
export function paper(s: Scene, question: string, rows = 1, real = ''): Paper {
  const { stage } = s, size = ticketSize(stage) * 1.12
  s.glim(question)
  const el = document.createElement('div')
  el.className = rows > 1 ? 'answer rows' : 'answer'
  el.style.fontSize = `${size}px`
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const box = document.createElement('textarea')
  box.rows = rows
  box.style.height = `${1.3 * rows}em`
  box.maxLength = LONGEST * rows
  box.spellcheck = false
  box.autocapitalize = 'off'
  box.setAttribute('aria-label', question)
  // the line where one writes, as thick as the letters (stage.css). The browser's own is one dot wide and nobody sees it
  const here = document.createElement('i'), field = document.createElement('span')
  field.append(box, here)
  el.append(svg, field)
  stage.el.append(el)
  const caret = (): void => {
    const above = box.value.slice(0, box.selectionStart).split('\n')
    here.style.left = `${above.at(-1)!.length}ch`
    here.style.top = `${1.3 * (above.length - 1) + 0.08}em`
    here.getAnimations().forEach(a => (a.currentTime = 0))
  }
  for (const e of ['keyup', 'click', 'focus', 'select']) box.addEventListener(e, caret)
  const longest = (): number => Math.max(...box.value.split('\n').map(l => l.length))
  // two clothes pegs hold it on the paper with the question, beside what's written on it
  const cut = (): void => { const w = el.offsetWidth; svg.innerHTML = sheet(w, el.offsetHeight, seedOf(question), 'r', Math.max(2, size * 0.11)) + [size * 0.46, w - size * 0.5].map(x => peg(x, size * 0.17)).join('') }
  const fit = (): void => { caret(); box.style.width = `${Math.max(5, longest() + 1)}ch`; cut() }
  box.addEventListener('input', fit)
  fit()
  const long = Math.max(...real.split('\n').map(l => l.length)), most = ((): [number, number] => {
    if (!real) return [0, 0]
    const b = document.createElement('b'), was = box.style.width; b.textContent = real; box.style.width = `${Math.max(5, long + 2)}ch`; const wide = el.offsetWidth; el.append(b); const all = el.offsetWidth; b.remove(); box.style.width = was
    return [wide, all - wide]
  })()
  stage.glim.holds(el, ...most)
  el.animate([{ transform: 'translateY(14px) rotate(3deg)', opacity: 0 }, { transform: 'rotate(-1deg)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' })
  box.focus()
  return {
    box,
    async mark(how, real, off) {
      el.classList.add(how)
      here.remove()
      if (rows > 1) for (const i of off ?? []) { const u = document.createElement('u'); u.style.top = `${1.3 * i}em`; field.append(u) }
      if (real === undefined) return
      if (how === 'right') el.classList.add('near')
      const b = document.createElement('b')
      b.textContent = real
      box.style.width = `${Math.max(1, longest())}ch`
      el.append(b)
      cut()
      stage.glim.grown()
      await s.rest(260, false)
    },
    room() {
      const b = el.getBoundingClientRect(), home = stage.el.getBoundingClientRect()
      return { x0: b.left - home.left, y0: b.top - home.top, x1: b.right - home.left, y1: b.bottom - home.top }
    },
    gone() { void leave(el); stage.glim.hide(); stage.prompt([]); stage.flame.mood = 'calm' },
  }
}

async function slip(s: Scene, question: string, truth: string | null, o: Asked = {}): Promise<{ ok: boolean; said: string }> {
  const { stage } = s, note = paper(s, question, 1, truth === null ? '' : shown(truth)), { box } = note
  try {
    const said = await s.until(typed(s, box))
    if (truth === null) { box.blur(); s.host.sound('paper'); await s.rest(240); return { ok: true, said: said.trim() } }
    const got = read(said, truth, o), ok = got !== null
    s.host.sound(ok ? 'right' : 'wrong')
    stage.flame.mood = ok ? 'proud' : 'flat'
    // how it is really written: also when it was right, but without its brackets or quotes
    const near = got && got !== 'same' ? got : null
    const written = note.mark(ok ? 'right' : 'wrong', !ok || near ? shown(truth) : undefined)
    box.blur()
    await written
    // Right: a good look at it, or a key. How it is really written is said the first time, and then the paper is enough. Wrong: the real answer stays until
    // you have seen why.
    const says = near ? (!s.host.once || s.host.once(`looks.${near.look}`) ? near.says : undefined) : ok ? undefined : o.why?.(said)
    if (says) { await s.rest(420); s.glim(says, [note.room()]) } // first what it is, and then why
    if (says || !ok) await s.stay()
    else await s.rest(near ? 2400 : 1200)
    await s.hush()
    return { ok, said }
  } finally {
    note.gone()
  }
}

/** Enter says it, Escape walks away. An empty slip isn't an answer yet. Where the paper has more lines, Enter goes on to the next one first, and the corner says so. */
export function typed(s: Scene, box: HTMLTextAreaElement): Promise<string> {
  return new Promise(done => {
    const row = (): number => box.value.slice(0, box.selectionStart).split('\n').length
    /** The line under this one, whether anything stands there yet or not. */
    const down = (to = row() + 1): void => {
      const all = box.value.split('\n')
      if (all.length < to) box.value = [...all, ...Array<string>(to - all.length).fill('')].join('\n')
      const end = box.value.split('\n').slice(0, to).join('\n').length
      box.setSelectionRange(end, end)
      box.focus()
      box.dispatchEvent(new Event('input'))
    }
    const end = (): void => {
      const all = box.value.split('\n'), empty = Array.from({ length: box.rows }, (_, i) => i).find(i => !all[i]?.trim())
      if (!box.value.trim()) return
      if (empty !== undefined) return down(empty + 1)
      box.removeEventListener('keydown', key)
      for (const e of WHERE) box.removeEventListener(e, corner)
      box.readOnly = true
      done(box.value)
    }
    const enter = (): void => (row() < box.rows ? (box.value.split('\n')[row() - 1]!.trim() ? down() : undefined) : end())
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') return s.leave()
      if (e.key !== 'Enter') return
      e.preventDefault()
      if (e.ctrlKey || e.metaKey) end()
      else enter()
    }
    let says = ''
    const corner = (): void => {
      const now = row() < box.rows ? 'Next line' : "That's my answer"
      if (now !== says) s.stage.prompt([{ key: 'Enter', label: (says = now), run: enter }])
    }
    box.addEventListener('keydown', key)
    for (const e of WHERE) box.addEventListener(e, corner)
    corner()
  })
}
const WHERE = ['input', 'keyup', 'click'] as const
