/** The two habits of src/net/connection.ts, against a pretend browser that can be told to get the order wrong. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { connections } from '../../src/net/connection'

class Channel extends EventTarget {
  constructor(readonly label: string, readonly options?: RTCDataChannelInit) { super() }
}

class Browser extends EventTarget {
  signalingState = 'stable'
  connectionState = 'new'
  remoteDescription: { type: string } | null = null
  constructor(readonly config?: RTCConfiguration) { super() }
  createDataChannel(label: string, options?: RTCDataChannelInit) { return new Channel(label, options) }
  /** what the page is told when an answer has been taken in */
  answered() {
    this.remoteDescription = { type: 'answer' }
    this.signalingState = 'stable'
    this.dispatchEvent(new Event('signalingstatechange'))
  }
}

const real = globalThis.RTCPeerConnection
let slow: ReturnType<typeof vi.fn<() => void>>
let connection: Browser

beforeEach(() => {
  vi.useFakeTimers()
  globalThis.RTCPeerConnection = Browser as unknown as typeof RTCPeerConnection
  slow = vi.fn<() => void>()
  connection = new (connections(slow))({ iceServers: [] }) as unknown as Browser
  connection.signalingState = 'have-local-offer'
  connection.dispatchEvent(new Event('signalingstatechange'))
})
afterEach(() => {
  vi.useRealTimers()
  globalThis.RTCPeerConnection = real
})

describe('a channel that opens', () => {
  it('is news at once when the answer is there', () => {
    const channel = connection.createDataChannel('data', { ordered: true })
    const opened = vi.fn()
    channel.addEventListener('open', opened)
    connection.answered()
    expect(opened).not.toHaveBeenCalled()
    channel.dispatchEvent(new Event('open'))
    expect(opened).toHaveBeenCalledTimes(1)
    expect(channel.options).toEqual({ ordered: true })
  })

  it('before the page can see the answer is news once it can, and only once', () => {
    const channel = connection.createDataChannel('data')
    const seen: unknown[] = []
    channel.addEventListener('open', () => seen.push(connection.remoteDescription))
    channel.dispatchEvent(new Event('open'))
    // Some other change that has nothing to do with the answer.
    connection.dispatchEvent(new Event('signalingstatechange'))
    expect(seen).toEqual([])
    connection.answered()
    connection.dispatchEvent(new Event('signalingstatechange'))
    expect(seen).toEqual([{ type: 'answer' }])
  })
})

describe('a connection that does not come', () => {
  it('is said ten seconds after the answer', () => {
    vi.advanceTimersByTime(60_000)
    expect(slow).not.toHaveBeenCalled()
    connection.answered()
    connection.connectionState = 'connecting'
    vi.advanceTimersByTime(9_900)
    expect(slow).not.toHaveBeenCalled()
    vi.advanceTimersByTime(200)
    expect(slow).toHaveBeenCalledTimes(1)
  })

  it('is not said of one that works, or that worked and is over', () => {
    for (const state of ['connected', 'disconnected', 'closed']) {
      connection.answered()
      connection.connectionState = state
      vi.advanceTimersByTime(20_000)
    }
    expect(slow).not.toHaveBeenCalled()
  })
})
