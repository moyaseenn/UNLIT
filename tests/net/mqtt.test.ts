import { describe, expect, it } from 'vitest'
import { packet, unpacker } from '../../src/net/mqtt'

describe('the small MQTT client', () => {
  it('writes lengths the way the standard says', () => {
    expect([...packet(0xc0, [])]).toEqual([0xc0, 0])
    for (const [length, head] of [[127, [127]], [128, [128, 1]], [16_383, [255, 127]], [16_384, [128, 128, 1]]] as const) {
      const out = packet(0x30, new Uint8Array(length))
      expect([...out.slice(1, 1 + head.length)]).toEqual(head)
      expect(out.length).toBe(1 + head.length + length)
    }
  })

  it('reads packets however the network cut them', () => {
    const bodies = [0, 1, 127, 128, 5000, 20_000].map(length => Uint8Array.from({ length }, (_, i) => i % 251))
    const stream = Uint8Array.from(bodies.flatMap((body, i) => [...packet(0x30 + i, body)]))
    for (const step of [1, 2, 3, 7, 1000, stream.length]) {
      const found: [number, number][] = []
      const take = unpacker((kind, body) => {
        expect(body).toEqual(bodies[found.length])
        found.push([kind, body.length])
      }, () => { throw new Error('broken') })
      for (let i = 0; i < stream.length; i += step) take(stream.slice(i, i + step))
      expect(found).toEqual(bodies.map((body, i) => [0x30 + i, body.length]))
    }
  })

  it('gives up on nonsense instead of collecting it', () => {
    let broken = 0
    const take = () => unpacker(() => { throw new Error('nothing to find') }, () => { broken++ })
    take()(Uint8Array.from([0x30, 255, 255, 255, 255, 1]))
    take()(packet(0x30, new Uint8Array(300_000)).slice(0, 10))
    expect(broken).toBe(2)
  })
})
