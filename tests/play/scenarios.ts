/** What must never lose anything, one bad day at a time. browsers.ts runs these. */
import assert from 'node:assert/strict'
import { copyFileSync, mkdirSync, readdirSync, renameSync, statSync, truncateSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Page } from 'playwright'
import type { Save } from '../../src/play/progress.ts'
import { Laptop, type BrowserName } from './browsers.ts'

export interface Scenario {
  readonly name: string
  readonly only?: readonly BrowserName[]
  /** Throws when something was lost. May give back a line worth reading. */
  run(laptop: Laptop): Promise<string | void>
}

const another = (browser: BrowserName): BrowserName => ({ chromium: 'firefox', firefox: 'webkit', webkit: 'chromium' } as const)[browser]

const sleep = (ms: number) => new Promise(done => setTimeout(done, ms))
const upTo = (n: number) => Math.floor(Math.random() * n)

/** Write a program on the first floor of the first building. */
const type = (page: Page, code: string) =>
  page.evaluate(code => void window.keeper.change((p, at) => window.kit.typeDraft(p, { building: '65-strings', light: 0 }, { code }, at)), code)
const typed = (page: Page) => page.evaluate(() => window.kit.draftOf(window.keeper.player(), { building: '65-strings', light: 0 })?.code)

const win = (page: Page, building: string, light: 0 | 1 | 2 | 'beacon' = 'beacon') =>
  page.evaluate(([building, light]) => void window.keeper.change((p, at) => window.kit.win(p, { building, light }, null, at)), [building, light] as const)
/** The buildings with a lit beacon, in walking order. */
const lit = (page: Page) =>
  page.evaluate(() => window.kit.CITY.flatMap(isle => isle.districts.flat()).filter(id => window.kit.isLit(window.keeper.player(), id, 'beacon')))

const name = (page: Page, name: string) => page.evaluate(name => void window.keeper.change((p, at) => window.kit.rename(p, name, at)), name)
const flush = (page: Page) => page.evaluate(() => window.keeper.flush())
const everything = (page: Page) => page.evaluate(() => window.kit.canon(window.keeper.save()))
const troubles = (page: Page) => page.evaluate(() => window.troubles)

/** A save with two players who have done many things, made by the real rules. */
const fill = (page: Page, steps = 400) =>
  page.evaluate(steps => {
    const { keeper, kit } = window
    const played = kit.playedSave(kit.rngFrom(5), 2, steps, Date.now() - 40 * 86_400_000)
    keeper.changeSave(save => kit.merge(save, played))
    keeper.choose('p0')
    return keeper.flush()
  }, steps)

/** Put something else in a row of the main store, behind the game's back. */
const spoil = (page: Page, key: string, how: 'cut' | 'garble' | 'newer') =>
  page.evaluate(([key, how]) => new Promise<void>((done, fail) => {
    const asked = indexedDB.open('unlit')
    asked.onerror = () => fail(asked.error)
    asked.onsuccess = () => {
      const tx = asked.result.transaction('rows', 'readwrite')
      const rows = tx.objectStore('rows')
      const row = rows.get(key)
      row.onsuccess = () => {
        const text = row.result as string
        const body = text.slice(18)
        const newer = JSON.stringify({ ...JSON.parse(body), v: 99 })
        rows.put(how === 'cut' ? text.slice(0, text.length >> 1) : how === 'garble' ? `${text.slice(0, 60)}\u0000${text.slice(61)}` : `UNLIT ${window.kit.sumOf(newer)} ${newer}`, key)
      }
      tx.oncomplete = () => {
        asked.result.close()
        done()
      }
    }
  }), [key, how] as const)

const dropCopies = (page: Page) =>
  page.evaluate(() => new Promise<void>(done => {
    const asked = indexedDB.open('unlit')
    asked.onsuccess = () => {
      const tx = asked.result.transaction(['copies', 'texts'], 'readwrite')
      for (const store of ['copies', 'texts']) tx.objectStore(store).clear()
      tx.oncomplete = () => {
        asked.result.close()
        done()
      }
    }
  }))

/** What the main store holds under each name, as it lies there. The older copies are left out. */
const inMain = (page: Page) =>
  page.evaluate(() => new Promise<Record<'rows' | 'words', Record<string, string>>>(done => {
    const asked = indexedDB.open('unlit')
    asked.onsuccess = () => {
      const tx = asked.result.transaction(['rows', 'words'])
      const all = (name: string) => {
        const [keys, texts] = [tx.objectStore(name).getAllKeys(), tx.objectStore(name).getAll()]
        return () => Object.fromEntries(keys.result.map((key, i) => [String(key), texts.result[i] as string]))
      }
      const [rows, words] = [all('rows'), all('words')]
      tx.oncomplete = () => {
        asked.result.close()
        done({ rows: rows(), words: words() })
      }
    }
  }))

const same = async (pages: readonly Page[], within = 6000): Promise<number> => {
  const start = Date.now()
  for (;;) {
    const [first, ...rest] = await Promise.all(pages.map(everything))
    if (rest.every(one => one === first)) return Date.now() - start
    if (Date.now() - start > within) throw new Error('the tabs never agreed')
    await sleep(50)
  }
}

export const scenarios: Scenario[] = [
  {
    name: 'reload right after a change',
    async run(laptop) {
      const page = await laptop.open()
      for (let i = 0; i < 25; i++) {
        await type(page, `x = ${i}`)
        await sleep(upTo(60))
        await page.reload()
        await page.evaluate(() => window.ready)
        assert.equal(await typed(page), `x = ${i}`)
      }
      return '25 reloads'
    },
  },
  {
    name: 'close and open again',
    async run(laptop) {
      const buildings = ['65-strings', '65-names', '65-variables', '65-first', '65-booleans', '65-conditions']
      // In walking order, like lit() gives them.
      for (const [i, building] of buildings.entries()) {
        const page = await laptop.open()
        assert.deepEqual(await lit(page), buildings.slice(0, i))
        await type(page, `x = ${i}`)
        await win(page, building)
        await type(page, `y = ${i}`)
        if (i % 2) await laptop.close()
        else await page.close()
      }
      const page = await laptop.open()
      assert.deepEqual(await lit(page), buildings)
      assert.equal(await typed(page), 'y = 5')
      assert.equal((await page.evaluate(() => window.keeper.players())).length, 1)
      return '6 rounds, tab and browser'
    },
  },
  {
    name: 'kill the browser while it writes',
    async run(laptop) {
      const rounds = 12
      let worst = 0
      let lights = 0
      for (let round = 0; round < rounds; round++) {
        const page = await laptop.open()
        await page.evaluate(round => {
          const { keeper, kit } = window
          const typedAt: number[] = []
          Object.assign(window, { typedAt })
          setInterval(() => {
            typedAt.push(Date.now())
            keeper.change((p, at) => kit.typeDraft(p, { building: '65-strings', light: 0 }, { code: `${round} ${typedAt.length - 1} ${'#'.repeat(300)}` }, at))
          }, 15)
        }, round)
        await sleep(300 + upTo(2500))
        // A light is won, and a moment later the laptop dies.
        const building = await page.evaluate(round => {
          const id = window.kit.CITY[0]!.districts.flat()[round]!
          window.keeper.change((p, at) => window.kit.win(p, { building: id, light: 'beacon' }, null, at))
          return id
        }, round)
        await sleep(150)
        const typedAt = await page.evaluate(() => (window as unknown as { typedAt: number[] }).typedAt)
        const end = Date.now()
        await laptop.kill()

        const again = await laptop.open()
        assert.deepEqual(await troubles(again), [])
        const [found, n] = (await typed(again))!.split(' ').map(Number)
        assert.equal(found, round)
        // A key later than the last one looked at here was typed in the moment before the kill, so nothing was lost.
        worst = Math.max(worst, end - (typedAt[n!] ?? end))
        const have = await lit(again)
        assert.ok(have.includes(building), `the light of ${building} was lost`)
        lights++
        assert.equal(have.length, round + 1)
        await again.close()
        await laptop.close()
      }
      // Typing is written at least every 1.2 seconds, and a busy machine takes a moment to do it.
      assert.ok(worst < 2500, `${worst} ms of typing was lost`)
      return `${rounds} kills, ${lights} lights won 150 ms before all kept, at most ${worst} ms of typing lost`
    },
  },
  {
    name: 'shutting the laptop down while somebody types',
    async run(laptop) {
      let worst = 0
      for (let round = 0; round < 5; round++) {
        const page = await laptop.open()
        const typedAt: number[] = []
        while (typedAt.length < 30 || typedAt.at(-1)! - typedAt[0]! < 2000) {
          typedAt.push(Date.now())
          await type(page, `${round} ${typedAt.length - 1}`)
          await sleep(upTo(60))
        }
        await laptop.shutDown()
        const [found, n] = (await typed(await laptop.open()))!.split(' ').map(Number)
        assert.equal(found, round)
        worst = Math.max(worst, typedAt.at(-1)! - typedAt[n!]!)
        await laptop.close()
      }
      // Chromium puts its mirror on the disk on the way out. The others may drop it, and then the main store counts.
      assert.ok(worst < (laptop.browser === 'chromium' ? 1 : 2500), `${worst} ms of typing was lost`)
      return `5 rounds, at most ${worst} ms of typing lost`
    },
  },
  {
    name: 'two tabs at once',
    async run(laptop) {
      const a = await laptop.open()
      await name(a, 'Mia')
      await flush(a)
      const b = await laptop.open()
      const play = (page: Page, seed: number, tries: number) =>
        page.evaluate(async ([seed, tries]) => {
          const { keeper, kit } = window
          const rng = kit.rngFrom(seed)
          for (let i = 0; i < tries; i++) {
            keeper.change((p, at) => kit.randomPlay(rng, p, at))
            keeper.change((p, at) => kit.countTry(p, { building: 'ml-final', light: 0 }, at))
            if (i % 5 === 0) await new Promise(done => setTimeout(done, rng() * 20))
          }
        }, [seed, tries] as const)
      await Promise.all([play(a, 1, 300), play(b, 2, 400)])
      const took = await same([a, b])
      const tries = () => a.evaluate(() => window.kit.triesOf(window.keeper.player(), { building: 'ml-final', light: 0 }))
      assert.equal(await tries(), 700)
      const before = await everything(a)
      await laptop.close()
      const again = await laptop.open()
      assert.equal(await everything(again), before)
      return `700 of 700 counted, agreed ${took} ms after the last change`
    },
  },
  {
    name: 'two tabs hear each other',
    async run(laptop) {
      // Both are opened before anybody has done anything, so the second one has to notice who plays.
      const [a, b] = [await laptop.open(), await laptop.open()]
      const heard = b.evaluate(() => new Promise<number>(done => {
        window.keeper.onChange(why => why === 'elsewhere' && window.kit.learned(window.keeper.player()).includes('65-loops') && done(Date.now()))
      }))
      await name(a, 'Mia')
      await sleep(600)
      const start = Date.now()
      await win(a, '65-loops')
      const took = (await heard) - start
      assert.ok(took < 2000)
      // Quiet again afterwards: two tabs must not keep answering each other for ever.
      await sleep(2500)
      const writes = await a.evaluate(async () => {
        let n = 0
        const put = Storage.prototype.setItem
        Storage.prototype.setItem = function (...args) {
          n++
          return put.apply(this, args)
        }
        await new Promise(done => setTimeout(done, 3000))
        return n
      })
      assert.equal(writes, 0)
      return `${took} ms`
    },
  },
  {
    name: 'two tabs that cannot hear each other',
    async run(laptop) {
      const deaf = () => {
        Object.defineProperty(window, 'BroadcastChannel', { value: undefined })
        const listen = window.addEventListener.bind(window)
        window.addEventListener = ((type: string, ...rest: [EventListener]) => (type === 'storage' ? undefined : listen(type, ...rest))) as typeof window.addEventListener
      }
      const a = await laptop.open(deaf)
      await name(a, 'Mia')
      await flush(a)
      const b = await laptop.open(deaf)
      await win(a, '65-loops')
      await win(b, '65-maps')
      await type(a, 'from a')
      await sleep(50)
      await type(b, 'from b')
      await flush(a)
      await flush(b)
      // Each finds the other's writing in the main store and reads the rest of it.
      assert.deepEqual(await lit(b), ['65-loops', '65-maps'])
      assert.equal(await typed(b), 'from b')
      await laptop.close()
      const again = await laptop.open()
      assert.deepEqual(await lit(again), ['65-loops', '65-maps'])
      assert.equal(await typed(again), 'from b')
    },
  },
  {
    name: 'two tabs closing in the same moment',
    async run(laptop) {
      const buildings = ['65-strings', '65-names', '65-variables', '65-first', '65-booleans', '65-conditions', '65-loops', '65-sequences', '65-functions', '65-types', '65-packing', '65-input']
      for (let i = 0; i < buildings.length; i += 2) {
        const [a, b] = [await laptop.open(), await laptop.open()]
        if (i === 0) await name(a, 'Mia')
        await same([a, b])
        const floor = (page: Page, building: string) =>
          page.evaluate(building => void window.keeper.change((p, at) => window.kit.typeDraft(p, { building, light: 'beacon' }, { code: building }, at)), building)
        await Promise.all([floor(a, buildings[i]!), floor(b, buildings[i + 1]!)])
        await laptop.close()
      }
      const page = await laptop.open()
      const have = await page.evaluate(() => Object.keys(window.keeper.player().buildings))
      assert.deepEqual(have.sort(), [...buildings].sort())
      return '6 rounds'
    },
  },
  {
    name: 'a tab that is gone leaves its words to the next one',
    async run(laptop) {
      const [a, b] = [await laptop.open(), await laptop.open()]
      await win(a, '65-loops')
      await same([a, b])
      await win(b, '65-maps')
      await flush(b)
      const slots = (page: Page) => page.evaluate(() => [...new Set(Object.keys(localStorage).map(key => key.split(':')).filter(k => k.length === 3).map(k => k[1]))].sort())
      assert.deepEqual(await slots(a), ['0', '1'])
      await laptop.close()
      const again = await laptop.open(() => (window.options = { calm: 0 }))
      await again.waitForFunction(() => !Object.keys(localStorage).some(key => key.startsWith('unlit:1:')))
      assert.deepEqual(await slots(again), ['0'])
      // The mirror alone still has it all.
      const all = await everything(again)
      await again.evaluate(async () => {
        await window.keeper.close()
        indexedDB.deleteDatabase('unlit')
      })
      await again.close()
      const alone = await laptop.open()
      assert.equal(await everything(alone), all)
    },
  },
  {
    name: 'no storage at all in a sandbox',
    async run(laptop) {
      const outer = join(laptop.dir, 'game', 'outer.html')
      writeFileSync(outer, '<!doctype html><iframe sandbox="allow-scripts" src="UNLIT.html" width="800" height="600"></iframe>')
      const page = await (await laptop.start()).newPage()
      await page.goto(`file://${outer}`)
      const frame = page.frames().find(one => one !== page.mainFrame())!
      await frame.waitForFunction(() => window.keeper !== undefined)
      const result = await frame.evaluate(async () => {
        const { keeper, kit } = window
        keeper.change((p, at) => kit.win(p, { building: '65-loops', light: 'beacon' }, null, at))
        await keeper.flush()
        keeper.change((p, at) => kit.win(p, { building: '65-maps', light: 'beacon' }, null, at))
        await keeper.flush()
        const file = await keeper.writeFile()
        const back = await keeper.readFile(file.blob)
        return { took: window.took, troubles: window.troubles, lit: kit.learned(keeper.player()), places: keeper.health().places, size: file.blob.size, back: back.kind }
      })
      assert.deepEqual({ ...result, took: 0, size: 0 }, { took: 0, troubles: ['nowhere'], lit: ['65-loops', '65-maps'], places: 0, size: 0, back: 'save' })
      assert.ok(result.took < 3000)
      return `started in ${Math.round(result.took)} ms, said so once, ${result.size} byte file`
    },
  },
  {
    name: 'no storage because the browser blocks it',
    only: ['chromium', 'firefox'],
    async run(laptop) {
      if (laptop.browser === 'chromium') {
        // The setting that says "don't let sites keep anything".
        mkdirSync(join(laptop.dir, 'profile/Default'), { recursive: true })
        writeFileSync(join(laptop.dir, 'profile/Default/Preferences'), JSON.stringify({ profile: { default_content_setting_values: { cookies: 2 } } }))
      }
      await laptop.start({ 'network.cookie.cookieBehavior': 2 })
      const page = await laptop.open()
      const blocked = await page.evaluate(() => {
        try {
          return localStorage === null
        } catch {
          return true
        }
      })
      assert.ok(blocked, 'the browser did not block anything, so this proved nothing')
      await win(page, '65-loops')
      await flush(page)
      assert.deepEqual(await troubles(page), ['nowhere'])
      assert.deepEqual(await lit(page), ['65-loops'])
    },
  },
  {
    name: 'only the mirror works',
    async run(laptop) {
      const broken = () => Object.defineProperty(window, 'indexedDB', { get: () => { throw new DOMException('no', 'SecurityError') } })
      const page = await laptop.open(broken)
      await win(page, '65-loops')
      await flush(page)
      assert.equal(await page.evaluate(() => window.keeper.health().places), 1)
      await page.close()
      const again = await laptop.open(broken)
      assert.deepEqual(await lit(again), ['65-loops'])
      assert.deepEqual(await troubles(again), [])
      await again.close()
      // The main store works again, and gets everything back.
      const well = await laptop.open()
      await well.waitForFunction(() => window.keeper.health().places === 2)
      await well.evaluate(() => localStorage.clear())
      await well.close()
      assert.deepEqual(await lit(await laptop.open(() => (window.options = { calm: 0 }))), ['65-loops'])
    },
  },
  {
    name: 'only the main store works',
    async run(laptop) {
      const broken = () => Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('no', 'SecurityError') } })
      const page = await laptop.open(broken)
      await win(page, '65-loops')
      await flush(page)
      assert.equal(await page.evaluate(() => window.keeper.health().places), 1)
      await laptop.kill()
      const again = await laptop.open(broken)
      assert.deepEqual(await lit(again), ['65-loops'])
      assert.deepEqual(await troubles(again), [])
    },
  },
  {
    name: 'a mirror that is cut off from the real one',
    // Chromium does this to about one page in a hundred when the laptop is busy. Nobody has seen the other two do it,
    // and they do not promise to finish what a closing page asks of the main store.
    only: ['chromium'],
    async run(laptop) {
      await (await laptop.start()).addInitScript(() => {
        const kept = new Map<string, string>()
        const cutOff = {
          get length() { return kept.size },
          key: (i: number) => [...kept.keys()][i] ?? null,
          getItem: (key: string) => kept.get(key) ?? null,
          setItem: (key: string, text: string) => void kept.set(key, text),
          removeItem: (key: string) => void kept.delete(key),
        }
        Object.defineProperty(window, 'localStorage', { value: cutOff })
      })
      const page = await laptop.open()
      const leavings = 30
      let arrived = 0
      for (let i = 0; i < leavings; i++) {
        await type(page, `x = ${i}`)
        await sleep(upTo(60))
        // A tab that is closed often still finishes a normal write. A page that makes way for another one does not.
        if (i % 2) await page.goto('about:blank')
        await (i % 2 ? page.goto(`file://${laptop.file}`) : page.reload())
        await page.evaluate(() => window.ready)
        if ((await typed(page)) === `x = ${i}`) arrived++
      }
      assert.ok(arrived >= leavings - 5, `only ${arrived} of ${leavings} last words arrived`)
      await page.close()
      // When a page stays, the last words move to where they belong.
      const calm = await laptop.open(() => (window.options = { calm: 0 }))
      const last = await typed(calm)
      for (let i = 0; Object.keys((await inMain(calm)).words).length > 0; i++) {
        assert.ok(i < 100, 'the last words were never put away')
        await sleep(50)
      }
      await laptop.kill()
      assert.equal(await typed(await laptop.open()), last)
      return `${arrived} of ${leavings} last words arrived`
    },
  },
  {
    name: 'a main store that never answers',
    async run(laptop) {
      const first = await laptop.open()
      await name(first, 'Mia')
      await win(first, '65-strings')
      await flush(first)
      await first.close()
      const page = await laptop.open(() => (IDBFactory.prototype.open = () => ({}) as IDBOpenDBRequest))
      const took = await page.evaluate(() => window.took)
      assert.ok(took > 2000 && took < 4500, `started after ${took} ms`)
      assert.deepEqual(await lit(page), ['65-strings'])
      await win(page, '65-loops')
      await page.close()
      const again = await laptop.open()
      assert.deepEqual(await lit(again), ['65-strings', '65-loops'])
      assert.deepEqual(await troubles(again), [])
      return `started without it after ${Math.round(took)} ms`
    },
  },
  {
    name: 'a main store that stops answering for a while',
    async run(laptop) {
      const page = await laptop.open()
      await win(page, '65-strings')
      await flush(page)
      await page.evaluate(() => {
        const real = IDBDatabase.prototype.transaction
        const silent = () => new Proxy({}, { get: () => silent, set: () => true })
        IDBDatabase.prototype.transaction = silent as unknown as typeof real
        Object.assign(window, { wake: () => (IDBDatabase.prototype.transaction = real) })
      })
      await win(page, '65-names')
      await flush(page)
      assert.equal(await page.evaluate(() => window.keeper.health().places), 1)
      await page.evaluate(() => (window as unknown as { wake: () => void }).wake())
      await win(page, '65-variables')
      await page.waitForFunction(() => window.keeper.health().places === 2)
      assert.deepEqual(await troubles(page), [])
      await page.evaluate(() => localStorage.clear())
      await laptop.kill()
      assert.deepEqual(await lit(await laptop.open()), ['65-strings', '65-names', '65-variables'])
    },
  },
  {
    name: 'a main store that answers after the game began',
    async run(laptop) {
      const first = await laptop.open()
      await name(first, 'Mia')
      await win(first, '65-strings')
      await flush(first)
      await first.evaluate(() => localStorage.clear())
      await first.evaluate(() => window.keeper.close())
      await first.evaluate(() => localStorage.clear())
      await first.close()
      const page = await laptop.open(() => {
        window.options = { patience: 200 } // it waits six times as long when nobody seems to have played here yet
        const real = IDBFactory.prototype.open
        IDBFactory.prototype.open = function (...args) {
          const slow = {} as { -readonly [K in keyof IDBOpenDBRequest]: IDBOpenDBRequest[K] }
          setTimeout(() => {
            const asked = real.apply(this, args)
            asked.onsuccess = event => {
              slow.result = asked.result
              slow.onsuccess?.call(asked, event)
            }
          }, 1500)
          return slow
        }
      })
      // Nothing was found yet, so somebody new begins, and lights a floor before the store answers.
      assert.equal(await page.evaluate(() => window.keeper.player().name.v), '')
      await win(page, '65-names', 0)
      await page.waitForFunction(() => window.keeper.player().name.v === 'Mia')
      const now = await page.evaluate(() => ({ lit: window.kit.learned(window.keeper.player()), floor: window.kit.isLit(window.keeper.player(), '65-names', 0), players: window.keeper.players().length }))
      assert.deepEqual(now, { lit: ['65-strings'], floor: true, players: 1 })
    },
  },
  {
    name: 'the mirror is full',
    async run(laptop) {
      const page = await laptop.open()
      await page.evaluate(() => {
        // Really full: other pages on this laptop have used it all up, to the last few letters.
        for (let size = 1_000_000; size >= 1; size = Math.floor(size / 2)) {
          for (let i = 0; ; i++) {
            try {
              localStorage.setItem(`other ${size} ${i}`, 'x'.repeat(size))
            } catch {
              break
            }
          }
        }
      })
      await fill(page)
      await win(page, '65-loops')
      await flush(page)
      assert.deepEqual(await page.evaluate(() => [window.keeper.health().places, ...window.troubles]), [1])
      const all = await everything(page)
      await laptop.close()
      const again = await laptop.open()
      assert.equal(await everything(again), all)
      await again.evaluate(() => Object.keys(localStorage).forEach(key => key.startsWith('other') && localStorage.removeItem(key)))
      await win(again, '65-maps')
      await flush(again)
      assert.equal(await again.evaluate(() => window.keeper.health().places), 2)
    },
  },
  {
    name: 'the whole laptop is full',
    async run(laptop) {
      const page = await laptop.open(() => (window.options = { calm: 0 }))
      await fill(page)
      await page.evaluate(async () => {
        // A write that finds no room takes the whole transaction with it, and that ends with this error.
        const none = () => new DOMException('no room', 'QuotaExceededError')
        const real = { transaction: IDBDatabase.prototype.transaction, set: Storage.prototype.setItem }
        Object.assign(window, { room: () => { IDBDatabase.prototype.transaction = real.transaction; Storage.prototype.setItem = real.set } })
        IDBDatabase.prototype.transaction = function (...args) {
          const tx = real.transaction.apply(this, args)
          if (args[1] === 'readwrite') {
            Object.defineProperty(tx, 'error', { get: none })
            queueMicrotask(() => tx.abort())
          }
          return tx
        }
        Storage.prototype.setItem = () => { throw none() }
      })
      for (const building of ['65-loops', '65-maps', '65-tuples']) {
        await win(page, building)
        await flush(page)
      }
      assert.deepEqual(await page.evaluate(() => [window.keeper.health().places, ...window.troubles]), [0, 'full'])
      await page.evaluate(() => (window as unknown as { room: () => void }).room())
      await flush(page)
      assert.equal(await page.evaluate(() => window.keeper.health().places), 2)
      const all = await everything(page)
      await laptop.kill()
      assert.equal(await everything(await laptop.open()), all)
    },
  },
  {
    name: 'the browser gives the game no more room',
    only: ['chromium'],
    async run(laptop) {
      const context = await laptop.start()
      const devtools = await context.newCDPSession(await context.newPage())
      // Less than one building with a long program in it. It has to be set before the first write, or it is not noticed for a while.
      await devtools.send('Storage.overrideQuotaForOrigin', { origin: 'file://', quotaSize: 5000 })
      const page = await laptop.open()
      await name(page, 'Mia')
      const result = await page.evaluate(async () => {
        const { keeper, kit } = window
        const buildings = kit.CITY.flatMap(isle => isle.districts.flat())
        let full = -1
        for (const [i, building] of buildings.entries()) {
          const code = Array.from({ length: 700 }, () => Math.random().toString(36).slice(2)).join('\n')
          keeper.change((p, at) => kit.typeDraft(p, { building, light: 0 }, { code }, at))
          keeper.change((p, at) => kit.win(p, { building, light: 'beacon' }, null, at))
          await keeper.flush()
          if (keeper.health().places < 2 && full < 0) full = i
        }
        return { full, lit: buildings.length, places: keeper.health().places, troubles: window.troubles }
      })
      assert.ok(result.full >= 0, 'it never got full, so this proved nothing')
      // The mirror had room for all of it, so there is nothing to worry the player with.
      assert.deepEqual([result.places, ...result.troubles], [1])
      // Somebody made room.
      await devtools.send('Storage.overrideQuotaForOrigin', { origin: 'file://' })
      await win(page, '65-loops', 0)
      await page.waitForFunction(() => window.keeper.health().places === 2)
      const all = await everything(page)
      await page.evaluate(() => localStorage.clear())
      await laptop.kill()
      const again = await laptop.open()
      assert.equal(await everything(again), all)
      assert.equal((await lit(again)).length, result.lit)
      return `the main store was full from building ${result.full} on`
    },
  },
  {
    name: 'a damaged row',
    async run(laptop) {
      const calm = () => (window.options = { calm: 0 })
      const page = await laptop.open(calm)
      await fill(page)
      const all = await everything(page)
      await page.close()
      // Damaged in the main store only: the mirror has it, so nobody needs to hear about it.
      for (const how of ['cut', 'garble'] as const) {
        const one = await laptop.open(calm)
        await one.evaluate(() => window.keeper.close())
        await spoil(one, 'p0/65-loops', how)
        await one.close()
        const two = await laptop.open(calm)
        assert.equal(await everything(two), all, how)
        await two.waitForFunction(() => window.keeper.health().places === 2)
        assert.deepEqual(await troubles(two), [])
        assert.ok(await two.evaluate(text => window.kit.isIntact(text), (await inMain(two)).rows['p0/65-loops']!))
        await two.close()
      }
      // Damaged in both: it comes from the older copy, and the player hears about it once.
      const one = await laptop.open(calm)
      await one.waitForFunction(async () => (await window.keeper.copies()).length > 0)
      await one.evaluate(() => window.keeper.close())
      await spoil(one, 'p0/65-loops', 'cut')
      await one.evaluate(() => localStorage.setItem('unlit:0:p0/65-loops', 'UNLIT 0000'))
      await one.close()
      const two = await laptop.open(calm)
      await two.waitForFunction(() => window.troubles.length > 0)
      assert.deepEqual(await troubles(two), ['repaired'])
      assert.equal(await everything(two), all)
      await two.waitForFunction(() => window.keeper.health().places === 2)
      await two.close()
      const three = await laptop.open(calm)
      await sleep(500)
      assert.deepEqual(await troubles(three), [])
      assert.equal(await everything(three), all)
      // Damaged in both, with no older copy: everything else is there, and the player hears about it once.
      await three.evaluate(() => window.keeper.close())
      await spoil(three, 'p0/65-loops', 'cut')
      await three.evaluate(() => localStorage.setItem('unlit:0:p0/65-loops', 'UNLIT 0000'))
      await dropCopies(three)
      await three.close()
      const rest = JSON.parse(all) as Save
      const { '65-loops': _, ...others } = rest.players.p0!.buildings
      for (const heard of [['damaged'], []]) {
        const next = await laptop.open(calm)
        await sleep(1000)
        assert.deepEqual(await troubles(next), heard)
        assert.deepEqual(JSON.parse(await everything(next)), { ...rest, players: { ...rest.players, p0: { ...rest.players.p0, buildings: others } } })
        await next.close()
      }
    },
  },
  {
    name: 'one store thrown away',
    async run(laptop) {
      const page = await laptop.open()
      await fill(page)
      const all = await everything(page)
      await page.evaluate(async () => {
        await window.keeper.close()
        localStorage.clear()
      })
      await page.close()
      const two = await laptop.open()
      assert.equal(await everything(two), all)
      await two.waitForFunction(() => window.keeper.health().places === 2)
      await two.evaluate(async () => {
        await window.keeper.close()
        indexedDB.deleteDatabase('unlit')
      })
      await two.close()
      const three = await laptop.open()
      assert.equal(await everything(three), all)
      await three.waitForFunction(() => window.keeper.health().places === 2)
    },
  },
  {
    name: 'both stores thrown away while the game is open',
    async run(laptop) {
      const page = await laptop.open()
      await fill(page)
      if (laptop.browser === 'chromium') {
        // What the button "clear browsing data" does.
        const devtools = await laptop.context!.newCDPSession(page)
        await devtools.send('Storage.clearDataForOrigin', { origin: 'file://', storageTypes: 'all' })
      } else {
        await page.evaluate(() => {
          localStorage.clear()
          indexedDB.deleteDatabase('unlit')
        })
      }
      await sleep(300)
      assert.equal(await page.evaluate(() => localStorage.length === 0 || localStorage.getItem('unlit:device') !== null), true)
      await win(page, '65-loops')
      await flush(page)
      await page.waitForFunction(() => window.keeper.health().places === 2)
      const all = await everything(page)
      await page.close()
      const again = await laptop.open()
      assert.equal(await everything(again), all)
      // Each store alone has everything as well.
      await again.evaluate(() => window.keeper.close())
      await again.evaluate(() => localStorage.clear())
      await again.close()
      const alone = await laptop.open()
      assert.equal(await everything(alone), all)
    },
  },
  {
    name: 'the main store is garbage on the disk',
    async run(laptop) {
      const page = await laptop.open()
      await fill(page)
      const all = await everything(page)
      await laptop.close()
      const files = readdirSync(join(laptop.dir, 'profile'), { recursive: true, encoding: 'utf8' })
        .filter(path => /indexeddb|\/idb\//i.test(path) && !/salt$/.test(path))
        .map(path => join(laptop.dir, 'profile', path))
        .filter(path => statSync(path).isFile() && statSync(path).size > 0)
      assert.ok(files.length > 0, 'found nothing to spoil')
      for (const path of files) {
        const { size } = statSync(path)
        writeFileSync(path, Buffer.from(Array.from({ length: Math.min(size, 200_000) }, () => upTo(256))))
        truncateSync(path, size)
      }
      const two = await laptop.open()
      assert.equal(await everything(two), all)
      await win(two, '65-loops')
      await flush(two)
      const places = await two.evaluate(() => window.keeper.health().places)
      await laptop.close()
      const three = await laptop.open()
      assert.ok((await lit(three)).includes('65-loops'))
      return `${files.length} files spoiled, written to ${places} places afterwards`
    },
  },
  {
    name: 'moving the file to another folder',
    async run(laptop) {
      const page = await laptop.open()
      await name(page, 'Mia')
      await win(page, '65-loops')
      const [saved] = await Promise.all([
        page.waitForEvent('download'),
        page.evaluate(async () => window.kit.download(await window.keeper.writeFile())),
      ])
      const file = join(laptop.dir, saved.suggestedFilename())
      await saved.saveAs(file)
      await flush(page)
      await laptop.close()

      const moved = join(laptop.dir, 'somewhere else', 'UNLIT (1).html')
      mkdirSync(join(laptop.dir, 'somewhere else'))
      renameSync(laptop.file, moved)
      const there = await laptop.open(undefined, moved)
      const found = await lit(there)
      if (laptop.browser === 'firefox') {
        // Firefox gives every file its own storage. The game knows, and the save file is the way across.
        assert.deepEqual([found, await there.evaluate(() => window.keeper.health().tied)], [[], true])
        await there.setContent('<input type="file">').catch(() => undefined)
        const back = await laptop.open(undefined, moved)
        await back.evaluate(() => document.body.append(Object.assign(document.createElement('input'), { type: 'file' })))
        await back.setInputFiles('input', file)
        await back.evaluate(async () => {
          const read = await window.keeper.readFile(document.querySelector('input')!.files![0]!)
          if ('save' in read) await window.keeper.bringIn(read.save)
        })
        assert.deepEqual(await lit(back), ['65-loops'])
        copyFileSync(moved, laptop.file)
        await laptop.close()
        assert.deepEqual(await lit(await laptop.open()), ['65-loops'])
        return 'starts empty there by the rule of the browser, back with the save file, and the old place still has everything'
      }
      assert.deepEqual([found, await there.evaluate(() => window.keeper.health().tied)], [['65-loops'], false])
      return 'everything still there'
    },
  },
  {
    name: 'a save file goes to another browser and back',
    async run(laptop) {
      const page = await laptop.open()
      await fill(page)
      await name(page, 'Mia')
      const give = async (from: Page, to: string) => {
        const [saved] = await Promise.all([
          from.waitForEvent('download'),
          from.evaluate(async () => window.kit.download(await window.keeper.writeFile(['p0']))),
        ])
        const path = join(laptop.dir, `${to} ${saved.suggestedFilename()}`)
        await saved.saveAs(path)
        return path
      }
      const take = async (page: Page, path: string) => {
        await page.evaluate(() => document.body.append(Object.assign(document.createElement('input'), { type: 'file' })))
        await page.setInputFiles('input', path)
        return page.evaluate(async () => {
          const read = await window.keeper.readFile(document.querySelector('input')!.files![0]!)
          if ('save' in read) await window.keeper.bringIn(read.save)
          document.querySelector('input')!.remove()
          return 'who' in read ? read.who : []
        })
      }
      // Everything about Mia but when she last sat down, and whether she is on the list, which is up to each laptop.
      const player = (page: Page) => page.evaluate(() => window.kit.canon({ ...window.kit.findPlayer(window.keeper.save(), 'p0'), ids: null, last: null, gone: null }))
      const other = new Laptop(another(laptop.browser), join(laptop.dir, 'other laptop'))
      try {
        const path = await give(page, 'there')
        const there = await other.open()
        assert.deepEqual((await take(there, path)).map(one => [one.id, one.name, one.are]), [['p0', 'Mia', 'new']])
        assert.equal(await player(there), await player(page))
        assert.equal(await there.evaluate(() => window.keeper.player().name.v), 'Mia')
        // Both play on, and the file comes back: both sides are kept.
        await win(there, 'ml-final')
        await win(page, 'ml-fit')
        assert.deepEqual((await take(page, await give(there, 'back'))).map(one => one.are), ['known'])
        const both = await lit(page)
        assert.ok(both.includes('ml-final') && both.includes('ml-fit'))
        // The same file again changes nothing.
        const all = await player(page)
        await take(page, await give(there, 'again'))
        assert.equal(await player(page), all)
        return `${statSync(path).size} bytes, to ${other.browser} and back`
      } finally {
        await other.close()
      }
    },
  },
  {
    name: 'a short code typed into another browser',
    async run(laptop) {
      const page = await laptop.open()
      const buildings = (await page.evaluate(() => window.kit.CITY.flatMap(isle => isle.districts.flat()))).slice(0, 45)
      for (const building of buildings) await win(page, building)
      const code = await page.evaluate(() => window.kit.codeOf(window.keeper.player(), window.kit.CITY))
      const other = new Laptop(another(laptop.browser), join(laptop.dir, 'other laptop'))
      try {
        const there = await other.open()
        const type = (typed: string) =>
          there.evaluate(typed => {
            const { keeper, kit } = window
            const carried = kit.readCode(typed, kit.CITY)
            return carried && keeper.change((p, at) => kit.carryOver(p, carried, at)).embers
          }, typed)
        assert.equal(await type(`${code.slice(0, -1)}${code.endsWith('X') ? 'Y' : 'X'}`), null)
        assert.equal(await type(code.toLowerCase()), 45 * 24)
        await there.reload()
        await there.evaluate(() => window.ready)
        assert.deepEqual(await lit(there), buildings)
        return `${code}, 45 buildings to ${other.browser}`
      } finally {
        await other.close()
      }
    },
  },
  {
    name: 'a file that is something else, or cut short',
    async run(laptop) {
      const page = await laptop.open()
      await fill(page, 1500)
      const kinds = await page.evaluate(async () => {
        const { keeper } = window
        const { blob } = await keeper.writeFile()
        const plain = new Blob([window.kit.packLines(keeper.save()).replaceAll('\n', '\r\n')])
        const newer = JSON.stringify({ v: 99, players: {} })
        const read = async (file: Blob) => {
          const found = await keeper.readFile(file)
          return [found.kind, 'save' in found ? Object.values(found.save.players).flatMap(p => Object.keys(p.buildings)).length : 0] as const
        }
        return {
          whole: await read(blob), plain: await read(plain), half: await read(blob.slice(0, blob.size >> 1)),
          photo: await read(new Blob([crypto.getRandomValues(new Uint8Array(60_000))])), empty: await read(new Blob([])),
          newer: await read(new Blob([`UNLIT ${window.kit.sumOf(newer)} ${newer}`])),
        }
      })
      const [, all] = kinds.whole
      assert.deepEqual([kinds.whole, kinds.plain], [['save', all], ['save', all]])
      assert.deepEqual([kinds.photo[0], kinds.empty[0], kinds.newer[0]], ['foreign', 'foreign', 'newer'])
      assert.equal(kinds.half[0], 'damaged')
      assert.ok(kinds.half[1] > 0 && kinds.half[1] < all)
      return `half a file still gave back ${kinds.half[1]} of ${all} buildings`
    },
  },
  {
    name: 'a save from a newer game is left alone',
    async run(laptop) {
      const calm = () => (window.options = { calm: 0 })
      const page = await laptop.open(calm)
      await fill(page)
      await page.evaluate(() => window.keeper.close())
      await spoil(page, 'p0/65-loops', 'newer')
      const stores = async (page: Page) => [await inMain(page), await page.evaluate(() => Object.entries(localStorage).sort())]
      const before = await stores(page)
      await page.close()
      const old = await laptop.open(calm)
      assert.deepEqual(await troubles(old), ['newer'])
      await win(old, '65-maps')
      await flush(old)
      await sleep(800)
      await old.close()
      assert.deepEqual(await stores(await laptop.open(calm)), before)
    },
  },
  {
    name: 'forty days of playing',
    async run(laptop) {
      const page = await laptop.open()
      const result = await page.evaluate(async () => {
        const { kit } = window
        await window.keeper.close()
        const day = 86_400_000
        const start = new Date(2026, 9, 10, 18).getTime()
        for (let d = 0; d < 40; d++) {
          // Two or three sessions every evening.
          for (let s = 0; s < 2 + (d % 2); s++) {
            const now = start + d * day + s * 3_600_000
            const keeper = await kit.openKeeper({ now: () => now, calm: 0 })
            await new Promise(done => setTimeout(done, 40))
            keeper.change((p, at) => kit.rename(p, `Day ${d}`, at))
            keeper.change((p, at) => kit.win(p, { building: kit.CITY[0]!.districts.flat()[d]!, light: 'beacon' }, null, at))
            await keeper.flush()
            await keeper.close()
          }
        }
        const keeper = await kit.openKeeper({ now: () => start + 40 * day, calm: 0 })
        const copies = await keeper.copies()
        const days = new Set(copies.map(copy => Math.floor((copy.at - start) / day)))
        const old = copies.at(-1)!
        const back = await keeper.restore(old.id)
        const text = (await Promise.all(copies.map(async copy => (await keeper.restore(copy.id)) && 1))).length
        return {
          copies: copies.length, days: days.size, oldest: Math.floor((old.at - start) / day), back, text,
          who: old.who, after: (await keeper.copies())[0]!.why, name: keeper.player().name.v, lit: kit.learned(keeper.player()).length,
        }
      })
      assert.equal(result.days, 14)
      assert.ok(result.copies <= 24 && result.copies >= 14)
      assert.ok(result.back)
      assert.equal(result.after, 'restore')
      assert.match(result.name, /^Day \d+$/)
      assert.equal(result.lit, 40)
      return `${result.copies} copies over ${result.days} days, the oldest ${40 - result.oldest} days old`
    },
  },
  {
    name: 'a finished game is quick to open and to write',
    async run(laptop) {
      const page = await laptop.open()
      const size = await page.evaluate(async () => {
        const { keeper, kit } = window
        const code = 'def fare(rows, limit):\n    total = 0\n    for row in rows:\n        if row > limit:\n            total = total + row\n    return total\n'.repeat(2)
        let p = keeper.player()
        const at = { now: Date.now(), who: 'd1.0' }
        for (const building of kit.CITY.flatMap(isle => isle.districts.flat())) {
          for (const light of kit.LIGHTS) {
            const step = { building, light }
            p = kit.typeDraft(kit.countTry(p, step, at), step, { code: `${code}${building}` }, at)
            p = kit.win(p, step, { by: 'python 3.14', lines: 7, work: 40 }, { ...at, now: at.now + 40 * 86_400_000 }).player
          }
        }
        keeper.changeSave(save => kit.addPlayer(save, { ...p, id: 'done' }))
        keeper.choose('done')
        await keeper.flush()
        return kit.packLines(keeper.save()).length
      })
      await page.close()
      const slow = laptop.browser === 'chromium' ? 6 : 1
      const again = await laptop.context!.newPage()
      if (slow > 1) await (await laptop.context!.newCDPSession(again)).send('Emulation.setCPUThrottlingRate', { rate: slow })
      await again.goto(`file://${laptop.file}`)
      await again.evaluate(() => window.ready)
      const times = await again.evaluate(async () => {
        const { keeper, kit } = window
        const waits: number[] = []
        const blocks: number[] = []
        for (let i = 0; i < 25; i++) {
          keeper.change((p, at) => kit.typeDraft(p, { building: '65-loops', light: 1 }, { code: `x = ${i}\n`.repeat(20) }, at))
          const start = performance.now()
          const written = keeper.flush()
          blocks.push(performance.now() - start)
          await written
          waits.push(performance.now() - start)
        }
        const middle = (xs: number[]) => xs.sort((a, b) => a - b)[xs.length >> 1]!
        const file = await keeper.writeFile()
        return { open: window.took, block: middle(blocks), worst: Math.max(...blocks), wait: middle(waits), file: file.blob.size, places: keeper.health().places }
      })
      assert.equal(times.places, 2)
      assert.ok(times.open < 2000, `opening took ${times.open} ms`)
      assert.ok(times.block < 16, `a write held the game up for ${times.block} ms`)
      const ms = (n: number) => n.toFixed(1)
      return `${Math.round(size / 1000)} KB save, ${Math.round(times.file / 1000)} KB file. ${slow > 1 ? `Slowed down ${slow} times: ` : ''}open ${ms(times.open)} ms, a write blocks ${ms(times.block)} ms (worst ${ms(times.worst)}) and is safe after ${ms(times.wait)} ms`
    },
  },
]
