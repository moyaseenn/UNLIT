/**
 * A room to play in: the first second of its echo is folded in exactly, and the
 * long end of the tail is carried by four delays that feed each other.
 *
 * Every trip through a delay loses what that much time in the room would lose,
 * and loses more of the bright part, so the tail goes on at the same slope for
 * as long as it likes at the price of a few filters.
 */
import type { Bank } from './bank'
import type { RoomName, Spec } from './forge'
import { rooms } from './forge/room'

export const roomSpec = (name: RoomName): Spec => ({ make: 'room', name })

/** Seconds. No two share a rhythm, so the ear cannot find one. */
const LINES = [0.2339, 0.2861, 0.3457, 0.4093] as const

export class Room {
  readonly name: RoomName
  readonly input: GainNode
  readonly output: GainNode
  private readonly nodes: AudioNode[]

  constructor(ctx: BaseAudioContext, bank: Bank, name: RoomName) {
    this.name = name
    const make = rooms[name]
    this.input = ctx.createGain()
    this.output = ctx.createGain()
    const drawn = ctx.createConvolver()
    drawn.normalize = false
    drawn.buffer = bank.get(roomSpec(name))
    this.input.connect(drawn).connect(this.output)

    // Four lines, each hearing itself and all the others: whatever goes in comes out everywhere, and nothing is lost but time.
    const feed = ctx.createGain()
    feed.gain.value = make.carry
    drawn.connect(feed)
    const all = ctx.createGain()
    all.gain.value = -2 / LINES.length
    const carried = ctx.createGain()
    carried.gain.value = 0.5
    carried.connect(this.output)
    this.nodes = [this.input, this.output, drawn, feed, all, carried]
    LINES.forEach((seconds, i) => {
      const line = ctx.createDelay(1)
      line.delayTime.value = seconds
      const fall = (share: number) => (-60 * seconds) / (make.lasts * share)
      const bright = ctx.createBiquadFilter()
      bright.type = 'highshelf'
      bright.frequency.value = 2600
      bright.gain.value = fall(make.bright) - fall(1)
      const deep = ctx.createBiquadFilter()
      deep.type = 'lowshelf'
      deep.frequency.value = 220
      deep.gain.value = fall(make.deep) - fall(1)
      const keep = ctx.createGain()
      keep.gain.value = 10 ** (fall(1) / 20)
      feed.connect(line)
      all.connect(line)
      line.connect(bright).connect(deep).connect(keep)
      keep.connect(line)
      keep.connect(all)
      // Half of them come out upside down, so what they share does not pile up.
      if (i % 2) {
        const turned = ctx.createGain()
        turned.gain.value = -1
        keep.connect(turned).connect(carried)
        this.nodes.push(turned)
      } else keep.connect(carried)
      this.nodes.push(line, bright, deep, keep)
    })
  }

  close(): void {
    for (const n of this.nodes) n.disconnect()
  }
}
