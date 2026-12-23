/** One paper with a question on it and two or three keys, for the rare moments when only a person knows the answer. It hangs from two cords like the page two people meet on, and the town holds still behind it. */
import { sound } from '../audio'
import { hanging } from '../stage/paper'
import type { Game } from './game'

export interface Question { says: string; yes: string; no: string }

/** a key and what it does */
export type Way = readonly [key: 'Enter' | 'Esc' | 'B' | 'N' | '1' | '2' | '3', does: string]

/** True for Enter, false for Esc. */
export const question = async (g: Game, { says, yes, no }: Question): Promise<boolean> => (await ask(g, says, [['Enter', yes], ['Esc', no]])) === 'Enter'

/** The key they pressed. */
export async function ask(g: Game, says: string, ways: readonly Way[]): Promise<Way[0]> {
  // nobody is asked in the middle of a program or a scene. The first picture is no scene, there it's the best moment
  await g.until(() => g.titling || (!g.busy && !g.scene))
  const still = !g.titling, rope = g.rope?.up ? g.rope : null, hung = g.world.hung
  // whatever they're typing doesn't go into the page below
  const had = document.activeElement as HTMLElement | null; had?.blur()
  // one paper at a time: what hangs on the rope is let go, and pulled up again when they've said it
  const page = !rope && hung ? document.querySelector('.meet.hung:not(.gone)') : null
  if (rope) await rope.away(); else if (page) await hung!.drop()
  if (still) { g.scene = true; g.push = {}; g.input.let(); g.input.free = false; g.hints.clear() }
  const box = document.createElement('div'); box.className = `meet asks${still ? ' street' : ''}`; box.setAttribute('role', 'dialog')
  box.innerHTML = `<div class="paper"><svg></svg><div class="in"><b></b></div></div>
    <div class="does board">${ways.map(([cap]) => `<button type="button"><span class="cap">${cap}</span> <span></span></button>`).join('')}</div>`
  box.querySelector('b')!.textContent = says
  const buttons = [...box.querySelectorAll<HTMLElement>('button')]; buttons.forEach((b, i) => { b.lastElementChild!.textContent = ways[i]![1] })
  document.body.append(box)
  const paper = box.firstElementChild as HTMLElement
  const draw = (): void => {
    paper.firstElementChild!.innerHTML = hanging(paper.offsetWidth, paper.offsetHeight, 59, innerHeight / 100)
  }
  draw(); addEventListener('resize', draw); void document.fonts.ready.then(draw)
  sound.play('page')
  box.animate([{ opacity: 0, transform: 'translateY(-8vh)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.3,.5,1)' })
  let key: (e: KeyboardEvent) => void = () => undefined
  const answer = await new Promise<Way[0]>(done => {
    key = e => {
      e.stopPropagation(); if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      const cap = e.code === 'Escape' ? 'Esc' : e.code === 'NumpadEnter' ? 'Enter' : e.code.replace(/^(Key|Digit|Numpad)/, ''), way = ways.find(w => w[0] === cap)
      if (way) { e.preventDefault(); done(way[0]) }
    }
    addEventListener('keydown', key, true)
    buttons.forEach((b, i) => b.addEventListener('click', () => done(ways[i]![0])))
  })
  removeEventListener('keydown', key, true); removeEventListener('resize', draw)
  sound.play(answer === 'Esc' ? 'uiBack' : 'enter'); box.style.pointerEvents = 'none'
  box.animate([{ transform: 'none', opacity: 1 }, { opacity: 0, transform: 'translateY(-10vh)' }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove())
  if (still) { g.push = null; g.input.let(); g.input.free = true; g.scene = false }
  if (had?.isConnected) had.focus()
  rope?.back(); if (page?.isConnected && !page.classList.contains('gone')) hung!.raise(0.15)
  return answer
}

/**
 * The place where the lights are kept didn't open, and that's not the same as somebody new. So before anything begins from the start, they say which of the two it is.
 */
export async function lost(g: Game): Promise<void> {
  const again = await question(g, { says: 'If you’ve been here before, I can’t get at your lights right now. They should be back when you open UNLIT once more.', yes: 'Open it once more', no: 'I’m new here' })
  if (again) { location.reload(); await new Promise(() => undefined) }
}
