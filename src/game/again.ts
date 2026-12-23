/**
 * "Do you want to go on from there?" The first picture asks it as soon as somebody has lit anything, and says where they stopped, so nobody ever has to wonder if it's all still
 * there. Next to Continue hangs a paper for somebody new. Nothing is ever thrown away for that: every town stays in the save, and the same paper leads back to it.
 */
import { nameOf, places } from '../content/town/all'
import type { Player } from '../play/player'
import { ownLights, playFor } from '../play/progress'
import { hanging } from '../stage/paper'
import type { Game } from './game'
import { Kept } from './kept'
import { ask, type Way } from './question'

const lights = (n: number): string => (n === 1 ? 'one light' : `${n} lights`)
/** everybody else on this laptop who has lit something */
const others = (g: Game): Player[] => { if (!(g.book instanceof Kept)) return []; const { keeper } = g.book, me = keeper.player(); return keeper.players().filter(p => p.id !== me.id && ownLights(p) > 0).slice(0, 3) }

/** The question on the first picture. Null for somebody who hasn't lit anything yet. */
export function whereWeStopped(g: Game): string | null {
  if (!(g.book instanceof Kept)) return null
  const me = g.book.keeper.player(), all = ownLights(me), lot = g.book.stand()?.lot ?? '', on = Math.min(4, g.book.level(lot)), name = me.name.v
  if (!all || !g.book.seen('opening')) return null
  const there = !places.has(lot) ? `You’ve got ${lights(all)} on in town.` : on === 4 ? `You stopped at ${nameOf(lot)}, with all of its lights on.` : on ? `You stopped at ${nameOf(lot)}, with ${on} of its 4 lights on.` : `You were about to light ${nameOf(lot)}.`
  return `Welcome back${name ? `, ${name}` : ''}. ${there} Do you want to go on from there?`
}

/** The question hangs over the roofs on two cords, for as long as `there` says so. Nobody presses anything on it: the answers are the papers on the rope below. */
export function askOver(g: Game, says: string, there: () => boolean): () => void {
  const box = document.createElement('div'); box.className = 'meet over'; box.innerHTML = '<div class="paper"><svg></svg><div class="in"><b></b></div></div>'
  box.querySelector('b')!.textContent = says; document.body.append(box)
  const paper = box.firstElementChild as HTMLElement, draw = (): void => { paper.firstElementChild!.innerHTML = hanging(paper.offsetWidth, paper.offsetHeight, 59, innerHeight / 100) }
  draw(); addEventListener('resize', draw); void document.fonts.ready.then(draw)
  // it comes down on its cords a moment after the letters, so one thing happens after the other
  let up = 1, age = 0
  const stop = g.each(dt => { age += dt; const to = there() && age > 1.1 ? 0 : 1; up += (to - up) * (1 - Math.exp(-dt * 7)); box.style.transform = `translateY(${(-up * 130).toFixed(1)}%)`; box.style.visibility = up > 0.995 ? 'hidden' : '' })
  return () => { stop(); removeEventListener('resize', draw); box.remove() }
}

/** What the third paper says, or null when there's nobody it could be for. */
export const paperForOthers = (g: Game): string | null => (others(g).length ? 'Other towns' : whereWeStopped(g) ? 'Start new' : null)

/** Somebody else sits down: one of the others from this laptop, or somebody new. The page opens once more with their town. */
export async function anotherTown(g: Game): Promise<void> {
  if (!(g.book instanceof Kept)) return
  const { keeper } = g.book, rest = others(g), mine = ownLights(keeper.player())
  const says = rest.length ? 'Whose town is it tonight? Every town here stays the way it is.' : `Somebody new starts with a dark town. Yours with its ${lights(mine)} stays just as it is, and you get back to it from here.`
  const ways: Way[] = [...rest.map((p, i): Way => [(['1', '2', '3'] as const)[i]!, `${p.name.v || 'The town'} with ${lights(ownLights(p))}`]), ['N', 'Start new'], ['Esc', 'Go back']]
  const key = await ask(g, says, ways); if (key === 'Esc') return
  if (key === 'N') { keeper.begin(); keeper.change((p, at) => playFor(p, 0, at)) } else keeper.choose(rest[Number(key) - 1]!.id)
  await keeper.flush(); location.reload(); await new Promise(() => undefined)
}
