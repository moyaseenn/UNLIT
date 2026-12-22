/** Two players in one town. Who is here, where they stand, and every light one of them wins, told to the other at once. */
import { road } from '../content/path'
import type { IslandId } from '../content/town'
import { nameOf } from '../content/town/all'
import type { Check } from '../net/check'
import { num, shape, text, whole } from '../net/check'
import { openRoom, type Link, type LinkState, type Peer, type Trouble } from '../net/room'
import { Friends, openDrawer } from '../play/friends'
import { Keepsake, type Host } from '../play/keepsake'
import { apart, MADE } from '../play/made'
import { today } from '../play/moved'
import { merge, readSign } from '../play/player'
import { rename } from '../play/progress'
import { CITY, streetId } from '../play/streets'
import { ISLANDS } from '../world/islands'
import { BEACON } from '../world/lot'
import type { Shape } from '../world/shape'
import type { Ledge } from '../move/body'
import { hanging, peg, rope, sheet } from '../stage/paper'
import { EDGE } from '../stage/plan'
import { both, sig, type Coat } from './both'
import { Friend, whoIn, type Room, type Spot } from './friend'
import type { Game } from './game'
import { Kept } from './kept'
import { around } from './mouth'
import { question } from './question'

/** The words of this window. A reload comes back into the same room by itself, a new window starts with new words. */
const ROOM = 'unlit/room', COAT = 'unlit/coat', NAME = 'unlit/called'
/** Whoever turns up in a room may be on their way into another one of ours as well. So we look a moment before we choose. */
const SETTLE = 900
const read = (box: () => Storage, key: string): string => { try { return box().getItem(key) ?? '' } catch { return '' } }
const write = (box: () => Storage, key: string, v: string): void => { try { box().setItem(key, v) } catch { /* then it is typed again next time */ } }
const tab = (): Storage => sessionStorage, disk = (): Storage => localStorage

const HOUSES = new Set(road.flatMap(r => r.lessons)), GATES = CITY.flatMap(i => i.districts.map((_, n) => `${i.id}-${n + 1}`))
// The two may have different files, with other houses and other streets. So a house is looked up under today's name, and a gate goes over the line by the number that saves know its street by (play/moved.ts).
const overTheLine = (gate: string): string => { const [isle, n] = gate.split('-') as [IslandId, string], [, known] = streetId(isle, Number(n) - 1).split('/'); return `${isle}-${Number(known) + 1}` }
const GATE = new Map(GATES.map(gate => [overTheLine(gate), gate]))
interface Won { b: string; c: number; a: Shape | null }
const won: Check<Won> = raw => { const o = shape<Omit<Won, 'a'>>({ b: text(40), c: whole(0, 3) })(raw), b = o && today(o.b); return o && b && HOUSES.has(b) ? { ...o, b, a: readSign((raw as { a?: unknown }).a) ?? null } : undefined }
/** w: 0 in the street, 1 writing, 2 in the opening, when the town is still alight, 3 at the title */
/** z: how deep in the street they are (friend.ts). It's a word of its own beside v, so that a file from before December 22, 2026 still understands the rest, and only that one doesn't say it */
interface At { t: number; i: number; v: Spot; w: number; z: number | undefined }
const spot: Check<Spot> = raw => { if (!Array.isArray(raw) || raw.length !== 4) return undefined; const v = raw.map(num(-1e4, 1e4)); return v.includes(undefined) ? undefined : v as Spot }
const stood = shape<Omit<At, 'z'>>({ t: num(), i: whole(0, 9), v: spot, w: whole(0, 3) }), deep = num(0, 3)
const at: Check<At> = raw => { const m = stood(raw); return m && { ...m, z: deep((raw as { z?: unknown }).z) } }
const island = (i: number): string => { const id = ISLANDS[i] ?? ''; return id[0] ? id[0].toUpperCase() + id.slice(1) : 'another island' }

/** A house's name in the middle of a sentence. */
const inside = (name: string): string => (name.startsWith('The ') ? `the ${name.slice(4)}` : /^(\w+['’]s |Lost |Hotel )/.test(name) ? name : `the ${name}`)
/** Somebody without a name is still somebody. */
const called = (p: Peer): string => (p.name === 'friend' ? 'Your friend' : p.name)

/** A piece of paper on the glass: the svg is the sheet, the b holds the words. */
interface Paper { el: HTMLElement; says: string; /** the size it was last drawn in */ drawn?: string }
const paper = (): Paper => { const el = document.createElement('div'); el.className = 'flag'; el.innerHTML = '<svg></svg><b></b>'; return { el, says: '' } }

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
  /** which words they know about, for every light */
  private told = new Map<string, string>()
  private gates = new Set<string>()
  /** the one who read the words out is the Match in red, the one who typed them is the Drop */
  coat: Coat = 'red'
  private sent = 0
  /** the island we were on when we last looked for something to tell */
  private from = -1
  private last = ''
  private look = 0
  private news = document.createElement('div')
  /** the words again, small, for as long as the other one isn't there yet */
  private slip = document.createElement('div')
  /** what is still to be said. holds: it's told as long as it's true. Without that it is news, and news of more than three seconds ago is nobody's */
  private lines: { line: string; kind: string; age: number; holds: (() => boolean) | undefined }[] = []
  private reading: { left: number; holds: (() => boolean) | undefined } | null = null
  /** a paper with their name, on a wire above their hood, and the one on the lift that says who it waits for */
  private flag = paper()
  private tag = paper()
  private missed = false
  /** have we stood next to each other since they came? Then nobody has to be told that they are here */
  private near = false
  private clock = performance.now()
  /** Each of us keeps a copy of the other one's town, and gives it back when it's gone over there (play/keepsake.ts). One for every room. */
  private copies = new Map<Link, Keepsake>()
  private friends = new Friends(openDrawer())
  /** a question of ours is on the screen, and the keys belong to it */
  asking = false
  private shared = 0

  constructor(private g: Game) {
    this.news.className = 'news'; this.news.innerHTML = '<svg></svg><b></b>'; this.slip.className = 'words-slip'; this.slip.innerHTML = '<svg></svg><b></b><span></span>'; g.hints.el.append(this.flag.el, this.tag.el, this.news, this.slip)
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
    this.sign(name)
    if (typed || !read(tab, COAT)) write(tab, COAT, typed ? 'blue' : 'red')
    if (!this.chosen) write(tab, ROOM, words)
    const was = this.rooms.get(words)
    if (was) { this.link = was; return }
    const link = openRoom(words, { name, look: { coat: read(tab, COAT) || 'red', made: String(MADE) }, player: this.g.book instanceof Kept ? this.g.book.keeper.player().id : '' })
    this.rooms.set(words, link); if (!this.chosen) this.link = link
    this.copies.set(link, new Keepsake(this.host, this.friends, link))
    link.onPeer(all => { if (this.chosen && this.link !== link) return; if (this.chosen) this.met(this.best(all)); else if (all.length) this.choosing ??= setTimeout(() => this.choose(), SETTLE) })
    link.on('~at', (m, from) => { if (this.link !== link) return; this.theirs = this.moved(m); this.friend?.hear(m.t - link.offset(from), m.v, m.z) }, at)
    link.on('won', m => this.share(m), won)
    link.on('gate', id => this.opened(GATE.get(id) ?? ''), text(40))
  }
  /** Somebody is there. When it's more than one room, both of us take the one that comes first in the alphabet. */
  private choose(): void {
    this.choosing = undefined
    const link = [...this.rooms.values()].filter(l => l.peers().length).sort((a, b) => (a.code < b.code ? -1 : 1))[0]; if (!link) return
    this.chosen = true; this.link = link; write(tab, ROOM, link.code)
    for (const [words, l] of this.rooms) if (l !== link) { l.leave(); this.rooms.delete(words); this.copies.delete(l) }
    this.met(this.best(link.peers()))
  }
  /** Whoever comes back with a new window is somebody new to the room, and the old window lingers for a minute. The one who's really there counts. */
  private best(all: Peer[]): Peer | null { return all.find(p => !p.away && p.id === this.peer?.id) ?? all.find(p => !p.away) ?? all.find(p => p.id === this.peer?.id) ?? all[0] ?? null }
  /** What somebody is called stands in their save as well, so that a copy of it knows whose it is. */
  private sign(name: string): void { write(disk, NAME, name); const { book } = this.g; if (name !== 'friend' && book instanceof Kept) book.keeper.change((p, at) => rename(p, name, at)) }
  /** A new name, without leaving the room. */
  call(name: string): void { this.sign(name); for (const l of this.rooms.values()) l.hello({ name }) }
  leave(): void {
    clearTimeout(this.choosing); this.choosing = undefined
    for (const l of this.rooms.values()) l.leave()
    this.rooms.clear(); this.copies.clear(); this.link = null; this.chosen = false; write(tab, ROOM, ''); write(tab, COAT, ''); this.met(null)
  }

  // ---------------------------------------------------------------- the other one
  private met(p: Peer | null): void {
    const was = this.peer; this.peer = p
    if (p) { const [mine, theirs] = this.coats(); this.coat = mine; this.g.world.wear(whoIn(mine)); this.friend ??= new Friend(this.g.world); this.friend.wear(theirs); this.friend.side = (this.link?.me ?? '') < p.id ? 1 : -1 }
    if (!p) { if (was) this.say(`${called(was)} went home. The words stay open, so they can come back.`, 'who', () => !this.peer); this.theirs = null; this.friend?.show(false); return }
    // somebody new, or the same one after a reload: they know nothing of what is alight here
    if (was?.id !== p.id || was.since !== p.since) {
      this.told.clear(); this.gates.clear(); this.last = ''; void this.copy?.meet(p.id)
      for (const id of HOUSES) this.tell(id)
      this.tellGates()
      if (was?.id !== p.id) { this.near = false; this.say(`${called(p)} is here.`, 'who', () => !!this.peer && !this.near); const file = apart(called(p), Number(p.look.made)); if (file) this.say(file, 'file', () => !!this.peer) }
    } else if (p.away && !was.away) this.say(`I can’t hear ${called(p)} right now. Keep playing, I keep calling.`, 'who', () => (this.missed = !!this.peer?.away))
    // only somebody who has read that they were gone wants to know that they are back
    else if (!p.away && was.away && this.missed) { this.missed = false; this.say(this.theirs && this.theirs.i !== this.on ? `${called(p)} is back, over on ${island(this.theirs.i)}.` : `${called(p)} is back.`, 'who') }
  }
  private get copy(): Keepsake | null { return (this.link && this.copies.get(this.link)) ?? null }
  /** Somebody with an empty town waits at the door until the other laptop has said whether it keeps one of theirs. Otherwise the story would begin from the start. */
  get coming(): boolean { return !this.g.book.seen('opening') && !!this.copy && !this.copy.settled }
  /** What the copies need from the game. */
  private host: Host = {
    me: () => (this.g.book instanceof Kept ? this.g.book.keeper.player() : null),
    add: rows => { if (this.g.book instanceof Kept) this.g.book.keeper.changeSave(save => merge(save, rows)); this.g.catchUp() },
    bring: async (town, id) => { if (this.g.book instanceof Kept) await this.g.book.keeper.bringIn(town, id); this.g.catchUp() },
    isItYou: async ({ name, lit }) => {
      this.asking = true
      const houses = lit === 1 ? 'one house' : `${lit} houses`, town = name ? `${name}’s town, with ${houses} lit. Is that you?` : `a town with ${houses} lit. Is it yours?`
      return question(this.g, { says: `${this.friendName || 'Your friend'} keeps a copy of ${town}`, yes: 'Yes, bring it back', no: name ? 'No, that’s not me' : 'No, it’s not mine' }).finally(() => (this.asking = false))
    },
    back: ({ lit }) => this.say(`${this.friendName || 'Your friend'} kept a copy of your town. ${lit === 1 ? 'Your house is' : `Your ${lit} houses are`} lit again.`, 'back', () => true),
  }
  /** the island we are on */
  private get on(): number { return ISLANDS.indexOf(this.g.world.island.id as (typeof ISLANDS)[number]) }
  /** Red for whoever read the words out, blue for whoever typed them, and the same on both screens. */
  private coats(): [Coat, Coat] {
    const mine = read(tab, COAT) === 'blue' ? 'blue' : 'red', theirs = this.peer?.look.coat === 'blue' ? 'blue' : 'red'
    if (mine !== theirs || !this.peer || !this.link) return [mine, theirs]
    return this.link.me < this.peer.id ? ['red', 'blue'] : ['blue', 'red']
  }
  private moved(m: At): { i: number; w: number } {
    const p = this.peer, was = this.theirs, name = p ? called(p) : ''
    if (p && was && was.i !== m.i) { if (m.i === this.on) this.say(`${name} came to ${island(m.i)}.`, 'where'); else this.say(`${name} sailed to ${island(m.i)}. The ferry takes you there too.`, 'where', () => this.theirs?.i === m.i && this.on !== m.i) }
    // somebody new comes to somebody who has played before: the lights are still on for them, and they see each other all the same
    if (p && m.w === 2 && was?.w !== 2) this.say(`${name} still has to see how it all began. That takes a minute.`, 'opening', () => this.theirs?.w === 2 && this.g.book.seen('opening'))
    return { i: m.i, w: m.w }
  }
  /** They won a light: it goes on here as well, with their words on the wall. */
  private share(m: Won): void {
    const g = this.g, n = Math.min(4, g.book.level(m.b))
    this.told.set(`${m.b}/${m.c}`, sig(m.a))
    if (m.c < n) { // it's alight here already, so their words join ours. If that makes another sign than theirs, they hear about it (tell)
      const was = g.book.answers(m.b)[m.c] ?? null, now = both(was, m.a, this.coat)
      if (now && sig(now) !== sig(was)) { g.book.share(m.b, m.c, now); g.shine(m.b) }
      return
    }
    g.book.share(m.b, m.c, m.a); g.shine(m.b, true)
    const far = road.find(r => r.lessons.includes(m.b))?.island, where = inside(nameOf(m.b)) + (far && far !== g.world.island.id ? `, over on ${island(ISLANDS.indexOf(far))}` : '')
    // the light first, and then the paper that says who it was
    if (this.peer && this.fresh) this.say(`${called(this.peer)} lit ${m.c === 3 ? 'the lamp on top of' : 'a light at'} ${where}.`, 'lit', undefined, 1.2)
  }
  /** right after somebody comes a whole night's lights may arrive at once, and nobody wants to read all that */
  private get fresh(): boolean { return !!this.link && !!this.peer && this.link.clock() - this.peer.since > 6000 }
  private opened(id: string): void { const g = this.g; this.gates.add(id); if (!GATES.includes(id) || g.book.beaten(id)) return; g.book.beat(id); g.shine(id, true) }

  /** Whatever is alight here and they have not been told yet. It goes on over there when it goes on here, and not while somebody still stands at the lamp and is asked to light it. */
  private tell(id: string): void {
    const n = Math.min(4, this.g.book.level(id), this.g.burns(id)); if (!n || !this.link || !this.peer) return
    const signs = this.g.book.answers(id)
    for (let c = 0; c < n; c++) {
      const a = signs[c] ?? null, now = sig(a), key = `${id}/${c}`
      if (this.told.get(key) !== now) { this.told.set(key, now); this.link.send('won', { b: id, c, a }) }
    }
  }
  private tellGates(): void {
    for (const id of GATES) if (!this.gates.has(id) && this.g.book.beaten(id)) { this.gates.add(id); this.link?.send('gate', overTheLine(id)) }
  }

  // ---------------------------------------------------------------- every frame
  private step(dt: number): void {
    // by the clock on the wall: a slow laptop's own time runs slower, and the other one waits
    const now = performance.now(), real = Math.min(2, (now - this.clock) / 1000); this.clock = now
    this.read(real); this.remind()
    const { link, peer, g } = this
    if (!link || !peer) return
    const w = g.world, b = w.body, i = this.on, opening = !g.titling && !g.book.seen('opening')
    // where we are, ten times a second while it changes and once a second while it doesn't
    this.sent += real; this.look += real; this.shared += real
    if (this.shared > 3) { this.shared = 0; void this.copy?.share() }
    const v: Spot = [Math.round(b.x * 100) / 100, Math.round(b.drawn().y * 100) / 100, b.face, b.line ? 3 : b.rope ? 2 : b.on ? 0 : 1], doing = g.titling ? 3 : opening ? 2 : g.busy ? 1 : 0, z = Math.round(w.deep * 100) / 100, how = `${i} ${v} ${z} ${doing}`
    if (this.sent > 0.09 && (how !== this.last || this.sent > 1)) { link.send('~at', { t: Math.round(link.clock()), i, v, z, w: doing }); this.sent = 0; this.last = how }
    // (somebody who has just left an island may have lit something there in the last moment, so then all of them are gone through)
    if (this.look > 0.4) { this.look = 0; if (this.from === i) { for (const l of w.island.lots) if (l.kind === 'house') this.tell(l.id) } else { this.from = i; for (const id of HOUSES) this.tell(id) } this.tellGates() }
    const f = this.friend; if (!f) return
    const here = !peer.away && this.theirs?.i === i && this.theirs.w !== 3 && !g.titling
    f.show(here); f.update(dt, link.clock(), this.theirs?.w === 1, this.room(), this.lift(real, opening && here && this.theirs?.w === 2))
    if (f.at && f.drawn && !g.busy && !g.scene && Math.abs(f.at.x - b.x) < 9) this.near = true
    // when the lift's paper hangs at the edge of the picture and names them already, a second paper there would only lie on top of it
    const spot = w.project(f.crown), twice = this.tag.el.classList.contains('on') && this.tag.says.endsWith('→') && spot.x > innerWidth || this.tag.says.startsWith('←') && this.tag.el.classList.contains('on') && spot.x < 0
    this.hang(this.flag, f.crown, 0.3, here && f.drawn && !g.busy && !twice ? called(peer) + (this.theirs?.w === 1 ? ', writing' : '') : '')
  }
  /** While we talk to somebody the place next to them is ours, and nobody stands in between. */
  private room(): Room | null {
    const w = this.g.world, b = w.body; if (!this.g.busy) return null
    const i = w.island.strip.lotAt(b.x).i, o = w.places[i]?.owner, l = w.lot(i); if (!o || Math.abs(o.at.y - b.y) > 1.5) return null
    const s = l.s + (o.at.x - l.x) * l.tx + (o.at.z - l.z) * l.tz; return Math.abs(s - b.x) > 3 ? null : { from: Math.min(s, b.x), to: Math.max(s, b.x), out: b.x > s ? 1 : -1 }
  }

  /** how far the lift of the opening is: it stands and waits, or it has gone up */
  private up: 'free' | 'held' | 'gone' = 'free'
  private patience = 0
  private two = 0
  /** In the opening the lift takes the two of us or nobody, so the moths come for both. Whoever doesn't come for half a minute is left behind, because nobody may get stuck. */
  private lift(dt: number, together: boolean): Ledge | null {
    const g = this.g, w = g.world, i = w.island.lots.findIndex(l => l.id === 'pier-5'), lift = w.places[i]?.lift, at = this.friend?.at
    if (!lift || this.up === 'gone') { this.hang(this.tag, null, 0, ''); return lift?.ledge ?? null }
    if (!together) { if (this.up === 'held') { lift.order = null; this.up = 'free' } this.hang(this.tag, null, 0, ''); return lift.ledge }
    const { ledge } = lift, me = w.body.on === ledge, over = !!at && at.x > ledge.x0 - 0.5 && at.x < ledge.x1 + 0.5, them = over && Math.abs(at.y - ledge.y) < 0.6
    lift.order = 'stay'; this.up = 'held'
    this.two = me && them ? this.two + dt : 0; this.patience = me && !them ? this.patience + dt : 0
    // they lost their patience and are up there already: then ours goes too
    if (this.two > 0.35 || this.patience > 30 || (over && at.y > ledge.y + 1)) { lift.order = null; this.up = 'gone' }
    // a paper on the lift itself says it, above the heads of the two
    const p = w.lot(i), s = (ledge.x0 + ledge.x1) / 2 - p.s, name = this.friendName
    this.hang(this.tag, [p.x + s * p.tx, ledge.y + 2.5, p.z + s * p.tz], 0.4, me && !them ? `This lift waits for ${name}` : them && !me && g.input.moved ? `${name} waits at the lift` : '')
    return ledge
  }

  /** A paper on a thin stick, `tall` meters above a place in the street: the name over their hood, the word on the lift. When the place is further along the street the paper hangs on a rope at the edge of the picture and says which way. */
  private hang(note: Paper, at: [number, number, number] | null | undefined, tall: number, says: string): void {
    const { el } = note, w = this.g.world, from = at && w.project(at), over = at && w.project([at[0], at[1] + tall, at[2]])
    // far away, when the camera has gone out over the water, nobody can read a paper
    const on = !!says && !!from && !!over && from.y - over.y > innerHeight * 0.028 * tall; el.classList.toggle('on', on); if (!on) return
    const text = el.lastElementChild as HTMLElement, svg = el.firstElementChild!, out = from.x < 0 ? -1 : from.x > innerWidth ? 1 : 0, now = out < 0 ? `← ${says}` : out > 0 ? `${says} →` : says
    if (note.says !== now) { note.says = now; text.textContent = now }
    const wide = text.offsetWidth, high = text.offsetHeight, edge = Math.max(EDGE, innerHeight * 0.02), x = Math.max(edge, Math.min(innerWidth - wide - edge, over.x - wide / 2)), y = Math.max(edge, Math.min(over.y - high, out ? innerHeight * 0.4 : Infinity)), line = Math.max(2, high * 0.07)
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
    // the paper stays the same as long as its words do, and only the stick is drawn anew when somebody walks
    const drawn = `${wide} ${high} ${out && 1}`
    if (note.drawn !== drawn) { note.drawn = drawn; svg.innerHTML = (out ? rope(wide / 2, -innerHeight, high * 0.2, line * 2.2) : [['#120a2a', 2.4], ['#a8764a', 1.1]].map(([ink, fat]) => `<path stroke="${ink}" stroke-width="${(line * Number(fat)).toFixed(1)}" stroke-linecap="round" fill="none"/>`).join('')) + sheet(wide, high, 23, '', line) + (out ? peg(wide / 2, high * 0.12) : '') }
    if (!out) for (const p of [...svg.children].slice(0, 2)) p.setAttribute('d', `M${(from.x - x).toFixed(1)} ${(from.y - y).toFixed(1)}L${(over.x - x).toFixed(1)} ${(high * 0.5).toFixed(1)}`)
  }

  /** Until somebody is there our words hang in the corner of the sky, to be read out again. */
  private remind(): void {
    const { link, g } = this, on = !!link && !this.peer && !g.busy && !g.scene, own = [...this.rooms.keys()][0]
    this.slip.classList.toggle('on', on); if (!on || !own) return
    const words = own.replaceAll('-', ' '), t = this.trouble, says = t === 'offline' ? 'no internet, I keep trying' : t === 'blocked' ? 'try the same phone hotspot' : t === 'version' ? 'you need the same UNLIT file' : 'read this to the other one'
    const [svg, b, span] = this.slip.children as unknown as [Element, HTMLElement, HTMLElement]
    if (b.textContent !== words) b.textContent = words
    if (span.textContent !== says) span.textContent = says
    const wide = this.slip.offsetWidth, high = this.slip.offsetHeight, drawn = `${wide} ${high}`; if (this.slip.dataset.drawn === drawn) return
    this.slip.dataset.drawn = drawn; svg.innerHTML = hanging(wide, high, 37, innerHeight * 0.0062)
  }

  // ---------------------------------------------------------------- a line of news at the top of the sky
  /** kind: a newer line of the same kind takes the place of one that still waits. after: so many seconds from now */
  say(line: string, kind: string, holds?: () => boolean, after = 0): void { this.lines = this.lines.filter(l => l.kind !== kind); this.lines.push({ line, kind, age: -after, holds }) }
  /**
   * The middle of the paper along the top of the picture, for one that is so wide and high: in the middle of the picture, or beside a lamp that would hang behind it.
   * Whoever reads that a lamp went on wants to see that lamp.
   */
  private beside(wide: number, high: number): number {
    const w = this.g.world, { strip, lots } = w.island, at = strip.lotAt(w.body.x).i, half = wide / 2, mid = innerWidth / 2, air = innerHeight * 0.024, low = this.news.offsetTop + high + air
    const lamps = [-2, -1, 0, 1, 2].map(d => at + d).filter(i => lots[i]?.kind === 'house').map(i => around(w, w.out(w.lot(i), BEACON.x, BEACON.y, -0.4), 1.15, 1.5, 1.3)).filter(r => r.y0 < low && r.y1 > 0)
    const free = (x: number): boolean => x - half >= air && x + half <= innerWidth - air && lamps.every(r => x + half <= r.x0 || x - half >= r.x1)
    return [mid, ...lamps.flatMap(r => [r.x0 - half - air, r.x1 + half + air])].filter(free).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0] ?? mid
  }
  private read(dt: number): void {
    for (const l of this.lines) l.age += dt
    this.lines = this.lines.filter(l => (l.holds ? l.holds() : l.age < 3))
    const now = this.reading, free = !this.g.busy && !this.g.scene // nothing lies over the code, and not over the opening either
    if (now) {
      now.left -= dt; if (!free || (now.holds && !now.holds())) now.left = Math.min(now.left, 0.4)
      if (now.left <= 0.4) this.news.classList.remove('on')
      if (now.left <= 0) this.reading = null
      return
    }
    const next = this.lines.findIndex(l => l.age >= 0); if (next < 0 || !free) return
    const { line, holds } = this.lines.splice(next, 1)[0]!, text = this.news.lastElementChild as HTMLElement; text.style.width = ''; text.textContent = line
    // two lines are shorter than the paper could be, so it's cut to the longer one
    const words = document.createRange(); words.selectNodeContents(text); const rows = [...words.getClientRects()]
    if (rows.length > 1) text.style.width = `${Math.ceil(Math.max(...rows.map(r => r.width))) + 1}px`
    // it comes down from above the picture on two cords, like the washing
    this.news.firstElementChild!.innerHTML = hanging(text.offsetWidth, text.offsetHeight, 31 + line.length, innerHeight * 0.0056); this.news.style.left = `${this.beside(text.offsetWidth, text.offsetHeight).toFixed(1)}px`; this.news.classList.add('on'); this.reading = { left: Math.max(4.4, 1.6 + line.length / 15), holds }
  }
}
