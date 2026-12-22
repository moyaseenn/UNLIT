/**
 * Straight from one browser to the other (WebRTC), with no server of ours.
 *
 * Two pages that know the same code are introduced by strangers and then talk
 * without them:
 *
 *   1. Both turn the code into a long key nobody can turn back (code.ts).
 *   2. Both leave a note under a name made from that key with public matchmakers:
 *      Nostr relays first, MQTT brokers as the second crowd (mqtt.ts). The notes say
 *      how to reach this laptop and are encrypted with the key.
 *   3. The browsers connect to each other. From here on nothing passes through
 *      anybody else, and WebRTC encrypts everything again.
 *
 * What strangers get to see: a matchmaker sees an internet address, the name nobody
 * can turn back and encrypted notes. A STUN server (it tells a laptop what its own
 * address looks like from outside) sees that address. Names, looks and code only
 * ever go to the other laptop.
 */
import { clearUserIdentity, getRelaySockets, joinRoom as joinByNostr, type JoinRoomConfig, type Room } from 'trystero'
import { roomKey } from './code'
import type { Carry, Ear, Line } from './line'
import { brokerSockets, joinByMqtt } from './mqtt'
import { MOST } from './wire'

export type Net = 'nostr' | 'mqtt'

/** Only a label that keeps this game's rooms apart from other programs'. It says nothing about who plays. */
const APP = 'q3x8v5n2r7wk'

/** Six relays run by six different people, picked for answering every time over two hours, and quickly. */
const RELAYS = [
  'wss://bucket.coracle.social',
  'wss://relay.snort.social',
  'wss://relay.primal.net',
  'wss://nos.lol',
  'wss://nostr.mom',
  'wss://relay.ditto.pub',
]

const STUN: RTCIceServer[] = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }]

/** No matchmaker reached after this long: say so. It keeps trying. */
const PATIENCE = 8_000
const LOOK_AGAIN = 250
/** They answered, so they are there. No connection this long after that, and something is in the way. */
const KNOCKING = 10_000

/**
 * Longest piece handed to the browser at once, in characters. Every browser takes
 * 64 KB, not every browser takes more, and a character can be three bytes.
 */
const PIECE = 16 * 1024
/** Bytes waiting on the fast path before it counts as busy. */
const BUSY = 16 * 1024

export interface DirectOptions {
  /** extra ways through strict networks, for instance a TURN server somebody has an account with */
  ice?: readonly RTCIceServer[]
}

/** The key of the last code asked for: both matchmakers want it, and so does every new try. */
let last: { code: string; key: Promise<string> } | undefined
function keyOf(code: string): Promise<string> {
  if (last?.code !== code) last = { code, key: roomKey(code) }
  return last.key
}

/**
 * How to close each room that is open. Trystero refuses to open one twice, and somebody
 * who leaves and comes right back would find the old one still closing.
 */
const doors = new Map<string, () => void>()

export function direct(net: Net, options: DirectOptions = {}): Carry {
  return (code, caller) => {
    const door = `${net} ${code}`
    let room: Room | undefined
    let closed = false
    let answered = false
    let looker: ReturnType<typeof setInterval> | undefined
    const ends = new Map<string, () => void>()

    const sockets = net === 'nostr' ? getRelaySockets : brokerSockets
    const started = Date.now()
    const look = () => {
      const open = Object.values(sockets()).some(socket => socket.readyState === WebSocket.OPEN)
      if (open && !answered) caller.ready()
      if (!open && (answered || Date.now() - started > PATIENCE)) caller.trouble('offline')
      answered = open
    }

    const close = () => {
      if (closed) return
      closed = true
      clearInterval(looker)
      if (doors.get(door) === close) doors.delete(door)
      void room?.leave().catch(() => {})
      for (const gone of ends.values()) gone()
      ends.clear()
    }

    void keyOf(code).then(key => {
      if (closed) return
      doors.get(door)?.()
      doors.set(door, close)
      const config: JoinRoomConfig = {
        appId: APP,
        // No long-lived identity is made or stored, so two meetings cannot be tied together.
        identity: 'none',
        maxUsers: 4,
        rtcConfig: { iceServers: [...STUN, ...options.ice ?? []] },
        rtcPolyfill: impatient(() => { if (!closed && !ends.size) caller.trouble('blocked') }),
        relayConfig: { ...(net === 'nostr' ? { urls: RELAYS } : {}), warnOnRelayFailure: false },
      }
      // A new id for every visit. Some relays repeat what they heard a minute ago, and a page that
      // came back under its old id would answer an old note and then be deaf to the new one.
      void clearUserIdentity(APP).catch(() => {})
      room = (net === 'nostr' ? joinByNostr : joinByMqtt)(config, key)
      looker = setInterval(look, LOOK_AGAIN)
      const here = room.makeAction<number>('here')
      const waiting = new Map<string, () => void>()

      room.onPeerJoin(({ peerId }) => {
        const connection = room?.getPeers()[peerId]?.connection
        if (!connection) return
        const end = talkOver(connection, line => caller.met(line), () => void here.send(1, { target: peerId }).catch(() => {}))
        ends.get(peerId)?.()
        ends.set(peerId, end.gone)
        waiting.set(peerId, end.theyAreReady)
      })
      here.onMessage((_, { peerId }) => waiting.get(peerId)?.())
      room.onPeerLeave(({ peerId }) => {
        ends.get(peerId)?.()
        ends.delete(peerId)
        waiting.delete(peerId)
      })
      room.onError(({ code: what }) => {
        if (what === 'peer-connect-failed') caller.trouble('blocked')
        else if (what === 'relay-failed') caller.trouble('offline')
        else if (what === 'room-full') caller.trouble('full')
      })
    }).catch(() => caller.trouble('offline'))

    return { close }
  }
}

/**
 * A connection that says when it is taking too long. Browsers go on trying for almost
 * half a minute, and two people who are both looking at "waiting" deserve to hear
 * sooner that they did find each other and that it is the network.
 */
function impatient(tooLong: () => void): typeof RTCPeerConnection {
  return class extends RTCPeerConnection {
    constructor(config?: RTCConfiguration) {
      super(config)
      this.addEventListener('signalingstatechange', () => {
        // Stable again: an offer went one way and an answer the other.
        if (this.signalingState !== 'stable') return
        setTimeout(() => { if (['new', 'connecting', 'failed'].includes(this.connectionState)) tooLong() }, KNOCKING)
      })
    }
  }
}

/**
 * Opens two channels of our own on a fresh connection. Trystero's own channel
 * promises no order between a long message and a short one and has no way to say
 * "send this once or not at all", and the game needs both.
 *
 * Both sides open the same two by number, which saves a round of asking. The price:
 * something sent before the other side has opened its end is thrown away unseen, so
 * each side says "here" over Trystero's channel and waits to hear the same.
 */
function talkOver(connection: RTCPeerConnection, met: (line: Line) => Ear, sayHere: () => void): { theyAreReady(): void; gone(): void } {
  let ear: Ear | undefined
  let theirs = false
  let over = false
  let early: unknown[] = []
  let pieces = ''

  const main = connection.createDataChannel('main', { negotiated: true, id: 10 })
  const quick = connection.createDataChannel('quick', { negotiated: true, id: 11, ordered: false, maxRetransmits: 0 })

  const gone = () => {
    if (over) return
    over = true
    ear?.gone()
  }
  const line: Line = {
    send(text) {
      try {
        // The first character says whether more of the same message follows.
        for (let at = 0; at < text.length; at += PIECE) main.send((at + PIECE < text.length ? '+' : '.') + text.slice(at, at + PIECE))
      } catch {
        gone()
      }
    },
    fast(text) {
      if (quick.readyState !== 'open' || quick.bufferedAmount > BUSY) return
      try { quick.send(text) } catch { /* lost, as this path may */ }
    },
    hangUp() {
      connection.close()
      gone()
    },
  }
  const open = () => {
    if (ear || over || !theirs || main.readyState !== 'open') return
    ear = met(line)
    for (const text of early) ear.hear(text)
    early = []
  }
  const hear = (text: unknown) => {
    if (ear) ear.hear(text)
    else if (early.length < 64) early.push(text)
  }

  main.onopen = open
  main.onmessage = ({ data }: MessageEvent<unknown>) => {
    // Something arrived, so their end is open, whatever became of their "here".
    theirs = true
    open()
    if (typeof data !== 'string') return
    pieces += data.slice(1)
    if (data[0] === '+' && pieces.length <= MOST) return
    const whole = pieces
    pieces = ''
    hear(whole)
  }
  quick.onmessage = ({ data }: MessageEvent<unknown>) => { if (ear) ear.hear(data) }
  main.onclose = gone
  sayHere()
  return { theyAreReady() { theirs = true; open() }, gone }
}
