/**
 * Which corners are one and the same corner? Every different row of whole numbers gets a number of its own, in
 * the order they come. A house asks this a hundred thousand times. With text as the key ("12,40,-7") that alone
 * took a third of the time a house needs.
 */
export class Weld {
  /** write the numbers in here, then ask `find` */
  readonly row: Int32Array
  /** how many different rows there are so far */
  count = 0
  private slot: Int32Array; private when: Int32Array; private rows: Int32Array; private now = 1
  /** room: a power of two. It grows by itself */
  constructor(private readonly wide: number, room = 1024) { this.row = new Int32Array(wide); this.slot = new Int32Array(room); this.when = new Int32Array(room); this.rows = new Int32Array((room >> 1) * wide) }
  /** begins anew, without wiping anything */
  clear(): this { this.now++; this.count = 0; return this }
  /** The number of the row that stands in `row`. It was a new one if that's `count - 1` and `count` has just grown. */
  find(): number {
    const { row, wide, slot, when, rows, now } = this, mask = slot.length - 1; let s = this.spot(row, 0) & mask
    for (; when[s] === now; s = (s + 1) & mask) { const i = slot[s]!, at = i * wide; let k = 0; while (k < wide && rows[at + k] === row[k]) k++; if (k === wide) return i }
    const i = this.count++; slot[s] = i; when[s] = now; rows.set(row, i * wide); if (this.count * 2 >= slot.length) this.grow(); return i
  }
  private spot(from: Int32Array, at: number): number { let h = 0x811c9dc5 | 0; for (let k = 0; k < this.wide; k++) h = Math.imul(h ^ from[at + k]!, 0x01000193) ^ (h >>> 15); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return h ^ (h >>> 15) }
  private grow(): void {
    const room = this.slot.length * 2, mask = room - 1, rows = new Int32Array((room >> 1) * this.wide), slot = new Int32Array(room), when = new Int32Array(room); rows.set(this.rows)
    for (let i = 0; i < this.count; i++) { let s = this.spot(rows, i * this.wide) & mask; while (when[s] === this.now) s = (s + 1) & mask; slot[s] = i; when[s] = this.now }
    this.rows = rows; this.slot = slot; this.when = when
  }
}
/** for every corner the number of its place: corners closer than 1 / fine metres are one */
export function places(p: readonly (readonly [number, number, number])[], fine: number, weld: Weld): number[] {
  weld.clear(); const { row } = weld; return p.map(q => { row[0] = Math.round(q[0] * fine); row[1] = Math.round(q[1] * fine); row[2] = Math.round(q[2] * fine); return weld.find() })
}
