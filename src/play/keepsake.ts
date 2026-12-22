/**
 * What two laptops do for each other while they play together, without a word
 * about it: each one keeps a copy of the other one's town (friends.ts), and gives
 * it back to somebody who comes with an empty one.
 *
 * What they say to each other:
 *   mine    this is me, and these are the rows of my town. Only their checksums, which is 2 KB and not 200
 *   ask     send me these rows of that town, or all of it
 *   rows    here they are
 *   offer   I keep a town that could be yours
 *
 * Somebody with an empty town and the same name gets it back without a question.
 * Whoever has only a few lights, or lights and the same name, is asked "is this
 * you?" first. Two laptops of the same person
 * simply get everything from each other. An UNLIT from before this file doesn't
 * know these words, never answers, and is left alone.
 */
import { list, shape, text, whole, yesNo, type Check } from '../net/check'
import type { Link } from '../net/room'
import { bites, type Friends, type Town } from './friends'
import { allRows, changedRows, joinAll, pack, sumIn, unpack, type RowKey } from './pack'
import { EMPTY_SAVE, idsOf, type Player, type PlayerId, type Save } from './player'
import { learned, ownLights } from './progress'

/** A town that could be somebody's. */
export type Offer = Omit<Town, 'at'>

/** What the game does for it. */
export interface Host {
  /** whoever plays here for real. Null while somebody only tries out a single house */
  me(): Player | null
  /** Rows of my own town that I didn't have. */
  add(rows: Save): void
  /** A town I once had under another id. */
  bring(town: Save, id: PlayerId): Promise<void>
  isItYou(town: Offer): Promise<boolean>
  /** It's all there again. */
  back(town: Offer): void
}

interface Mine { ids: PlayerId[]; name: string; lit: number; own: number; sums: Record<RowKey, string> }
interface Ask { of: PlayerId; keys: RowKey[] }
interface Sent { of: PlayerId; name: string; lit: number; rows: [RowKey, string][]; end: boolean }

const MOST_ROWS = 1000
const id = text(64), key = text(100)
const sums: Check<Record<RowKey, string>> = raw => {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return undefined
  const all = Object.entries(raw)
  return all.length <= MOST_ROWS && all.every(([k, sum]) => k.length <= 100 && typeof sum === 'string' && sum.length <= 20) ? Object.fromEntries(all) as Record<RowKey, string> : undefined
}
const row: Check<[RowKey, string]> = raw => (Array.isArray(raw) && typeof raw[0] === 'string' && typeof raw[1] === 'string' ? [raw[0], raw[1]] : undefined)
const isMine = shape<Mine>({ ids: list(id, 40), name: text(40), lit: whole(0, 1e4), own: whole(0, 1e5), sums })
const isAsk = shape<Ask>({ of: id, keys: list(key, MOST_ROWS) })
const isSent = shape<Sent>({ of: id, name: text(40), lit: whole(0, 1e4), rows: list(row, MOST_ROWS), end: yesNo })
const isOffer = list(shape<Offer>({ id, name: text(40), lit: whole(0, 1e4) }), 20)

/** As many letters as go into one message. The line takes twice as much, and every quotation mark counts double. */
const LETTERS = 50_000
/** Up to one house of their own: they may have begun again because everything was gone. */
const FEW = 4
/** Towns somebody said no to: "no, that's not me". Only this window remembers it, because a wrong key must not be for ever. */
const NOT_ME = 'unlit/not-me'

const only = (p: Player): Save => ({ ...EMPTY_SAVE, players: { [p.id]: p } })
const sameName = (a: string, b: string): boolean => a !== '' && a.toLocaleLowerCase() === b.toLocaleLowerCase()

async function packed(rows: Iterable<[RowKey, Save]>): Promise<Map<RowKey, string>> {
  const out = new Map<RowKey, string>(), pause = bites()
  for (const [name, piece] of rows) { out.set(name, pack(piece)); await pause() }
  return out
}

export class Keepsake {
  /** They've said what they keep, and whatever of it is mine is back. */
  settled = false
  /** whoever is here with me, by their id in this room */
  private them = ''
  private theirs: Mine | null = null
  /** The other laptop may see me a moment before I see it, and then it speaks first. */
  private readonly early = new Map<string, Mine>()
  /** the last state of my town that is over there, or on its way */
  private told: Save = EMPTY_SAVE
  /** What they said to "is that you?". When the line breaks while they think about it, the other laptop offers the same town once more, and nobody is asked twice. */
  private readonly said = new Map<PlayerId, Promise<boolean>>()
  /** they've said yes to one of them */
  private found = false
  /** what I asked for, and what of it is here already */
  private readonly coming = new Map<PlayerId, { town: Offer; rows: Map<RowKey, string> }>()

  /** One for each line. */
  constructor(private readonly host: Host, private readonly friends: Friends, private readonly link: Pick<Link, 'send' | 'on'>) {
    // Whatever goes wrong with a copy, the game goes on.
    const on = <T>(type: string, check: Check<T>, hear: (data: T) => Promise<void>): void => {
      link.on(type, (data, from) => { if (from === this.them) hear(data).catch((e: unknown) => console.warn('the copy of a town:', e)); else if (type === 'mine') this.early.set(from, data as Mine) }, check)
    }
    on('mine', isMine, m => this.meets(m))
    on('ask', isAsk, m => this.answers(m))
    on('rows', isSent, m => this.gets(m))
    on('offer', isOffer, m => this.isOffered(m))
  }

  /** Somebody is here, or here again after their page started afresh. */
  async meet(them: string): Promise<void> {
    this.them = them
    this.settled = false
    this.theirs = null
    this.coming.clear()
    const spoke = this.early.get(them)
    this.early.clear()
    await this.hello()
    if (spoke && this.them === them && !this.theirs) await this.meets(spoke)
  }

  /** Tell them who I am and what my town is made of. */
  async hello(): Promise<void> {
    const p = this.host.me()
    if (!p) return
    const town = this.told = only(p), known: Record<RowKey, string> = {}
    for (const [name, line] of await packed(allRows(town))) known[name] = sumIn(line)
    this.say<Mine>('mine', { ids: idsOf(p), name: p.name.v, lit: learned(p).length, own: ownLights(p), sums: known })
  }

  /** Whatever is new in my town since the last time. Called every few seconds. */
  async share(): Promise<void> {
    const p = this.host.me()
    if (!p || !this.theirs) return
    const now = only(p), rows = changedRows(this.told, now)
    this.told = now
    if (rows.size > 0) await this.sends(this.mineAs(p), await packed(rows))
  }

  // ---- What they say -------------------------------------------------------

  /** Who they are. What I don't have of their town I ask for, and what they've lost of it I give back. */
  private async meets(m: Mine): Promise<void> {
    this.theirs = m
    const [now = ''] = m.ids, me = this.host.me()
    if (!now) return
    const same = !!me && idsOf(me).some(one => m.ids.includes(one))
    const here = same ? new Map([...(await packed(allRows(only(me))))].map(([name, line]) => [name, sumIn(line)])) : await this.friends.sums(now)
    const keys = Object.keys(m.sums).filter(name => here.get(name) !== m.sums[name])
    if (keys.length > 0) this.say<Ask>('ask', { of: now, keys })
    if (!same) for (const was of m.ids) {
      const lost = [...(await this.friends.rows(was))].filter(([name]) => m.sums[name.replace(was, now)] === undefined)
      if (lost.length > 0) await this.sends({ id: now, name: m.name, lit: m.lit }, new Map(lost))
      if (was !== now) await this.friends.renamed(was, now)
    }
    this.say<Offer[]>('offer', await this.offers(m))
  }

  /** The towns I keep that could be theirs: all of them for somebody who has next to nothing, otherwise only those with their name. The one with the most work in it comes first. Three houses can also be lit because they were lit over here, and then there's nothing to bring back. */
  private async offers(m: Mine): Promise<Offer[]> {
    const me = this.host.me(), mine = me ? idsOf(me) : [], could: (Offer & { own: number })[] = []
    for (const { id, name, lit } of await this.friends.towns()) {
      if (lit === 0 || m.ids.includes(id) || mine.includes(id) || (m.own > FEW && !sameName(name, m.name))) continue
      const { players } = await joined(await this.friends.whole(id))
      could.push({ id, name, lit, own: Math.max(0, ...Object.values(players).map(ownLights)) })
    }
    return could.sort((a, b) => b.own - a.own).slice(0, 5).map(({ id, name, lit }) => ({ id, name, lit }))
  }

  private async answers({ of, keys }: Ask): Promise<void> {
    const me = this.host.me()
    if (me && idsOf(me).includes(of)) {
      const all = allRows(only(me))
      await this.sends(this.mineAs(me), await packed(keys.length > 0 ? [...all].filter(([name]) => keys.includes(name)) : all))
    } else {
      const town = (await this.friends.towns()).find(t => t.id === of)
      if (town) await this.sends(town, keys.length > 0 ? await this.friends.rows(of, keys) : await this.friends.whole(of))
    }
  }

  private async gets({ of, name, lit, rows, end }: Sent): Promise<void> {
    const me = this.host.me(), mine = me ? idsOf(me) : [], theirs = this.theirs?.ids ?? []
    // Mine is also what I did on another laptop. There I may go by another id, and only one of us two knows that yet.
    if (mine.includes(of) || (theirs.includes(of) && theirs.some(one => mine.includes(one)))) return this.host.add(await joined(rows))
    const asked = this.coming.get(of)
    if (asked) {
      for (const [k, line] of rows) asked.rows.set(k, line)
      if (!end) return
      this.coming.delete(of)
      this.settled = true
      if (asked.rows.size === 0) return
      await this.host.bring(await joined(asked.rows), of)
      this.host.back(asked.town)
      // From now on I'm the one with that town, so they hear once more who I am.
      return this.hello()
    }
    if (!this.theirs?.ids.includes(of)) return
    const more = await this.friends.take({ id: this.theirs.ids[0]!, name, lit, at: Date.now() }, new Map(rows))
    if (more.size > 0) await this.sends({ id: of, name, lit }, more)
  }

  private async isOffered(towns: Offer[]): Promise<void> {
    for (const town of towns) {
      const me = this.host.me()
      if (!me) return
      if (idsOf(me).includes(town.id) || notMe().includes(town.id)) continue
      if (ownLights(me) > 0 || !sameName(town.name, me.name.v)) {
        // whoever has found their town isn't asked about the ones of other people as well
        if (this.found && !this.said.has(town.id)) continue
        let said = this.said.get(town.id)
        if (!said) this.said.set(town.id, said = this.host.isItYou(town))
        if (!(await said)) {
          try { sessionStorage.setItem(NOT_ME, JSON.stringify([...new Set([...notMe(), town.id])].slice(-20))) } catch { /* then they're asked again the next time they meet */ }
          continue
        }
        this.found = true
      }
      // While they were thinking, the same offer a moment earlier has asked for it already, or even brought it
      if (this.coming.has(town.id)) return
      if (idsOf(this.host.me() ?? me).includes(town.id)) continue
      this.coming.set(town.id, { town, rows: new Map() })
      return this.say<Ask>('ask', { of: town.id, keys: [] })
    }
    this.settled = true
  }

  // ---- What I say ----------------------------------------------------------

  private mineAs = (p: Player): Offer => ({ id: p.id, name: p.name.v, lit: learned(p).length })
  private say<T>(type: string, data: T): void { this.link.send(type, data, this.them) }

  /** A town can be bigger than one message, so it goes in several, and the last one says so. */
  private async sends(town: Offer, rows: ReadonlyMap<RowKey, string>): Promise<void> {
    let some: [RowKey, string][] = [], letters = 0
    const send = (end: boolean): void => { this.say<Sent>('rows', { of: town.id, name: town.name, lit: town.lit, rows: some, end }); some = []; letters = 0 }
    for (const one of rows) {
      if (letters + one[1].length > LETTERS && some.length > 0) { send(false); await new Promise(go => setTimeout(go, 60)) }
      some.push(one)
      letters += one[1].length
    }
    send(true)
  }
}

async function joined(rows: Iterable<readonly [RowKey, string]>): Promise<Save> {
  const pieces: Save[] = [], pause = bites()
  for (const [, line] of rows) { const found = unpack(line); if (found.kind === 'save') pieces.push(found.save); await pause() }
  return joinAll(pieces)
}

function notMe(): string[] {
  try { const all: unknown = JSON.parse(sessionStorage.getItem(NOT_ME) ?? '[]'); return Array.isArray(all) ? all.map(String) : [] } catch { return [] }
}
