// The painted sheets of everything that lives, one picture each: the upper half is colour, the lower half is black ink that is painted on.
// A sheet comes when it's there, nobody waits for it. Until then the animal is one calm colour.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, UnsignedByteType } from 'three'
import { assetBytes, forgetAsset } from '../../platform/assets'
import type { V2 } from './flesh'
import { unfold, type Picture } from './unfold'
import Beside from './unfold.worker?worker&inline'
import type { Answer, Ask } from './unfold.worker'

/** A part's place on a sheet: left and top in dots, the corner of the side view that lies there (left, upper), dots to the metre, how much of the view there is room for */
export interface Place { at: V2; from: V2; k: number; size: V2 }
export const onSheet = (p: Place, x: number, y: number): V2 => [p.at[0] + (x - p.from[0]) * p.k, p.at[1] + (p.from[1] - y) * p.k]

type Calm = [number, number, number]
const blank = (c: Calm): Picture => ({ data: new Uint8Array([...c, 0]), width: 1, height: 1 })
function texture(calm: Calm): DataTexture {
  const t = new DataTexture(null, 1, 1, RGBAFormat, UnsignedByteType); t.image = blank(calm); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true
  t.onUpdate = () => { const { width, height } = t.image as Picture; if (width > 1) t.image = { data: null, width, height } } // the graphics card has it now, nobody needs it twice
  return t
}
const swap = (t: DataTexture, p: Picture): void => { t.dispose(); t.image = p; t.needsUpdate = true }

const here = new Map<string, DataTexture>()
/** public/assets/paint/<name>.webp as a texture: colour, and ink in the fourth channel. It stays. calm: the colour until the picture is there */
export function sheetOf(name: string, calm: Calm = [150, 140, 132]): DataTexture {
  const old = here.get(name); if (old) return old
  const t = texture(calm); here.set(name, t); void open(name, 1).then(p => { swap(t, p) }, e => { console.warn(`no paint for the ${name}:`, e) }); return t
}

/** A sheet that people of the town wear. It's only there while one of them is near, and only as fine as we see it: all sheets of a town at once would fill up a laptop. */
export class Sheet {
  private static all = new Map<string, Sheet>()
  static of(name: string, calm: Calm): Sheet { let s = Sheet.all.get(name); if (!s) Sheet.all.set(name, (s = new Sheet(name, calm))); return s }
  readonly texture: DataTexture
  /** 0 nothing there yet, .5 half as fine as it was painted, 1 all of it */
  fine: 0 | 0.5 | 1 = 0
  private asks = new Map<object, number>(); private failed = false
  private constructor(private name: string, private calm: Calm) { this.texture = texture(calm) }
  /** Somebody who wears it says how many dots of the screen a metre has where they stand. 0: they don't need it any more */
  ask(who: object, dots: number): void { if (dots > 0) this.asks.set(who, dots); else if (!this.asks.delete(who)) return; this.tidy() }
  /** how many dots the closest one needs */
  private get most(): number { let m = 0; for (const n of this.asks.values()) m = Math.max(m, n); return m }
  /** Twice as many dots as the screen shows is plenty: the graphics card would take the smaller picture anyway. */
  private get right(): 0 | 0.5 | 1 { const m = this.most; return m === 0 ? 0 : m > (this.fine === 1 ? 165 : 205) ? 1 : 0.5 }
  private tidy(): void {
    const want = this.right; if (want === this.fine) { Sheet.line.delete(this); return }
    if (want === 0) { Sheet.line.delete(this); this.fine = 0; swap(this.texture, blank(this.calm)) } else if (!this.failed) { Sheet.line.add(this); void Sheet.next() }
  }
  // they are opened two at a time, whoever is closest first, so opening them never takes much room
  private static line = new Set<Sheet>(); private static busy = 0
  private static async next(): Promise<void> {
    if (Sheet.busy >= 2 || !Sheet.line.size) return
    const s = [...Sheet.line].reduce((a, b) => (b.most > a.most ? b : a)), want = s.right; Sheet.line.delete(s); Sheet.busy++
    try { const p = await open(s.name, want || 1); if (s.most > 0 && want) { s.fine = want; swap(s.texture, p) } } catch (e) { s.failed = true; console.warn(`no paint for ${s.name}:`, e) }
    Sheet.busy--; if (s.most > 0) s.tidy(); void Sheet.next()
  }
}

/** Whoever gets the sheets ready beside the game. null: this browser can't do that, then the game does it itself */
let beside: Worker | null | undefined
const waits = new Map<number, (a: Answer | null) => void>(); let asked = 0
function helper(): Worker | null {
  if (beside === undefined) try {
    beside = new Beside(); beside.onmessage = (e: MessageEvent<Answer>) => { waits.get(e.data.id)?.(e.data); waits.delete(e.data.id) }
    beside.onerror = () => { beside = null; for (const done of waits.values()) done(null); waits.clear() }
  } catch { beside = null }
  return beside
}
async function open(name: string, fine: number): Promise<Picture> {
  const file = `paint/${name}.webp`, bytes = await assetBytes(file), who = helper(); forgetAsset(file)
  if (who) { const a = await new Promise<Answer | null>(done => { waits.set(++asked, done); who.postMessage({ id: asked, bytes, fine } satisfies Ask) }); if (a && 'data' in a) return a }
  return unfold(bytes, fine, document.createElement('canvas'))
}
