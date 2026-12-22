/**
 * The towns of the others, kept on this laptop.
 *
 * Whoever plays together keeps a copy of the other one's town and never has to
 * know about it. When a laptop breaks, gets wiped or is a new one, the town
 * comes back from there (keepsake.ts does the talking).
 *
 * It lies in a database of its own, far away from our own save, so the two can
 * never get mixed up. Inside are the same rows as in a save (pack.ts). A row that
 * comes in is joined with the one that was there, so a copy only ever grows:
 * somebody who lost half of their town doesn't take it out of here as well.
 */
import { pack, sumIn, unpack, type RowKey } from './pack'
import { merge, type PlayerId } from './player'

/** Somebody whose town is kept here. */
export interface Town {
  readonly id: PlayerId
  readonly name: string
  /** houses with their lamp on, for the question "is this you?" */
  readonly lit: number
  /** when something last came in */
  readonly at: number
  /** The id they go by today. After a new start or on a second laptop one person has two for a while, and then the smaller one stays (player.ts) */
  readonly now?: PlayerId
}

export type Rows = ReadonlyMap<RowKey, string>

/** Where the rows lie: a database in the game, a Map in the tests. */
export interface Drawer {
  towns(): Promise<Town[]>
  /** all rows of a town, or only some */
  rows(id: PlayerId, keys?: Iterable<RowKey>): Promise<Map<RowKey, string>>
  put(town: Town, rows: Rows): Promise<void>
}

/** Long work is done in bites of a few milliseconds, so that no picture of the game is ever late because of it: `const pause = bites()`, and `await pause()` after every piece. */
export function bites(most = 4): () => Promise<void> {
  let began = performance.now()
  return async () => {
    if (performance.now() - began < most) return
    await new Promise<void>(go => setTimeout(go))
    began = performance.now()
  }
}

export class Friends {
  constructor(private readonly drawer: Drawer) {}

  /** Everybody whose town is kept here, the one who played last first. Somebody with two ids is in it once, as soon as everything lies under the new one. */
  async towns(): Promise<Town[]> {
    const all = await this.drawer.towns()
    return all.filter(t => !all.some(today => today.id === t.now && today.lit >= t.lit)).sort((a, b) => b.at - a.at)
  }

  rows(id: PlayerId, keys?: Iterable<RowKey>): Promise<Map<RowKey, string>> {
    return this.drawer.rows(id, keys)
  }

  /** Everything there is of somebody, also what still lies under an id they had before. */
  async whole(id: PlayerId): Promise<Map<RowKey, string>> {
    const before = (await this.drawer.towns()).filter(t => t.now === id && t.id !== id)
    const all = await Promise.all([...before.map(t => t.id), id].map(one => this.drawer.rows(one)))
    return new Map(all.reverse().flatMap(rows => [...rows]))
  }

  /** They go by another id today. What lies under the old one stays where it is. */
  async renamed(was: PlayerId, now: PlayerId): Promise<void> {
    const town = (await this.drawer.towns()).find(t => t.id === was)
    if (town && town.now !== now) await this.drawer.put({ ...town, now }, new Map())
  }

  /** What is kept of a town, as checksums: enough to find out what is missing. */
  async sums(id: PlayerId): Promise<Map<RowKey, string>> {
    return new Map([...(await this.drawer.rows(id))].map(([key, text]) => [key, sumIn(text)]))
  }

  /** Rows of their town come in. The answer is every row that knows more than the one that came: something got lost over there. */
  async take(town: Town, rows: Rows): Promise<Map<RowKey, string>> {
    const had = await this.drawer.rows(town.id, rows.keys())
    const put = new Map<RowKey, string>()
    const more = new Map<RowKey, string>()
    const pause = bites()
    for (const [key, text] of rows) {
      await pause()
      const was = had.get(key)
      const now = unpack(text)
      if (was === text || now.kind !== 'save') continue
      const before = was === undefined ? null : unpack(was)
      const both = before?.kind === 'save' ? merge(now.save, before.save) : now.save
      if (both !== now.save) more.set(key, pack(both))
      put.set(key, more.get(key) ?? text)
    }
    await this.drawer.put(town, put)
    return more
  }
}

/** The real one. Every call fails when this browser keeps nothing, and then nobody keeps anything for anybody. */
export function openDrawer(): Drawer {
  let connection: Promise<IDBDatabase> | null = null
  const open = (): Promise<IDBDatabase> => {
    connection ??= new Promise<IDBDatabase>((resolve, reject) => {
      const asked = indexedDB.open('unlit-friends', 1)
      asked.onupgradeneeded = () => {
        asked.result.createObjectStore('towns', { keyPath: 'id' })
        asked.result.createObjectStore('rows')
      }
      asked.onsuccess = () => {
        const db = asked.result
        db.onversionchange = db.onclose = () => { db.close(); connection = null }
        resolve(db)
      }
      asked.onerror = () => reject(asked.error ?? new Error('The drawer did not open.'))
    })
    connection.catch(() => { connection = null })
    return connection
  }
  async function transact<T>(stores: string[], mode: IDBTransactionMode, work: (tx: IDBTransaction) => () => T): Promise<T> {
    const db = await open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(stores, mode)
      const result = work(tx)
      tx.oncomplete = () => resolve(result())
      tx.onabort = () => reject(tx.error ?? new Error('The drawer gave up.'))
    })
  }
  return {
    towns: () =>
      transact(['towns'], 'readonly', tx => {
        const all = tx.objectStore('towns').getAll()
        return () => all.result as Town[]
      }),
    rows: (id, keys) =>
      transact(['rows'], 'readonly', tx => {
        const store = tx.objectStore('rows')
        if (keys) {
          const asked = [...keys].map(key => [key, store.get([id, key])] as const)
          return () => new Map(asked.flatMap(([key, { result }]) => (typeof result === 'string' ? [[key, result]] : [])))
        }
        const whole = IDBKeyRange.bound([id], [id, []])
        const names = store.getAllKeys(whole)
        const texts = store.getAll(whole)
        return () => new Map(names.result.map((name, i) => [String((name as IDBValidKey[])[1]), String(texts.result[i])]))
      }),
    put: (town, rows) =>
      transact(['towns', 'rows'], 'readwrite', tx => {
        tx.objectStore('towns').put(town)
        for (const [key, text] of rows) tx.objectStore('rows').put(text, [town.id, key])
        return () => undefined
      }),
  }
}
