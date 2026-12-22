#!/usr/bin/env node
/**
 * The backup for playing together: one laptop hosts, the other opens an address.
 *
 *   node tools/host.mjs [UNLIT.html] [--port 4180] [--here]
 *
 * Normally nobody needs this. Two copies of the game find each other over the internet
 * and connect directly. But some networks do not let browsers do that, and a cabin or
 * a train may have Wi-Fi without internet. Then this script, started by a person on one
 * of the two laptops, does the two things a browser cannot do for itself: it hands the
 * game file to the other laptop and passes the messages between them.
 *
 * It needs Node 22 or later and nothing else. The bit of WebSocket it needs is written
 * out below, because a file that can be copied to a stick and started beats an install.
 *
 * Who can use it: anybody on the same network can load the game file. Messages are only
 * passed between people who gave the same room code, four at most. Nothing is stored,
 * nothing is sent to the internet, and it ends when the window is closed. Messages are
 * not encrypted on the way, so use it at home rather than in a cafe.
 */
import { createHash } from 'node:crypto'
import { createReadStream, existsSync, realpathSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = 4180
const PEOPLE = 4
const CONNECTIONS = 32
/** Longest message: the game never sends more than 128 K characters, which can be three bytes each. */
const MOST = 3 * 128 * 1024 + 64
/** Pieces a browser may cut one message into. Empty ones weigh nothing, so somebody could send them for ever. */
const PIECES = 1_000
/** Bytes per second and at once, per connection. */
const RATE = 1024 * 1024
const BURST = 8 * 1024 * 1024
/** Codes one laptop may try in a minute. There are 17 million, so guessing one takes the better part of a year. */
const TRIES = 30
/** Nobody reads this fast: hang up rather than keep it all in memory. */
const BACKLOG = 8 * 1024 * 1024
const PING_EVERY = 5_000
const SILENT = 16_000

const TEXT = 1, CLOSE = 8, PING = 9, PONG = 10, MORE = 0

/** One WebSocket frame, as a server sends it: never masked, always in one piece. */
export function frame(kind, body = '') {
  const data = Buffer.from(body)
  const head = data.length < 126 ? Buffer.from([0x80 | kind, data.length])
    : data.length < 65536 ? Buffer.from([0x80 | kind, 126, data.length >> 8, data.length & 255])
      : Buffer.concat([Buffer.from([0x80 | kind, 127, 0, 0, 0, 0]), u32(data.length)])
  return Buffer.concat([head, data])
}

function u32(n) {
  const four = Buffer.alloc(4)
  four.writeUInt32BE(n)
  return four
}

/**
 * Puts what a browser sends back together. TCP cuts wherever it likes, so bytes wait
 * here until a whole frame is there. Anything a browser would not do ends the connection.
 */
export function unframer(got, broken) {
  let held = Buffer.alloc(0)
  let parts = []
  let size = 0
  return chunk => {
    held = held.length ? Buffer.concat([held, chunk]) : chunk
    for (;;) {
      if (held.length < 2) return
      const kind = held[0] & 15
      const last = (held[0] & 128) !== 0
      let length = held[1] & 127
      let at = 2
      if (held[0] & 0x70 || !(held[1] & 128)) return broken()
      if (length === 126) {
        if (held.length < 4) return
        length = held.readUInt16BE(2)
        at = 4
      } else if (length === 127) {
        if (held.length < 10) return
        const long = held.readBigUInt64BE(2)
        if (long > BigInt(MOST)) return broken()
        length = Number(long)
        at = 10
      }
      if (length > MOST || (kind >= CLOSE && (!last || length > 125))) return broken()
      if (held.length < at + 4 + length) return
      const mask = held.subarray(at, at + 4)
      const body = Buffer.from(held.subarray(at + 4, at + 4 + length))
      for (let i = 0; i < length; i++) body[i] ^= mask[i & 3]
      held = held.subarray(at + 4 + length)
      if (kind >= CLOSE) {
        got(kind, body)
        continue
      }
      if ((kind === MORE) !== (parts.length > 0) || (kind !== MORE && kind !== TEXT)) return broken()
      parts.push(body)
      size += length
      if (size > MOST || parts.length > PIECES) return broken()
      if (!last) continue
      const whole = parts.length === 1 ? body : Buffer.concat(parts)
      parts = []
      size = 0
      got(TEXT, whole)
    }
  }
}

/**
 * A page may talk to us when it is the game: opened from a file (browsers then say
 * "null" or "file://"), or loaded from this very address. The address has to be a plain
 * one, or some website could give itself our number and get in as "the same host".
 */
export function mayConnect(origin, host = '') {
  if (!/^(?:(?:\d{1,3}\.){3}\d{1,3}|localhost|[a-z0-9-]+\.local)(?::\d+)?$/i.test(host)) return false
  return origin === undefined || origin === 'null' || origin === 'file://' || origin === `http://${host}`
}

export function host(file, log = () => {}) {
  /** code -> number in the room -> person */
  const rooms = new Map()
  const tries = new Map()
  const people = new Set()

  const server = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://host').pathname
    if (path === '/') return response.writeHead(302, { location: '/meet/' }).end()
    if (path !== '/meet/' || (request.method !== 'GET' && request.method !== 'HEAD')) return response.writeHead(404).end()
    response.writeHead(200, {
      'content-type': 'text/html; charset=utf-8',
      'content-length': statSync(file).size,
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    })
    if (request.method === 'HEAD') return response.end()
    createReadStream(file).on('error', () => response.destroy()).pipe(response)
  })

  server.on('upgrade', (request, socket) => {
    const key = request.headers['sec-websocket-key']
    const wanted = request.url === '/meet/line' && typeof key === 'string' && mayConnect(request.headers.origin, request.headers.host)
    if (!wanted || people.size >= CONNECTIONS) return socket.end('HTTP/1.1 403 Forbidden\r\nconnection: close\r\n\r\n')
    const accept = createHash('sha1').update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest('base64')
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nupgrade: websocket\r\nconnection: Upgrade\r\nsec-websocket-accept: ${accept}\r\n\r\n`)
    socket.setNoDelay(true)
    welcome(socket)
  })

  function welcome(socket) {
    const person = { socket, room: null, code: '', number: 0, heard: Date.now(), left: BURST, counted: Date.now() }
    people.add(person)
    const say = (to, text) => {
      if (to.socket.writableLength > BACKLOG) to.socket.destroy()
      else to.socket.write(frame(TEXT, text))
    }
    const bye = text => {
      if (text) say(person, text)
      socket.end(frame(CLOSE))
    }

    const take = unframer((kind, body) => {
      person.heard = Date.now()
      if (kind === PING) return socket.write(frame(PONG, body))
      if (kind === CLOSE) return bye()
      if (kind !== TEXT) return
      const now = Date.now()
      person.left = Math.min(BURST, person.left + (now - person.counted) / 1000 * RATE) - body.length
      person.counted = now
      if (person.left < 0) return bye()
      const text = body.toString()
      if (!person.room) return join(text)
      // "3|..." from number 2 becomes "2|..." for number 3. What it says is none of our business.
      const cut = text.indexOf('|')
      const to = person.room.get(Number(text.slice(0, cut)))
      if (cut > 0 && to && to !== person) say(to, `${person.number}|${text.slice(cut + 1)}`)
    }, () => socket.destroy())

    function join(text) {
      const code = /^join ([a-z0-9-]{1,64})$/.exec(text)?.[1]
      if (!code) return bye()
      const minute = Math.floor(Date.now() / 60_000)
      const who = `${minute} ${socket.remoteAddress}`
      for (const old of tries.keys()) if (!old.startsWith(`${minute} `)) tries.delete(old)
      tries.set(who, (tries.get(who) ?? 0) + 1)
      if (tries.get(who) > TRIES) return bye('slow')
      const room = rooms.get(code) ?? new Map()
      if (room.size >= PEOPLE) return bye('full')
      rooms.set(code, room)
      while (room.has(++person.number));
      person.room = room
      person.code = code
      say(person, `you ${person.number}`)
      for (const other of room.values()) {
        say(person, `+${other.number}`)
        say(other, `+${person.number}`)
      }
      room.set(person.number, person)
      log(`${room.size === 1 ? 'somebody is waiting' : `${room.size} together`} in a room`)
    }

    socket.on('data', take)
    socket.on('error', () => socket.destroy())
    socket.on('close', () => {
      people.delete(person)
      const { room, number, code } = person
      if (!room || !room.delete(number)) return
      for (const other of room.values()) say(other, `-${number}`)
      if (!room.size) rooms.delete(code)
      log('somebody left')
    })
  }

  // A laptop that is shut says nothing, not even goodbye.
  const heart = setInterval(() => {
    for (const { socket, heard } of people) {
      if (Date.now() - heard > SILENT) socket.destroy()
      else socket.write(frame(PING))
    }
  }, PING_EVERY)
  server.on('close', () => clearInterval(heart))
  return server
}

/** The addresses this laptop has on networks around it, the likeliest one first. */
function addresses() {
  const all = Object.entries(networkInterfaces())
    .flatMap(([name, list = []]) => list.filter(one => one.family === 'IPv4' && !one.internal).map(one => ({ name, address: one.address })))
  const likely = ({ name, address }) => (/^(en|eth|wlan|wi-?fi)/i.test(name) ? 0 : 2) + (/^(192\.168|10)\./.test(address) ? 0 : 1)
  return all.sort((a, b) => likely(a) - likely(b)).map(one => one.address)
}

function main(args) {
  const at = args.indexOf('--port')
  const port = at >= 0 ? Number(args[at + 1]) : PORT
  const here = args.includes('--here')
  const named = args.find((arg, i) => !arg.startsWith('--') && (at < 0 || i !== at + 1))
  const folder = dirname(fileURLToPath(import.meta.url))
  const file = named ? resolve(named) : [resolve(folder, 'UNLIT.html'), resolve(folder, '../dist/UNLIT.html')].find(existsSync)
  if (!file || !existsSync(file)) {
    console.error('Put this script next to UNLIT.html, or say where the game is: node host.mjs path/to/UNLIT.html')
    process.exit(1)
  }
  const server = host(file, line => console.log(`  ${line}`))
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? `Something else is using number ${port}. Try: node host.mjs --port ${port + 1}` : error.message)
    process.exit(1)
  })
  // Starting this script is what opens the door to the local network. --here keeps it shut, for trying things out.
  server.listen(port, here ? '127.0.0.1' : '0.0.0.0', () => {
    const [first = 'localhost', ...others] = here ? ['127.0.0.1'] : addresses()
    const tail = port === PORT ? '' : `:${port}`
    console.log(`
  UNLIT is open to this network.

  On both laptops, open this address in the browser:

      http://${first}:${port}

  Make a room code on one of them and type it on the other.

  To play from the game file on your own laptop instead, with your own save,
  type the address in front of the code:  ${first}${tail}/amber-otter-47
${others.length ? `\n  If that address does not answer, try: ${others.join(', ')}\n` : ''}
  Leave this window open while you play. Close it when you are done.
`)
  })
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2))
