import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Carry, Ear, Line } from '../../src/net/line'
import { hall, type Hall } from '../../src/net/loopback'
import type { Hello, Link, LinkState, Trouble } from '../../src/net/room'
import { Talk, type TalkOptions } from '../../src/net/talk'
import { WIRE, write } from '../../src/net/wire'

const CODE = 'amber-otter-47'
const sam = { name: 'Sam', look: { coat: 'amber' } }
const mia = { name: 'Mia', look: { coat: 'green' } }

beforeEach(() => { vi.useFakeTimers({ now: 1_800_000_000_000 }) })
afterEach(() => { vi.useRealTimers() })
const run = (ms: number) => vi.advanceTimersByTimeAsync(ms)

/** Everything a link tells its owner, in order. */
function watch(link: Link, ...types: string[]) {
  const states: string[] = []
  const heard: unknown[] = []
  link.onState((state: LinkState, trouble: Trouble | null) => states.push(trouble ? `${state} ${trouble}` : state))
  for (const type of types) link.on(type, data => heard.push(data))
  return { states, heard }
}

/** A browser that can be killed: no goodbye, the connection is just gone. */
function mortal(room: Hall, hello: Hello, options: TalkOptions): { link: Link; kill(): void } {
  const lines: Line[] = []
  const link = new Talk(CODE, hello, [(code, caller) => room.carry(code, { ...caller, met: line => (lines.push(line), caller.met(line)) })], options)
  return {
    link,
    kill() {
      for (const line of lines) line.hangUp()
      link.leave()
    },
  }
}

/** Somebody who is in the room but does not play by the rules. */
function intruder(room: Hall, id = 'badbadbad') {
  const lines: Line[] = []
  const heard: string[] = []
  const met = (line: Line): Ear => {
    lines.push(line)
    return { hear: text => void heard.push(String(text)), gone() {} }
  }
  room.carry(CODE, { ready() {}, trouble() {}, met })
  const say = (text: string) => { for (const line of lines) line.send(text) }
  const hello = (change: object = {}) => say(write(['h', { v: WIRE, id, boot: 1, player: '', name: 'Bad', look: {}, ...change }]))
  return { say, hello, heard, lines }
}

describe('two people', () => {
  it('meet, and both know it', async () => {
    const room = hall({ delay: 20 })
    const a = room.join(CODE, sam)
    const seen = watch(a)
    expect(a.state()).toBe('joining')
    await run(1000)
    expect(a.state()).toBe('waiting')
    expect(a.peers()).toEqual([])
    const b = room.join(CODE, mia, { id: 'mia-mia-mia' })
    await run(300)
    expect(seen.states).toEqual(['joining', 'waiting', 'together'])
    expect(b.state()).toBe('together')
    expect(a.peers()).toMatchObject([{ id: 'mia-mia-mia', name: 'Mia', look: { coat: 'green' }, away: false, ms: 40 }])
    expect(b.peers()[0]).toMatchObject({ ...a.self(), ms: 40, since: expect.any(Number) as number })
    expect(a.latency()).toBe(40)
  })

  it('do not meet with different codes', async () => {
    const room = hall()
    const a = room.join(CODE, sam)
    const b = room.join('amber-otter-48', mia)
    await run(5000)
    expect([a.state(), b.state()]).toEqual(['waiting', 'waiting'])
  })

  it('hear everything once and in order, over a slow and uneven line', async () => {
    const room = hall({ delay: 30, jitter: 200 })
    const a = room.join(CODE, sam)
    const b = room.join(CODE, mia)
    const { heard } = watch(b, 'count')
    await run(1000)
    for (let i = 0; i < 300; i++) {
      a.send('count', i)
      await run(5)
    }
    await run(1000)
    expect(heard).toEqual(Array.from({ length: 300 }, (_, i) => i))
  })

  it('see each other change their name and coat', async () => {
    const room = hall()
    const a = room.join(CODE, sam)
    const b = room.join(CODE, mia)
    await run(500)
    const names: string[] = []
    b.onPeer(peers => names.push(`${peers[0]!.name} ${peers[0]!.look.coat}`))
    a.hello({ look: { coat: 'blue' } })
    await run(100)
    a.hello({ name: 'Sammy <b>' })
    await run(100)
    expect(names).toEqual(['Sam amber', 'Sam blue', 'Sammy b blue'])
  })

  it('part at once when one says goodbye', async () => {
    const room = hall({ delay: 10 })
    const a = room.join(CODE, sam)
    const b = room.join(CODE, mia)
    await run(500)
    b.leave()
    await run(50)
    expect(a.state()).toBe('waiting')
    expect(a.peers()).toEqual([])
    b.send('wave', 1)
    expect(b.peers()).toEqual([])
  })
})

describe('the fast path', () => {
  it('loses messages rather than bringing an old one after a newer one', async () => {
    const room = hall({ delay: 20, jitter: 150, loss: 0.2 })
    const a = room.join(CODE, sam)
    const b = room.join(CODE, mia)
    const { heard } = watch(b, '~pos')
    await run(1000)
    for (let i = 1; i <= 200; i++) {
      a.send('~pos', i)
      await run(100)
    }
    await run(500)
    expect(heard.length).toBeGreaterThan(100)
    expect(heard.length).toBeLessThan(200)
    expect(heard).toEqual([...heard as number[]].sort((x, y) => x - y))
  })

  it('is not flooded by a game that says where it is in every frame', async () => {
    const room = hall()
    const a = room.join(CODE, sam)
    const b = room.join(CODE, mia)
    const { heard } = watch(b, '~pos')
    await run(1000)
    for (let i = 1; i <= 240; i++) {
      a.send('~pos', i)
      await run(1000 / 120)
    }
    await run(100)
    expect(heard.length).toBeLessThanOrEqual(51)
    expect(heard.at(-1)).toBe(240)
  })
})

describe('the newest state', () => {
  it('always gets there, however fast it changes, and never after something said later', async () => {
    const room = hall({ delay: 10 })
    const a = room.join(CODE, sam)
    const b = room.join(CODE, mia)
    const { heard } = watch(b, '=code', 'run')
    await run(1000)
    for (let i = 1; i <= 50; i++) {
      a.send('=code', `v${i}`)
      await run(10)
    }
    a.send('=code', 'final')
    a.send('run', 'run it')
    await run(200)
    expect(heard.length).toBeLessThan(12)
    expect(heard.slice(-2)).toEqual(['final', 'run it'])
  })

  it('is given to whoever comes later and to whoever listens later', async () => {
    const room = hall()
    const a = room.join(CODE, sam)
    await run(500)
    a.send('=place', 'saltwick')
    await run(500)
    const b = room.join(CODE, mia)
    await run(500)
    const { heard } = watch(b, '=place')
    await run(1)
    expect(heard).toEqual(['saltwick'])
  })
})

describe('a dropped connection', () => {
  it('loses nothing and doubles nothing', async () => {
    const room = hall({ delay: 25, jitter: 10 })
    const a = room.join(CODE, sam)
    const b = room.join(CODE, mia)
    const { heard } = watch(b, 'count')
    const { states } = watch(a)
    await run(1000)
    const since = a.peers()[0]!.since
    for (let i = 0; i < 400; i++) {
      if (i === 100) room.cut()
      if (i === 300) room.mend()
      a.send('count', i)
      await run(100)
    }
    await run(2000)
    expect(heard).toEqual(Array.from({ length: 400 }, (_, i) => i))
    expect(states.slice(2)).toEqual(['together', 'lost', 'together'])
    expect(a.peers()[0]!.since).toBe(since)
  })

  it('is over after a minute, and they come back as somebody new', async () => {
    const room = hall()
    const a = room.join(CODE, sam)
    const b = room.join(CODE, mia)
    const { heard } = watch(b, 'count')
    await run(1000)
    const since = a.peers()[0]!.since
    room.cut()
    await run(500)
    expect(a.state()).toBe('lost')
    expect(a.peers()).toMatchObject([{ name: 'Mia', away: true }])
    a.send('count', 'too late')
    await run(62_000)
    expect(a.state()).toBe('waiting')
    room.mend()
    await run(1000)
    expect(a.state()).toBe('together')
    expect(a.peers()[0]!.since).toBeGreaterThan(since)
    a.send('count', 'fresh')
    await run(100)
    expect(heard).toEqual(['fresh'])
  })

  it('is noticed even when nobody says so', async () => {
    const room = hall()
    const a = room.join(CODE, sam)
    const mute = intruder(room)
    await run(100)
    mute.hello()
    mute.say(write(['p', Date.now(), 0, 0, []]))
    await run(1000)
    expect(a.state()).toBe('together')
    await run(4000)
    expect(a.state()).toBe('lost')
  })

  it('moves to the second way there, without losing a word', async () => {
    const first = hall({ delay: 5 })
    const second = hall({ delay: 40 })
    const carries = [first.carry, second.carry]
    const a = new Talk(CODE, sam, carries)
    // Alone for a while, so the second matchmaker is asked as well.
    await run(5000)
    const b = new Talk(CODE, mia, carries)
    await run(5000)
    const { heard } = watch(b, 'count')
    const states = watch(a).states
    for (let i = 0; i < 100; i++) {
      if (i === 50) first.cut()
      a.send('count', i)
      await run(50)
    }
    // Mia had only asked the first matchmaker so far. Now she is alone and asks the second one too.
    await run(5000)
    expect(heard).toEqual(Array.from({ length: 100 }, (_, i) => i))
    expect(a.state()).toBe('together')
    expect(states.filter(state => state === 'waiting')).toEqual([])
  })

  it('goes unnoticed when there are two ways already', async () => {
    const first = hall({ delay: 5 })
    const second = hall({ delay: 40 })
    const carries = [first.carry, second.carry]
    first.cut()
    const a = new Talk(CODE, sam, carries)
    const b = new Talk(CODE, mia, carries)
    await run(5000)
    first.mend()
    await run(5000)
    const { heard, states } = watch(b, 'count')
    for (let i = 0; i < 100; i++) {
      if (i === 50) first.cut()
      a.send('count', i)
      await run(50)
    }
    await run(500)
    expect(heard).toEqual(Array.from({ length: 100 }, (_, i) => i))
    expect(states).toEqual(['together'])
  })

  it('that never heals by itself: both start over from the introduction, and meet', async () => {
    const old = hall({ delay: 5 })
    const fresh = hall({ delay: 5 })
    let asked = 0
    // The matchmakers have forgotten us, and only somebody who asks again is told anything.
    let which = old
    const carry: Carry = (code, caller) => (asked++, which.carry(code, caller))
    const a = new Talk(CODE, sam, [carry])
    const b = new Talk(CODE, mia, [carry])
    await run(1000)
    a.send('wave', 1)
    await run(100)
    const { heard } = watch(b, 'wave')
    which = fresh
    old.cut()
    a.send('wave', 2)
    await run(14_000)
    expect([a.state(), b.state(), asked]).toEqual(['lost', 'lost', 2])
    await run(12_000)
    expect([a.state(), b.state()]).toEqual(['together', 'together'])
    expect(heard).toEqual([2])
    await run(300_000)
    expect(asked).toBeLessThanOrEqual(6)
  })

  it('makes us look for them ever more slowly, and not at all when they left on purpose', async () => {
    for (const crashed of [true, false]) {
      const room = hall()
      const asked: number[] = []
      const a = new Talk(CODE, sam, [(code, caller) => (asked.push(Date.now()), room.carry(code, caller))])
      const b = mortal(room, mia, {})
      await run(1000)
      if (crashed) b.kill()
      else b.link.leave()
      await run(600_000)
      expect(a.state()).toBe('waiting')
      const waits = asked.slice(1).map((at, i) => at - asked[i]!)
      if (!crashed) expect(waits).toEqual([])
      else {
        expect(waits.length).toBeGreaterThan(4)
        expect(waits.length).toBeLessThan(10)
        expect(waits.at(-1)).toBeGreaterThan(100_000)
      }
      a.leave()
    }
  })
})

describe('somebody who is found but cannot be reached', () => {
  /** Says hello to the matchmakers, finds the other, and nothing comes of it: ten seconds later, and every minute after that. */
  function walled(opened: number[]): Carry {
    const start = Date.now()
    return (_, caller) => {
      opened.push((Date.now() - start) / 1000)
      const tell = () => caller.trouble('blocked')
      const ready = setTimeout(() => caller.ready(), 300)
      const first = setTimeout(tell, 10_500)
      const again = setInterval(tell, 60_000)
      return { close: () => { clearTimeout(ready); clearTimeout(first); clearInterval(again) } }
    }
  }

  it('is tried from the start once at once, then ever more slowly, and the screen does not flicker', async () => {
    const opened: number[] = []
    const a = new Talk(CODE, sam, [walled(opened)])
    const seen = watch(a)
    await run(10_000)
    expect(seen.states).toEqual(['joining', 'waiting'])
    await run(20 * 60_000)
    expect(seen.states).toEqual(['joining', 'waiting', 'waiting blocked'])
    const gaps = opened.slice(1).map((at, i) => at - opened[i]!)
    expect(gaps[0]).toBeLessThan(12.1)
    for (const [i, most] of [22.5, 45, 90, 180, 180].entries()) {
      expect(gaps[i + 1]).toBeGreaterThan(most / 1.5 - 1)
      expect(gaps[i + 1]).toBeLessThan(most + 2)
    }
    a.leave()
  })

  it('is met as soon as the way is free, and then the word is gone', async () => {
    const room = hall({ delay: 20 })
    const opened: number[] = []
    let free = false
    const wall = walled(opened)
    const a = new Talk(CODE, sam, [(code, caller) => (free ? room.carry : wall)(code, caller)])
    const seen = watch(a)
    room.join(CODE, mia)
    await run(10_600)
    expect(seen.states.at(-1)).toBe('waiting blocked')
    free = true
    await run(1_500)
    expect(opened).toHaveLength(1)
    expect(seen.states.at(-1)).toBe('together')
    a.leave()
  })
})

describe('a reloaded page', () => {
  it('is the same person on a new page: told the state, not the old messages', async () => {
    const room = hall({ delay: 5 })
    const a = room.join(CODE, sam)
    const old = mortal(room, mia, { id: 'mia-mia-mia' })
    await run(1000)
    a.send('=place', 'saltwick')
    await run(500)
    const since = a.peers()[0]!.since
    old.kill()
    a.send('wave', 1)
    const again = room.join(CODE, mia, { id: 'mia-mia-mia' })
    const { heard } = watch(again, '=place', 'wave')
    await run(500)
    expect(a.peers()).toHaveLength(1)
    expect(a.peers()[0]!.since).toBeGreaterThan(since)
    a.send('wave', 2)
    await run(100)
    expect(heard).toEqual(['saltwick', 2])
  })

  it('after a crash takes the place of the one that is gone', async () => {
    const room = hall()
    const a = room.join(CODE, sam)
    const mute = intruder(room, 'old-window')
    await run(100)
    mute.hello({ player: 'mia-save', name: 'Mia' })
    mute.say(write(['p', Date.now(), 0, 0, []]))
    await run(1000)
    room.join(CODE, { ...mia, player: 'mia-save' }, { id: 'new-window' })
    await run(500)
    expect(a.peers()).toHaveLength(2)
    await run(5000)
    expect(a.peers().map(peer => peer.id)).toEqual(['new-window'])
  })

  it('that was copied together with its id gets one of its own', async () => {
    const room = hall()
    const kept: string[] = []
    const a = room.join(CODE, sam, { id: 'same-tab' })
    await run(50)
    const b = room.join(CODE, sam, { id: 'same-tab', keepId: id => kept.push(id) })
    await run(1000)
    expect(a.me).toBe('same-tab')
    expect(b.me).not.toBe('same-tab')
    expect(kept).toEqual([b.me])
    expect(a.peers().map(peer => peer.id)).toEqual([b.me])
    expect(b.peers().map(peer => peer.id)).toEqual([a.me])
  })
})

describe('a room', () => {
  it('holds four, and the fifth is told', async () => {
    const room = hall()
    const four = ['a', 'b', 'c', 'd'].map(name => room.join(CODE, { name, look: {} }, { id: `person-${name}` }))
    await run(1000)
    for (const link of four) expect(link.peers()).toHaveLength(3)
    const fifth = room.join(CODE, { name: 'e', look: {} }, { id: 'person-e' })
    const { states } = watch(fifth)
    await run(20_000)
    expect(states).toEqual(['joining', 'waiting', 'waiting full'])
    for (const link of four) expect(link.peers()).toHaveLength(3)
    four[1]!.leave()
    await run(10_000)
    expect(fifth.state()).toBe('together')
    expect(fifth.peers().map(peer => peer.name)).toEqual(['a', 'c', 'd'])
    expect(four[0]!.peers().map(peer => peer.name)).toEqual(['c', 'd', 'e'])
  })

  it('sends to one or to all', async () => {
    const room = hall()
    const links = ['a', 'b', 'c'].map(name => room.join(CODE, { name, look: {} }, { id: `person-${name}` }))
    const heard: string[] = []
    for (const link of links) link.on('wave', (data, from) => heard.push(`${from}>${link.me}:${data}`))
    await run(1000)
    links[0]!.send('wave', 1)
    links[0]!.send('wave', 2, 'person-c')
    links[0]!.send('wave', 3, 'nobody')
    await run(100)
    expect(heard.sort()).toEqual(['person-a>person-b:1', 'person-a>person-c:1', 'person-a>person-c:2'])
  })
})

describe('clocks', () => {
  it('are compared before anything is heard, on the quick path too', async () => {
    const room = hall({ delay: 60 })
    const a = room.join(CODE, sam, { id: 'person-a' })
    const wrong: number[] = []
    a.on<number>('~pos', (at, from) => { if (Math.abs(at - a.offset(from) - Date.now()) > 200) wrong.push(at) })
    a.on<number>('said', (at, from) => { if (Math.abs(at - a.offset(from) - Date.now()) > 200) wrong.push(at) })
    let heard = 0
    a.on('~pos', () => heard++)
    const b = room.join(CODE, mia, { id: 'person-b', clock: () => Date.now() + 3_600_000 })
    for (let i = 0; i < 40; i++) {
      b.send('~pos', b.clock())
      b.send('said', b.clock())
      await run(50)
    }
    expect(wrong).toEqual([])
    expect(heard).toBeGreaterThan(30)
  })

  it('are compared to the millisecond before the first message is handed over', async () => {
    const room = hall({ delay: 15 })
    const a = room.join(CODE, sam, { clock: () => Date.now() + 4_321_000 })
    const b = room.join(CODE, mia)
    const offsets: number[] = []
    b.on('now', (at: number, from) => offsets.push(b.offset(from), at - b.offset(from) - Date.now()))
    a.onPeer(peers => { if (peers.length) a.send('now', a.clock()) })
    await run(1000)
    expect(offsets).toEqual([4_321_000, -15])
  })

  it('that are set while playing are noticed within a few seconds', async () => {
    const room = hall({ delay: 15 })
    let ahead = 0
    const a = room.join(CODE, sam, { clock: () => Date.now() + ahead })
    const b = room.join(CODE, mia)
    await run(3000)
    expect(b.offset(a.me)).toBe(0)
    ahead = 60_000
    await run(3000)
    expect(b.offset(a.me)).toBe(60_000)
    expect([a.state(), b.state()]).toEqual(['together', 'together'])
  })
})

describe('a broken or hostile neighbour', () => {
  it('cannot crash the game, and nothing of it gets through', async () => {
    const room = hall()
    const a = room.join(CODE, sam)
    const heard: unknown[] = []
    a.on('wave', (data: { n: number }) => heard.push(data), raw => (typeof (raw as { n?: unknown } | null)?.n === 'number' ? raw as { n: number } : undefined))
    const bad = intruder(room)
    await run(100)
    bad.say('["m",1,1,"wave",{"n":1}]')
    await run(100)
    expect(heard).toEqual([])
    bad.hello({ name: '<img src=x onerror=alert(1)>', look: { coat: '"><script>', hat: 'red' } })
    bad.say('["p",1,0,0,["<b>",7]]')
    for (const text of ['', 'null', '["m"]', '["m",1,1,"wave",null]', '["m",1,2,"wave",{"n":"1"}]', '["q",1e99,0,0,0]', '["q",-5,0,0,0]', '["b",77777]']) bad.say(text)
    bad.hello({ name: '<img src=x onerror=alert(1)>', look: { coat: '"><script>', hat: 'red' } })
    bad.say('["m",1,3,"wave",{"n":3}]')
    await run(3000)
    expect(heard).toEqual([{ n: 3 }])
    expect(a.peers()).toMatchObject([{ name: 'img srcx onerror', look: { hat: 'red' } }])
    expect(Object.keys(a.peers()[0]!.look)).toEqual(['hat'])
  })

  it('that never stops talking is hung up on and not let back in for a while', async () => {
    const quiet = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const room = hall()
    const a = room.join(CODE, sam)
    const bad = intruder(room)
    await run(100)
    bad.hello()
    bad.say('["p",1,0,0,[]]')
    let heard = 0
    a.on('spam', () => heard++)
    for (let i = 1; i < 8_000; i++) bad.say(`["m",1,${i},"spam",0]`)
    await run(100)
    expect(heard).toBeLessThan(6_100)
    expect(quiet).toHaveBeenCalled()
    await run(2000)
    bad.hello()
    bad.say('["m",2,1,"spam",0]')
    await run(100)
    expect(a.state()).not.toBe('together')
    expect(heard).toBeLessThan(6_100)
    quiet.mockRestore()
  }, 20_000)

  it('with another version of the game is told apart from nobody', async () => {
    const room = hall()
    const a = room.join(CODE, sam)
    const old = intruder(room)
    await run(100)
    old.hello({ v: WIRE + 1 })
    await run(100)
    expect([a.state(), a.trouble()]).toEqual(['waiting', 'version'])
  })

  it('and a mistake in our own listener hurts nobody else', async () => {
    const loud = vi.spyOn(console, 'error').mockImplementation(() => {})
    const room = hall()
    const a = room.join(CODE, sam)
    const b = room.join(CODE, mia)
    b.on('wave', () => { throw new Error('oops') })
    const { heard } = watch(b, 'wave')
    b.onPeer(() => { throw new Error('oops') })
    await run(500)
    a.send('wave', 1)
    a.send('wave', 2)
    await run(100)
    expect(heard).toEqual([1, 2])
    expect(loud).toHaveBeenCalled()
    loud.mockRestore()
  })

  it('and what cannot be sent is said to the developer, not thrown at the player', async () => {
    const quiet = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const room = hall()
    const a = room.join(CODE, sam)
    const b = room.join(CODE, mia)
    const { heard } = watch(b, 'wave')
    await run(500)
    const loop: { me?: unknown } = {}
    loop.me = loop
    a.send('wave', loop)
    a.send('two words', 1)
    a.send('wave', 'x'.repeat(200_000))
    a.send('wave', undefined)
    await run(100)
    expect(heard).toEqual([null])
    expect(quiet).toHaveBeenCalledTimes(3)
    quiet.mockRestore()
  })
})
