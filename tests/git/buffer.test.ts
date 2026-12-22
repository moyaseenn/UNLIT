/**
 * The stand-in for Node's Buffer, next to the real one. isomorphic-git runs on
 * the real one in these tests, because Node has it, and on the stand-in in a
 * browser. tests/git/browsers.mjs checks the same work there.
 */
import { expect, it } from 'vitest'
import { Bytes } from '../../src/engine/git/buffer'

type Any = Bytes & Buffer
const both = [Bytes, Buffer] as unknown as (typeof Bytes & typeof Buffer)[]
/** Runs the same lines on each of the two and compares what comes out. */
function same(work: (kind: typeof Bytes & typeof Buffer) => unknown): void {
  const [mine, real] = both.map(kind => {
    const out = work(kind)
    return out instanceof Uint8Array ? [...out] : out
  })
  expect(mine).toEqual(real)
}

const TEXTS = ['', 'fare', 'Fare 4. Stop Hill.\n', 'é ü 灯 🔦', 'a\0b']

it('turns text into bytes and back', () => {
  for (const text of TEXTS) {
    same(kind => kind.from(text) as Uint8Array)
    same(kind => (kind.from(text) as Any).toString('utf8'))
    same(kind => (kind.from(text) as Any).toString('hex'))
    same(kind => (kind.from(text) as Any).toString('base64'))
    same(kind => (kind.from(text) as Any).toString('utf8', 1, 3))
  }
  same(kind => kind.from('323378ec25584a01', 'hex') as Uint8Array)
  same(kind => kind.from('RmFyZSA0Lg==', 'base64') as Uint8Array)
})

it('copies lists and shares an ArrayBuffer, as Node does', () => {
  for (const kind of both) {
    const list = new Uint8Array([1, 2, 3])
    const copy = kind.from(list) as Uint8Array
    list[0] = 9
    expect(copy[0]).toBe(1)
    const shared = kind.from(list.buffer, 1, 2) as Uint8Array
    list[1] = 8
    expect([...shared]).toEqual([8, 3])
  }
})

it('slices without copying', () => {
  for (const kind of both) {
    const whole = kind.from('lantern') as Any
    whole.slice(0, 1)[0] = 76
    expect(whole.toString('utf8')).toBe('Lantern')
  }
})

it('joins, copies and writes', () => {
  same(kind => kind.concat([kind.from('fare'), kind.from('.py')] as never) as Uint8Array)
  same(kind => kind.concat([kind.from('fare'), kind.from('.py')] as never, 9) as Uint8Array)
  same(kind => {
    const target = kind.alloc(6) as Any
    const count = (kind.from('station') as Any).copy(target, 2, 1, 4)
    return [count, ...target]
  })
  same(kind => {
    const target = kind.alloc(12) as Any
    const count = [target.write('323378ec', 0, 4, 'hex'), target.write('fare', 4, 4, 'utf8'), target.write('station', 9, 7, 'utf8')]
    return [...count, ...target]
  })
})

it('reads and writes numbers', () => {
  same(kind => {
    const at = kind.alloc(8) as Any
    const ends = [at.writeUInt8(200, 0), at.writeUInt16BE(51966, 1), at.writeUInt32BE(3405691582, 3)]
    return [...ends, at.readUInt8(0), at.readUInt16BE(1), at.readUInt32BE(3), ...at]
  })
})

it('knows its own kind', () => {
  expect(Bytes.isBuffer(Bytes.alloc(1))).toBe(true)
  expect(Bytes.isBuffer(new Uint8Array(1))).toBe(false)
})
