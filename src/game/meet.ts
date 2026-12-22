/** The paper two players meet on: what you're called, the words one of you reads out loud, and the place where the other one types them. */
import { makeCode, readCode, type Trouble } from '../net/room'
import { sound } from '../audio'
import { sheet } from '../stage/paper'
import type { Game } from './game'
import { Together } from './together'

const TROUBLE: Record<Trouble, string> = {
  offline: 'I can’t get out to the internet right now. I keep trying.',
  blocked: 'I can see the other laptop, but something between you lets nothing through. Try it with both on the same Wi-Fi.',
  full: 'That room is full.',
  version: 'The other laptop has an older UNLIT. You both need the same file.',
}

/** True: into the town, with the other one or before them. False: back to the first picture. */
export function meet(g: Game): Promise<boolean> {
  const t = g.together, box = document.createElement('div')
  let mine = Together.room || makeCode(), into = false
  box.className = 'meet'
  box.innerHTML = `<div class="paper"><svg></svg><div class="in">
    <label><span>What do they call you?</span><input class="who" maxlength="16" spellcheck="false" autocomplete="off" autocapitalize="words"></label>
    <div class="two"><div><span>Read this out loud</span><b class="words"></b></div><label><span>or type what the other one reads</span><input class="typed" maxlength="40" spellcheck="false" autocomplete="off" autocapitalize="none" placeholder="word word 00"></label></div>
    <p class="how" role="status"></p></div></div>
    <div class="does"><button type="button" class="go"><span class="cap">Enter</span> <span class="what"></span></button><button type="button" class="back"><span class="cap">Esc</span> Back</button></div>`
  const el = <T extends HTMLElement>(q: string): T => box.querySelector<T>(q)!
  const who = el<HTMLInputElement>('.who'), typed = el<HTMLInputElement>('.typed'), how = el('.how'), what = el('.what')
  who.value = Together.name
  document.body.append(box)

  const name = (): string => who.value.trim() || 'friend'
  const show = (): void => { el('.words').textContent = mine.replaceAll('-', ' ') }
  let note = ''
  const tell = (): void => {
    const l = t.link, met = l?.state() === 'together'
    how.textContent = note || (met ? `${t.friendName} is here.` : l?.trouble() ? TROUBLE[l.trouble()!] : into ? 'Calling the other laptop.' : 'I’m listening. As soon as the other one has typed your words, you’re both in.')
    box.classList.toggle('met', met && !note)
    what.textContent = typed.value.trim() ? 'Call them' : 'Go in, they can come later'
  }
  let off = (): void => undefined
  const open = (words: string): void => {
    if (t.link?.code !== words) t.join(words, name())
    off(); off = t.link!.onState(() => { tell(); if (t.link?.state() === 'together' && !note) soon() })
  }
  const draw = (): void => { const p = el('.paper'); p.firstElementChild!.innerHTML = sheet(p.offsetWidth, p.offsetHeight, 41, 'b', Math.max(2, innerHeight * 0.0045)) }
  show(); open(mine); tell(); draw()
  addEventListener('resize', draw); void document.fonts.ready.then(draw)
  box.animate([{ opacity: 0, transform: 'translateY(6vh)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.3,.5,1)' })
  ;(who.value ? typed : who).focus()

  let done: (into: boolean) => void = () => undefined, going = false
  const shut = (yes: boolean): void => {
    off(); removeEventListener('resize', draw); removeEventListener('keydown', key, true); box.style.pointerEvents = 'none'
    box.animate([{ transform: 'none', opacity: 1 }, { opacity: 0, transform: 'translateY(-10vh)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove())
    done(yes)
  }
  const leave = (yes: boolean): void => { if (going) return; going = true; if (yes) t.call(name()); else t.leave(); shut(yes) }
  /** They're both here: a moment to read it, and in. */
  const soon = (): void => { sound.stage('right'); setTimeout(() => { if (t.link?.state() === 'together' && box.isConnected) leave(true) }, 1500) }
  const enter = (): void => {
    if (document.activeElement === who && !typed.value.trim()) { t.call(name()); typed.focus(); return }
    if (!typed.value.trim()) { leave(true); return }
    const words = readCode(typed.value)
    if (!words) { note = `Two words and a number, like ${mine.replaceAll('-', ' ')}.`; tell(); return }
    note = ''; into = words !== mine; mine = words; show(); typed.value = ''; open(words); tell()
  }
  const key = (e: KeyboardEvent): void => {
    e.stopPropagation(); sound.unlock()
    if (e.code === 'Escape') { e.preventDefault(); leave(false) } else if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (!e.repeat) enter() }
  }
  addEventListener('keydown', key, true)
  who.addEventListener('change', () => t.call(name()))
  typed.addEventListener('input', () => { note = ''; tell() })
  el('.go').addEventListener('click', () => { sound.unlock(); if (typed.value.trim()) enter(); else leave(true) })
  el('.back').addEventListener('click', () => leave(false))
  return new Promise(ok => { done = ok })
}
