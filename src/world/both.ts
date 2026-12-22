/**
 * Two people in one picture, however far apart they are: she, wherever she stands, and whoever swings a lamp for her. The camera looks at the
 * middle between them and steps back until both fit, each with room for what hangs over them: the key, and the words with their tip.
 */
/** half of what the camera sees at one metre, from top to bottom: 35 degrees */
const SEE = Math.tan((17.5 * Math.PI) / 180)
/** over the upper one's head, under the lower one's feet and beside them both, metres */
const OVER = 3.3, UNDER = 1.4, BESIDE = 3
/** further back it never goes, or nobody would find them. From there on she stays in the picture, and the other one stands at its edge */
const FAR = 42

/** A number that goes where it's wanted without a jerk: it sets off softly, arrives softly and never swings past. fast: how quickly, 90 percent of the way take 3.9 / fast seconds */
export class Soft {
  v = 0; private d = 0
  constructor(private fast: number) {}
  at(v: number): void { this.v = v; this.d = 0 }
  to(goal: number, dt: number): void { const k = this.fast, f = Math.exp(-k * dt), x = this.v - goal, q = (this.d + k * x) * dt; this.v = goal + (x + q) * f; this.d = (this.d - k * q) * f }
}

export interface Both { /** metres to the side, from her */ side: number; /** metres up, from where it looks now */ up: number; /** metres further back */ back: number }

/**
 * far, high: how far away the other one stands, along the street and up. feet: how high she stands above the street, and lift: how far the camera has come
 * up with her. dist, aim: how far back it is when she's alone, and how high it looks. aspect: how much wider than high the picture is
 */
export function both(far: number, high: number, feet: number, lift: number, dist: number, aim: number, aspect: number): Both {
  const lo = Math.min(feet, feet + high) - UNDER, hi = Math.max(feet, feet + high) + OVER, apart = Math.max(0, Math.min(1, (Math.abs(high) - 2.5) / 3))
  const tall = (apart * (hi - lo)) / 0.62, wide = (Math.abs(far) + 2 * BESIDE) / (2 * SEE * aspect), all = Math.max(dist, Math.min(FAR, Math.max(tall, wide)))
  return {
    side: Math.sign(far) * Math.min(Math.abs(far) / 2, Math.max(0, SEE * aspect * all - BESIDE)),
    up: apart * ((lo + hi) / 2 - aim - lift) + (1 - apart) * SEE * (all - dist) * 0.7, // on one level the street stays low in the picture, and the sky gets the room
    back: all - dist,
  }
}
