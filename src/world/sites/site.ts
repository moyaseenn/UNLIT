// A building site: the place at the end of a street whose big thing waits for a whole program. What it is made of, how it moves, and what the game may ask of it.
// Every site is one file beside this one (docs/research/real/builds.md says how to make one). The game around it is src/game/site.ts, the wishes are in src/content/builds.
import { Mesh, type Group } from 'three'
import type { Turn } from '../../content/build'
import type { Json } from '../../engine/types'
import type { OwnerLook } from '../../content/town'
import type { SetPiece } from '../island'
import type { Kit } from '../kit'
import { Make } from '../make'
import { Pen, Sink, wedges, type V3 } from '../pen'
import type { Folk } from '../people'
import type { Frame, Lens } from '../shot'
import type { Lot } from '../strip'
import type { World } from '../world'

/** What a thing needs from the game while a program runs: time that goes faster when somebody is in a hurry, and a place for its words */
export interface Act { rest(seconds: number): Promise<void>; say(line: string): void; /** somebody is in a hurry, or only wants to see how it ends: nothing waits for the thing before it */ readonly quick?: boolean }

/** A box round a place in the world: so far to both sides, up and down, in metres. price: words may lie on it when every other place is worse, and so much worse. Without one they never do */
export type Kept = [at: V3, side: number, up: number, low: number, price?: number]

/** What moves on a site. It belongs to the place and is asked once a picture. Everything in the place's own metres: x along the street, y up, z to the reader */
export interface Thing {
  readonly mesh: Group
  /** how many pieces of its program are right already, and 5 for all of it. The game keeps it up to date. (The light of the place is something else: whoever works here gets a lamp first) */
  done?: number
  /** the camera for the coding screen, in the part of the picture the sign leaves free */
  lens(f: Frame): Lens
  /** where the player stands while they write, along the street, and where the owner stands */
  readonly you: number
  readonly owner: V3
  /** the lanterns of this night hang: let the thing be how they say. now: at once, without the way there */
  night(values: Record<string, Json>, now?: boolean): void
  /** a program begins: whatever still moves comes to rest first */
  begin(o: Act): Promise<void>
  /** the program has printed this line, the n-th from 0: the thing does it now, and comes back when it's done */
  line(text: string, n: number, o: Act): Promise<void>
  /** somebody says this to it while its program listens */
  asked?(reply: string, o: Act): Promise<void>
  /** nothing more comes */
  end(o: Act): Promise<void>
  /** what it did stands there afterwards, so it stands there again as soon as the other nights are over: stairs, and not words */
  readonly stays?: boolean
  /** something of it stands across the pavement right now, a door that opened: how near to the reader somebody has to walk here to get round it, in the place's own metres. 0: nothing is in the way */
  aside?(x: number): number
  /** its words hang beside it in the picture now, or they are gone */
  speaks?(up: boolean): void
  /** where its words come out, in the world, and whose balloon they stand in */
  mouth(): V3
  readonly voice: 'owner' | 'moth' | 'glim' | 'none'
  /** the round of its face, when it has one that sticks out: its words hang on the side it looks to, and their tongue comes from there and never over its eyes */
  face?(): { at: V3; r: number }
  /** its mouth is low and its face is above it: its words hang under its chin, only so many lines at once, or their tongue would run across the whole face */
  readonly low?: number
  /** so many lines of what it says lie on its paper at once. Five when nobody says so, fewer where there's only a little room beside its head */
  readonly atOnce?: number
  /** what no words may cover while it's worth looking at */
  keep(): Kept[]
  /** where its own light is: that's where the flame jumps when all of it is done */
  readonly top: V3
  /** what can be done with it in the street once it runs: the value it turns, what the key says, and where to stand for it */
  readonly plays?: { name: string; label: string; x: number; /** where the key hangs, when it isn't over that spot */ key?: V3 }[]
  /** the owner is somebody of flesh and blood: what they do with themselves this picture */
  keeper(o: Folk, at: { near: boolean; writing: boolean; level: number }): void
  update(dt: number, at: { camera: World['camera']; clock: number; level: number; writing: boolean }): void
  dispose(): void
}
/** All of it one after the other, for an evening that is only shown and for the street */
export async function perform(t: Thing, turns: readonly Turn[], o: Act): Promise<void> {
  let n = 0; await t.begin(o); for (const q of turns) if (typeof q === 'string') await t.line(q, n++, o); else await t.asked?.(q.typed, o); await t.end(o)
}
export interface SiteDef {
  who: OwnerLook
  /** what stands still. The same rules as for a house (world/front.ts) */
  draw(k: Kit): void
  ledges?: SetPiece['ledges']
  /** what moves. Drawing it takes a while, so it may give the picture back between two pieces (yield): the street goes on while a site far ahead goes up */
  make(w: World, l: Lot, i: number): Thing | Generator<void, Thing>
}

/** A painted piece that moves: drawn once round its own zero, then it goes wherever its mesh goes. The town's light and its lamps fall on it like on everything else. */
export function piece(w: World, i: number, seed: number, draw: (m: Make) => void): Mesh {
  const p = pen(i); draw(new Make(p, seed)); const m = new Mesh(wedges(p.paint!, 1)[0]!, w.paint!.solid); m.frustumCulled = false; return m
}
const pen = (i: number): Pen => { const p = new Pen(new Sink()); p.paint = new Sink(true); p.repaint = true; p.free(0, 0, 0); p.zone = i; return p }
/** Many small things of one kind that come and go one by one: drawn into one mesh in their order, and only the first n of them are shown. */
export function heap(w: World, i: number, n: number, draw: (m: Make, k: number) => void): { mesh: Mesh; show(n: number): void } {
  const p = pen(i), m = new Make(p, 5), ends = [0], k = p.paint!
  for (let q = 0; q < n; q++) { draw(m, q); ends.push(k.i.length) }
  wedges(k, 1) // it works out how fat every outline may be. The faces stay in their own order, so each one is turned here the way its corners look
  for (let f = 0; f < k.i.length; f += 3) { const [a, b, c] = [k.i[f]!, k.i[f + 1]!, k.i[f + 2]!], at = (v: number, d: number) => k.p[v * 3 + d]!, u = [0, 1, 2].map(d => at(b, d) - at(a, d)), v = [0, 1, 2].map(d => at(c, d) - at(a, d)), x = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!]; if (x.reduce((s, y, d) => s + y * (k.n[a * 4 + d]! + k.n[b * 4 + d]! + k.n[c * 4 + d]!), 0) < 0) { k.i[f + 1] = c; k.i[f + 2] = b } }
  const mesh = new Mesh(k.build(), w.paint!.solid); mesh.frustumCulled = false; const show = (q: number): void => { mesh.geometry.setDrawRange(0, ends[Math.max(0, Math.min(n, q))]!); mesh.visible = q > 0 }; show(0); return { mesh, show }
}
