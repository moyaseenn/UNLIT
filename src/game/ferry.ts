/**
 * The ferry: walk onto the boat at the left end of any street, or press M anywhere, pick one of the six
 * islands on the chart and one of its streets, and off it goes. Every island can be reached from the
 * first night on. What you lit stays lit.
 */
import { sound } from '../audio'
import { Ferry } from '../world/ferry'
import { road } from '../content/path'
import type { IslandId } from '../content/town'
import { ISLANDS } from '../world/islands'
import { pickOnTable, prepare, type Row, type Trip } from './chart'
import './ferry.css'
import type { Game } from './game'

/** Where every island lies on the chart, what you learn there, and its own shape in the water. */
const CHART: Record<IslandId, { name: string; says: string; x: number; y: number; hill: string; mark: string }> = {
  saltwick: { name: 'Saltwick', says: 'Python, from zero', x: 190, y: 430, hill: 'M-78 0C-70-16-44-20-30-34C-14-30 0-22 16-26C34-40 60-24 80 0Z', mark: 'M44-28L48-74L60-74L64-28ZM45-80H63L54-92Z' },
  deepwick: { name: 'Deepwick', says: 'Python, the deep end', x: 470, y: 505, hill: 'M-80 0C-66-30-40-44-10-40C20-52 58-34 82 0Z', mark: 'M-14 0C-16-26 22-26 20 0Z' },
  cogwick: { name: 'Cogwick', says: 'Java', x: 415, y: 270, hill: 'M-76 0C-60-26-30-34 4-32C34-34 60-20 78 0Z', mark: 'M-4-82l4-9 8 0 4 9 9-4 6 6-4 9 9 4 0 8-9 4 4 9-6 6-9-4-4 9-8 0-4-9-9 4-6-6 4-9-9-4 0-8 9-4-4-9 6-6zM4-70a9 9 0 1 0 .1 0z' },
  foxwick: { name: 'Foxwick', says: 'How AI thinks', x: 730, y: 385, hill: 'M-80 0C-62-18-30-26 0-24C34-26 62-16 82 0Z', mark: 'M-40-24L-8-62L24-24ZM-8-62V-76L8-70L-8-66M22-24L42-50L64-20Z' },
  starwick: { name: 'Starwick', says: 'Linear algebra', x: 700, y: 170, hill: 'M-74 0C-58-34-28-50 4-46C36-48 58-24 76 0Z', mark: 'M-22-46A24 24 0 0 1 26-46ZM8-60L30-88L36-82L16-54Z' },
  dawnwick: { name: 'Dawnwick', says: 'Machine learning', x: 985, y: 265, hill: 'M-84 0C-60-40-30-96 2-112C30-96 62-40 86 0Z', mark: 'M-9-112L-6-134H10L13-112ZM2-150a7 7 0 1 0 .1 0z' },
}
const NS = 'http://www.w3.org/2000/svg'
const el = (name: string, a: Record<string, string | number>, ...kids: (Node | string)[]): SVGElement => { const e = document.createElementNS(NS, name); for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v)); e.append(...kids); return e }

let boat: Ferry | null = null, stop: (() => void) | null = null

/** Called by the game every time an island was opened. */
export function harbor(g: Game): void {
  stop?.(); boat?.gone()
  const ferry = (boat = new Ferry(g.world)), off = g.each(dt => ferry.update(dt))
  const unspot = g.spot({ id: 'ferry', near: () => ferry.aboard(), at: () => ferry.sign(), label: 'Take the ferry', go: () => void sail(g) })
  // the way to the chart from anywhere, in the corner
  corner ??= mapKey()
  corner.onclick = () => { if (free(g)) void sail(g) }
  const watch = g.each(() => corner!.classList.toggle('in', free(g)))
  prepare(g)
  const press = (e: KeyboardEvent): void => { if (e.code === 'KeyM' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && free(g) && !(e.target as Element).closest?.('input, textarea, .cm-editor')) { e.preventDefault(); void sail(g) } }
  addEventListener('keydown', press)
  stop = () => { off(); unspot(); watch(); removeEventListener('keydown', press); stop = null }
}
let corner: HTMLButtonElement | null = null
const free = (g: Game): boolean => !g.busy && !g.scene && g.book.seen('name') && !g.titling
const mapKey = (): HTMLButtonElement => {
  const b = document.createElement('button'); b.className = 'map-key board'; b.tabIndex = -1; b.innerHTML = '<span class="cap">M</span><b>Map</b>'
  b.addEventListener('mousedown', e => e.preventDefault()); document.body.append(b); return b
}

/** The streets of an island. */
const streets = (g: Game, id: IslandId): Row[] => road.filter(r => r.island === id).map(r => ({
  name: r.name, lit: r.lessons.filter(h => g.book.level(h) >= 5).length, all: r.lessons.length, next: r.lessons.find(h => g.book.mine(h) < 5) ?? r.lessons[0]!,
}))

/** How many houses of an island are lit to the top, out of all that have a program. */
const lit = (g: Game, id: IslandId): [number, number] => { const all = road.filter(r => r.island === id).flatMap(r => r.lessons); return [all.filter(h => g.book.level(h) >= 5).length, all.length] }

async function sail(g: Game): Promise<void> {
  if (g.scene) return
  const here = g.world.island.id as IslandId
  g.scene = true; g.push = {}
  const to = await (g.world.paint ? pickOnTable(g, here, id => streets(g, id)) : pick(g, here))
  if (to) { await g.expect(to.id, to.house ?? undefined); g.guide.stop() } // (whoever called us stays where they are)
  // onto the boat at the landing, or straight to a door further up
  if (to?.house) g.sail(to.id, to.house)
  else if (to) { g.sail(to.id); const w = g.world; w.put(w.lot(0).s0 - 3.2); w.body.face = 1 }
  g.push = null; g.scene = false
  to?.away(); g.doorstep.again()
}

/** The chart as it was before there was a table, for computers that can't draw painted things. Resolves with the island you sailed to, once the boat has got there, or null when you stay. */
function pick(g: Game, here: IslandId): Promise<Trip | null> {
  const box = document.createElement('div'); box.className = 'chart'
  const svg = el('svg', { viewBox: '70 48 1040 555', role: 'listbox', 'aria-label': 'Where to?' }) as SVGSVGElement
  const from = CHART[here], way = el('path', { class: 'way' }) as SVGPathElement, ship = el('g', { class: 'ship' }, el('path', { d: 'M-22-4H22L15 10H-14Z', class: 'hull' }), el('path', { d: 'M-8-4V-16H10V-4Z', class: 'cabin' }), el('path', { d: 'M4-16V-26H9V-16Z', class: 'pipe' }))
  // waves, drawn once
  const waves = el('path', { class: 'waves', d: Array.from({ length: 70 }, (_, i) => { const x = (i * 173) % 1150, y = 60 + ((i * 97) % 520); return `M${x} ${y}q9-7 18 0t18 0` }).join('') })
  svg.append(waves, way)
  const keys = ISLANDS as readonly IslandId[], marks = new Map<IslandId, SVGElement>()
  let at = keys.indexOf(here), row = 0, sailing = false
  for (const id of keys) {
    const c = CHART[id], [n, all] = lit(g, id)
    const node = el('g', { class: 'isle', role: 'option', transform: `translate(${c.x} ${c.y})`, 'data-id': id },
      el('path', { d: c.hill, class: 'hill' }), el('path', { d: c.mark, class: 'mark' }), el('path', { d: 'M-90 3Q0 12 92 3', class: 'shore' }),
      el('text', { y: 34, class: 'name' }, c.name), el('text', { y: 56, class: 'says' }, id === here ? 'You are here' : c.says), el('text', { y: 76, class: 'count' }, n ? `${n} of ${all} houses lit` : `${all} houses, all dark`))
    node.addEventListener('click', () => { if (!sailing) { sound.play('uiMove'); turn(keys.indexOf(id)) } })
    svg.append(node); marks.set(id, node)
  }
  svg.append(ship)
  const hint = document.createElement('div'); hint.className = 'chart-keys'
  hint.innerHTML = '<span class="cap">←</span><span class="cap">→</span> island <span class="cap">↑</span><span class="cap">↓</span> street <span class="cap">Enter</span> go <span class="cap">P</span> postcard <span class="cap">Esc</span> stay'
  const title = document.createElement('h2'); title.textContent = 'Where to?'
  const list = document.createElement('div'); list.className = 'chart-streets'; list.addEventListener('mousedown', e => e.preventDefault())
  box.append(title, svg, list, hint); document.body.append(box)

  const route = (id: IslandId): string => { const b = CHART[id], mx = (from.x + b.x) / 2, my = Math.max(from.y, b.y) + 46; return `M${from.x + 100} ${from.y + 14}Q${mx} ${my} ${b.x - 100} ${b.y + 14}` }
  const show = (): void => {
    const id = keys[at]!
    for (const [k, m] of marks) { m.classList.toggle('on', k === id); m.classList.toggle('here', k === here); m.setAttribute('aria-selected', String(k === id)) }
    if (id === here) { way.setAttribute('d', 'M0 0'); ship.setAttribute('transform', `translate(${from.x + 104} ${from.y + 12})`) } else { way.setAttribute('d', route(id)); const p = way.getPointAtLength(0); ship.setAttribute('transform', `translate(${p.x} ${p.y})`) }
    list.replaceChildren(...rows().map((r, i) => {
      const b = document.createElement('button'); b.tabIndex = -1; b.className = i === row ? 'on' : ''; b.append(r.name); const n = document.createElement('small'); n.textContent = r.lit === r.all ? 'all lit' : `${r.lit} of ${r.all}`; b.append(n)
      b.addEventListener('click', () => { if (!sailing) { row = i; show(); void go() } }); return b
    }))
  }
  const rows = (): Row[] => streets(g, keys[at]!)
  /** another island, and there the first street with a dark house */
  const turn = (to: number): void => { at = (to + keys.length) % keys.length; row = Math.max(0, rows().findIndex(r => r.lit < r.all)); show() }
  let done: (v: Trip | null) => void = () => {}
  const away = (): void => { removeEventListener('keydown', key, true); box.classList.remove('in'); setTimeout(() => box.remove(), 600) }
  async function go(): Promise<void> {
    if (sailing) return
    const id = keys[at]!, trip: Trip = { id, house: row > 0 || id === here ? rows()[row]!.next : null, away }
    sailing = true; box.classList.add('sailing')
    if (id === here) { sound.play('uiPick'); setTimeout(() => done(trip), 260); return }
    sound.play('ferry')
    // casting off, full steam, and slowing down for the landing: a boat has no brakes
    const n = way.getTotalLength(), time = Math.min(3.4, 1.7 + n / 420), t0 = performance.now()
    await new Promise<void>(ok => { const step = (now: number): void => {
      const t = Math.min(1, (now - t0) / 1000 / time), s = t * t * t * (t * (6 * t - 15) + 10), p = way.getPointAtLength(s * n), q = way.getPointAtLength(Math.min(n, s * n + 4))
      const back = q.x < p.x || (s > 0.99 && keys[at] && CHART[keys[at]!].x < from.x) ? -1 : 1
      ship.setAttribute('transform', `translate(${p.x} ${p.y + 1.6 * Math.sin(now / 260)}) scale(${back} 1) rotate(${2.4 * Math.sin(now / 420)})`)
      if (t < 1) requestAnimationFrame(step); else ok()
    }; requestAnimationFrame(step) })
    done(trip)
  }
  const key = (e: KeyboardEvent): void => {
    e.stopPropagation(); if (sailing || e.repeat) return
    const by = ({ ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1 } as Record<string, number>)[e.code] ?? 0, up = ({ ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 } as Record<string, number>)[e.code] ?? 0
    if (by) { e.preventDefault(); sound.play('uiMove'); turn(at + by) }
    else if (up) { e.preventDefault(); const n = rows().length; row = (row + up + n) % n; sound.play('uiMove'); show() }
    else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); void go() }
    else if (e.code === 'KeyP') { e.preventDefault(); away(); done(null); void g.postcards.ask() }
    else if (e.code === 'Escape' || e.code === 'KeyM') { sound.play('uiBack'); away(); done(null) }
  }
  addEventListener('keydown', key, true)
  turn(at); requestAnimationFrame(() => box.classList.add('in')); sound.play('page')
  return new Promise(ok => { done = ok })
}
