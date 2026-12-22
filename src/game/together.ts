/** Two players in one town. Who is here, where they stand, and every light one of them wins, told to the other at once. */
import { road } from '../content/path'
import type { Check } from '../net/check'
import { num, shape, text, whole } from '../net/check'
import { openRoom, type Link, type Peer } from '../net/room'
import { readSign } from '../play/player'
import { CITY } from '../play/streets'
import { ISLANDS } from '../world/islands'
import type { Shape } from '../world/shape'
import { Friend, type Spot } from './friend'
import type { Game } from './game'

/** The words of this window. A reload comes back into the same room by itself, a new window starts with new words. */
const ROOM = 'unlit/room', NAME = 'unlit/called'
const read = (box: () => Storage, key: string): string => { try { return box().getItem(key) ?? '' } catch { return '' } }
const write = (box: () => Storage, key: string, v: string): void => { try { box().setItem(key, v) } catch { /* then it is typed again next time */ } }
const tab = (): Storage => sessionStorage, disk = (): Storage => localStorage

const HOUSES = new Set(road.flatMap(r => r.lessons)), GATES = CITY.flatMap(i => i.districts.map((_, n) => `${i.id}-${n + 1}`))
interface Won { b: string; c: number; a: Shape | null }
const won: Check<Won> = raw => { const o = shape<Omit<Won, 'a'>>({ b: text(40), c: whole(0, 3) })(raw); return o && HOUSES.has(o.b) ? { ...o, a: readSign((raw as { a?: unknown }).a) ?? null } : undefined }
interface At { t: number; i: number; v: Spot; w: number }
const spot: Check<Spot> = raw => { if (!Array.isArray(raw) || raw.length !== 4) return undefined; const v = raw.map(num(-1e4, 1e4)); return v.includes(undefined) ? undefined : v as Spot }
const at = shape<At>({ t: num(), i: whole(0, 9), v: spot, w: whole(0, 1) })
const island = (i: number): string => { const id = ISLANDS[i] ?? ''; return id[0] ? id[0].toUpperCase() + id.slice(1) : 'another island' }

export class Together {
  link: Link | null = null
  private friend: Friend | null = null
  private peer: Peer | null = null
  /** the last thing we heard: which island they are on, and whether they are writing */
  private theirs: { i: number; w: number } | null = null
  /** how many lights of each house they know about */
  private told = new Map<string, number>()
  private gates = new Set<string>()
  private sent = 0
  private last = ''
  private look = 0
  private news = document.createElement('div')
  private lines: string[] = []
  private reading = 0

  constructor(private g: Game) {
    this.news.className = 'news'; g.hints.el.append(this.news)
    g.each(dt => this.step(dt))
  }
  /** what this window called itself and its room the last time */
  static get room(): string { return read(tab, ROOM) }
  static get name(): string { return read(disk, NAME) }
  get friendName(): string { return this.peer?.name ?? '' }

  /** Into the room behind these words, and out of any other. */
  join(words: string, name: string): Link {
    this.leave()
    write(disk, NAME, name); write(tab, ROOM, words)
    const link = (this.link = openRoom(words, { name, look: {} }))
    link.onPeer(all => this.met(all[0] ?? null))
    link.on('~at', (m, from) => { this.theirs = this.moved(m); this.friend?.hear(m.t - link.offset(from), m.v) }, at)
    link.on('won', m => this.share(m), won)
    link.on('gate', id => this.opened(id), text(40))
    return link
  }
  /** A new name, without leaving the room. */
  call(name: string): void { write(disk, NAME, name); this.link?.hello({ name }) }
  leave(): void { this.link?.leave(); this.link = null; this.met(null) }

  // ---------------------------------------------------------------- the other one
  private met(p: Peer | null): void {
    const was = this.peer; this.peer = p
    if (!p) { if (was) this.say(`${was.name} went home.`); this.theirs = null; this.friend?.show(false); return }
    // somebody new, or the same one after a reload: they know nothing of what is alight here
    if (was?.id !== p.id || was.since !== p.since) {
      this.told.clear(); this.gates.clear(); this.last = ''
      for (const id of HOUSES) this.tell(id)
      this.tellGates()
      if (was?.id !== p.id) this.say(`${p.name} is here.`)
    } else if (was.away !== p.away) this.say(p.away ? `${p.name} is out of reach. I keep calling.` : `${p.name} is back.`)
  }
  private moved(m: At): { i: number; w: number } {
    if (this.theirs && this.theirs.i !== m.i && this.peer) this.say(`${this.peer.name} sailed to ${island(m.i)}.`)
    return { i: m.i, w: m.w }
  }
  /** They won a light: it goes on here as well, with their words on the wall. */
  private share(m: Won): void {
    const g = this.g, n = Math.min(4, g.book.level(m.b))
    this.told.set(m.b, Math.max(this.told.get(m.b) ?? 0, m.c + 1))
    if (m.c < n) return
    g.book.share(m.b, m.c, m.a); g.shine(m.b, true)
    const q = g.world.island.lots.find(l => l.id === m.b)
    if (this.peer && this.fresh) this.say(q ? (m.c === 3 ? `${this.peer.name} lit the lamp on ${q.name}.` : `${this.peer.name} lit ${q.name}.`) : `${this.peer.name} lit a house on ${island(this.theirs?.i ?? -1)}.`)
  }
  /** right after somebody comes a whole night's lights may arrive at once, and nobody wants to read all that */
  private get fresh(): boolean { return !!this.link && !!this.peer && this.link.clock() - this.peer.since > 6000 }
  private opened(id: string): void { const g = this.g; this.gates.add(id); if (!GATES.includes(id) || g.book.beaten(id)) return; g.book.beat(id); g.shine(id, true) }

  /** Whatever is alight here and they have not been told yet. */
  private tell(id: string): void {
    const n = Math.min(4, this.g.book.level(id)), from = this.told.get(id) ?? 0
    if (n <= from || !this.link || !this.peer) return
    const signs = this.g.book.answers(id)
    for (let c = from; c < n; c++) this.link.send('won', { b: id, c, a: signs[c] ?? null })
    this.told.set(id, n)
  }
  private tellGates(): void {
    for (const id of GATES) if (!this.gates.has(id) && this.g.book.beaten(id)) { this.gates.add(id); this.link?.send('gate', id) }
  }

  // ---------------------------------------------------------------- every frame
  private step(dt: number): void {
    this.read(dt)
    const { link, peer, g } = this
    if (!link || !peer) return
    const w = g.world, b = w.body, i = ISLANDS.indexOf(w.island.id as (typeof ISLANDS)[number])
    // where we are, ten times a second while it changes and once a second while it doesn't
    this.sent += dt; this.look += dt
    const v: Spot = [Math.round(b.x * 100) / 100, Math.round(b.drawn().y * 100) / 100, b.face, b.on || b.rope ? 0 : 1], now = `${i} ${v} ${g.busy}`
    if (this.sent > 0.09 && (now !== this.last || this.sent > 1)) { link.send('~at', { t: Math.round(link.clock()), i, v, w: g.busy ? 1 : 0 }); this.sent = 0; this.last = now }
    if (this.look > 0.4) { this.look = 0; for (const l of w.island.lots) if (l.kind === 'house') this.tell(l.id); this.tellGates() }
    // while the opening plays the town belongs to one person alone
    const here = !peer.away && this.theirs?.i === i && g.book.seen('opening') && !g.titling
    if (here && !this.friend) this.friend = new Friend(w)
    const f = this.friend; if (!f) return
    f.show(here); f.update(dt, link.clock(), !!this.theirs?.w)
    if (here && f.drawn && !g.busy && !g.scene) g.hints.show('friend', () => f.top, [], this.theirs?.w ? `${peer.name}, writing` : peer.name); else g.hints.hide('friend')
  }

  // ---------------------------------------------------------------- a line of news at the top of the sky
  say(line: string): void { if (this.lines.at(-1) !== line) this.lines.push(line); if (this.lines.length > 4) this.lines.splice(0, this.lines.length - 4) }
  private read(dt: number): void {
    if (this.reading > 0) { this.reading -= dt; if (this.reading < 0.4) this.news.classList.remove('on'); return }
    // nothing lies over the code, and not over the opening either
    if (!this.lines.length || this.g.busy || this.g.scene) return
    this.news.textContent = this.lines.shift()!; this.news.classList.add('on'); this.reading = 4
  }
}
