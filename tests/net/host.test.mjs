import { randomBytes } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { frame, mayConnect, unframer } from '../../tools/host.mjs'

/** What a browser would put on the wire. */
function fromBrowser(kind, text, { last = true, masked = true } = {}) {
  const body = Buffer.from(text)
  const mask = randomBytes(4)
  const length = body.length < 126 ? [body.length] : body.length < 65536 ? [126, body.length >> 8, body.length & 255] : [127, 0, 0, 0, 0, body.length >>> 24, (body.length >> 16) & 255, (body.length >> 8) & 255, body.length & 255]
  if (!masked) return Buffer.concat([Buffer.from([(last ? 128 : 0) | kind, ...length]), body])
  return Buffer.concat([Buffer.from([(last ? 128 : 0) | kind, 128 | length[0], ...length.slice(1)]), mask, body.map((byte, i) => byte ^ mask[i & 3])])
}

describe('the host script', () => {
  it('reads what browsers send, however it is cut', () => {
    const texts = ['', 'a', 'é'.repeat(100), 'x'.repeat(126), 'y'.repeat(70_000)]
    const stream = Buffer.concat([...texts.map(text => fromBrowser(1, text)), fromBrowser(1, 'in ', { last: false }), fromBrowser(9, 'ping'), fromBrowser(0, 'two', { last: true })])
    for (const step of [1, 3, 1000, stream.length]) {
      const got = []
      const take = unframer((kind, body) => got.push(`${kind}:${body}`), () => got.push('broken'))
      for (let i = 0; i < stream.length; i += step) take(stream.subarray(i, i + step))
      expect(got).toEqual([...texts.map(text => `1:${text}`), '9:ping', '1:in two'])
    }
  })

  it('hangs up on what no browser sends', () => {
    const bad = {
      unmasked: fromBrowser(1, 'hi', { masked: false }),
      binary: fromBrowser(2, 'hi'),
      'an end without a beginning': fromBrowser(0, 'hi'),
      'a ping that is too long': fromBrowser(9, 'x'.repeat(126)),
      'four gigabytes': Buffer.from([0x81, 0xff, 0, 0, 0, 1, 0, 0, 0, 0]),
      'reserved bits': Buffer.from([0xf1, 0x80, 0, 0, 0, 0]),
      'a message that never ends': Buffer.concat([fromBrowser(1, '', { last: false }), ...Array(1_000).fill(fromBrowser(0, '', { last: false }))]),
    }
    for (const [what, bytes] of Object.entries(bad)) {
      let broken = 0
      unframer(() => { throw new Error(what) }, () => broken++)(bytes)
      expect(broken, what).toBe(1)
    }
  })

  it('writes frames of every size', () => {
    expect([...frame(1, 'hi')]).toEqual([0x81, 2, 104, 105])
    expect([...frame(1, 'x'.repeat(300)).subarray(0, 4)]).toEqual([0x81, 126, 1, 44])
    expect([...frame(1, 'x'.repeat(70_000)).subarray(0, 10)]).toEqual([0x81, 127, 0, 0, 0, 0, 0, 1, 17, 112])
  })

  it('talks to the game and to no other website', () => {
    const at = '192.168.1.23:4180'
    for (const yes of ['null', 'file://', `http://${at}`, undefined]) expect(mayConnect(yes, at), yes).toBe(true)
    for (const no of ['https://example.com', 'http://192.168.1.24:4180', 'http://evil.com:4180']) expect(mayConnect(no, at), no).toBe(false)
    // A website that gives itself this laptop's number.
    expect(mayConnect('http://evil.com:4180', 'evil.com:4180')).toBe(false)
    expect(mayConnect('null', undefined)).toBe(false)
  })
})
