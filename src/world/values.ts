/**
 * The values a program works with. They hang on cords from the arm of the crane, beside the order: paper lanterns for numbers and words, rows of small
 * ones on a rail for lists, a little house for an object. The page says what hangs where and what it's made of (stage/wire.ts, stage/lantern.ts) and
 * writes on it. Here it's built, let down, hauled up again, it swings, and it turns round when there's something new to read on it. The page asks how
 * far, so its letters go along.
 *
 * In the sign's own metres, DOTS of the page long each: x to the right from the middle of the sign, y up, 0 at the lower edge of the arm.
 */
import { Group, Vector3 } from 'three'
import { noise } from '../audio/noise'
import { cloth, cord, loaf, wood } from './fronts/tower/forms'
import { lathe, rod } from './fronts/tower/build'
import { FACE, moved, shift } from './fronts/tower/kit'
import type { Part } from '../stage/lantern'
import type { Hung } from '../stage/wire'
import { gust } from '../physics/wind'
import type { Rule } from './pieces'
import type { V2, V3 } from './pen'
import { clear, prop, type Put } from './prop'
import type { World } from './world'

/** how far in front of the sign's face the lanterns hang, and the paper one reads from */
const OUT = 0.25, FRONT = 0.36
/** seconds until the ones that go up are behind the arm. Only then others come down */
const OUT_OF_THE_WAY = 0.24
/** seconds a lantern takes to turn round its cord */
const TURN = 0.46
/** it hangs: from here on it only sinks by a few dots more */
const THERE = 0.05, P = new Vector3()
/** the size of the page's letters the pieces are built for. Lanterns with other letters are the same pieces, smaller or bigger */
const EM = 20
const GOLD = 'lampGold skin', PAPER = { lines: 0.15, ink: 1.2 }
const RULES: Record<string, Rule> = {
  int: [GOLD, PAPER], float: [GOLD, PAPER], str: ['lampRose skin', PAPER], other: ['lampRose skin', PAPER], bool: ['lampMint skin', PAPER], off: ['#4a50a0 cloth', PAPER], none: ['#343a80 cloth', PAPER], fn: [GOLD, PAPER],
  cord: ['hemp rope', { ink: 1 }], cap: ['dark planks', { ink: 1 }], iron: ['iron metal', { ink: 1 }], pale: ['#fff4dc cloth', { wear: 0, lines: 0.12, ink: 1.2 }],
  '#d98a4b': ['#b06a34 planks', { wear: 0.4, lines: 0.5, ink: 1.4 }], '#c9c0f2': ['#ded2ff planks', { wear: 0.3, lines: 0.5, ink: 1.4 }], '#93e0b8': ['#4fa184 planks', { wear: 0.4, lines: 0.5, ink: 1.4 }], '#f2674e': ['#b8452f planks', { wear: 0.4, lines: 0.5, ink: 1.4 }],
  '#a9d8ef': ['noteBlue skin', { wear: 0.1, lines: 0.1, ink: 1.4 }], '#fdf0d2': ['note skin', { wear: 0.1, lines: 0.1, ink: 1.4 }], board: ['#e6b87c plank', { wear: 0.1, lines: 0, ink: 1.6 }], wall: ['#f0c98c plank', { wear: 0.1, lines: 0, ink: 1.4 }], foot: ['#e6c088 plank', { wear: 0.2, lines: 0.06, ink: 1.3 }], roof: ['#b8452f planks', { wear: 0.4, lines: 0.5, ink: 1.6 }],
}
const rect = (w: number, h: number): V2[] => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]

/** One piece w wide and h high, its middle at 0,0,0. */
function shape(put: Put, kind: Part['kind'], w: number, h: number, look = ''): void {
  if (kind === 'paper') {
    // paper on hoops of bamboo: a ball, or a long one that lies on its side
    const long = w > h * 1.3, L = w / 2, R = h / 2, end = Math.min(R * 0.9, L), n = 14
    const along = (t: number): V2 => { const s = t * L, over = Math.max(0, Math.abs(s) - (L - end)) / end; return [R * Math.sqrt(Math.max(0.05, 1 - over * over * 0.95)), s] }
    put('paper', look, long ? moved(lathe(Array.from({ length: n + 1 }, (_, i) => along((i / n) * 2 - 1)), 14), ([x, y, z]): V3 => [y, -x, z * 0.6]) : moved(lathe(Array.from({ length: 11 }, (_, i): V2 => { const t = (i / 10) * 2 - 1; return [L * Math.sqrt(1 - Math.abs(t) ** 2.5 * 0.86), t * R] }), 18), ([x, y, z]): V3 => [x, y, z * 0.75]))
  } else if (kind === 'cord') put('cord', 'cord', cord([[0, h / 2, 0], [0, 0, 0], [0, -h / 2, 0]], 0.021, { lump: 0.08, seed: 'value' }))
  else if (kind === 'cap') put('cap', 'cap', moved(lathe([[w * 0.42, -h / 2], [w / 2, -h * 0.3], [w / 2, h / 2], [0, h * 0.62]], 12), shift([0, 0, 0])))
  else if (kind === 'bar' && !look) put('wire', 'iron', rod([[-w / 2, 0, 0], [w / 2, 0, 0]], 0.02, 6))
  else if (kind === 'bar') {
    put('bar', look, wood([[-w / 2, 0, 0], [0, -0.006, 0], [w / 2, 0, 0]], h * 0.9, 0.17, [0, 0, 1], { seed: 'bar' + w, n: 2, edge: 0.03, crooked: 0.006, chip: 0.03 }))
    for (const s of [-1, 1]) put('end' + s, 'iron', loaf(FACE, rect(0.07, h * 1.08).map(([x, y]): V2 => [x + s * (w / 2 - 0.09), y]), -0.1, 0.1, 0.012))
  } else if (kind === 'flag' || kind === 'slip') put(kind, 'pale', loaf(FACE, rect(w, h), 0.1, 0.13, 0.01))
  else if (kind === 'sheet') put('sheet', 'pale', cloth((u, v) => [w * (u - 0.5), h * (0.5 - v), 0.05 * Math.sin(v * Math.PI)], 8, 6, 0.02, [w, h]))
  else if (kind === 'rod') put('rod', 'cap', wood([[-w / 2, 0, 0], [w / 2, 0, 0]], h, 0.16, [0, 0, 1], { seed: 'rod', n: 2, edge: 0.03, chip: 0.02 }))
  else if (kind === 'tag') { const c = Math.min(h, 0.53) * 0.28; put('tag', look, loaf(FACE, [[-w / 2 + c * 0.2, h / 2], [w / 2 - c * 0.2, h / 2], [w / 2, 0], [w / 2 - c * 0.4, -h / 2], [-w / 2 + c * 0.5, -h / 2], [-w / 2, 0]], 0.12, 0.18, 0.02)) }
  else if (kind === 'foot') put('foot', 'foot', loaf(FACE, rect(w, h), 0.02, 0.11, 0.014))
  else if (kind === 'net') for (const [i, k] of [0, 0.5, 1].entries()) put('net' + i, 'cord', cord(Array.from({ length: 13 }, (_, j): V3 => { const t = j / 12, u = t * 2 - 1; return [u * (w / 2) * (1 - 0.1 * k), h / 2 - h * (1 - Math.abs(u) ** 3) * (1 - 0.12 * i), 0.36 - i * 0.36] }), 0.016, { lump: 0.05, seed: 'net' + i }))
  else if (kind === 'wall') put('wall', 'wall', wood([[-w / 2, 0, -0.1], [0, 0, -0.1], [w / 2, 0, -0.1]], h, 0.14, [0, 0, 1], { seed: 'wall', n: 2, m: 5, edge: 0.03, crooked: 0.006, chip: 0.02 }))
  else if (kind === 'roof') put('roof', 'roof', loaf(FACE, [[-w / 2, -h / 2], [w / 2, -h / 2], [w * 0.06, h / 2], [-w * 0.06, h / 2]], -0.18, 0.16, 0.03))
  else if (kind === 'ring') put('ring', 'iron', rod(Array.from({ length: 13 }, (_, i): V3 => [Math.cos((i / 12) * Math.PI * 2) * w * 0.42, Math.sin((i / 12) * Math.PI * 2) * h * 0.42, 0.12]), 0.035, 6))
  else put(kind, 'board', wood([[-w / 2, 0, 0], [0, 0.006, 0], [w / 2, 0, 0]], h, 0.16, [0, 0, 1], { seed: kind + Math.round(w * 9), n: 3, edge: 0.04, crooked: 0.01, chip: 0.05 }))
}

/** Has a row got longer, with all its lamps still where they were? */
const longer = ({ row: a }: Hung, { row: b }: Hung): boolean => !!a && !!b && b.length > a.length && a.every((s, i) => s === b[i])
/** Every piece by its name, and where its middle is, in the page's dots. */
const middles = (h: Hung): Map<string, { x: number; w: number }> => { const all = new Map<string, { x: number; w: number }>(); for (const p of h.parts) { let n = 0, k = ''; do k = `${p.kind} ${p.cell ?? ''} ${n++}`; while (all.has(k)); all.set(k, { x: h.x + (p.x + p.w / 2 - h.w / 2) * h.em * 0.1, w: p.w }) } return all }

/** One lantern on its cords. It hangs from 0,0,0 of its group. */
class Lantern {
  readonly group = new Group()
  at!: Hung
  /** what is on its back: it's turning round to show that */
  next: Hung | null = null
  /** how far it has turned, 0..1. In the middle one only sees its edge, and there the old words are taken for the new ones */
  turn = 0
  /** where it is along the arm, how far it's still hauled up, how far it swings, and how fast. size: when it has to be bigger or smaller from now on it gets there by and by, 1 = there */
  x = 0; up = 1; angle = 0; spin = 0; size = 1
  /** so many seconds it waits up behind the arm before it comes down */
  wait = 0
  going = false
  /** 1..0: a row is getting longer. What was there slides to its new place, rail and slat stretch, and the new lamp comes down at the end */
  grow = 0
  private moves: { it: Group; x: number; y: number; dx: number; wide: number; late: boolean }[] = []; private words: { q: string; dx: number; late: boolean }[] = []
  private look = ''
  constructor(private hang: number) {}
  /** the angle it's turned by, from the front to its edge and from the other edge to the front again */
  get yaw(): number { const t = this.turn; return t ? Math.PI * (t * t * (3 - 2 * t) - (t < 0.5 ? 0 : 1)) : 0 }
  /** The pieces in the order of h.parts, and where each of them was before. unit: metres for a tenth of a letter */
  longer(before: ReadonlyMap<string, { x: number; w: number }>, h: Hung, unit: number): void {
    const now = [...middles(h)], tenth = h.em * 0.1; this.grow = 1; this.words = []
    this.moves = now.map(([k, m], i) => {
      const was = before.get(k), it = this.group.children[i] as Group, dx = was ? (was.x - m.x) / tenth : 0, [kind, cell] = k.split(' '), late = !was
      if (kind === 'paper') this.words.push({ q: `[data-cell="${cell}"]`, dx, late }, { q: `[data-no="${cell}"]`, dx, late }); else if (kind === 'tag') this.words.push({ q: '[data-tag]', dx, late: false })
      return { it, x: it.position.x, y: it.position.y, dx: dx * unit, wide: was && m.w ? was.w / m.w : 1, late }
    })
  }
  /** @param unit as above */
  grows(dt: number, unit: number): void {
    if (!this.moves.length) return
    this.grow = Math.max(0, this.grow - dt / 0.5); const g = this.grow, slides = Math.min(1, Math.max(0, g * 1.7 - 0.7)), a = slides * slides * (3 - 2 * slides), falls = g * g * 2.6
    for (const m of this.moves) { m.it.position.set(m.x + a * m.dx, m.y + (m.late ? falls : 0), 0); m.it.scale.x = 1 + a * (m.wide - 1) }
    for (const { q, dx, late } of this.words) for (const e of this.at.el.querySelectorAll<SVGElement>(q)) { const no = q.startsWith('[data-no'); if (late && no) e.style.opacity = String(1 - Math.min(1, g * 2)); else e.setAttribute('transform', `translate(${(a * dx).toFixed(2)} ${late ? (-falls / unit).toFixed(2) : 0})`) }
    if (!g) this.moves = []
  }
  /** what it's made of has changed */
  fresh(h: Hung, drop: number): boolean { const now = JSON.stringify([h.parts, Math.round(drop * 50)]), new_ = now !== this.look; this.look = now; return new_ }
  step(dt: number, to: number, air: number, still: boolean): void {
    if (this.wait > 0 && !this.going && !still) { this.wait -= dt; this.x = to; return }
    this.x += (to - this.x) * (1 - Math.exp(-dt * 15)); this.size = still ? 1 : 1 + (this.size - 1) * Math.exp(-dt * 11)
    if (this.going) this.up += dt * (2.5 + this.up * 9); else { const was = this.up; this.up *= Math.exp(-dt * 12); if (was > 0.3 && this.up <= 0.3) this.spin += this.hang % 2 ? 0.5 : -0.5 }
    if (still) this.angle = this.spin = 0
    // a weight on a cord about as long as an arm: one swing takes a second and a bit
    this.spin += (-27 * this.angle - 1.5 * this.spin + air) * dt; this.angle += this.spin * dt
  }
}

export class Values {
  readonly group = new Group()
  private list = new Map<string, Lantern>()
  private made = new Map<string, Group>()
  private clock = 0; private count = 0; private later = 0
  /** what the paper lanterns shine on */
  lamps: { at: V3; r: number }[] = []
  /** @param over how high the arm hangs over the upper edge of the face, in dots of the page */
  constructor(private w: World, private dots: number, private over: number) {}

  /** Their place is taken for so many seconds: what comes now waits, and then one comes down after the other. */
  hold(seconds: number): void { this.later = seconds }

  /** This hangs there from now on. x and y in dots of the page, from the middle of the sign's face and down from its upper edge. */
  show(list: readonly Hung[], still = false): void {
    const seen = new Set<string>(), keys = new Set(list.map(h => h.key)), old = [...this.list].some(([k, l]) => l.going || !keys.has(k)); let more = 0; this.lamps = []
    for (const h of list) {
      const key = h.key; seen.add(key); h.el.style.visibility = ''
      let l = this.list.get(key)
      // the last one is still on its way up: this one comes down after it
      const after = !!l?.going; if (l && after) { this.list.delete(key); this.list.set(`${key} ${this.count++}`, l); l = undefined }
      if (!l) { l = new Lantern(this.count++); l.up = still ? 0 : after ? 2.4 : 1; l.wait = Math.max(this.later, old ? OUT_OF_THE_WAY : 0) + 0.12 * more++; l.x = h.x / this.dots; this.list.set(key, l); this.group.add(l.group); this.put(l, h) }
      else if (still || h.el === l.at.el || h.el.textContent === l.at.el.textContent) this.put(l, h)
      else if (!l.next && !l.turn && longer(l.at, h)) { const before = middles(l.at); l.x += (h.x - l.at.x) / this.dots; this.put(l, h); l.longer(before, h, EM / 10 / this.dots); l.grows(0, EM / 10 / this.dots) }
      else { if (!l.next) l.turn = l.turn ? 1 - l.turn : 1e-4; l.next = h; h.el.style.visibility = 'hidden' }
      const big = h.parts.find(p => p.kind === 'paper' && p.h > 30 && p.look !== 'off' && p.look !== 'none'); if (big) this.lamps.push({ at: [h.x / this.dots, -(this.over + h.y + (big.y + big.h / 2) * h.em * 0.1) / this.dots, 1.1], r: 3.4 })
    }
    for (const [k, l] of this.list) if (!seen.has(k)) { if (!l.going && !still) noise('creak', { at: l.group.getWorldPosition(P), size: 0, force: 0.2 }); l.going = true } // its cord runs back up over the arm
    this.step(0)
  }
  /** That's what this one shows from now on. */
  private put(l: Lantern, h: Hung): void {
    const unit = EM / 10 / this.dots, s = h.em / EM, drop = (this.over + h.y) / this.dots / s; if (l.at) l.size *= l.at.em / h.em; l.at = h; l.next = null; h.el.style.visibility = ''
    if (l.fresh(h, drop)) { l.group.clear(); for (const p of h.parts) l.group.add(this.piece(p, h.w, unit, drop)) }
    l.group.position.z = OUT - h.back * 0.5
  }
  /** Are these words on a lantern, or on the back of one? */
  uses(words: Element): boolean { return [...this.list.values()].some(l => l.at.el === words || l.next?.el === words) }
  /** The same piece is only built once, however many hang there. */
  private piece(p: Part, wide: number, unit: number, drop: number): Group {
    const top = p.kind === 'cord' && p.y === 0, h = p.h * unit + (top ? drop : 0), w = p.w * unit, key = [p.kind, w.toFixed(3), h.toFixed(2), p.look].join()
    let g = this.made.get(key); if (!g) { g = new Group(); prop(this.w, g, key.length * 7 + Math.round(w * 50), RULES, put => shape(put, p.kind, w, h, p.look)); this.made.set(key, g) }
    const one = g.clone(); one.position.set((p.x + p.w / 2 - wide / 2) * unit, -drop - p.y * unit - p.h * unit + h / 2, 0); return one
  }
  /** Somebody looks at this one, or it has just got something new. */
  touch(key: string): void { const l = this.list.get(key); if (l) l.spin += l.angle > 0 ? -0.55 : 0.55 }
  step(dt: number, still = false): void {
    this.clock += dt; this.later = Math.max(0, this.later - dt)
    for (const [k, l] of this.list) {
      const up = l.up, grew = l.grow
      l.step(dt, (l.next ?? l.at).x / this.dots, 0.05 * (gust(l.x * 3, this.clock) - 1), still); l.grows(still ? 9 : dt, EM / 10 / this.dots)
      if (l.up > 6) { l.group.removeFromParent(); this.list.delete(k); continue }
      if (l.turn) {
        const was = l.turn; l.turn = still ? 1 : Math.min(1, was + dt / TURN)
        if (l.next && l.turn >= 0.5) { this.put(l, l.next); if (!still) this.hung(l) }
        if (l.turn >= 1) l.turn = 0
      }
      l.group.scale.setScalar((l.at.em / EM) * l.size); l.group.position.x = l.x; l.group.position.y = l.up * 3.2; l.group.rotation.set(0, l.yaw, l.angle, 'ZYX')
      if (!still && ((!l.going && up > THERE && l.up <= THERE) || (grew && !l.grow))) this.hung(l)
    }
  }
  /** One hears a value in the picture in which it can be read: when its lantern has come down, or shows its new side. The further right it hangs, the higher. */
  private hung(l: Lantern): void { noise('hang', { at: l.group.getWorldPosition(P), n: [...this.list.values()].filter(q => !q.going && q.x < l.x).length }) }
  /** What is written on every lantern that hangs there, also on one that goes up: how far it is from where the page has these words, in dots, how far in front of the face, how it's turned (clockwise), how far round its cord, and how big it is. */
  each(f: (h: Hung, o: { x: number; y: number; z: number; turn: number; yaw: number; size: number }) => void): void {
    for (const l of this.list.values()) f(l.at, { x: l.x * this.dots - l.at.x, y: -l.up * 3.2 * this.dots, z: FRONT - l.at.back * 0.5, turn: -l.angle, yaw: l.yaw, size: l.size })
  }
  dispose(): void { for (const g of this.made.values()) clear(g); this.group.clear(); this.group.removeFromParent() }
}
