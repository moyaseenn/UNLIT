/**
 * The captain's table in the game (what stands on it: src/world/chart.ts). M or the ferry brings you there:
 * left and right pick an island, up and down one of its streets, Enter goes, P makes a postcard (postcard.ts), Esc or M stays, and all of it works with the mouse too.
 * It's built bit by bit while you walk, so it opens at once, and while it's closed it costs nothing at all.
 */
import { sound } from '../audio'
import type { IslandId } from '../content/town'
import { ChartTable, NAMES, type Hit } from '../world/chart'
import { NUMBER } from '../world/chart-isles'
import { ISLANDS } from '../world/islands'
import './chart.css'
import type { Game } from './game'

/** A street of an island: how many of its houses are lit to the top, and the first house that isn't. */
export interface Row { name: string; lit: number; all: number; next: string }
export interface Trip { id: IslandId; /** null is the landing, with the boat */ house: string | null; away(): void }

let table: ChartTable | null = null, off: (() => void) | null = null
/** Builds the table while somebody walks, one small piece every few pictures, once the town has settled. */
export function prepare(g: Game): void {
  if (table || off || !g.world.paint) return; let t = 0
  off = g.each(dt => { if ((t += dt) < 2 || g.busy || g.scene) return; t = 1.8; table ??= new ChartTable(g.world.ink); if (table.step()) { off?.(); off = null } })
}

/** The table. Resolves with the island you sailed to, once the boat has got there, or null when you stay. */
export function pickOnTable(g: Game, here: IslandId, streets: (id: IslandId) => Row[]): Promise<Trip | null> {
  off?.(); off = null; const w = g.world, t = (table ??= new ChartTable(w.ink)), keys = ISLANDS as readonly IslandId[], every = w.every, floors = (h: string): number => { const n = g.book.level(h); return n >= 5 ? 1 : n * 0.12 }
  const box = document.createElement('div'), say = document.createElement('p'); box.className = 'table'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Where to?'); say.setAttribute('aria-live', 'polite'); box.append(say); document.body.append(box)
  let at = keys.indexOf(here), row = 0, sailing = false, open = false, gone = false, done: (v: Trip | null) => void = () => {}
  const rows = (): Row[] => streets(keys[at]!)
  const show = (): void => {
    if (!open) return; const id = keys[at]!, list = rows(), name = NAMES.find(n => n[0] === id)!, r = list[row]!, lit = list.reduce((s, q) => s + q.lit, 0), all = list.reduce((s, q) => s + q.all, 0)
    t.pick(id, row); t.write({ name: name[1], here: id === here, lit, all, rows: list, row }); box.dataset.id = id; box.dataset.row = String(row); say.textContent = `${name[1]}, ${name[2]}. ${r.name}, ${r.lit === r.all ? 'all lit' : `${r.lit} of ${r.all} lit`}`
  }
  /** another island, and there the first street with a dark house */
  const turn = (to: number): void => { at = (to + keys.length) % keys.length; row = Math.max(0, rows().findIndex(r => r.lit < r.all)); show() }
  const step = (by: number): void => { const n = rows().length; row = (row + by + n) % n; sound.play('uiMove'); show() }
  // the street stands still behind it, and nobody draws it: only the table is on the screen
  const stop = g.each(dt => { if (open) t.draw(dt, innerWidth, innerHeight) })
  /** back to the street: a blink of dark, and behind it the picture changes */
  const away = (): void => {
    if (gone) return; gone = true; removeEventListener('keydown', key, true); removeEventListener('pointermove', over); box.classList.add('dark'); box.style.cursor = ''
    if (!sailing) g.mood(); setTimeout(() => { open = false; stop(); w.every = every; w.ink.sharpen(0); w.ink.freshShadows(); document.body.classList.remove('at-table'); box.classList.remove('dark'); setTimeout(() => box.remove(), 260) }, 150)
  }
  const stay = (): void => { if (sailing) return; sound.play('uiBack'); away(); done(null) }
  /** the postcard is asked for in the street, where there's something to see */
  const card = (): void => { if (sailing) return; stay(); void g.postcards.ask() }
  const go = async (): Promise<void> => {
    if (sailing) return; const id = keys[at]!, trip: Trip = { id, house: row > 0 || id === here ? rows()[row]!.next : null, away }; sailing = true; box.classList.add('sailing')
    if (id === here) { sound.play('uiPick'); setTimeout(() => done(trip), 260); return }
    // casting off, full steam, and slowing down for the landing: a boat has no brakes
    sound.play('ferry'); const time = Math.min(3.4, 1.7 + t.far / 6); let s = 0; await new Promise<void>(ok => { const end = g.each(dt => { s = Math.min(1, s + dt / time); t.sail(s * s * s * (s * (6 * s - 15) + 10), dt); if (s >= 1) { end(); ok() } }) }); done(trip)
  }
  const key = (e: KeyboardEvent): void => {
    e.stopPropagation(); if (sailing || e.repeat) return
    const by = ({ ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1 } as Record<string, number>)[e.code] ?? 0, up = ({ ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 } as Record<string, number>)[e.code] ?? 0
    if (by) { e.preventDefault(); sound.play('uiMove'); turn(at + by) } else if (up) { e.preventDefault(); step(up) } else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); void go() } else if (e.code === 'KeyP') { e.preventDefault(); card() } else if (e.code === 'Escape' || e.code === 'KeyM') { e.preventDefault(); stay() }
  }
  const under = (e: MouseEvent): Hit | null => (open && !sailing ? t.hit(e.clientX / innerWidth, e.clientY / innerHeight) : null), real = (h: Hit | null): boolean => !!h && (h.row === undefined || h.row < rows().length)
  const over = (e: PointerEvent): void => { box.style.cursor = real(under(e)) ? 'pointer' : '' }
  box.addEventListener('mousedown', e => e.preventDefault())
  box.addEventListener('click', e => {
    const h = under(e); if (!h || !real(h)) return
    if (h.isle) { sound.play('uiMove'); turn(keys.indexOf(h.isle)) } else if (h.row !== undefined) { row = h.row; show(); void go() } else if (h.key === 'go') void go(); else if (h.key === 'card') card(); else if (h.key === 'stay') stay(); else if (h.key === 'left' || h.key === 'right') { sound.play('uiMove'); turn(at + (h.key === 'left' ? -1 : 1)) } else step(h.key === 'up' ? -1 : 1)
  })
  addEventListener('keydown', key, true); addEventListener('pointermove', over)
  turn(at); sound.play('page'); void box.offsetWidth; box.classList.add('dark')
  setTimeout(() => { if (gone) return; document.body.classList.add('at-table'); t.finish(); t.put(here); t.rang = (n, of) => sound.play('lamp', { n, of, gain: 0.8 }); const late = (h: string): boolean => g.book.level(h) >= 5 && !g.book.seen(`map:${h}`); t.lit(floors, late); for (const h of NUMBER.keys()) if (late(h)) g.book.see(`map:${h}`); open = true; show(); sound.music('map'); w.every = Infinity; w.ink.sharpen(1); t.draw(0, innerWidth, innerHeight); box.classList.remove('dark') }, 130)
  return new Promise(ok => { done = ok })
}
