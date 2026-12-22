/**
 * The second matchmaker: public MQTT brokers.
 *
 * Browsers cannot find each other on their own. Somebody has to pass the first few
 * notes between them, and Trystero (the library that does the finding) uses public
 * Nostr relays for that. Those are run by volunteers, they come and go, and a school
 * filter can block the lot, so this file teaches Trystero a second, unrelated crowd.
 * Only the notes travel this way, encrypted; the game itself never does.
 *
 * It holds the few pages of MQTT 3.1.1 that are needed (connect, subscribe, publish
 * at most once, stay awake). The usual client library would add 320 KB to the game.
 */
import { createRelayManager, createTopicStrategy } from '@trystero-p2p/core'

interface Where {
  readonly url: string
  /** a login the operator publishes for everybody; it is not a secret */
  readonly login?: readonly [user: string, password: string]
}

const BROKERS: readonly Where[] = [
  { url: 'wss://broker.emqx.io:8084/mqtt' },
  { url: 'wss://broker.hivemq.com:8884/mqtt' },
  { url: 'wss://public.cloud.shiftr.io', login: ['public', 'public'] },
]

const AWAKE_SECONDS = 60
const FIRST_RETRY = 2_000
const LAST_RETRY = 60_000
const MOST_BYTES = 256 * 1024

const CONNECT = 0x10, CONNECTED = 0x20, PUBLISH = 0x30, SUBSCRIBE = 0x82, SUBSCRIBED = 0x90, UNSUBSCRIBE = 0xa2, PING = 0xc0, BYE = 0xe0

const encoder = new TextEncoder()
const decoder = new TextDecoder()

/** A text the way MQTT writes one: two bytes of length, then UTF-8. */
function field(text: string): number[] {
  const bytes = encoder.encode(text)
  return [bytes.length >> 8, bytes.length & 255, ...bytes]
}

/** One packet: its kind, its length in groups of seven bits, its body. */
export function packet(kind: number, body: ArrayLike<number>): Uint8Array<ArrayBuffer> {
  const head = [kind]
  let left = body.length
  do {
    const digit = left % 128
    left = Math.floor(left / 128)
    head.push(left > 0 ? digit | 128 : digit)
  } while (left > 0)
  const out = new Uint8Array(head.length + body.length)
  out.set(head)
  out.set(body, head.length)
  return out
}

/**
 * Cuts a stream of bytes back into packets. A broker may put several in one
 * WebSocket message, or one packet in several.
 */
export function unpacker(found: (kind: number, body: Uint8Array) => void, broken: () => void): (chunk: Uint8Array) => void {
  let held = new Uint8Array(0)
  return chunk => {
    const all = new Uint8Array(held.length + chunk.length)
    all.set(held)
    all.set(chunk, held.length)
    let at = 0
    for (;;) {
      let length = 0
      let scale = 1
      let i = at + 1
      let whole = false
      while (i < all.length && i <= at + 4) {
        const digit = all[i++]!
        length += (digit & 127) * scale
        scale *= 128
        if (digit < 128) { whole = true; break }
      }
      if (!whole ? i > at + 4 : length > MOST_BYTES) return broken()
      if (!whole || i + length > all.length) break
      found(all[at]!, all.subarray(i, i + length))
      at = i + length
    }
    held = all.slice(at)
  }
}

/** One broker, reconnecting for as long as somebody uses it. */
class Broker {
  socket: WebSocket | undefined
  closed = false
  readonly ready: Promise<Broker>
  private isReady!: (self: Broker) => void
  private up = false
  private packets = 0
  private retry = FIRST_RETRY
  private retryTimer: ReturnType<typeof setTimeout> | undefined
  private awakeTimer: ReturnType<typeof setInterval> | undefined
  private readonly topics = new Map<string, (text: string) => void>()
  private readonly waiting = new Map<number, () => void>()

  constructor(private readonly where: Where) {
    this.ready = new Promise(done => { this.isReady = done })
    this.connect()
  }

  private connect(): void {
    const socket = new WebSocket(this.where.url, 'mqtt')
    this.socket = socket
    socket.binaryType = 'arraybuffer'
    const take = unpacker((kind, body) => this.take(kind, body), () => socket.close())
    socket.onopen = () => {
      const [user, password] = this.where.login ?? []
      const flags = 0x02 | (user ? 0xc0 : 0)
      // The id only has to be unique on that broker. It lives as long as this connection.
      const id = `u${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`
      this.send(CONNECT, [...field('MQTT'), 4, flags, 0, AWAKE_SECONDS, ...field(id), ...(user ? [...field(user), ...field(password ?? '')] : [])])
    }
    socket.onmessage = event => { if (event.data instanceof ArrayBuffer) take(new Uint8Array(event.data)) }
    socket.onclose = () => {
      this.up = false
      clearInterval(this.awakeTimer)
      this.answerAll()
      if (this.closed) return
      this.retryTimer = setTimeout(() => this.connect(), this.retry * (0.5 + Math.random() / 2))
      this.retry = Math.min(this.retry * 2, LAST_RETRY)
    }
  }

  private take(kind: number, body: Uint8Array): void {
    switch (kind & 0xf0) {
      case CONNECTED:
        if (body[1] !== 0) return this.socket?.close()
        this.up = true
        this.retry = FIRST_RETRY
        this.awakeTimer = setInterval(() => this.send(PING, []), AWAKE_SECONDS * 800)
        for (const topic of this.topics.keys()) this.ask(topic, () => {})
        this.isReady(this)
        return
      case SUBSCRIBED: {
        const id = body[0]! * 256 + body[1]!
        this.waiting.get(id)?.()
        this.waiting.delete(id)
        return
      }
      case PUBLISH: {
        const end = 2 + body[0]! * 256 + body[1]!
        this.topics.get(decoder.decode(body.subarray(2, end)))?.(decoder.decode(body.subarray(end)))
      }
    }
  }

  private send(kind: number, body: ArrayLike<number>): void {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(packet(kind, body))
  }

  private ask(topic: string, answered: () => void): void {
    const id = (this.packets = this.packets % 65535 + 1)
    this.waiting.set(id, answered)
    this.send(SUBSCRIBE, [id >> 8, id & 255, ...field(topic), 0])
  }

  /** Nobody waits for an answer that will never come. */
  private answerAll(): void {
    for (const answered of this.waiting.values()) answered()
    this.waiting.clear()
  }

  /** Resolves once the broker listens too, so that no answer to a note is missed. */
  async subscribe(topic: string, fn: (text: string) => void): Promise<() => void> {
    this.topics.set(topic, fn)
    if (this.up) await new Promise<void>(answered => this.ask(topic, answered))
    return () => {
      if (this.topics.get(topic) !== fn) return
      this.topics.delete(topic)
      const id = (this.packets = this.packets % 65535 + 1)
      this.send(UNSUBSCRIBE, [id >> 8, id & 255, ...field(topic)])
    }
  }

  publish(topic: string, text: string): void {
    if (this.up) this.send(PUBLISH, [...field(topic), ...encoder.encode(text)])
  }

  close(): void {
    this.closed = true
    clearTimeout(this.retryTimer)
    clearInterval(this.awakeTimer)
    this.send(BYE, [])
    this.socket?.close()
    this.answerAll()
  }
}

const brokers = /* @__PURE__ */ createRelayManager<Broker>(broker => broker.socket, broker => broker.close(), broker => broker.closed)

/** The same joinRoom() Trystero has for its other matchmakers, over these brokers. */
export const joinByMqtt = /* @__PURE__ */ createTopicStrategy<Broker>({
  init: () => BROKERS.map(where => {
    const broker = brokers.register(where.url, () => new Broker(where))
    return brokers.lease(broker, broker.ready)
  }),
  subscribeTopic: (broker, topic, onMessage) => broker.subscribe(topic, text => void onMessage(topic, text)),
  publishTopic: (broker, topic, message) => broker.publish(topic, typeof message === 'string' ? message : JSON.stringify(message)),
})

export const brokerSockets = (): Record<string, WebSocket> => brokers.getSockets()
