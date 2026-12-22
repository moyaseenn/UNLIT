/**
 * What the moth has on its wings, big enough to read: the program, what every line of it did, and what
 * you can do now. It hangs in the dark right of the gate. Nothing ever lies over the program: it stands
 * in a column of its own between the question and the answer, and its letters shrink until all of it fits.
 */
import './wings.css'

const WORD = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(and|as|break|class|continue|def|del|elif|else|except|for|from|if|import|in|is|not|or|pass|return|try|while|with)\b|\b(True|False|None|\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)|([^\s\w]+)/g
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e }
/** A line of a program in the colours the stage gives it. */
export function inked(line: string): Node[] {
  const out: Node[] = []; let at = 0
  for (const m of line.matchAll(WORD)) {
    if (m.index > at) out.push(document.createTextNode(line.slice(at, m.index)))
    out.push(el('span', m[1] ? 'w-str' : m[2] ? 'w-key' : m[3] ? 'w-num' : m[4] ? 'w-fn' : m[5] ? '' : 'w-op', m[0])); at = m.index + m[0].length
  }
  out.push(document.createTextNode(line.slice(at))); return out
}
/** Tab and Backspace in front of the words move four spaces at a time, like in an editor. */
function indent(e: KeyboardEvent, f: HTMLInputElement): void {
  const at = f.selectionStart ?? 0, lead = /^ */.exec(f.value)![0].length, put = (n: number): void => { e.preventDefault(); f.value = ' '.repeat(n) + f.value.slice(lead); const c = Math.max(n, at + n - lead); f.setSelectionRange(c, c) }
  if (e.key === 'Tab') put(e.shiftKey ? Math.max(0, Math.ceil(lead / 4) * 4 - 4) : Math.floor(lead / 4) * 4 + 4)
  else if (e.key === 'Backspace' && at === f.selectionEnd && at > 0 && at <= lead && !e.metaKey && !e.altKey) put(Math.max(0, lead - (at % 4 || 4)))
}
/** Words with `code` in them. */
const mixed = (text: string): Node[] => text.split('`').map((t, i) => (i % 2 ? el('code', '', t) : document.createTextNode(t)))

/** A key and what it does. Without `run` it's only a word, and nothing to click on. */
export interface Press { key: string; label: string; run?(): void }

export class Wings {
  readonly el = el('div', 'wings')
  /** where the moth's own words go */
  readonly air = el('div', 'wings-air')
  /** the line that's being written */
  field: HTMLInputElement | null = null
  private dots = el('div', 'w-eyes')
  private question = el('p', 'w-ask')
  private given = el('p', 'w-given')
  private prog = el('div', 'w-prog')
  private picks = el('div', 'w-picks')
  private word = el('p', 'w-told')
  private keys = el('div', 'w-keys')
  private rows: HTMLElement[] = []
  private notes = new Map<number, { set: string; out: string[] }>()
  private size = (): void => this.fit()

  constructor() {
    this.word.setAttribute('role', 'status')
    this.el.append(this.dots, this.question, this.given, this.prog, this.picks, this.word, this.keys)
    document.body.append(this.el, this.air); addEventListener('resize', this.size)
    requestAnimationFrame(() => this.el.classList.add('in'))
  }
  /** One round spot for every eye, open or shut, and which one looks at you now. */
  eyes(all: number, shut: number, name: string): void {
    this.dots.replaceChildren(...Array.from({ length: all }, (_, i) => el('i', i < shut ? 'shut' : i === shut ? 'now' : '')), el('span', '', name))
    this.dots.setAttribute('aria-label', `${name}: ${all - shut} of ${all} eyes open`)
  }
  ask(text: string): void { this.question.replaceChildren(...mixed(text)); this.fit() }
  tell(text: string, how: 'yes' | 'no' | '' = ''): void { this.word.className = `w-told ${how}`; this.word.replaceChildren(...mixed(text)); this.fit() }

  /** The program. `wrong` is a line that's crossed out, with an empty one under it to write on. */
  show(code: string, o: { wrong?: number; given?: string } = {}): void {
    this.notes.clear(); this.rows = []; this.field = null; this.picks.replaceChildren(); this.word.replaceChildren()
    this.given.replaceChildren(...(o.given ? mixed(o.given) : []))
    this.prog.replaceChildren(...code.split('\n').flatMap((line, i) => {
      const row = el('div', 'w-row'), text = el('code'), note = el('span', 'w-note')
      text.append(...inked(line)); if (!line) text.textContent = ' '
      row.append(text, note); this.rows.push(row)
      if (o.wrong !== i + 1) return [row]
      row.classList.add('crossed')
      const mine = el('div', 'w-row mine'), f = (this.field = el('input', 'w-field'))
      f.type = 'text'; f.spellcheck = false; f.autocomplete = 'off'; f.setAttribute('autocapitalize', 'off'); f.setAttribute('autocorrect', 'off'); f.setAttribute('aria-label', 'The right line'); f.placeholder = 'write it right'
      // the spaces in front are the player's too: sometimes they're what is wrong
      f.value = line.match(/^ */)![0]; f.addEventListener('keydown', e => indent(e, f)); mine.append(f); return [row, mine]
    }))
    this.fit()
  }
  /** The line that runs now, or none. */
  line(n: number | null): void { this.rows.forEach((r, i) => r.classList.toggle('now', i + 1 === n)) }
  /** What a line did: gave a name a value, or put out a lamp. */
  note(line: number, o: { set?: string; out?: string }): void {
    const n = this.notes.get(line) ?? { set: '', out: [] }; this.notes.set(line, n)
    if (o.set) n.set = o.set
    if (o.out && !n.out.includes(o.out)) n.out.push(o.out)
    const at = this.rows[line - 1]?.querySelector('.w-note'); at?.classList.remove('later'); if (at) at.replaceChildren(...(n.set ? [el('b', 'set', n.set)] : []), ...(n.out.length ? [el('b', 'out', `${n.out.join(' ')} out`)] : []))
  }
  /** What will be written behind the lines later is there from the start, only not to be seen, so nothing moves when it comes. */
  keep(list: { line: number; set?: string; out?: string }[]): void { for (const n of list) this.note(n.line, n); this.fit(); this.wipe() }
  wipe(): void { this.notes.clear(); for (const r of this.rows) r.querySelector('.w-note')?.classList.add('later'); this.line(null) }
  /** Three stones with a value on each. */
  stones(name: string, values: readonly string[], pick: (n: number) => void): void {
    this.picks.replaceChildren(el('code', 'w-name', `${name} =`), ...values.map((v, i) => {
      const b = el('button', 'w-stone'); b.type = 'button'; b.tabIndex = -1; b.append(el('span', 'cap', String(i + 1)), el('code', '', v)); b.addEventListener('pointerdown', e => { e.preventDefault(); pick(i) }); return b
    })); this.fit()
  }
  used(n: number, how: 'now' | 'dull' | ''): void { this.picks.querySelectorAll('.w-stone').forEach((b, i) => { if (i === n) b.className = `w-stone ${how}`; else b.classList.remove('now') }) }
  press(list: Press[]): void {
    this.keys.replaceChildren(...list.map(p => { const b = el(p.run ? 'button' : 'span', 'w-key-row'); if (b instanceof HTMLButtonElement) { b.type = 'button'; b.tabIndex = -1 } for (const k of p.key.split(' ')) b.append(el('span', 'cap', k)); b.append(p.label); if (p.run) b.addEventListener('pointerdown', e => { e.preventDefault(); p.run!() }); return b }))
  }
  hush(): void { this.question.replaceChildren(); this.given.replaceChildren(); this.prog.replaceChildren(); this.picks.replaceChildren(); this.word.replaceChildren(); this.keys.replaceChildren(); this.rows = []; this.field = null }
  /** The biggest letters with which everything still fits. A line that would need small ones is folded instead, the way an editor does. */
  private fit(): void {
    const most = Math.min(34, innerHeight * 0.041), fits = (f: number): boolean => { this.el.style.setProperty('--code', `${f}px`); return this.prog.scrollWidth <= this.prog.clientWidth + 1 && this.el.scrollHeight <= this.el.clientHeight + 1 }
    for (const [fold, least] of [[false, 18], [true, 11]] as const) { this.prog.classList.toggle('folded', fold); for (let f = most; f >= least; f -= 1) if (fits(f)) return }
  }
  close(): void { removeEventListener('resize', this.size); this.el.classList.remove('in'); this.air.remove(); setTimeout(() => this.el.remove(), 350) }
}
