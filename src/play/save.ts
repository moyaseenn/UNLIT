/**
 * The keeper of the save, the only part of the game that touches storage.
 *
 * The save lives in memory and the game reads it there. Every change goes in the
 * background to two places at once (stores.ts), and these promises hold:
 *
 * - Nothing is ever overwritten. Whatever is found in a store, in another tab or
 *   in a file is joined with what is known, so something old can only add.
 * - Every change is in the mirror before the game goes on, and a closing page
 *   leaves what the main store still lacks there as well, so closing the page
 *   loses nothing. A light won is on its way to the disk in the same moment, and
 *   everything else within about a second, for when the whole laptop dies.
 * - The game waits for storage once, at the start, and never longer than
 *   `patience`. Only when it looks as if nobody had ever played here it waits
 *   longer, because nobody may be greeted as new by mistake. A store that
 *   answers later is joined in then.
 * - Without any storage the game plays on, and says so once.
 */
import { isWorthACopy, toDrop, type CopyInfo } from './copies'
import { dayOf } from './days'
import { arrivals, readFile, writeFile, type Arrival, type SaveFile } from './file'
import type { Dict } from './join'
import { changedRows, isIntact, pack, packLines, rowOf, sumIn, sumOf, unpack, unpackLines, type RowKey } from './pack'
import {
  addPlayer, bringBack, changePlayer, EMPTY_SAVE, findPlayer, hasRoom, learned, merge, newPlayer, playFor, roster, samePerson, setGone, settleUp,
  type At, type Player, type PlayerId, type Save,
} from './progress'
import {
  ifFree, isFull, LATE, openMain, openMirror, parseMirrorKey, randomId, takeSlot, within, type Kept, type Mirror, type TabRow,
} from './stores'

export type { Arrival, CopyInfo, SaveFile }

/** What the player should hear about, each at most once a session. */
export type Trouble = 'nowhere' | 'full' | 'newer' | 'repaired' | 'damaged' | 'lost'

/** The game says these on a paper (game.ts). They're for somebody who has never thought about where a game keeps things. */
export const WORDS: Record<Trouble, string> = {
  nowhere: 'This window forgets your lights when you close it. Open UNLIT in a normal window, not a private one, and they stay.',
  full: 'This laptop is full, so your newest lights can’t be kept yet. Throw something big away, I keep trying.',
  newer: 'These lights come from a newer UNLIT. Open that file to play on, this one can’t keep what you do.',
  repaired: 'A piece of your town was damaged, so I put the last good copy back. If your newest light is dark, light it again.',
  damaged: 'A corner of your town was damaged and I couldn’t read it. Everything else is here.',
  lost: 'I can’t get at your lights right now. Open UNLIT once more, they should still be here.', // the first picture asks about it instead (game/question.ts)
}

/** Where the save stands, for the page about saving. */
export interface Health {
  /** in how many places everything is written down right now, as far as this page can tell */
  readonly places: 0 | 1 | 2
  /** when everything was last written down, null when it never was */
  readonly savedAt: number | null
  /** this browser belongs the save to this very file in this very folder. Moved or renamed, the game starts empty and needs a save file */
  readonly tied: boolean
}

export interface KeeperOptions {
  /** the clock on the wall */
  readonly now?: () => number
  /** how long the start waits for the main store, in milliseconds */
  readonly patience?: number
  /** how long copies, repairs and tidying up wait, so that they stay out of the first seconds of the game */
  readonly calm?: number
}

/** Typing is written down once it pauses this long, or keeps going for the longer one. */
const PAUSE = 350
const LONGEST = 1200
const TRY_AGAIN = 15_000
/** So many times longer the start waits for the main store when the mirror is empty. */
const WHEN_IT_LOOKS_NEW = 6
/** A tab that was away this long looks at the main store again when it comes back. */
const AWAY = 30_000

/** What is known to be in one store, so that only what is missing gets written. */
class Shelf {
  /** a save of which every row is in this store */
  has: Save = EMPTY_SAVE
  /** the checksum of each row in it */
  readonly sums = new Map<RowKey, string>()
  /** rows that are damaged in this store. They are written over even when there is nothing left to write */
  readonly spoiled = new Set<RowKey>()
  /** how often it was forgotten, for a write to notice that it happened meanwhile */
  times = 0

  /** Remember a row as it was read. */
  note(key: RowKey, text: string): void {
    if (isIntact(text)) this.sums.set(key, sumIn(text))
    else this.spoiled.add(key)
  }

  /** Remember a row as it was written. */
  put(key: RowKey, sum: string): void {
    this.sums.set(key, sum)
    this.spoiled.delete(key)
  }

  /** Somebody emptied the store, or may have. */
  forget(): void {
    this.times++
    this.has = EMPTY_SAVE
    this.sums.clear()
  }

  missing(save: Save): Map<RowKey, string> {
    const rows = new Map<RowKey, string>()
    for (const [key, piece] of changedRows(this.has, save)) {
      const text = pack(piece)
      if (this.sums.get(key) !== sumIn(text)) rows.set(key, text)
    }
    for (const key of this.spoiled) rows.set(key, pack(rowOf(save, key) ?? EMPTY_SAVE))
    return rows
  }
}

type Row = readonly [RowKey, string]

const isRow = (x: unknown): x is Row => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string'
const plain = (left: readonly TabRow[]): Row[] => left.map(row => [row.key, row.text])

const NOTHING: Kept = { rows: new Map(), words: [], spare: false }

export class Keeper {
  private readonly now: () => number
  private readonly patience: number
  private readonly calm: number
  private readonly main = openMain(() => {
    this.onMain.forget()
    this.soon()
  })
  private readonly mirror: Mirror | null = openMirror()
  private readonly channel: BroadcastChannel | null
  private readonly onMain = new Shelf()
  private readonly onMirror = new Shelf()
  private readonly stop = new AbortController()

  private current: Save = EMPTY_SAVE
  /** who plays in this tab. Until somebody has done something this is `guest`, who is not in the save yet */
  private chosen: PlayerId
  private guest: Player
  /** nobody has said who they are, so `guest` is only here because the save looked empty */
  private unasked = true
  private slot = '0'
  private who = ''

  private readonly changeHearers = new Set<(why: 'here' | 'elsewhere') => void>()
  private readonly troubleHearers = new Set<(trouble: Trouble) => void>()
  private readonly troubles = new Set<Trouble>()

  private timer: ReturnType<typeof setTimeout> | undefined
  private waitingSince: number | null = null
  private running: Promise<void> = Promise.resolve()
  private next: Promise<void> | null = null

  private mainWorks = true
  private mirrorWorks: boolean
  private sawFull = false
  /** another tab writes in the main store too, and it was not heard */
  private metStranger = false
  /** the save comes from a newer game, so nothing is written any more */
  private handsOff = false
  private told: Save = EMPTY_SAVE
  private savedAt: number | null = null
  private hiddenAt = 0
  /** the day of the newest copy, 0 until that is known */
  private copyDay = 0
  private asked = false
  /** both stores held the same at the start, and it was not nothing */
  private agreed = false
  /** rows that no store had in one piece */
  private readonly hurt = new Set<RowKey>()

  /** Use openKeeper(). */
  constructor({ now = Date.now, patience = 2500, calm = 4000 }: KeeperOptions) {
    this.now = now
    this.patience = patience
    this.calm = calm
    this.mirrorWorks = this.mirror !== null
    this.guest = newPlayer(randomId(8), '', {}, { now: now(), who: '' })
    this.chosen = this.guest.id
    this.channel = this.openChannel()
  }

  // ---- What the game uses ---------------------------------------------------

  save(): Save {
    return this.current
  }

  /** Whoever plays in this tab. On a laptop nobody has played on yet, somebody new without a name. */
  player(): Player {
    return findPlayer(this.current, this.chosen) ?? this.guest
  }

  /** Everybody on this laptop's list, the one who played last first. */
  players(): Player[] {
    return roster(this.current)
  }

  /**
   * Do something to the player with a rule from progress.ts, and get back what
   * the rule gave: `keeper.change((p, at) => win(p, step, run, at)).lit`.
   * A rule that lights something is written down at once.
   */
  change<R extends Player | { readonly player: Player }>(act: (p: Player, at: At) => R): R {
    const before = this.player()
    const result = act(before, this.at())
    const after: Player = 'id' in result ? result : (result as { readonly player: Player }).player
    if (after !== before) this.commit({ ...this.current, players: { ...this.current.players, [after.id]: after } }, 'here')
    if (!('id' in result)) void this.flush()
    return result
  }

  /** Do something to the whole save: take somebody off the list, remember a visitor from another laptop. */
  changeSave(act: (save: Save, at: At) => Save): void {
    this.commit(act(this.current, this.at()), 'here')
  }

  /** Somebody who has played here before sits down. If they had been taken off the list, they are back on it. */
  choose(id: PlayerId): Player {
    if (!findPlayer(this.current, id)) return this.player()
    this.chosen = id
    this.unasked = false
    this.changeSave((save, at) => setGone(save, id, false, at))
    return this.change((p, at) => playFor(p, 0, at))
  }

  /** Somebody new sits down. They are on the list from the first thing they do. While the list is full nothing happens: hasRoom() says so beforehand. */
  begin(name = '', look: Dict<string> = {}): Player {
    if (!hasRoom(this.current)) return this.player()
    this.guest = newPlayer(randomId(8), name, look, this.at())
    this.chosen = this.guest.id
    this.unasked = false
    if (name !== '') this.changeSave(save => addPlayer(save, this.guest))
    return this.player()
  }

  /** Called whenever the save changed: 'here' by this tab, 'elsewhere' by another tab or a store that answered late. Gives back a way to stop. */
  onChange(hear: (why: 'here' | 'elsewhere') => void): () => void {
    this.changeHearers.add(hear)
    return () => this.changeHearers.delete(hear)
  }

  /** Called once for each trouble, also for those that came before. WORDS has the sentence to show. */
  onTrouble(hear: (trouble: Trouble) => void): () => void {
    this.troubleHearers.add(hear)
    this.troubles.forEach(hear)
    return () => this.troubleHearers.delete(hear)
  }

  health(): Health {
    const holds = (works: boolean, shelf: Shelf) => (works && !this.handsOff && shelf.has === this.current ? 1 : 0)
    return {
      places: (holds(this.mainWorks, this.onMain) + holds(this.mirrorWorks, this.onMirror)) as Health['places'],
      savedAt: this.savedAt,
      tied: globalThis.location?.protocol === 'file:' && isFirefox(),
    }
  }

  /** Write down everything new now. Resolves when that is done, or when it has taken too long to wait for. */
  async flush(): Promise<void> {
    clearTimeout(this.timer)
    this.waitingSince = null
    if (this.handsOff || this.stop.signal.aborted || this.current === EMPTY_SAVE) return
    // The mirror first: it needs no waiting, so it is done even if the page is closing right now.
    this.writeMirror()
    this.tellOtherTabs()
    await this.writeMainNext()
    if (this.handsOff) return
    if (this.mainWorks || this.mirrorWorks) this.savedAt = this.now()
    else this.say(this.sawFull ? 'full' : 'nowhere')
    if (!this.mainWorks && this.waitingSince === null) this.writeIn(TRY_AGAIN)
    if (this.metStranger) await this.lookAgain()
    this.askOnce()
  }

  /** The older copies that can be brought back, the newest first. */
  copies(): Promise<CopyInfo[]> {
    return this.main.listCopies().catch(() => [])
  }

  /** Bring an older copy back. What was won since stays won, and the save as it is now is kept as a copy first. */
  async restore(id: number): Promise<boolean> {
    const found = unpackLines(await this.main.readCopy(id).catch(() => ''))
    if (!('save' in found) || !found.save) return false
    const old = found.save
    await this.flush()
    await this.keepCopy('restore')
    this.changeSave((save, at) => bringBack(save, old, at))
    await this.flush()
    return true
  }

  /** The save as a file, of everybody or only of some. download() in file.ts hands it to the player. */
  writeFile(ids?: readonly PlayerId[]): Promise<SaveFile> {
    // Whoever is asked for by name is on the list wherever the file goes, whether or not they still are on this one.
    const asked = ids?.flatMap(id => findPlayer(this.current, id) ?? []).map(({ gone: _, ...p }): Player => p)
    return writeFile(asked ? { ...this.current, players: Object.fromEntries(asked.map(p => [p.id, p])) } : this.current, this.now())
  }

  /** Look at a file somebody picked. Nothing changes until bringIn(). */
  async readFile(file: Blob): Promise<{ kind: 'save' | 'damaged'; save: Save; who: Arrival[] } | { kind: 'newer' | 'foreign' }> {
    const found = await readFile(file)
    if (found.kind === 'save' || (found.kind === 'damaged' && found.save)) {
      const save = found.save as Save
      return { kind: found.kind, save, who: arrivals(save, this.current) }
    }
    return { kind: found.kind === 'newer' ? 'newer' : 'foreign' }
  }

  /**
   * Add everything a file knows, and keep a copy from before. `me` is the player
   * in the file who is the same person as the one playing now, for somebody who
   * had already begun on this laptop. When the one playing has no name yet and
   * there is only one player in the file, it is clear without asking.
   */
  async bringIn(file: Save, me?: PlayerId): Promise<void> {
    await this.flush()
    await this.keepCopy('import')
    const [only, ...others] = roster(file)
    const mine = me ?? (this.player().name.v === '' && others.length === 0 ? only?.id : undefined)
    const known = findPlayer(this.current, this.chosen) !== undefined
    this.changeSave((save, at) => {
      // Taking somebody off the list on the other laptop was about that list. Everybody on either one is on this one now.
      const both = [...roster(save), ...roster(file)].reduce((all, p) => setGone(all, p.id, false, at), merge(save, file))
      return tidy(mine !== undefined && known ? samePerson(both, this.chosen, mine, at) : both)
    })
    if (mine !== undefined) {
      this.chosen = mine
      this.unasked = false
    }
    // Somebody in the file may have played more recently, on their own laptop. Next time, this one still opens for whoever is here.
    if (findPlayer(this.current, this.chosen)) this.change((p, at) => playFor(p, 0, at))
    await this.flush()
  }

  /**
   * Ask the browser never to throw the save away to make room. Most browsers
   * decide that by themselves, and there it is asked after the first beacon.
   * Firefox puts the question to the player and may never answer, so there it is
   * left to a page where the question makes sense.
   */
  async askToKeep(): Promise<boolean> {
    return (await globalThis.navigator?.storage?.persist?.().catch(() => false)) ?? false
  }

  private askOnce(): void {
    if (this.asked || isFirefox() || !Object.values(this.current.players).some(p => learned(p).length > 0)) return
    this.asked = true
    void this.askToKeep()
  }

  /** Write everything down and let go of it all. The game itself never needs this: closing the tab is enough. */
  async close(): Promise<void> {
    await this.flush()
    clearTimeout(this.timer)
    this.stop.abort()
    this.channel?.close()
    this.main.close()
  }

  // ---- The start ------------------------------------------------------------

  /** Read both stores and join them. openKeeper() calls this once. */
  async start(): Promise<void> {
    const reading = this.main.read()
    const left = new Promise<void>(leave => this.stop.signal.addEventListener('abort', () => leave()))
    const slot = within(500, takeSlot(left))
    const looksNew = !this.mirror?.read().length
    const found = await within(this.patience * (looksNew ? WHEN_IT_LOOKS_NEW : 1), reading).catch(() => null)
    const inTime = found === LATE ? null : found
    const answer = await slot
    // Without a slot, or before knowing what this tab counted earlier, it must count under a name nobody has used.
    this.slot = answer === LATE ? `x${randomId(6)}` : answer
    this.who = `${this.mirror?.device(() => randomId(5)) ?? randomId(5)}.${this.slot}${inTime ? '' : `.${randomId(3)}`}`

    const mirrored = this.mirror?.read() ?? []
    this.takeInAll(inTime ?? NOTHING, mirrored)
    this.told = this.current
    if (found === null) this.mainWorks = false
    if (found === null && !this.mirror) this.say('nowhere')
    // Nothing is here, and the place where it should be didn't open. That's not somebody new.
    else if ((!inTime || inTime.spare) && Object.keys(this.current.players).length === 0) this.say('lost')
    if (found === LATE) reading.then(late => this.joinLate(late), () => (this.mainWorks = false))
    this.listen()
    if (this.current !== this.onMain.has) this.soon()

    const settle = setTimeout(() => void this.settleDown(inTime ?? NOTHING, mirrored).catch(() => undefined), this.calm)
    this.stop.signal.addEventListener('abort', () => clearTimeout(settle))
  }

  /** Join everything both stores hold. When they hold exactly the same, there is nothing to write. */
  private takeInAll({ rows, words }: Kept, mirrored: readonly TabRow[]): void {
    this.takeIn([...rows, ...plain(words), ...plain(mirrored)])
    for (const [key, text] of rows) this.onMain.note(key, text)
    for (const { key, text } of mirrored) this.onMirror.note(key, text)
    const both = new Set(mirrored.map(row => row.key))
    const same =
      this.hurt.size === 0 && words.length === 0 && mirrored.every(row => rows.get(row.key) === row.text) && [...rows.keys()].every(key => both.has(key))
    if (same) this.onMain.has = this.onMirror.has = this.current
    this.agreed = same && rows.size > 0
  }

  /**
   * The main store answered after somebody had begun with an empty save. When
   * there is only one player in it, and whoever is here has not said a name, that
   * is the same person, and what they did in the meantime goes along.
   */
  private joinLate({ rows, words }: Kept): void {
    this.takeIn([...rows, ...plain(words)])
    const [other, ...more] = this.players().filter(p => p.id !== this.guest.id)
    if (!other || more.length > 0 || !this.unasked || this.chosen !== this.guest.id || this.player().name.v !== '') return
    this.changeSave((save, at) => samePerson(save, this.guest.id, other.id, at))
  }

  /** Once the game runs: repair from an older copy, keep a new one, and tidy up after tabs that are gone. */
  private async settleDown({ rows, words }: Kept, mirrored: readonly TabRow[]): Promise<void> {
    if (this.handsOff || this.stop.signal.aborted) return
    const all = await this.copies()
    // When both stores hold the same and all of it could be read, nothing is missing.
    if (!this.agreed || this.hurt.size > 0) await this.mend(all)

    const found = [...new Set([...rows.values(), ...[...words, ...mirrored].map(row => row.text)])].join('\n')
    this.copyDay = dayOf(all[0]?.at ?? this.now())
    if (found !== '' && isWorthACopy(all, linesSum(found), this.now())) await this.keepCopy('session', found)

    for (const slot of new Set(mirrored.map(row => row.tab))) if (slot !== this.slot) await ifFree(slot, () => this.takeOver(slot))
    if (words.length > 0 && (await this.isSafe())) await this.main.dropWords(words)
  }

  /** The newest copy that is whole knows nothing the save does not know, unless something was lost. Then it is put back. */
  private async mend(all: readonly CopyInfo[]): Promise<void> {
    const before = this.current
    for (const { id } of all) {
      const copy = unpackLines(await this.main.readCopy(id))
      if (copy.kind !== 'save') continue
      this.commit(tidy(merge(this.current, copy.save)), 'elsewhere')
      break
    }
    if (this.current !== before || this.hurt.size > 0) this.say([...this.hurt].every(key => rowOf(this.current, key)) ? 'repaired' : 'damaged')
    this.hurt.clear()
  }

  /** Move what a tab that is gone left in the mirror to this tab's slot. */
  private async takeOver(slot: string): Promise<void> {
    const left = this.mirror?.read().filter(row => row.tab === slot) ?? []
    this.takeIn(plain(left))
    for (const { key } of left) {
      const row = rowOf(this.current, key)
      if (row && !this.mirror?.write(this.slot, key, pack(row))) return
    }
    if (await this.isSafe()) this.mirror?.forget(slot)
  }

  /** Write everything down, and say whether all of it is in the main store now. Nothing is thrown away before that. */
  private async isSafe(): Promise<boolean> {
    await this.flush()
    return this.mainWorks && !this.handsOff && !this.stop.signal.aborted
  }

  // ---- Reading --------------------------------------------------------------

  /** Join rows of text into the save. A damaged one only counts when nothing better has the same name. */
  private takeIn(rows: Iterable<Row>): void {
    const read = new Set<string>()
    const good = new Set<RowKey>()
    const poor: [RowKey, Save | null][] = []
    let next = this.current
    for (const [key, text] of rows) {
      if (read.has(text)) continue
      read.add(text)
      const found = unpack(text)
      if (found.kind === 'newer') return this.stepBack()
      if (found.kind === 'save') {
        next = merge(next, found.save)
        good.add(key)
      } else poor.push([key, found.kind === 'damaged' ? found.save : null])
    }
    for (const [key, rest] of poor) {
      if (good.has(key) || rowOf(this.current, key)) continue
      this.hurt.add(key)
      if (rest) next = merge(next, rest)
    }
    const before = this.current
    this.commit(tidy(next), 'elsewhere')
    // What came from another tab does not need to be told again.
    if (this.told === before) this.told = this.current
    // Somebody who has not said who they are, nor done anything yet, is the last one who played.
    if (this.unasked && !findPlayer(this.current, this.chosen)) this.chosen = this.players()[0]?.id ?? this.chosen
  }

  private stepBack(): void {
    this.handsOff = true
    clearTimeout(this.timer)
    this.say('newer')
  }

  private listen(): void {
    if (typeof document === 'undefined') return
    const { signal } = this.stop
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.hiddenAt = Date.now()
        void this.flush()
      } else if (Date.now() - this.hiddenAt > AWAY) void this.lookAgain()
    }, { signal })
    window.addEventListener('pagehide', () => {
      const words = this.onMain.missing(this.current)
      if (words.size > 0 && !this.handsOff) this.main.leaveWords(this.who, words)
      // A page that is only put aside, and may come back, does get answers.
      void this.flush()
    }, { signal })
    // Both ways to hear another tab are used, because not every browser has both on a page opened from the disk.
    window.addEventListener('storage', event => {
      const row = event.key === null ? null : parseMirrorKey(event.key)
      if (row && event.newValue !== null) this.takeIn([[row.key, event.newValue]])
    }, { signal })
  }

  private openChannel(): BroadcastChannel | null {
    try {
      const channel = new BroadcastChannel('unlit')
      channel.onmessage = ({ data }) => this.takeIn(Array.isArray(data) ? data.filter(isRow) : [])
      return channel
    } catch {
      return null
    }
  }

  private tellOtherTabs(): void {
    const rows = changedRows(this.told, this.current)
    this.told = this.current
    if (rows.size > 0) this.channel?.postMessage(Array.from(rows, ([key, piece]): Row => [key, pack(piece)]))
  }

  /** Read what other tabs have written in the main store, for when they could not be heard. */
  private async lookAgain(): Promise<void> {
    this.metStranger = false
    const { rows, words } = await this.main.read().catch(() => NOTHING)
    this.takeIn([...[...rows].filter(([key, text]) => this.onMain.sums.get(key) !== sumIn(text)), ...plain(words)])
  }

  // ---- Writing --------------------------------------------------------------

  private at(): At {
    return { now: this.now(), who: this.who }
  }

  private commit(next: Save, why: 'here' | 'elsewhere'): void {
    if (next === this.current) return
    this.current = next
    // Not every browser tells a page that it is being closed, so the mirror does not wait for that.
    if (why === 'here' && !this.handsOff) this.writeMirror()
    this.soon()
    const tell = () => this.changeHearers.forEach(hear => hear(why))
    // News from a store can arrive in the middle of a write. A hearer that fails must not take the write down with it.
    if (why === 'here') tell()
    else queueMicrotask(tell)
  }

  /** Write once the changes pause, and now and then while they don't. */
  private soon(): void {
    this.waitingSince ??= Date.now()
    this.writeIn(Math.max(0, Math.min(PAUSE, this.waitingSince + LONGEST - Date.now())))
  }

  private writeIn(ms: number): void {
    clearTimeout(this.timer)
    if (!this.handsOff && !this.stop.signal.aborted) this.timer = setTimeout(() => void this.flush(), ms)
  }

  private writeMirror(): void {
    if (!this.mirror) return
    if (this.mirror.wasEmptied()) this.onMirror.forget()
    this.mirrorWorks = true
    for (const [key, text] of this.onMirror.missing(this.current)) {
      if (this.mirror.write(this.slot, key, text)) this.onMirror.put(key, sumIn(text))
      else {
        // There is no room for this row with its programs. What was won with them is short and matters more.
        this.sawFull = true
        this.mirrorWorks = false
        this.onMirror.sums.delete(key)
        const row = rowOf(this.current, key)
        if (row) this.mirror.write(this.slot, key, pack(withoutDrafts(row)))
      }
    }
    if (this.mirrorWorks) this.onMirror.has = this.current
  }

  /** One write at a time. Whoever asks while one is running shares the one after it, which has everything. */
  private writeMainNext(): Promise<void> {
    this.next ??= this.running.then(() => {
      this.next = null
      this.running = this.writeMain()
      return this.running
    })
    return this.next
  }

  private async writeMain(): Promise<void> {
    const goal = this.current
    const { times } = this.onMain
    const rows = this.onMain.missing(goal)
    try {
      await this.writeRows(rows)
      if (this.handsOff) return
      this.mainWorks = true
      if (this.onMain.times === times) this.onMain.has = goal
      if (this.copyDay > 0 && this.copyDay !== dayOf(this.now())) await this.keepCopy('session')
    } catch (error) {
      if (isFull(error) && (await this.makeRoom())) return this.writeMain()
      this.mainWorks = false
      if (!isFull(error)) return
      this.sawFull = true
      // Not everything fits. What was won is short and a program can be long, so the shortest go first.
      const shortest = [...rows].sort(([, a], [, b]) => a.length - b.length)
      for (const row of shortest) if (!(await this.writeRows(new Map([row])).then(() => true, () => false))) break
    }
  }

  private async writeRows(rows: ReadonlyMap<RowKey, string>): Promise<void> {
    const { times } = this.onMain
    const written = new Map([...rows].map(([key, text]) => [key, sumIn(text)]))
    const allowed = await this.main.writeRows(rows, (key, stored) => {
      const text = this.settle(key, stored)
      if (text !== null) written.set(key, sumIn(text))
      return text
    })
    if (!allowed) this.stepBack()
    else if (this.onMain.times === times) written.forEach((sum, key) => this.onMain.put(key, sum))
  }

  /**
   * What to write over something else in the main store. If it is not what this
   * tab left there, another tab was here, and both count. The answer is always
   * the newest there is, so a write that was stuck for a while does no harm.
   */
  private settle(key: RowKey, stored: string): string | null {
    if (this.onMain.sums.get(key) !== sumIn(stored)) {
      const { kind } = unpack(stored)
      if (kind === 'newer') return null
      if (kind === 'save') {
        this.metStranger = true
        this.takeIn([[key, stored]])
      }
    }
    return pack(rowOf(this.current, key) ?? EMPTY_SAVE)
  }

  /** Let the older half of the copies go. The save itself matters more than how it used to be. */
  private async makeRoom(): Promise<boolean> {
    const all = await this.copies()
    const old = all.slice(Math.floor(all.length / 2))
    if (old.length === 0) return false
    return this.main.dropCopies(old.map(copy => copy.id)).then(() => true, () => false)
  }

  private async keepCopy(why: CopyInfo['why'], text = packLines(this.current)): Promise<void> {
    if (this.handsOff || text === '') return
    const at = this.now()
    const sum = linesSum(text)
    const who = this.players().map(p => ({ name: p.name.v, beacons: learned(p).length }))
    try {
      const [newest] = await this.main.listCopies()
      if (newest?.sum !== sum) await this.main.addCopy({ at, why, sum, who }, text)
      this.copyDay = dayOf(at)
      await this.main.dropCopies(toDrop(await this.main.listCopies()))
    } catch {
      // A copy is a second chance. The first one, the save itself, does not wait for it.
    }
  }

  private say(trouble: Trouble): void {
    if (this.troubles.has(trouble)) return
    this.troubles.add(trouble)
    this.troubleHearers.forEach(hear => hear(trouble))
  }
}

/** One checksum for a pile of lines, whatever order they are in. */
const linesSum = (text: string): string => sumOf(text.split('\n').sort().join('\n'))

const isFirefox = (): boolean => globalThis.navigator?.userAgent.includes('Firefox/') ?? false

/** Every player with their embers settled, for when two copies had spent the same ones. */
const tidy = (save: Save): Save => Object.keys(save.players).reduce((all, id) => changePlayer(all, id, settleUp), save)

/** What was won and none of the programs, for a mirror that has no room for more. */
const withoutDrafts = (save: Save): Save => ({
  ...save,
  players: Object.fromEntries(
    Object.values(save.players).map(p => {
      const buildings = Object.entries(p.buildings).map(([id, b]) => [
        id,
        { ...b, work: Object.fromEntries(Object.entries(b.work).map(([version, { draft: _, ...rest }]) => [version, rest])) },
      ])
      return [p.id, { ...p, pieces: {}, buildings: Object.fromEntries(buildings) }]
    }),
  ),
})

/** Open the save. It never fails and never takes long: with no storage at all the game starts empty and says so. */
export async function openKeeper(options: KeeperOptions = {}): Promise<Keeper> {
  const keeper = new Keeper(options)
  await keeper.start()
  return keeper
}
