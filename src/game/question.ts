/** One paper with a question on it and two keys, for the rare moments when only a person knows the answer. It looks like the page two people meet on, and the town holds still behind it. */
import { sound } from '../audio'
import { peg, sheet } from '../stage/paper'
import type { Game } from './game'

export interface Question { says: string; yes: string; no: string }

/** True for Enter, false for Esc. */
export async function question(g: Game, { says, yes, no }: Question): Promise<boolean> {
  // nobody is asked in the middle of a program or a scene. The first picture is no scene, there it's the best moment
  await g.until(() => g.titling || (!g.busy && !g.scene))
  const still = !g.titling
  if (still) { g.scene = true; g.push = {}; g.input.let(); g.input.free = false; g.hints.clear() }
  const box = document.createElement('div'); box.className = `meet asks${still ? ' street' : ''}`; box.setAttribute('role', 'dialog')
  box.innerHTML = `<div class="paper"><svg></svg><div class="in"><b></b></div></div>
    <div class="does board"><button type="button"><span class="cap">Enter</span> <span></span></button><button type="button"><span class="cap">Esc</span> <span></span></button></div>`
  box.querySelector('b')!.textContent = says
  const [go, back] = box.querySelectorAll('button') as unknown as [HTMLElement, HTMLElement]; go.lastElementChild!.textContent = yes; back.lastElementChild!.textContent = no
  // whatever they're typing doesn't go into the page below
  const had = document.activeElement as HTMLElement | null; had?.blur()
  document.body.append(box)
  const paper = box.firstElementChild as HTMLElement
  const draw = (): void => {
    const w = paper.offsetWidth, h = paper.offsetHeight, u = innerHeight / 100
    paper.firstElementChild!.innerHTML = [w * 0.13, w * 0.87].map(x => `<path d="M${x} ${-u * 110}V0" stroke="#120a2a" stroke-width="${u * 0.7}"/>`).join('') + sheet(w, h, 59, 'b', Math.max(2, u * 0.45)) + peg(w * 0.13, u) + peg(w * 0.87, u)
  }
  draw(); addEventListener('resize', draw); void document.fonts.ready.then(draw)
  sound.play('page')
  box.animate([{ opacity: 0, transform: 'translateY(-8vh)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.3,.5,1)' })
  let key: (e: KeyboardEvent) => void = () => undefined
  const answer = await new Promise<boolean>(done => {
    key = e => {
      e.stopPropagation(); if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Escape') { e.preventDefault(); done(e.code !== 'Escape') }
    }
    addEventListener('keydown', key, true)
    go.addEventListener('click', () => done(true)); back.addEventListener('click', () => done(false))
  })
  removeEventListener('keydown', key, true); removeEventListener('resize', draw)
  sound.play(answer ? 'enter' : 'uiBack'); box.style.pointerEvents = 'none'
  box.animate([{ transform: 'none', opacity: 1 }, { opacity: 0, transform: 'translateY(-10vh)' }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove())
  if (still) { g.push = null; g.input.let(); g.input.free = true; g.scene = false }
  if (had?.isConnected) had.focus()
  return answer
}

/**
 * The place where the lights are kept didn't open, and that's not the same as somebody new. So before anything begins from the start, they say which of the two it is.
 */
export async function lost(g: Game): Promise<void> {
  const again = await question(g, { says: 'If you’ve been here before, I can’t get at your lights right now. They should be back when you open UNLIT once more.', yes: 'Open it once more', no: 'I’m new here' })
  if (again) { location.reload(); await new Promise(() => undefined) }
}
