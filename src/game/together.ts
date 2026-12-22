/** Two players in one town. Who is here, where they stand, and every light one of them wins, told to the other at once. */
import { road } from '../content/path'
import { nameOf } from '../content/town/all'
import type { Check } from '../net/check'
import { num, shape, text, whole } from '../net/check'
import { openRoom, type Link, type LinkState, type Peer, type Trouble } from '../net/room'
import { readSign } from '../play/player'
import { CITY } from '../play/streets'
import { ISLANDS } from '../world/islands'
import type { Shape } from '../world/shape'
import { dress, Friend, type Coat, type Spot } from './friend'
import type { Game } from './game'

/** The words of this window. A reload comes back into the same room by itself, a new window starts with new words. */
const ROOM = 'unlit/room', COAT = 'unlit/coat', NAME = 'unlit/called'
/** Whoever turns up in a room may be on their way into another one of ours as well. So we look a moment before we choose. */
const SETTLE = 900
const read = (box: () => Storage, key: string): string => { try { return box().getItem(key) ?? '' } catch { return '' } }
const write = (box: () => Storage, key: string, v: string): void => { try { box().setItem(key, v) } catch { /* then it is typed again next time */ } }
const tab = (): Storage => sessionStorage, disk = (): Storage => localStorage

const HOUSES = new Set(road.flatMap(r => r.lessons)), GATES = CITY.flatMap(i => i.districts.map((_, n) => `${i.id}-${n + 1}`))
interface Won { b: string; c: number; a: Shape | null }
const won: Check<Won> = raw => { const o = shape<Omit<Won, 'a'>>({ b: text(40), c: whole(0, 3) })(raw); return o && HOUSES.has(o.b) ? { ...o, a: readSign((raw as { a?: unknown }).a) ?? null } : undefined }
/** w: 0 in the street, 1 writing, 2 still in the opening, which everybody plays alone */
interface At { t: number; i: number; v: Spot; w: number }
const spot: Check<Spot> = raw => { if (!Array.isArray(raw) || raw.length !== 4) return undefined; const v = raw.map(num(-1e4, 1e4)); return v.includes(undefined) ? undefined : v as Spot }
const at = shape<At>({ t: num(), i: whole(0, 9), v: spot, w: whole(0, 2) })
const island = (i: number): string => { const id = ISLANDS[i] ?? ''; return id[0] ? id[0].toUpperCase() + id.slice(1) : 'another island' }

/** A house's name in the middle of a sentence. */
const inside = (name: string): string => (name.startsWith('The ') ? `the ${name.slice(4)}` : /^(\w+['’]s |Lost |Hotel )/.test(name) ? name : `the ${name}`)
/** Somebody without a name is still somebody. */
const called = (p: Peer): string => (p.name === 'friend' ? 'Your friend' : p.name)

export class Together {
  /** the room we're in. Before anybody has come it's the one whose words were typed last */
  link: Link | null = null
  /** Every room we listen in. Two who each type the other one's words would only swap rooms, so our own stays open until somebody is there. */
  private rooms = new Map<string, Link>()
  private chosen = false
  private choosing: ReturnType<typeof setTimeout> | undefined
  private friend: Friend | null = null
  private peer: Peer | null = null
  /** the last thing we heard: which island they are on, and whether they are writing */
  private theirs: { i: number; w: number } | null = null
  /** how many lights of each house they know about */
  private told = new Map<string, number>()
  private gates = new Set<string>()
  private coat: Coat = 'red'
  private sent = 0
  private last = ''
  private look = 0
  private news = document.createElement('div')
  /** the words again, small, for as long as the other one isn't there yet */
  private slip = document.createElement('div')
  private lines: string[] = []
  private reading = 0
  private clock = performance.now()

  constructor(private g: Game) {
    this.news.className = 'news'; this.slip.className = 'words-slip'; this.slip.innerHTML = '<b></b><span></span>'; g.hints.el.append(this.news, this.slip)
    g.each(dt => this.step(dt))
  }
  /** what this window called itself and its room the last time */
  static get room(): string { return read(tab, ROOM) }
  static get name(): string { return read(disk, NAME) }
  get friendName(): string { return this.peer ? called(this.peer) : '' }
  /** Is somebody there, in any of the rooms? */
  get state(): LinkState { const all = [...this.rooms.values()].map(l => l.state()); return (['together', 'lost', 'waiting'] as const).find(s => all.includes(s)) ?? 'joining' }
  get trouble(): Trouble | null { return this.link?.trouble() ?? [...this.rooms.values()].map(l => l.trouble()).find(t => t) ?? null }

  /** Listen behind these words too. typed: they are the other one's words, and not ours. */
  join(words: string, name: string, typed = false): void {
    write(disk, NAME, name)
    if (typed || !read(tab, COAT)) write(tab, COAT, typed ? 'blue' : 'red')
    if (!this.chosen) write(tab, ROOM, words)
    const was = this.rooms.get(words)
    if (was) { this.link = was; return }
    const link = openRoom(words, { name, look: { coat: read(tab, COAT) || 'red' } })
    this.rooms.set(words, link); if (!this.chosen) this.link = link
    link.onPeer(all => { if (this.chosen && this.link !== link) return; if (this.chosen) this.met(this.best(all)); else if (all.length) this.choosing ??= setTimeout(() => this.choose(), SETTLE) })
    link.on('~at', (m, from) => { if (this.link !== link) return; this.theirs = this.moved(m); this.friend?.hear(m.t - link.offset(from), m.v) }, at)
    link.on('won', m => this.share(m), won)
    link.on('gate', id => this.opened(id), text(40))
  }
  /** Somebody is there. When it's more than one room, both of us take the one that comes first in the alphabet. */
  private choose(): void {
    this.choosing = undefined
    const link = [...this.rooms.values()].filter(l => l.peers().length).sort((a, b) => (a.code < b.code ? -1 : 1))[0]; if (!link) return
    this.chosen = true; this.link = link; write(tab, ROOM, link.code)
    for (const [words, l] of this.rooms) if (l !== link) { l.leave(); this.rooms.delete(words) }
    this.met(this.best(link.peers()))
  }
  /** Whoever comes back with a new window is somebody new to the room, and the old window lingers for a minute. The one who's really there counts. */
  private best(all: Peer[]): Peer | null { return all.find(p => !p.away && p.id === this.peer?.id) ?? all.find(p => !p.away) ?? all.find(p => p.id === this.peer?.id) ?? all[0] ?? null }
  /** A new name, without leaving the room. */
  call(name: string): void { write(disk, NAME, name); for (const l of this.rooms.values()) l.hello({ name }) }
  leave(): void {
    clearTimeout(this.choosing); this.choosing = undefined
    for (const l of this.rooms.values()) l.leave()
    this.rooms.clear(); this.link = null; this.chosen = false; write(tab, ROOM, ''); write(tab, COAT, ''); this.met(null)
  }

  // ---------------------------------------------------------------- the other one
  private met(p: Peer | null): void {
    const was = this.peer; this.peer = p
    if (p) { const [mine, theirs] = this.coats(); if (this.coat !== mine) { this.coat = mine; dress(this.g.world.kid.group, mine) } this.friend ??= new Friend(this.g.world); this.friend.wear(theirs); this.friend.side = (this.link?.me ?? '') < p.id ? 1 : -1 }
    if (!p) { if (was) this.say(`${called(was)} went home. The words stay open, so they can come back.`); this.theirs = null; this.friend?.show(false); return }
    // somebody new, or the same one after a reload: they know nothing of what is alight here
    if (was?.id !== p.id || was.since !== p.since) {
      this.told.clear(); this.gates.clear(); this.last = ''
      for (const id of HOUSES) this.tell(id)
      this.tellGates()
      if (was?.id !== p.id) this.say(`${called(p)} is here.`)
    } else if (was.away !== p.away) this.say(p.away ? `I can’t hear ${called(p)} right now. Keep playing, I keep calling.` : `${called(p)} is back.`)
  }
  /** Red for whoever read the words out, blue for whoever typed them, and the same on both screens. */
  private coats(): [Coat, Coat] {
    const mine = read(tab, COAT) === 'blue' ? 'blue' : 'red', theirs = this.peer?.look.coat === 'blue' ? 'blue' : 'red'
    if (mine !== theirs || !this.peer || !this.link) return [mine, theirs]
    return this.link.me < this.peer.id ? ['red', 'blue'] : ['blue', 'red']
  }
  private moved(m: At): { i: number; w: number } {
    if (this.theirs && this.theirs.i !== m.i && this.peer) this.say(`${called(this.peer)} sailed to ${island(m.i)}. The ferry takes you there too.`)
    if (m.w === 2 && this.theirs?.w !== 2 && this.peer) this.say(`${called(this.peer)} takes the lift up first. You meet in a minute.`)
    return { i: m.i, w: m.w }
  }
  /** They won a light: it goes on here as well, with their words on the wall. */
  private share(m: Won): void {
    const g = this.g, n = Math.min(4, g.book.level(m.b))
    this.told.set(m.b, Math.max(this.told.get(m.b) ?? 0, m.c + 1))
    if (m.c < n) return
    g.book.share(m.b, m.c, m.a); g.shine(m.b, true)
    const far = road.find(r => r.lessons.includes(m.b))?.island, where = inside(nameOf(m.b)) + (far && far !== g.world.island.id ? `, over on ${island(ISLANDS.indexOf(far))}` : '')
    if (this.peer && this.fresh) this.say(`${called(this.peer)} lit ${m.c === 3 ? 'the lamp on top of' : 'a light at'} ${where}.`)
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
    // by the clock on the wall: a slow laptop's own time runs slower, and the other one waits
    const now = performance.now(), real = Math.min(2, (now - this.clock) / 1000); this.clock = now
    this.read(real); this.remind()
    const { link, peer, g } = this
    if (!link || !peer) return
    const w = g.world, b = w.body, i = ISLANDS.indexOf(w.island.id as (typeof ISLANDS)[number])
    // where we are, ten times a second while it changes and once a second while it doesn't
    this.sent += real; this.look += real
    const v: Spot = [Math.round(b.x * 100) / 100, Math.round(b.drawn().y * 100) / 100, b.face, b.on || b.rope ? 0 : 1], doing = !g.book.seen('opening') || g.titling ? 2 : g.busy ? 1 : 0, how = `${i} ${v} ${doing}`
    if (this.sent > 0.09 && (how !== this.last || this.sent > 1)) { link.send('~at', { t: Math.round(link.clock()), i, v, w: doing }); this.sent = 0; this.last = how }
    if (this.look > 0.4) { this.look = 0; for (const l of w.island.lots) if (l.kind === 'house') this.tell(l.id); this.tellGates() }
    // while the opening plays the town belongs to one person alone
    const here = !peer.away && this.theirs?.i === i && this.theirs.w !== 2 && doing !== 2
    const f = this.friend; if (!f) return
    f.show(here); f.update(dt, link.clock(), this.theirs?.w === 1)
    if (here && f.drawn && !g.busy && !g.scene) g.hints.show('friend', () => f.top, [], this.theirs?.w === 1 ? `${called(peer)}, writing` : called(peer)); else g.hints.hide('friend')
  }

  /** Until somebody is there our words hang in the corner of the sky, to be read out again. */
  private remind(): void {
    const { link, g } = this, on = !!link && !this.peer && !g.busy && !g.scene, own = [...this.rooms.keys()][0]
    this.slip.classList.toggle('on', on); if (!on || !own) return
    const words = own.replaceAll('-', ' '), t = this.trouble, says = t === 'offline' ? 'no internet, I keep trying' : t === 'blocked' ? 'try the same phone hotspot' : t === 'version' ? 'you need the same UNLIT file' : 'read this to the other one'
    const [b, span] = this.slip.children as unknown as [HTMLElement, HTMLElement]
    if (b.textContent !== words) b.textContent = words
    if (span.textContent !== says) span.textContent = says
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
