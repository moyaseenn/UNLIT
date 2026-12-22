/**
 * The link between two laptops, for real: two browsers in processes and profiles of
 * their own, a page opened from the disk in each, the public matchmakers in between.
 *
 *   node tests/net/two-browsers.mjs                 everything, about half an hour
 *   node tests/net/two-browsers.mjs join talk       some of it
 *   node tests/net/two-browsers.mjs join --tries 3
 *
 * It needs the internet. It prints a table of what it measured and ends with an error
 * when something did not work. Room codes are random and the names are Sam and Mia, so
 * nothing about anybody goes out. The host script is tried on 127.0.0.1:4180 only.
 */
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium, firefox, webkit } from 'playwright'
import { build } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const HERE = dirname(fileURLToPath(import.meta.url))
const SCRATCH = join(HERE, `../../.cache/net/two-browsers-${process.pid}`)
const PAGE = join(SCRATCH, 'page/page.html')
const URL_OF_PAGE = pathToFileURL(PAGE).href
const HUB_PORT = 4180

const args = process.argv.slice(2)
const option = (name, otherwise) => (args.includes(name) ? args[args.indexOf(name) + 1] : otherwise)
const TRIES = Number(option('--tries', 10))
const wanted = args.filter((arg, i) => !arg.startsWith('--') && !args[i - 1]?.startsWith('--'))

const sleep = ms => new Promise(done => setTimeout(done, ms))
const sorted = list => list.filter(n => n !== null).sort((a, b) => a - b)
const median = list => sorted(list)[Math.floor(sorted(list).length / 2)] ?? null
const round = n => (n === null || n === undefined ? 'never' : n < 10 ? Math.round(n * 10) / 10 : Math.round(n))
const spread = list => `${round(sorted(list)[0])} / ${round(median(list))} / ${round(sorted(list).at(-1))}`

const table = []
const failures = []
/** A line of the table, shown at once because the whole takes a while. */
function report(what, result) {
  table.push([what, result])
  console.log(`  ${what.padEnd(66)} ${result}`)
}
function check(ok, what) {
  if (ok) return
  failures.push(what)
  console.log(`  FAILED: ${what}`)
}

// ---- laptops ---------------------------------------------------------------

const KINDS = {
  chromium: { type: chromium, channel: 'chromium' },
  // The Chrome that is installed here, with a throwaway profile.
  chrome: { type: chromium, channel: 'chrome' },
  firefox: { type: firefox },
  webkit: { type: webkit },
}
const HAS_CHROME = existsSync('/Applications/Google Chrome.app')
const running = new Set()

async function laptop(kind = 'chromium', { flags = [], url = URL_OF_PAGE, before } = {}) {
  const { type, channel } = KINDS[kind]
  const server = await type.launchServer({ headless: true, channel, args: flags })
  const browser = await type.connect(server.wsEndpoint())
  const page = await (await browser.newContext()).newPage()
  if (before) await page.addInitScript(before)
  const errors = []
  page.on('pageerror', error => errors.push(String(error)))
  const self = {
    kind,
    page,
    errors,
    open: (code, name, how) => page.evaluate(([c, n, h]) => net.open(c, n, h), [code, name, how]),
    when: (what, patience = 30_000, from) => page.evaluate(([w, p, f]) => net.when(w, p, f), [what, patience, from]),
    state: () => page.evaluate(() => net.link.state()),
    signal(name) {
      for (const pid of tree(server.process().pid)) try { process.kill(pid, name) } catch { /* it is gone already */ }
    },
    /** Chromium talks to the network from a process of its own. Stop that one and the cable is out, while the page runs on. */
    cable(plugged) {
      const wire = tree(server.process().pid).find(pid => execFileSync('ps', ['-o', 'command=', '-p', String(pid)]).toString().includes('network.mojom.NetworkService'))
      process.kill(wire, plugged ? 'SIGCONT' : 'SIGSTOP')
    },
    async close() {
      running.delete(self)
      await server.close().catch(() => {})
    },
  }
  running.add(self)
  await page.goto(url)
  return self
}

/** A process and everything it started. */
function tree(pid) {
  let kids = []
  try { kids = execFileSync('pgrep', ['-P', String(pid)]).toString().trim().split('\n').map(Number) } catch { /* it has none */ }
  return [pid, ...kids.flatMap(tree)]
}

/** Two laptops that are together already. */
async function pair(a = 'chromium', b = 'chromium', options = {}) {
  const [one, two] = await Promise.all([laptop(a, options), laptop(b, options)])
  const code = await one.page.evaluate(() => net.makeCode())
  await one.open(code, 'Sam')
  await two.open(code, 'Mia')
  await Promise.all([one.when('together'), two.when('together')])
  return { one, two, code, close: () => Promise.all([one.close(), two.close()]) }
}

// ---- what is tried ---------------------------------------------------------

const scenarios = {
  /** How long it takes from opening the room to being together. */
  async join() {
    const pairs = [['chromium', 'chromium'], ['chromium', 'firefox'], ['firefox', 'chromium'], ['chromium', 'webkit'], ['webkit', 'chromium']]
    if (HAS_CHROME) pairs.push(['chrome', 'chromium'])
    for (const how of ['both', 'nostr', 'mqtt']) {
      for (const [waits, joins] of pairs) {
        const tries = waits === joins ? TRIES : Math.ceil(TRIES / 2)
        const took = []
        for (let i = 0; i < tries; i++) {
          const [one, two] = await Promise.all([laptop(waits), laptop(joins)])
          const code = await one.page.evaluate(() => net.makeCode())
          await one.open(code, 'Sam', how)
          await one.when('waiting')
          await sleep(1500)
          await two.open(code, 'Mia', how)
          took.push(await two.when('together'))
          check(await one.when('together', 1000) !== null, `${waits} knows that ${joins} is there`)
          check(one.errors.length + two.errors.length === 0, `no errors in ${waits} and ${joins}: ${one.errors} ${two.errors}`)
          await Promise.all([one.close(), two.close()])
        }
        check(!took.includes(null), `${joins} joins ${waits} by ${how} every time`)
        report(`${how}: ${waits} waits, ${joins} joins (ms, ${took.filter(n => n !== null).length} of ${tries})`, spread(took))
      }
    }
    const took = []
    for (let i = 0; i < TRIES; i++) {
      const [one, two] = await Promise.all([laptop(), laptop()])
      const code = await one.page.evaluate(() => net.makeCode())
      await Promise.all([one.open(code, 'Sam'), two.open(code, 'Mia')])
      took.push(await two.when('together'))
      await Promise.all([one.close(), two.close()])
    }
    check(!took.includes(null), 'two who open at the same moment meet every time')
    report(`both: opened at the same moment (ms, ${took.filter(n => n !== null).length} of ${TRIES})`, spread(took))
  },

  /** How quickly and how faithfully messages travel. */
  async talk() {
    for (const [a, b] of [['chromium', 'chromium'], ['chromium', 'firefox'], ['chromium', 'webkit']]) {
      const both = await pair(a, b)
      const { one, two } = both
      for (const type of ['echo', '~echo']) {
        const trips = await one.page.evaluate(t => net.echo(t, 100, 100), type)
        check(trips.length === 100, `${a} and ${b}: all of 100 ${type} came back (${trips.length})`)
        report(`${a} and ${b}: ${type}, there and back (ms, ${trips.length} of 100)`, spread(trips))
      }
      // The longest program anybody could paste, in letters that take three bytes each.
      const long = '灯'.repeat(120_000)
      for (const [from, to] of [[one, two], [two, one]]) {
        await from.page.evaluate(text => { net.link.send('keep', 1); net.link.send('keep', text); net.link.send('keep', 2) }, long)
        await sleep(1500)
        const got = await to.page.evaluate(() => net.got.map(one => (typeof one === 'string' ? `${one.length} ${new Set(one).size}` : one)))
        check(JSON.stringify(got) === '[1,"120000 1",2]', `${from.kind} to ${to.kind}: 360 KB arrives whole and in its place (${JSON.stringify(got)})`)
      }
      await both.close()
    }
  },

  /** Somebody walks out and in again, or into another room, without closing the page. */
  async rooms() {
    for (const kind of ['chromium', 'firefox', 'webkit']) {
      const { one, two, code, close } = await pair('chromium', kind)
      const back = []
      for (let i = 0; i < 3; i++) {
        const from = Date.now()
        await two.page.evaluate(() => net.link.leave())
        check(await one.when('waiting', 10_000, from) !== null, `${kind} leaves and is gone at once`)
        await two.open(code, 'Mia')
        back.push(await two.when('together'))
        check(await one.page.evaluate(() => net.peers.length) === 1, `${kind} is there once after coming back`)
      }
      report(`${kind} leaves and comes back in the same page (ms)`, spread(back))
      check(!back.includes(null), `${kind} can come back`)

      const moved = []
      for (let i = 0; i < 5; i++) {
        await sleep(1000)
        const other = await two.page.evaluate(() => net.makeCode())
        for (const { page } of [one, two]) await page.evaluate(() => net.link.leave())
        await Promise.all([one.open(other, 'Sam'), two.open(other, 'Mia')])
        moved.push(await two.when('together'))
        await one.page.evaluate(n => net.link.send('keep', `hello ${n}`), i)
        await sleep(300)
        check(await two.page.evaluate(() => net.got.at(-1)) === `hello ${i}`, `and talk there (${kind})`)
      }
      check(!moved.includes(null), `${kind} and chromium can move to another room together`)
      report(`${kind} and chromium move to another room (ms, 5 times)`, spread(moved))
      await close()
    }
  },

  /**
   * On a busy laptop the browser can open the channel before it shows the page the answer
   * that opened it. That used to end a good connection and leave both waiting. Here it
   * happens every time.
   */
  async late() {
    const before = () => {
      const Browser = RTCPeerConnection
      window.RTCPeerConnection = class extends Browser {
        constructor(config) {
          super(config)
          this.addEventListener('signalingstatechange', event => { if (this.held) event.stopImmediatePropagation() })
        }
        async setRemoteDescription(description) {
          this.held = description.type === 'answer'
          await super.setRemoteDescription(description)
          if (!this.held) return
          await new Promise(done => setTimeout(done, 300))
          this.held = false
          this.dispatchEvent(new Event('signalingstatechange'))
        }
        get remoteDescription() { return this.held ? null : super.remoteDescription }
        get signalingState() { return this.held ? 'have-local-offer' : super.signalingState }
        createDataChannel(...args) {
          const channel = super.createDataChannel(...args)
          channel.addEventListener('open', () => { if (this.held) window.early = (window.early ?? 0) + 1 })
          return channel
        }
      }
    }
    for (const kind of ['chromium', 'firefox', 'webkit']) {
      const took = []
      let early = 0
      for (let i = 0; i < 4; i++) {
        const [one, two] = await Promise.all([laptop('chromium', { before }), laptop(kind, { before })])
        const code = await one.page.evaluate(() => net.makeCode())
        await one.open(code, 'Sam')
        await two.open(code, 'Mia')
        took.push(await two.when('together'))
        for (const { page } of [one, two]) early += await page.evaluate(() => window.early ?? 0)
        await Promise.all([one.close(), two.close()])
      }
      check(early > 0, `the channel really did open too early (${early} of 4)`)
      // The second matchmaker is asked after three seconds and needs one more, so it was the first try that worked.
      check(took.every(ms => ms !== null && ms < 4000), `chromium and ${kind} meet at the first try all the same`)
      report(`chromium and ${kind}: opened before the answer is seen, ${early} of 4 (ms)`, spread(took))
    }
  },

  /** A page is reloaded, a browser dies, a laptop is shut for a while. */
  async drop() {
    for (const kind of ['chromium', 'firefox', 'webkit']) {
      const noticed = []
      const back = []
      for (let i = 0; i < 3; i++) {
        const both = await pair('chromium', kind)
        const { one, two, code } = both
        const me = await two.page.evaluate(() => net.link.me)
        await one.page.evaluate(() => net.link.send('=place', 'saltwick'))
        const from = Date.now()
        await two.page.reload()
        await two.page.evaluate(() => { window.places = [] })
        await two.open(code, 'Mia')
        await two.page.evaluate(() => net.link.on('=place', data => window.places.push(data)))
        noticed.push(await one.when('lost', 20_000, from))
        back.push(await two.when('together'))
        await sleep(500)
        check(await two.page.evaluate(() => net.link.me) === me, `${kind} is the same person after a reload`)
        check(await one.page.evaluate(() => net.peers.length) === 1, `${kind} is there once after a reload`)
        check(JSON.stringify(await two.page.evaluate(() => window.places)) === '["saltwick"]', `${kind} is told how things stand after a reload`)
        await both.close()
      }
      report(`${kind} reloads: noticed (ms)`, spread(noticed))
      report(`${kind} reloads: together again, from its new page (ms)`, spread(back))
      check(!back.includes(null), `${kind} comes back after every reload`)
    }

    const gone = []
    const again = []
    for (let i = 0; i < 3; i++) {
      const { one, two, code } = await pair()
      const from = Date.now()
      two.signal('SIGKILL')
      gone.push(await one.when('lost', 20_000, from))
      running.delete(two)
      const three = await laptop()
      await three.open(code, 'Mia')
      again.push(await three.when('together'))
      await Promise.all([one.close(), three.close()])
    }
    report('browser killed: noticed (ms)', spread(gone))
    report('browser killed: a new one joins (ms)', spread(again))
    check(!gone.includes(null) && !again.includes(null), 'a killed browser is noticed and replaced')

    // Shorter than the minute after which somebody is given up on, and longer.
    for (const [seconds, tries] of [[30, 2], [90, 1]]) {
      const woke = []
      for (let i = 0; i < tries; i++) {
        const { one, two, close } = await pair()
        await two.page.evaluate(() => { for (let i = 0; i < 5; i++) net.link.send('keep', i) })
        await sleep(300)
        const from = Date.now()
        two.signal('SIGSTOP')
        check(await one.when('lost', 20_000, from) !== null, 'a sleeping laptop is noticed')
        await one.page.evaluate(() => { for (let i = 0; i < 5; i++) net.link.send('keep', i) })
        await sleep(seconds * 1000 - (Date.now() - from))
        if (seconds > 60) check(await one.state() === 'waiting', 'a laptop that sleeps for more than a minute is given up on')
        const up = Date.now()
        two.signal('SIGCONT')
        woke.push(await one.when('together', 60_000, up))
        await sleep(1500)
        check(await two.state() === 'together', 'the laptop that slept knows that it is back')
        // After more than a minute nothing is promised, except that nothing comes twice.
        const got = JSON.stringify(await two.page.evaluate(() => net.got))
        check(got === '[0,1,2,3,4]' || (seconds > 60 && got === '[]'), `after ${seconds} s of sleep the messages are ${got}`)
        await close()
      }
      report(`asleep for ${seconds} s: together again after waking (ms)`, spread(woke))
      check(!woke.includes(null), `together again after ${seconds} s of sleep`)
    }
  },

  /** The Wi-Fi goes away while both go on playing. */
  async outage() {
    for (const seconds of [6, 12, 25, 45, 80]) {
      const { one, two, close } = await pair()
      await sleep(1000)
      for (const { page } of [one, two]) {
        await page.evaluate(() => {
          window.said = 0
          window.talking = setInterval(() => net.link.send('keep', ++window.said), 250)
        })
      }
      two.cable(false)
      await sleep(seconds * 1000)
      two.cable(true)
      const from = Date.now()
      const back = [await one.when('together', 90_000, from), await two.when('together', 90_000, from)]
      await sleep(3000)
      for (const { page } of [one, two]) await page.evaluate(() => clearInterval(window.talking))
      await sleep(1500)
      const counts = []
      for (const [to, by] of [[one, two], [two, one]]) {
        const [got, said] = [await to.page.evaluate(() => net.got), await by.page.evaluate(() => window.said)]
        counts.push(`${got.length} of ${said}`)
        check(got.every((n, i) => i === 0 || n > got[i - 1]), `nothing comes twice or out of order after ${seconds} s without a network`)
        if (seconds < 60) check(got.length === said, `nothing is lost in ${seconds} s without a network (${got.length} of ${said})`)
      }
      check(!back.includes(null), `together again after ${seconds} s without a network`)
      check(await one.state() === 'together' && await two.state() === 'together', `and still together a moment later (${seconds} s)`)
      report(`${seconds} s without a network: together again (ms), messages`, `${round(Math.max(...back))}, ${counts.join(' and ')}`)
      await close()
    }
  },

  /** Nostr is blocked, or everything is, or browsers may not connect to each other. */
  async blocked() {
    const nostr = ['bucket.coracle.social', 'relay.snort.social', 'relay.primal.net', 'nos.lol', 'nostr.mom', 'relay.ditto.pub']
    const mqtt = ['broker.emqx.io', 'broker.hivemq.com', 'public.cloud.shiftr.io']
    const without = hosts => [`--host-resolver-rules=${hosts.map(host => `MAP ${host} ~NOTFOUND`).join(',')}`]

    for (const [what, first, second, how] of [
      ['Nostr blocked for both, both matchmakers', without(nostr), without(nostr), 'both'],
      ['Nostr blocked for the one who joins, both matchmakers', [], without(nostr), 'both'],
      ['Nostr blocked for the one who waits, both matchmakers', without(nostr), [], 'both'],
      ['MQTT blocked for both, both matchmakers', without(mqtt), without(mqtt), 'both'],
      ['Nostr blocked for both, Nostr alone', without(nostr), without(nostr), 'nostr'],
    ]) {
      const took = []
      for (let i = 0; i < 3; i++) {
        const [one, two] = await Promise.all([laptop('chromium', { flags: first }), laptop('chromium', { flags: second })])
        const code = await one.page.evaluate(() => net.makeCode())
        await one.open(code, 'Sam', how)
        await sleep(6000)
        await two.open(code, 'Mia', how)
        took.push(await two.when('together', 20_000))
        await Promise.all([one.close(), two.close()])
        if (how !== 'both') break
      }
      const met = took.filter(n => n !== null)
      report(`${what} (ms, ${met.length} of ${took.length})`, met.length ? spread(took) : 'never')
      check(how === 'both' ? met.length === took.length : met.length === 0, what)
    }

    const alone = await laptop('chromium', { flags: without([...nostr, ...mqtt]) })
    await alone.open('amber-otter-47', 'Sam')
    const told = await alone.when('joining offline', 20_000)
    report('everything blocked: "offline" after (ms)', String(told))
    check(told !== null, 'a laptop without any matchmaker says so')
    await alone.close()

    // Every address the other side offers is turned into one where nobody lives, for as long as the wall stands.
    const before = () => {
      window.wall = true
      const nowhere = text => !window.wall ? text : text.replace(/^((?:a=)?candidate:\S+ \d+ \S+ \d+) \S+ \d+/gm, '$1 192.0.2.1 9')
      const { setRemoteDescription, addIceCandidate } = RTCPeerConnection.prototype
      RTCPeerConnection.prototype.setRemoteDescription = function ({ type, sdp }) {
        return setRemoteDescription.call(this, { type, sdp: nowhere(sdp) })
      }
      RTCPeerConnection.prototype.addIceCandidate = function (one) {
        return addIceCandidate.call(this, one?.candidate ? { candidate: nowhere(one.candidate), sdpMid: one.sdpMid, sdpMLineIndex: one.sdpMLineIndex } : one)
      }
    }
    const [one, two] = await Promise.all([laptop('chromium', { before }), laptop('chromium', { before })])
    const code = await one.page.evaluate(() => net.makeCode())
    await one.open(code, 'Sam')
    await two.open(code, 'Mia')
    const said = await one.when('waiting blocked', 60_000)
    report('found each other but may not connect: "blocked" after (ms)', String(said))
    check(said !== null, 'two laptops that cannot connect are told why')
    const from = Date.now()
    for (const { page } of [one, two]) await page.evaluate(() => { window.wall = false })
    const met = [await one.when('together', 60_000, from), await two.when('together', 60_000, from)]
    report('and once they may: together after (ms)', String(round(Math.max(...met))))
    check(!met.includes(null), 'two laptops that may connect again do so by themselves')
    await Promise.all([one.close(), two.close()])
  },

  /** The game tab is behind another one for a while. In a browser without any of the flags tests usually set. */
  async hidden() {
    const { one, close } = await hiddenPair()
    const other = await laptop()
    await one.show(false)
    await sleep(500)
    check(await one.eval('document.visibilityState') === 'hidden', 'the tab is really hidden')
    await other.open(one.code, 'Mia')
    report('joins a room whose other tab is hidden (ms)', String(round(await other.when('together'))))
    for (const seconds of [10, 330]) {
      await sleep(seconds * 1000)
      const trips = await other.page.evaluate(() => net.echo('echo', 20, 100))
      report(`other tab hidden for ${seconds} s: there and back (ms, ${trips.length} of 20)`, spread(trips))
      check(trips.length === 20, `a tab hidden for ${seconds} s still answers`)
    }
    const states = await other.page.evaluate(() => net.seen.map(seen => seen.what).join(', '))
    check(states.endsWith('waiting, together'), `nobody dropped out while the tab was hidden (${states})`)
    await other.close()
    // Hidden and alone is the hardest case: the browser now runs the page's timers once a minute.
    await sleep(75_000)
    const late = await laptop()
    await late.open(one.code, 'Mia')
    report('joins somebody who waited in a hidden tab for 7 minutes (ms)', String(round(await late.when('together'))))
    const trips = await late.page.evaluate(() => net.echo('echo', 20, 100))
    report('and gets answers (ms, there and back)', `${spread(trips)}, ${trips.length} of 20`)
    check(trips.length === 20, 'a tab that waited hidden for 7 minutes answers')
    await one.show(true)
    await Promise.all([late.close(), close()])
  },

  /** The same deal, the same start and the same winner on two laptops, also after a reload. */
  async match() {
    const both = await pair('chromium', 'firefox')
    const { one, two, code } = both
    const apart = []
    for (let i = 0; i < 5; i++) {
      await one.page.evaluate(() => net.table.start('race', { street: 'saltwick/0' }, { lead: 200 }))
      await sleep(400)
      const look = page => page.evaluate(() => {
        const match = net.table.current
        return { zero: Date.now() - match.now(), id: match.id, deal: match.dice('problems').shuffle([...Array(65).keys()]).join(), first: match.turnOf(0) }
      })
      const [a, b] = await Promise.all([look(one.page), look(two.page)])
      apart.push(Math.abs(a.zero - b.zero))
      check(a.id === b.id && a.deal === b.deal && a.first === b.first, 'both deal the same race')
    }
    report('match: how far apart the two starts are (ms)', spread(apart))

    await Promise.all([one, two].map(laptop => laptop.page.evaluate(() => net.table.current.act('solved'))))
    await sleep(500)
    const winners = await Promise.all([one, two].map(laptop => laptop.page.evaluate(() => net.table.current.first('solved')?.by)))
    check(winners[0] && winners[0] === winners[1], `both name the same winner (${winners})`)

    await two.page.reload()
    await two.open(code, 'Mia')
    await two.when('together')
    await sleep(500)
    await two.page.evaluate(() => net.table.current.act('solved', 2))
    await sleep(500)
    const stories = await Promise.all([one, two].map(laptop => laptop.page.evaluate(() => JSON.stringify(net.table.current.acts()))))
    check(stories[0] === stories[1] && JSON.parse(stories[0]).length === 3, `a reloaded page goes on in the same match (${stories})`)
    report('match: after a reload', stories[0] === stories[1] ? 'the same story on both' : 'different stories')
    await both.close()
  },

  /** What strangers get to see: nothing that says who plays, what the code is or where the laptops are. */
  async secrets() {
    const [one, two] = await Promise.all([laptop(), laptop()])
    const frames = []
    const hosts = new Set()
    const requests = []
    for (const { page } of [one, two]) {
      page.on('request', request => requests.push(request.url()))
      page.on('websocket', socket => {
        hosts.add(new URL(socket.url()).host)
        socket.on('framesent', ({ payload }) => frames.push(Buffer.from(payload).toString('latin1')))
      })
    }
    // Long words only: a short one turns up in 40 KB of scrambled letters by pure chance.
    let code
    do code = await one.page.evaluate(() => net.makeCode()); while (code.split('-').slice(0, 2).some(word => word.length < 7))
    await one.open(code, 'Quillfeather')
    // Alone for long enough to ask the second crowd as well.
    await sleep(6000)
    await two.open(code, 'Bumblewick')
    await two.when('together')
    await one.page.evaluate(() => net.link.send('keep', 'print("moonbeam")'))
    await sleep(8000)
    check(await two.page.evaluate(() => net.got.length) === 1 && await two.page.evaluate(() => net.peers[0].name) === 'Quillfeather', 'the other laptop gets all of it')
    const secrets = ['Quillfeather', 'Bumblewick', 'moonbeam', 'unlit/room', ...code.split('-').slice(0, 2), 'candidate:', 'ice-ufrag', 'IN IP4', '"coat"']
    const found = secrets.filter(secret => frames.some(frame => frame.toLowerCase().includes(secret.toLowerCase())))
    check(['EVENT', 'MQTT'].every(word => frames.some(frame => frame.includes(word))), `the messages of both crowds can be read here (${frames.length} of them)`)
    check(found.length === 0, `no secrets in what the matchmakers got (${found})`)
    check(requests.length === 0, `nothing is asked of any web server (${requests})`)
    report('what the matchmakers were sent', `${frames.length} messages, ${Math.round(frames.join('').length / 1024)} KB, no name, code, address or program in them`)
    report('who was spoken to', [...hosts].join(', '))
    await Promise.all([one.close(), two.close()])
  },

  /** Somebody who knows the code and means harm. */
  async hostile() {
    const [one, bad] = await Promise.all([laptop(), laptop()])
    const code = await one.page.evaluate(() => net.makeCode())
    await one.open(code, 'Sam', 'nostr')
    await one.when('waiting')
    await bad.page.evaluate(async c => {
      const line = await net.bare(c)
      line.send(JSON.stringify(['h', { v: 1, id: 'badbadbad', boot: 1, player: '', name: '<img src=x onerror="window.hacked=1">', look: { coat: '"><script>window.hacked=1</script>' } }]))
      line.send(JSON.stringify(['p', 1, 0, 0, []]))
      for (const junk of ['', '[', '[]', 'null', '["m"]', '["m",1,1,"keep",1e999]', '["m",1,1,"keep",{"__proto__":{"x":1}}]', `["m",1,2,"keep",${'['.repeat(50_000)}`, `["m",1,3,"keep","${'x'.repeat(500_000)}"]`]) line.send(junk)
      line.fast(`["f",1,"~echo","${'x'.repeat(60_000)}"]`)
      line.send('["m",1,9,"keep","still here"]')
    }, code)
    await one.when('together')
    // It never says what time it is over there, and is only listened to once that has been waited for.
    await sleep(4000)
    const after = await one.page.evaluate(() => ({ hacked: window.hacked, shown: document.querySelector('#who').innerHTML, got: net.got, state: net.link.state() }))
    check(after.hacked === undefined && !/</.test(after.shown), `a name is only a name (${after.shown})`)
    check(JSON.stringify(after.got) === '[{},"still here"]', `only what is well formed gets through (${JSON.stringify(after.got).slice(0, 80)})`)
    check(one.errors.length === 0, `no errors (${one.errors})`)
    report('hostile messages over a real connection', `shown as "${after.shown}", nothing broke`)
    await Promise.all([one.close(), bad.close()])
  },

  /** Four are a full room. */
  async crowd() {
    const people = await Promise.all(['chromium', 'chromium', 'firefox', 'webkit'].map(kind => laptop(kind)))
    const code = await people[0].page.evaluate(() => net.makeCode())
    const from = Date.now()
    await Promise.all(people.map((person, i) => person.open(code, `P${i}`)))
    const count = person => person.page.evaluate(() => net.peers.filter(peer => !peer.away).length)
    let counts = []
    while (Date.now() - from < 30_000 && (counts = await Promise.all(people.map(count))).some(n => n < 3)) await sleep(50)
    report('four at the same moment, everybody sees everybody (ms)', String(Date.now() - from))
    check(counts.every(n => n === 3), `everybody sees the three others (${counts})`)
    const fifth = await laptop()
    await fifth.open(code, 'P5')
    report('a fifth one is told that the room is full (ms)', String(round(await fifth.when('waiting full', 30_000))))
    check(await fifth.state() !== 'together', 'the fifth stays outside')
    await people[1].page.evaluate(() => net.link.leave())
    const left = Date.now()
    report('and gets in once somebody has left (ms)', String(round(await fifth.when('together', 60_000, left))))
    check(await fifth.state() === 'together', 'the fifth gets in when there is room')
    await Promise.all([...people, fifth].map(person => person.close()))
  },

  /** The backup: one laptop hosts, on this Mac only. */
  async host() {
    const file = join(HERE, '../../tools/host.mjs')
    const start = async () => {
      const script = spawn(process.execPath, [file, PAGE, '--here', '--port', String(HUB_PORT)], { stdio: ['ignore', 'pipe', 'inherit'] })
      await new Promise((ready, no) => {
        script.stdout.once('data', ready)
        script.once('exit', () => no(new Error('the host script ended')))
      })
      return script
    }
    let script = await start()
    try {
      // A name that is this Mac but does not count as safe, as an address on the Wi-Fi does not either.
      const flags = ['--host-resolver-rules=MAP cabin.local 127.0.0.1']
      const served = `http://cabin.local:${HUB_PORT}/`
      const took = []
      for (let i = 0; i < 5; i++) {
        const [one, two] = await Promise.all([laptop('chromium', { flags, url: served }), laptop('chromium', { flags, url: served })])
        const code = await one.page.evaluate(() => net.makeCode())
        check(await one.page.evaluate(() => !isSecureContext && location.pathname === '/meet/'), 'the page came from the host, over plain http')
        await one.open(code, 'Sam')
        await one.when('waiting')
        await two.open(code, 'Mia')
        took.push(await two.when('together'))
        if (i === 4) {
          report('host script: there and back (ms)', spread(await one.page.evaluate(() => net.echo('echo', 50, 20))))
          const stranger = await laptop('chromium', { flags, url: served })
          await stranger.open(await stranger.page.evaluate(() => net.makeCode()), 'Stranger')
          await sleep(1000)
          check(await stranger.state() === 'waiting' && await one.page.evaluate(() => net.peers.length) === 1, 'another code is another room')
          await stranger.close()
          // The host's laptop restarts the script.
          const from = Date.now()
          const ended = new Promise(done => script.once('exit', done))
          script.kill()
          await ended
          await one.when('lost', 10_000, from)
          await one.page.evaluate(() => net.link.send('keep', 'said while the host was gone'))
          script = await start()
          const up = Date.now()
          report('host script restarted: together again (ms)', String(round(await one.when('together', 20_000, up))))
          await sleep(500)
          check(JSON.stringify(await two.page.evaluate(() => net.got)) === '["said while the host was gone"]', 'what was said meanwhile arrives')
        }
        await Promise.all([one.close(), two.close()])
      }
      report('host script, page loaded from it: joins (ms, 5 tries)', spread(took))
      check(!took.includes(null), 'two pages from the host meet every time')

      for (const kind of ['chromium', 'firefox', 'webkit', ...HAS_CHROME ? ['chrome'] : []]) {
        const [one, two] = await Promise.all([laptop(), laptop(kind)])
        const code = await one.page.evaluate(() => net.makeCode())
        await one.open(`127.0.0.1/${code}`, 'Sam')
        await one.when('waiting')
        await two.open(`127.0.0.1/${code}`, 'Mia')
        const ms = await two.when('together', 10_000)
        report(`host script, ${kind} from the file with the address typed: joins (ms)`, String(round(ms)))
        check(ms !== null, `${kind} reaches the host from a file`)
        await Promise.all([one.close(), two.close()])
      }
    } finally {
      script.kill()
    }
  },
}

/**
 * One tab in a browser that is started the way a person starts it. Playwright switches
 * off everything a browser does to save power in tabs nobody looks at, and that is
 * exactly what is asked about here, so this speaks to Chromium without it.
 */
async function hiddenPair() {
  const dir = mkdtempSync(join(SCRATCH, 'profile-'))
  const browser = spawn(chromium.executablePath(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--use-mock-keychain', '--password-store=basic', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
  const address = await new Promise((found, no) => {
    let text = ''
    browser.stderr.on('data', data => {
      text += data
      const at = /ws:\/\/\S+/.exec(text)
      if (at) found(at[0])
    })
    browser.once('exit', () => no(new Error('the browser ended')))
  })
  const socket = new WebSocket(address)
  await new Promise(open => { socket.onopen = open })
  let count = 0
  const waiting = new Map()
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data)
    waiting.get(id)?.(error ?? result)
    waiting.delete(id)
  }
  const call = (method, params = {}, sessionId) => new Promise(done => {
    waiting.set(++count, done)
    socket.send(JSON.stringify({ id: count, method, params, sessionId }))
  })
  const tab = async url => {
    const { targetId } = await call('Target.createTarget', { url })
    const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true })
    return { targetId, eval: async code => (await call('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }, sessionId)).result?.value }
  }
  const game = await tab(URL_OF_PAGE)
  const other = await tab('about:blank')
  const show = yes => call('Target.activateTarget', { targetId: yes ? game.targetId : other.targetId })
  await show(true)
  await sleep(1000)
  const code = await game.eval('net.makeCode()')
  await game.eval(`net.open('${code}', 'Sam')`)
  await game.eval(`net.when('waiting', 20000)`)
  return {
    one: { ...game, code, show },
    async close() {
      const ended = new Promise(done => browser.once('exit', done))
      browser.kill()
      await ended
      rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    },
  }
}

// ---- go --------------------------------------------------------------------

mkdirSync(SCRATCH, { recursive: true })
// However it ends, also when somebody stops it halfway.
process.on('exit', () => rmSync(SCRATCH, { recursive: true, force: true }))
await build({
  configFile: false,
  root: HERE,
  logLevel: 'error',
  plugins: [viteSingleFile({ removeViteModuleLoader: true })],
  build: { target: 'es2022', outDir: join(SCRATCH, 'page'), emptyOutDir: true, copyPublicDir: false, reportCompressedSize: false, rollupOptions: { input: join(HERE, 'page.html') } },
})
for (const [name, run] of Object.entries(scenarios)) {
  if (wanted.length && !wanted.includes(name)) continue
  console.log(`\n${name}`)
  try {
    await run()
  } catch (error) {
    check(false, `${name}: ${error.stack}`)
  }
  await Promise.all([...running].map(one => one.close()))
}
console.log(`\n${table.map(([what, result]) => `${what.padEnd(68)} ${result}`).join('\n')}`)
console.log(failures.length ? `\n${failures.length} FAILED\n${failures.map(what => `- ${what}`).join('\n')}` : '\neverything worked')
process.exit(failures.length ? 1 : 0)
