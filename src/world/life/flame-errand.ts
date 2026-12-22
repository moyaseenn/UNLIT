// What the page asks of the flame, and nothing else: the page (stage/flame.ts) writes it, the world (life/flame-glim.ts) reads it once for every picture and answers with `there`.
import type { Mood } from './flame'

/** Places are in CSS pixels, and the flame's place is the middle of its foot. */
export const errand = {
  /** it should be out of the lantern */ out: false,
  /** the world's answer: it is out and stands where the page said */ there: false, /** or it is in its lantern */ home: true,
  x: 0, y: 0, /** how high it stands when it's calm */ high: 60,
  mood: 'calm' as Mood, look: [0, 0] as [number, number], /** how far its mouth is open because it talks */ talk: 0,
  /** how many dots are free on its right before a letter begins */ room: 1e3, /** and over its foot, up to the letters it stands under */ head: 1e3,
  /** a spark of it runs along under the words, as along a fuse: this is where, null = none */ spark: null as { x: number; y: number } | null,
  /** the world's answer: everything of it that is drawn right now, with its hands and its tail, in CSS pixels: left, top, right, bottom. null while it is in the lantern */ box: null as [number, number, number, number] | null,
  /** it was put there and didn't move there */ put: false, /** somebody is in a hurry: everything this many times as fast */ speed: 1,
  /** a push it gets, added up until the world has given it: up is more than 0, down is less */ kick: 0,
}
