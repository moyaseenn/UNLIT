/**
 * Through a laptop on the same Wi-Fi: the backup for networks where browsers cannot
 * connect to each other, or where there is no internet at all.
 *
 * tools/host.mjs runs on one of the two laptops, serves the game file and passes
 * messages along between people who gave the same code. This is the page's end of it.
 *
 * What the two say to each other, all text:
 *   page -> host   join amber-otter-47       then   3|...  (to number 3)
 *   host -> page   you 2 / full / slow, +3 and -3 as people come and go,  3|...  (from number 3)
 */
import type { Carry, Ear, Line } from './line'

const RETRY = 2_000
const BUSY = 64 * 1024

/**
 * The host the page itself came from, when it came from one. The host serves the game
 * under this path and nothing else does, so a normal web server is not mistaken for one.
 */
export function hubOfThisPage(where: { protocol: string; host: string; pathname: string } | undefined = globalThis.location): string | undefined {
  return where?.protocol === 'http:' && where.pathname.startsWith('/meet/') ? where.host : undefined
}

export function byHub(address: string): Carry {
  return (code, caller) => {
    let socket: WebSocket | undefined
    let closed = false
    let refused = false
    let retry: ReturnType<typeof setTimeout> | undefined
    const ears = new Map<string, Ear>()

    const allGone = () => {
      for (const ear of ears.values()) ear.gone()
      ears.clear()
    }
    const lineTo = (who: string, over: WebSocket): Line => {
      const send = (text: string) => { if (over.readyState === WebSocket.OPEN) over.send(`${who}|${text}`) }
      return {
        send,
        // A WebSocket only knows "in order", so the fast path is: not while something is stuck.
        fast(text) { if (over.bufferedAmount < BUSY) send(text) },
        hangUp() {
          ears.get(who)?.gone()
          ears.delete(who)
        },
      }
    }

    const connect = () => {
      const over = socket = new WebSocket(`ws://${address}/meet/line`)
      over.onopen = () => over.send(`join ${code}`)
      over.onmessage = ({ data }: MessageEvent<unknown>) => {
        if (typeof data !== 'string') return
        const cut = data.indexOf('|')
        if (cut > 0) return ears.get(data.slice(0, cut))?.hear(data.slice(cut + 1))
        const who = data.slice(1)
        if (data.startsWith('you ')) {
          refused = false
          caller.ready()
        } else if (data === 'full' || data === 'slow') {
          refused = true
          if (data === 'full') caller.trouble('full')
        } else if (data[0] === '+') ears.set(who, caller.met(lineTo(who, over)))
        else if (data[0] === '-') {
          ears.get(who)?.gone()
          ears.delete(who)
        }
      }
      over.onclose = () => {
        allGone()
        if (closed) return
        if (!refused) caller.trouble('offline')
        retry = setTimeout(connect, refused ? RETRY * 5 : RETRY)
      }
    }
    connect()

    return {
      close() {
        closed = true
        clearTimeout(retry)
        socket?.close()
        allGone()
      },
    }
  }
}
