/** The paper two players meet on: what you're called, the words you read out loud, and the place where you type the other one's. */
import { makeCode, misread, readCode, type Trouble } from '../net/room'
import { sound } from '../audio'
import { peg, sheet } from '../stage/paper'
import type { Game } from './game'
import { Kept } from './kept'
import { Together } from './together'

/** What stands in the way, and what a person can do about it. */
const TROUBLE: Record<Trouble, string> = {
  offline: 'I can’t get out to the internet from here. Is the Wi-Fi on? School and hotel Wi-Fi often block this, a phone’s hotspot works. You can go in alone already, I keep trying.',
  blocked: 'I found the other laptop, but this Wi-Fi keeps you two apart. Put both laptops on the same phone hotspot. I keep trying.',
  full: 'That room is full. Let the other one type your words instead.',
  version: 'One of you has a much older UNLIT, so you two can’t play together yet. Put the newest file on both laptops.',
}
/** The words don't open a room: say which part to ask for again. */
function askAgain(typed: string, like: string): string {
  const { part, said } = misread(typed)
  if (part === 'word') return `I don’t know the word “${said}”. Ask how it’s spelled.`
  if (part === 'number') return said ? `No paper has the number ${said} on it. Ask for the number again, one digit at a time.` : `The number is missing. It’s two words and a number, like ${like}.`
  return `I need two words and a number, like ${like}.`
}
/** Nobody waits longer than this without being told what to look at. */
const SLOW = 9000

/** True: into the town, with the other one or before them. False: back to the first picture. */
export function meet(g: Game): Promise<boolean> {
  const t = g.together, box = document.createElement('div'), mine = Together.room || makeCode(), plain = (words: string): string => words.replaceAll('-', ' ')
  box.className = 'meet'
  box.innerHTML = `<div class="paper"><svg></svg><div class="in">
    <label><span>What do they call you?</span><input class="who" maxlength="16" spellcheck="false" autocomplete="off" autocapitalize="words"></label>
    <div class="two"><div><span>Read this out loud</span><b class="words"></b></div><label><span>or type what the other one reads</span><input class="typed" maxlength="60" spellcheck="false" autocomplete="off" autocapitalize="none" placeholder="word word 00"></label></div>
    <p class="how" role="status"></p></div></div>
    <div class="does"><button type="button" class="go"><span class="cap">Enter</span> <span class="what"></span></button><button type="button" class="back"><span class="cap">Esc</span> Back</button></div>`
  const el = <T extends HTMLElement>(q: string): T => box.querySelector<T>(q)!
  const who = el<HTMLInputElement>('.who'), typed = el<HTMLInputElement>('.typed'), how = el('.how'), what = el('.what')
  who.value = Together.name || (g.book instanceof Kept ? g.book.keeper.player().name.v : ''); el('.words').textContent = plain(mine)
  document.body.append(box)

  const name = (): string => who.value.trim() || 'friend'
  /** the words we call, once somebody typed them, and since when */
  let calling = '', since = performance.now(), note = '', here = 0
  const tell = (): void => {
    const met = t.state === 'together', trouble = t.trouble, long = performance.now() - since > SLOW
    const says = met ? (t.friendName ? `${t.friendName} is here.` : 'I hear somebody.')
      : note ? note
      : trouble ? TROUBLE[trouble]
      : t.state === 'joining' ? (long ? 'The way out to the internet is slow here. I keep trying.' : 'One moment.')
      : calling ? (long ? `Nobody answers yet. Does the other laptop show “${plain(calling)}” right now? I keep calling.` : `Calling “${plain(calling)}”.`)
      : 'I’m listening. As soon as the other one has typed your words, you’re both in.'
    if (how.textContent !== says) how.textContent = says
    box.classList.toggle('met', met)
    what.textContent = typed.value.trim() ? 'Call them' : document.activeElement === who ? 'Next' : 'Go in, they can come later'
    // they're both here: a moment to read it, and in. Whoever's town is only on the other laptop waits until it's here, but never for long
    if (met && t.friendName) { if (!here) sound.stage('right'); if (!here || t.asking) here = performance.now() }
    if (here && performance.now() - here > (t.coming ? 6000 : 1500)) leave(true)
  }
  // it hangs on the same rope as the two papers before it, pulled up a little by its weight
  const draw = (): void => {
    const p = el('.paper'), w = p.offsetWidth, h = p.offsetHeight, u = innerHeight / 100, side = (innerWidth - w) / 2 + 12, a = w * 0.13, b = w * 0.87
    const rope = `M${-side} ${-u * 5}Q${-side * 0.3} ${-u * 1.2} ${a} ${-u * 0.5}Q${w / 2} ${u * 0.9} ${b} ${-u * 0.5}Q${w + side * 0.3} ${-u * 1.4} ${w + side} ${-u * 5.6}`
    p.firstElementChild!.innerHTML = `<path d="${rope}" fill="none" stroke="#120a2a" stroke-width="${u * 1.05}"/><path d="${rope}" fill="none" stroke="#fdf0d2" stroke-width="${u * 0.55}"/>` + sheet(w, h, 41, 'b', Math.max(2, u * 0.45)) + peg(a, u) + peg(b, u)
  }
  t.join(mine, name()); draw()
  const watch = setInterval(tell, 200)
  addEventListener('resize', draw); void document.fonts.ready.then(draw)
  box.animate([{ opacity: 0, transform: 'translateY(6vh)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.3,.5,1)' })
  ;(who.value ? typed : who).focus(); tell()

  let done: (into: boolean) => void = () => undefined, going = false
  const leave = (into: boolean): void => {
    if (going) return; going = true
    sound.play(into ? 'page' : 'uiBack'); clearInterval(watch); removeEventListener('resize', draw); removeEventListener('keydown', key, true); box.style.pointerEvents = 'none'
    if (into) t.call(name()); else t.leave()
    box.animate([{ transform: 'none', opacity: 1 }, { opacity: 0, transform: 'translateY(-10vh)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove())
    done(into)
  }
  const enter = (): void => {
    sound.play('enter')
    if (!typed.value.trim()) { if (document.activeElement === who) { t.call(name()); typed.focus() } else leave(true); return }
    const words = readCode(typed.value)
    if (!words) { note = askAgain(typed.value, plain(mine)); tell(); return }
    if (words === mine) { note = 'Those are your own words. Type the ones the other laptop shows, or let the other one type yours.'; tell(); return }
    note = ''; calling = words; since = performance.now(); typed.value = ''; t.join(words, name(), true); tell()
  }
  const key = (e: KeyboardEvent): void => {
    if (t.asking) return // a question lies on top of this page (question.ts)
    e.stopPropagation(); sound.unlock()
    if (e.code === 'Escape') { e.preventDefault(); leave(false) } else if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (!e.repeat) enter() }
  }
  addEventListener('keydown', key, true)
  who.addEventListener('change', () => t.call(name()))
  typed.addEventListener('input', () => { note = ''; tell() })
  // every letter written on this paper is heard, as on the sign
  box.addEventListener('input', e => { const { data, inputType } = e as InputEvent; if (inputType?.startsWith('delete')) sound.play('erase'); else if (data) sound.play(data.endsWith(' ') ? 'space' : 'key', { key: data.slice(-1) }) })
  el('.go').addEventListener('click', () => { sound.unlock(); if (typed.value.trim()) enter(); else leave(true) })
  el('.back').addEventListener('click', () => leave(false))
  return new Promise(ok => { done = ok })
}
