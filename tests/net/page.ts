/**
 * The page two-browsers.mjs opens on both laptops: the real src/net, built into one
 * file the way the game is, with a few handles for the test to hold it by.
 */
import { direct } from '../../src/net/direct'
import type { Line } from '../../src/net/line'
import { matches, type Matches } from '../../src/net/match'
import { makeCode, openRoom, type Link, type Peer } from '../../src/net/room'
import { Talk } from '../../src/net/talk'

interface Seen { at: number; what: string }

const handles = {
  makeCode,
  link: undefined as unknown as Link,
  table: undefined as unknown as Matches,
  opened: 0,
  /** every change of state, with the time of day */
  seen: [] as Seen[],
  peers: [] as Peer[],
  got: [] as unknown[],

  /** how: 'both' is what the game does, one matchmaker alone is there to compare them */
  open(typed: string, name: string, how: 'both' | 'nostr' | 'mqtt' = 'both'): void {
    const hello = { name, look: { coat: 'amber' } }
    handles.opened = Date.now()
    const link: Link = how === 'both' ? openRoom(typed, hello) : new Talk(typed, hello, [direct(how)])
    handles.link = link
    handles.table = matches(link)
    link.onState((state, trouble) => handles.seen.push({ at: Date.now(), what: trouble ? `${state} ${trouble}` : state }))
    link.onPeer(peers => {
      handles.peers = peers
      // The careless way of showing a name, on purpose: a name must be safe even so.
      document.querySelector('#who')!.innerHTML = peers.map(peer => peer.name).join(', ')
    })
    link.on('keep', data => handles.got.push(data))
    for (const mark of ['', '~']) link.on(`${mark}echo`, (data, from) => link.send(`${mark}echoed`, data, from))
  },

  /** When a state was first seen after a moment, in milliseconds from that moment. */
  async when(what: string, patience: number, after?: number): Promise<number | null> {
    const from = after ?? handles.opened
    const end = Date.now() + patience
    for (;;) {
      const seen = handles.seen.find(one => one.what === what && one.at >= from)
      if (seen) return seen.at - from
      if (Date.now() > end) return null
      await new Promise(done => setTimeout(done, 10))
    }
  },

  /** There and back again, count times, in milliseconds with fractions. */
  async echo(type: 'echo' | '~echo', count: number, gap: number): Promise<number[]> {
    const { link } = handles
    const trips: number[] = []
    const off = link.on(type === 'echo' ? 'echoed' : '~echoed', (sent: number) => trips.push(performance.now() - sent))
    for (let i = 0; i < count; i++) {
      link.send(type, performance.now())
      await new Promise(done => setTimeout(done, gap))
    }
    await new Promise(done => setTimeout(done, 500))
    off()
    return trips
  },

  /** Joins as something that is not the game, and hands over the bare line. */
  bare(code: string): Promise<Line> {
    return new Promise(done => {
      direct('nostr')(code, { ready() {}, trouble() {}, met: line => { done(line); return { hear() {}, gone() {} } } })
    })
  },
}

declare global {
  interface Window { net: typeof handles }
}
window.net = handles
