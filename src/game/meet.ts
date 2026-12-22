/**
 * The paper two players meet on: what you're called, the words you read out loud, and the place where you type the other one's. It hangs on the rope of the first picture
 * (world/hung.ts). The page lays it out and keeps the fields to type in, and the world writes all of it on the paper (ui/inked.ts). Our flame stands beside the line where it goes on.
 */
import { makeCode, misread, readCode, type Trouble } from '../net/room'
import { sound } from '../audio'
import { peg, sheet } from '../stage/paper'
import { inked, typed as typedIn } from '../ui/inked'
import type { Hung } from '../world/hung'
import type { Game } from './game'
import { Kept } from './kept'
import { ask } from './question'
import { Together, type Last } from './together'

/** What stands in the way, and what a person can do about it. */
const TROUBLE: Record<Trouble, string> = {
  offline: 'I can’t get out to the internet from here. Is the Wi-Fi on? School and hotel Wi-Fi often block this, a phone’s hotspot works. You can go in alone already, I keep trying.',
  blocked: 'I found the other laptop, but this Wi-Fi keeps you two apart. Put both laptops on the same phone hotspot. I keep trying.',
  full: 'That room is full. Let the other one type your words instead.',
  version: 'One of you has a much older UNLIT, so you two can’t play together yet. Put the newest file on both laptops.',
}
/** The words don't open a room: say which part to ask for again. */
function askAgain(typed: string): string {
  const { part, said } = misread(typed)
  if (part === 'word') return `I don’t know the word “${said}”. Ask how it’s spelled.`
  if (part === 'number') return said ? `No paper has the number ${said} on it. Ask for the number again, one digit at a time.` : `The number is missing. It’s two words and a number, like ${LIKE}.`
  return `I need two words and a number, like ${LIKE}.`
}
/** What such words look like. Never their own ones, or they'd type those. */
const LIKE = 'amber otter 47'
/** Nobody waits longer than this without being told what to look at. */
const SLOW = 9000

/** how big the sheet is, in metres of the rope (world/hung.ts) */
const WIDE = 14.2, HIGH = 4.4

const plain = (words: string): string => words.replaceAll('-', ' ')

/**
 * Somebody knows what comes and types their name while the first papers are still falling. Those letters wait here until the paper with the line for them hangs there.
 * What comes back stops it and says what they've typed.
 */
export function early(): () => string {
  let said = ''
  const key = (e: KeyboardEvent): void => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key.length === 1) said += e.key; else if (e.key === 'Backspace') said = said.slice(0, -1) }
  addEventListener('keydown', key, true)
  return () => { removeEventListener('keydown', key, true); return said.trim() }
}

/**
 * True: into the town, with the other one or before them. False: back to the first picture. hung: the rope, and nothing hangs on it any more.
 * Whoever has played with somebody before goes back to them: their words still work, and new ones are only for somebody new.
 * typed: what early() has kept. It's a name only when the paper with that line comes next, and not when a question comes first.
 */
export async function meet(g: Game, hung: Hung | null, typed: () => string = () => ''): Promise<boolean> {
  const t = g.together, last = Together.last, first = last ? (typed(), '') : typed()
  if (last) {
    const here = t.state === 'together', who = (here && t.friendName) || last.who || 'your friend'
    const key = await ask(g, here ? `${who} is playing right now. Do you want to go there?` : `The last time you played with ${who}. Your words still work: ${plain(last.room).replaceAll(' ', '\u00a0')}.`, [['Enter', here ? `Go to ${who}` : `Go back to ${who}`], ['N', 'New words'], ['Esc', 'Back']])
    if (key === 'Esc') return false
    if (key === 'N') t.leave()
    else if (t.state === 'together') return true // (they've found each other while we asked)
    else if (Together.room !== last.room) { t.leave(); t.again() }
  }
  return page(g, hung, Together.last, first)
}

function page(g: Game, hung: Hung | null, last: Last | null, first: string): Promise<boolean> {
  const t = g.together, box = document.createElement('div'), mine = Together.room || makeCode()
  box.className = 'meet'
  box.innerHTML = `<div class="paper"><svg></svg><div class="in">
    <label><span>What do they call you?</span><input class="who" maxlength="16" spellcheck="false" autocomplete="off" autocapitalize="words"></label>
    <div class="two"><div><span>Read this out loud</span><b class="words"></b></div><label><span>or type what the other one reads</span><input class="typed" maxlength="60" spellcheck="false" autocomplete="off" autocapitalize="none" placeholder="word word 00"></label></div>
    <p class="how" role="status"></p></div></div>
    <div class="does board"><button type="button" class="go"><span class="cap">Enter</span> <span class="what"></span></button><button type="button" class="back"><span class="cap">Esc</span> Back</button></div>`
  const el = <T extends HTMLElement>(q: string): T => box.querySelector<T>(q)!
  const who = el<HTMLInputElement>('.who'), typed = el<HTMLInputElement>('.typed'), how = el('.how'), what = el('.what')
  // whoever never said a name is a friend, and is asked for it again
  who.value = [Together.name, g.book instanceof Kept ? g.book.keeper.player().name.v : ''].find(n => n && n !== 'friend') ?? ''; el('.words').textContent = plain(mine)
  document.body.append(box); if (hung) { box.classList.add('hung'); hung.change([{ wide: WIDE, high: HIGH }]) }

  const name = (): string => who.value.trim() || 'friend'
  /** the words we call, once somebody typed them, and since when */
  let calling = '', since = performance.now(), note = '', here = 0, going = false
  const tell = (): void => {
    if (going) return // it's falling already, nobody writes on it any more
    const met = t.state === 'together', trouble = t.trouble, long = performance.now() - since > SLOW
    const says = met ? (t.friendName ? `${t.friendName} is here.` : 'I hear somebody.')
      : note ? note
      : trouble ? TROUBLE[trouble]
      : t.state === 'joining' ? (long ? 'The way out to the internet is slow here. I keep trying.' : 'One moment.')
      : calling ? (long ? `Nobody answers yet. Does the other laptop show “${plain(calling)}” right now? I keep calling.` : `Calling “${plain(calling)}”.`)
      : last?.room === mine ? `I’m looking for ${last.who || 'your friend'}. As soon as UNLIT is open over there too, you’re both in.`
      : 'I’m listening. As soon as the other one has typed your words, you’re both in.'
    if (how.textContent !== says) how.textContent = says
    box.classList.toggle('met', met)
    what.textContent = met ? 'Go in together' : typed.value.trim() ? 'Call them' : document.activeElement === who ? 'Next' : 'Go in, they can come later'
    write()
    // they're both here: a moment to read it, and in. Whoever's town is only on the other laptop waits until it's here, but never for long
    if (met && t.friendName) { if (!here) sound.stage('right'); if (!here || t.asking) here = performance.now() }
    if (here && performance.now() - here > (t.coming ? 6000 : 1500)) leave(true)
  }
  /** What the page has laid out comes onto the paper. Only what's different is written anew, and news one letter after the other. */
  const said = new Map<string, string>(); let struck = performance.now()
  const write = (): void => {
    if (!hung) return
    const { m } = hung.sheet(), r = el('.paper').getBoundingClientRect(), here = document.activeElement, met = t.state === 'together'
    const put = (id: string, as: string, letters: Parameters<Hung['write']>[2], lines: Parameters<Hung['write']>[3] = [], long = 0): void => { const now = as + m; if (said.get(id) === now) return; const first = !said.has(id); said.set(id, now); hung.write(0, id, letters, lines, first ? 0 : long) }
    const all = [...box.querySelectorAll('.in span, .in b')]; put('form', all.map(q => q.textContent).join(), all.flatMap(q => inked(q, r, m)))
    put('how', how.textContent + String(met), inked(how, r, m), [], 0.012 * how.textContent!.length)
    for (const f of [who, typed]) {
      const q = typedIn(f, r, m, f === here); put(f.className, `${f.value}|${f.scrollLeft}|${f === here}`, q.letters, [q.line])
      if (f === here) { put('cursor', `${f.className}${f.value}|${f.selectionEnd}|${f.scrollLeft}`, [], [q.cursor]); hung.stand = met ? null : [q.from - (f === who ? 0.6 : 0.52), q.line.y0 - 0.02] }
    }
    if (met || (here !== who && here !== typed)) { hung.stand = null; hung.show(0, 'cursor', false) }
  }
  /** once in every picture: the cursor blinks, and never while somebody types */
  const blink = (): void => { if (hung && document.activeElement instanceof HTMLInputElement && t.state !== 'together') hung.show(0, 'cursor', (performance.now() - struck) % 1060 < 560) }
  // where the sheet hangs when it has come to rest is where the page lies. Without paint it hangs on a drawn rope, pulled up a little by its weight
  const draw = (): void => {
    if (hung) { const q = hung.sheet(), p = el('.paper').style; box.style.setProperty('--m', `${q.m}px`); p.left = `${Math.round(q.x)}px`; p.top = `${Math.round(q.y)}px`; p.width = `${Math.round(q.w)}px`; p.height = `${Math.round(q.h)}px`; said.clear(); write(); return }
    const p = el('.paper'), w = p.offsetWidth, h = p.offsetHeight, u = innerHeight / 100, side = (innerWidth - w) / 2 + 12, a = w * 0.13, b = w * 0.87
    const rope = `M${-side} ${-u * 5}Q${-side * 0.3} ${-u * 1.2} ${a} ${-u * 0.5}Q${w / 2} ${u * 0.9} ${b} ${-u * 0.5}Q${w + side * 0.3} ${-u * 1.4} ${w + side} ${-u * 5.6}`
    p.firstElementChild!.innerHTML = `<path d="${rope}" fill="none" stroke="#120a2a" stroke-width="${u * 1.05}"/><path d="${rope}" fill="none" stroke="#fdf0d2" stroke-width="${u * 0.55}"/>` + sheet(w, h, 41, 'b', Math.max(2, u * 0.45)) + peg(a, u) + peg(b, u)
  }
  t.join(mine, name()); draw()
  const watch = setInterval(tell, 200); if (hung) hung.laid = blink
  addEventListener('resize', draw); void document.fonts.ready.then(draw)
  if (!hung) box.animate([{ opacity: 0, transform: 'translateY(6vh)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.3,.5,1)' })
  if (first && !who.value) { who.value = first.slice(0, who.maxLength); who.focus(); tell() } else { (who.value ? typed : who).focus(); tell() }

  let done: (into: boolean) => void = () => undefined
  const leave = (into: boolean): void => {
    if (going) return; going = true
    sound.play(into ? 'page' : 'uiBack'); clearInterval(watch); removeEventListener('resize', draw); removeEventListener('keydown', key, true); box.style.pointerEvents = 'none'
    if (into) t.call(name()); else { t.leave(); t.again() } // (whoever they were with the last time is looked for all the same)
    if (hung) { hung.laid = () => undefined; hung.tug(); box.classList.add('gone'); void hung.drop().then(() => { box.remove(); done(into) }); return }
    box.animate([{ transform: 'none', opacity: 1 }, { opacity: 0, transform: 'translateY(-10vh)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove())
    done(into)
  }
  const enter = (): void => {
    sound.play('enter')
    if (t.state === 'together') { leave(true); return }
    if (!typed.value.trim()) { if (document.activeElement === who) { t.call(name()); typed.focus() } else leave(true); return }
    const words = readCode(typed.value)
    if (!words) { note = askAgain(typed.value); tell(); return }
    if (words === mine) { note = 'Those are your own words. Type the ones the other laptop shows, or let the other one type yours.'; tell(); return }
    note = ''; calling = words; since = performance.now(); typed.value = ''; t.join(words, name(), true); tell()
  }
  const key = (e: KeyboardEvent): void => {
    if (t.asking) return // a question lies on top of this page (question.ts)
    e.stopPropagation(); sound.unlock()
    if (e.code === 'Escape') { e.preventDefault(); leave(false) } else if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (!e.repeat) enter() }
    // up, down and Tab go from one line to the other, so nobody needs a mouse
    else if (['ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) { e.preventDefault(); (document.activeElement === who ? typed : who).focus(); sound.play('key') }
  }
  addEventListener('keydown', key, true)
  who.addEventListener('change', () => t.call(name()))
  typed.addEventListener('input', () => { note = ''; tell() })
  // the cursor has moved: it's there at once
  for (const e of ['input', 'keyup', 'pointerup', 'focusin', 'scroll'] as const) box.addEventListener(e, () => { struck = performance.now(); tell() }, true)
  // every letter written on this paper is heard, as on the sign
  box.addEventListener('input', e => { const { data, inputType } = e as InputEvent; if (inputType?.startsWith('delete')) sound.play('erase'); else if (data) sound.play(data.endsWith(' ') ? 'space' : 'key', { key: data.slice(-1) }) })
  el('.go').addEventListener('click', () => { sound.unlock(); if (typed.value.trim() || t.state === 'together') enter(); else leave(true) })
  el('.back').addEventListener('click', () => leave(false))
  return new Promise(ok => { done = ok })
}
