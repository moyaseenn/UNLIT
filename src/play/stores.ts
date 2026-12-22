/**
 * The two places on a laptop where the save is kept.
 *
 * The main store is IndexedDB. What it says it has written is on the disk, even
 * if the browser is killed a moment later, and two tabs that write at once take
 * turns. But it answers later, never at once, and now and then it never answers.
 *
 * The mirror is localStorage. It is small, and Chromium waits seconds before it
 * puts it on the disk, but it is written at once, also while the page is already
 * closing.
 *
 * Neither is trusted alone. On a busy laptop Chromium gives about one page in a
 * hundred a localStorage that is cut off from the real one: it is empty, and
 * nothing written there is kept. So a page that closes leaves its last words in
 * the main store too.
 *
 * Nothing in here knows what a save means: rows go in and out as text, and
 * save.ts does the joining.
 */
import type { CopyInfo } from './copies'
import type { RowKey } from './pack'

/** A row that a tab left under its own name, where no other tab ever writes. */
export interface TabRow {
  readonly tab: string
  readonly key: RowKey
  readonly text: string
}

export const LATE = Symbol('late')

/** The answer of `work`, or LATE when it takes longer than `ms`. The work goes on by itself. */
export function within<T>(ms: number, work: Promise<T>): Promise<T | typeof LATE> {
  let timer: ReturnType<typeof setTimeout>
  const late = new Promise<typeof LATE>(done => {
    timer = setTimeout(() => done(LATE), ms)
  })
  return Promise.race([work, late]).finally(() => clearTimeout(timer))
}

/** After this long a store counts as not answering. What it was asked for may still happen later. */
const SLOW = 8000

export const isFull = (error: unknown): boolean =>
  error instanceof Error && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')

// ---- The main store ---------------------------------------------------------

/** Everything about the save that is in the main store. */
export interface Kept {
  readonly rows: ReadonlyMap<RowKey, string>
  /** what tabs left behind when they closed */
  readonly words: readonly TabRow[]
  /** the real database did not open, and this is the spare one */
  readonly spare: boolean
}

export interface Main {
  /** This one has no limit to how long it takes, because the answer is welcome whenever it comes. All others give up in time. */
  read(): Promise<Kept>
  /**
   * Write rows, all of them or none. When a row holds something else than what
   * is about to be written, `settle` is asked what to write instead, before any
   * other tab gets a turn. If it answers null nothing is written at all.
   * The promise says whether it was.
   */
  writeRows(rows: ReadonlyMap<RowKey, string>, settle: (key: RowKey, stored: string) => string | null): Promise<boolean>
  /**
   * Leave last words while the page goes away. No answer reaches a page then, so
   * writeRows(), which compares first, never gets to write. This writes blindly,
   * which does no harm in a place that belongs to this tab. In Chromium it
   * arrives nearly always, in Firefox often, in Safari never. Those two have
   * never been seen to cut a page off from the mirror.
   */
  leaveWords(tab: string, rows: ReadonlyMap<RowKey, string>): void
  /** Throw last words away once they are in the rows. Newer ones of the same tab stay. */
  dropWords(words: readonly TabRow[]): Promise<void>
  /** the newest first */
  listCopies(): Promise<CopyInfo[]>
  readCopy(id: number): Promise<string>
  addCopy(info: Omit<CopyInfo, 'id'>, text: string): Promise<void>
  dropCopies(ids: readonly number[]): Promise<void>
  close(): void
}

/** A database that cannot be opened is never deleted. It is left as it is, and the spare one is used beside it. */
const NAMES = ['unlit', 'unlit-spare'] as const
const SHAPE: Record<string, IDBObjectStoreParameters> = { rows: {}, words: {}, copies: { keyPath: 'id', autoIncrement: true }, texts: {} }

function connect(name: string, version?: number): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const asked = indexedDB.open(name, version)
    asked.onupgradeneeded = () => {
      const db = asked.result
      for (const [store, options] of Object.entries(SHAPE)) if (!db.objectStoreNames.contains(store)) db.createObjectStore(store, options)
    }
    asked.onsuccess = () => resolve(asked.result)
    asked.onerror = () => reject(asked.error ?? new Error('The database did not open.'))
  })
}

async function connectWhole(name: string): Promise<IDBDatabase> {
  const db = await connect(name)
  if (Object.keys(SHAPE).every(store => db.objectStoreNames.contains(store))) return db
  // Part of it is missing. Asking for the next version is the only way to add it.
  db.close()
  return connect(name, db.version + 1)
}

/** `lost` is called when the database went away while it was in use, so what was in it may be gone. */
export function openMain(lost: () => void): Main {
  let connection: Promise<IDBDatabase> | null = null
  /** the same connection for a page that has no time to wait for a promise */
  let live: IDBDatabase | null = null
  let before = false

  const open = (): Promise<IDBDatabase> => {
    connection ??= connectWhole(NAMES[0])
      .catch(() => connectWhole(NAMES[1]))
      .then(db => {
        const forget = () => {
          db.close()
          connection = live = null
          lost()
        }
        // Somebody deletes the database or changes its shape, or the browser dropped the connection.
        db.onversionchange = forget
        db.onclose = forget
        if (before) lost()
        before = true
        return (live = db)
      })
    connection.catch(() => {
      connection = null
    })
    return connection
  }

  /** Do some work in one transaction. `work` gives a function that is called once everything is on the disk. */
  async function transact<T>(stores: string[], mode: IDBTransactionMode, work: (tx: IDBTransaction) => () => T): Promise<T> {
    const answer = await within(SLOW, insist(stores, mode, work))
    if (answer !== LATE) return answer
    connection = null
    throw new Error('The database does not answer.')
  }

  async function insist<T>(stores: string[], mode: IDBTransactionMode, work: (tx: IDBTransaction) => () => T): Promise<T> {
    const once = async (): Promise<T> => {
      const db = await open()
      return new Promise((resolve, reject) => {
        const tx = db.transaction(stores, mode, { durability: 'strict' })
        const result = work(tx)
        tx.oncomplete = () => resolve(result())
        tx.onabort = () => reject(tx.error ?? new Error('The database gave up.'))
      })
    }
    try {
      return await once()
    } catch (error) {
      if (isFull(error)) throw error
      // A laptop that slept, or a browser that tidied up, can leave a dead connection behind. A new one usually works.
      connection = null
      return once()
    }
  }

  return {
    read: () =>
      insist(['rows', 'words'], 'readonly', tx => {
        const all = (store: string) => {
          const keys = tx.objectStore(store).getAllKeys()
          const texts = tx.objectStore(store).getAll()
          return () => keys.result.flatMap((key, i) => (typeof texts.result[i] === 'string' ? [[key, texts.result[i] as string] as const] : []))
        }
        const rows = all('rows')
        const words = all('words')
        const spare = tx.db.name !== NAMES[0]
        return () => ({
          spare,
          rows: new Map(rows().flatMap(([key, text]) => (typeof key === 'string' ? [[key, text]] : []))),
          words: words().flatMap(([key, text]) => (Array.isArray(key) ? [{ tab: String(key[0]), key: String(key[1]), text }] : [])),
        })
      }),

    async writeRows(rows, settle) {
      let refused = false
      const write = (tx: IDBTransaction) => {
        refused = false
        const store = tx.objectStore('rows')
        for (const [key, mine] of rows) {
          const asked = store.get(key)
          asked.onsuccess = () => {
            const stored: unknown = asked.result
            const next = typeof stored === 'string' && stored !== mine ? settle(key, stored) : mine
            if (next === null) {
              if (!refused) tx.abort()
              refused = true
            } else if (next !== stored && !refused) store.put(next, key)
          }
        }
        return () => true
      }
      try {
        return await transact(['rows'], 'readwrite', write)
      } catch (error) {
        if (refused) return false
        throw error
      }
    },

    leaveWords(tab, rows) {
      try {
        const tx = live?.transaction('words', 'readwrite')
        for (const [key, text] of rows) tx?.objectStore('words').put(text, [tab, key])
        // Without being told, the browser waits for a page that is no longer there and then gives up.
        tx?.commit()
      } catch {
        // The connection has gone before the page. The mirror is the other way out.
      }
    },

    dropWords: words =>
      transact(['words'], 'readwrite', tx => {
        const store = tx.objectStore('words')
        for (const { tab, key, text } of words) {
          const asked = store.get([tab, key])
          asked.onsuccess = () => void (asked.result === text && store.delete([tab, key]))
        }
        return () => undefined
      }),

    listCopies: () =>
      transact(['copies'], 'readonly', tx => {
        const found = tx.objectStore('copies').getAll()
        return () => (found.result as CopyInfo[]).sort((a, b) => b.id - a.id)
      }),

    readCopy: id =>
      transact(['texts'], 'readonly', tx => {
        const found = tx.objectStore('texts').get(id)
        return () => (typeof found.result === 'string' ? found.result : '')
      }),

    addCopy: (info, text) =>
      transact(['copies', 'texts'], 'readwrite', tx => {
        const added = tx.objectStore('copies').add(info)
        added.onsuccess = () => tx.objectStore('texts').put(text, added.result)
        return () => undefined
      }),

    dropCopies: ids =>
      transact(['copies', 'texts'], 'readwrite', tx => {
        for (const id of ids) for (const store of ['copies', 'texts']) tx.objectStore(store).delete(id)
        return () => undefined
      }),

    close() {
      connection?.then(db => db.close()).catch(() => undefined)
      connection = live = null
    },
  }
}

// ---- The mirror -------------------------------------------------------------

/**
 * Every tab has a slot of its own in the mirror and never writes in another
 * one, so two tabs closing in the same moment cannot wipe out each other's last
 * words. 'unlit:0:k3v9/65-loops' is the row 'k3v9/65-loops' in slot 0.
 */
const PREFIX = 'unlit'
const DEVICE = `${PREFIX}:device`
const SLOTS = 8

export interface Mirror {
  read(): TabRow[]
  /** Whether it could be written. False when the mirror is full. */
  write(slot: string, key: RowKey, text: string): boolean
  forget(slot: string): void
  /** a name for this laptop, made once */
  device(fresh: () => string): string
  /** Whether somebody emptied the mirror since the last time this was asked. Without a name in it, it cannot tell. */
  wasEmptied(): boolean
}

/** Null when this browser keeps nothing here. */
export function openMirror(): Mirror | null {
  let store: Storage
  try {
    store = localStorage
    store.setItem(`${PREFIX}:hello`, '1')
    store.removeItem(`${PREFIX}:hello`)
  } catch (error) {
    // A full mirror can still be read, and sometimes written once something shorter takes the place of something longer.
    if (!isFull(error)) return null
    store = localStorage
  }
  const put = (key: string, text: string): boolean => {
    try {
      store.setItem(key, text)
      return true
    } catch {
      return false
    }
  }
  /** the name that is certain to have been in the mirror */
  let name = ''
  const read = () =>
    Array.from({ length: store.length }, (_, i) => store.key(i)).flatMap((key): TabRow[] => {
      const row = key === null ? null : parseMirrorKey(key)
      const text = row && store.getItem(key!)
      return text ? [{ ...row, text }] : []
    })
  return {
    read,
    write: (slot, key, text) => put(`${PREFIX}:${slot}:${key}`, text),
    forget: slot => read().forEach(row => row.tab === slot && store.removeItem(`${PREFIX}:${slot}:${row.key}`)),
    device(fresh) {
      const known = store.getItem(DEVICE)
      if (known && /^[a-z0-9]{1,20}$/.test(known)) return (name = known)
      const made = fresh()
      if (put(DEVICE, made)) name = made
      return made
    },
    wasEmptied() {
      if (name === '' || store.getItem(DEVICE) !== null) return false
      put(DEVICE, name)
      return true
    },
  }
}

/** The slot and the row inside a key of the mirror, null for a key that is something else. */
export function parseMirrorKey(key: string): { tab: string; key: RowKey } | null {
  const [, slot, row] = new RegExp(`^${PREFIX}:([^:]+):(.+)$`).exec(key) ?? []
  return slot && row ? { tab: slot, key: row } : null
}

// ---- Which tab this is ------------------------------------------------------

/** Letters and digits nobody else will have picked. */
export const randomId = (length: number): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(length)), n => (n % 36).toString(36)).join('')

const lockName = (slot: string) => `${PREFIX}:${slot}`

/**
 * Do some work while no other tab holds a slot. Answers false, without doing
 * it, when one does. A browser without locks has only one slot for everybody.
 */
export async function ifFree(slot: string, work: () => Promise<void>): Promise<boolean> {
  try {
    return await navigator.locks.request(lockName(slot), { ifAvailable: true }, async lock => {
      if (lock) await work()
      return lock !== null
    })
  } catch {
    return false
  }
}

/** The lowest slot no other tab has. It stays taken until `leave` is over or the tab is gone, however it goes. */
export async function takeSlot(leave: Promise<void>): Promise<string> {
  if (!globalThis.navigator?.locks) return '0'
  for (let i = 0; i < SLOTS; i++) {
    const slot = String(i)
    const mine = await new Promise<boolean>(answer => {
      const asked = ifFree(slot, () => {
        answer(true)
        return leave
      })
      asked.then(() => answer(false))
    })
    if (mine) return slot
  }
  return `x${randomId(6)}`
}
