/**
 * The town plan: what each lesson is in the world, who lives there and what
 * everyone says. The programs and their tries live in the deck; this is the
 * place, the people, the words, and the small game before each piece of writing.
 *
 * Every limit in the comments is hard and is checked by tools/words.
 */

import type { Check, Mode } from '../engine/types'
import type { Test } from './build'

export type IslandId = 'saltwick' | 'deepwick' | 'cogwick' | 'foxwick' | 'starwick' | 'dawnwick'

export interface OwnerLook {
  /** body shape */
  build: 'small' | 'tall' | 'round' | 'broad' | 'child' | 'old'
  head: 'headscarf' | 'cap' | 'curls' | 'bald' | 'bun' | 'hat' | 'braid' | 'hood' | 'turban' | 'short' | 'helmet' | 'goggles'
  extra?: 'beard' | 'moustache' | 'apron' | 'glasses' | 'shawl' | 'toolbelt' | 'cane' | 'cat' | 'bird' | 'book' | 'lamp' | 'bag'
}

/**
 * What a program works on, as something you can look at. It hangs over the
 * street instead of the lantern with that name, and it only ever moves because
 * a line of the program has run. `of` is the name in the code, `self.items`
 * looks inside an object. How they look: src/stage/views.ts.
 *
 * On an empty wall nobody knows what the player will call things, so in rows,
 * queues, piles and hooks `*` stands for every list the program makes itself,
 * and in `marks` for every name that says where in a list, like `i` in `line[i]`.
 */
export type Picture =
  /** every call as a small house that has its light on while it waits. `of`: only this function */
  | { as: 'calls'; of?: string }
  /** lists in lists: houses with houses in them */
  | { as: 'nest'; of: string }
  /**
   * a list as stones on a plank, each as high as its number. marks: names that hold a place. hand: a name that holds one of them.
   * flat: cards, not stones. ends: two names close in on a place (first and last, lo and hi), and what is out of the question goes dark.
   * `1..size` is a row of numbers that nobody made a list of
   */
  | { as: 'row'; of: string | string[]; marks?: string[]; hand?: string; flat?: boolean; ends?: true }
  | { as: 'queue'; of: string | string[]; flat?: boolean }
  | { as: 'pile'; of: string | string[] }
  /** things that each hold the next one, tied with a rope. Or a list in which every place says which one comes next: rings on a wall. marks: names that hold a place there */
  | { as: 'chain'; of: string | string[]; marks?: string[] }
  /** a list of lists, one hook for each */
  | { as: 'hooks'; of: string | string[] }
  /** `[jar, left, right]` or objects with two sides, hung up like a mobile. lit: a list of the ones that burn */
  | { as: 'tree'; of: string; lit?: string }
  /** a list read as a tree */
  | { as: 'heap'; of: string; marks?: string[] }
  /**
   * places and the ways between them. lit: a value for each place (dark while it is None, -1 or False).
   * seen: a list or set of places. next: the ones that wait. here: names of places, the first is where the program is.
   * way: a list of places in a row, or 'calls cave': what `cave` is in every call that waits, the thread on the floor.
   * dark: a value in `lit` that also means dark. slips: the map is a list of [from, to] or [from, to, cost]
   */
  | { as: 'map'; of: string; lit?: string; seen?: string; next?: string; here?: string | string[]; way?: string; dark?: string; slips?: boolean; at?: [number, number][] }
  /** a floor with walls. lit: places as (row, column), or a grid of numbers. here: the two names of the place you are at */
  | { as: 'grid'; of: string; lit?: string; here?: [string, string] }
  /** a list of lists of times, one row for each oven */
  | { as: 'bars'; of: string }

/**
 * The small game that opens a floor, before anything is written. It meets the
 * new idea with the hands first. Never the same kind twice running in a building.
 */
export type Opener =
  /**
   * You carry the flame through a program. It runs by itself and stops at most
   * three times, only where the new idea acts. The next real event judges you.
   */
  | {
      kind: 'carry'
      code: string
      stops: {
        /** the line Glim has just reached, 1-based, and which time it is there (1 = first) */
        line: number
        visit?: number
        /**
         * road: which line is next.  out: does the loop go round again or leave.
         * lantern: which name is read.  value: what this line makes or prints, and that is typed.
         */
        pick: 'road' | 'lantern' | 'value' | 'out'
      }[]
    }
  /** A gap and three planks. The program's output is on one of them. */
  | { kind: 'leap'; code: string; planks: [string, string, string]; right: 0 | 1 | 2; /** ≤14 words, why the right one is right */ why: string; /** ≤14 words each, why the other two aren't it, in their order */ but?: [string, string] }
  /**
   * The program is already running and its values are dials: {{6|1..9}},
   * {{0.5|0..1|0.1}} or {{"tea"|"tea","salt","rope"}}. Every turn runs it again.
   */
  | { kind: 'toy'; code: string; /** what it has to print, exactly */ goal: string; /** ≤10 words: "Make it say 18." */ ask: string }
  /**
   * The owner is sure of something that isn't true. You type the one night that proves it.
   */
  | {
      kind: 'argue'
      code: string
      /** what they swear, ≤12 words */
      claim: string
      /** the question with a gap in it: `last(« »)`, or `tide = « »` for a program that prints */
      night: string
      /** Python that is True as long as the claim holds. `got` is what came back, or what was printed */
      holds: string
      /** at least two things for the gap that prove them wrong */
      proofs: string[]
      /** ≤14 words, what the owner has to admit */
      why: string
    }
  /** A program with a hole in it. It goes wrong in front of you, and you send the flame to the line. Mending it is the floor's own job. */
  | {
      kind: 'point'
      code: string
      /** where the hole is, which isn't always the line the machine names */
      line: number
      /** what it should have said */
      want: string
      /** ≤10 words */
      ask: string
      /** ≤16 words, why it is that line */
      why: string
    }
  /**
   * Night 3 hangs its lanterns over empty bulbs. You say what the board should show, before anybody writes a program for it.
   * `hint` says for each line where it comes from, the first time it isn't right, and never the answer. `why` says it with tonight's numbers when it came out wrong twice. ≤14 words each.
   */
  | { kind: 'set'; /** ≤10 words */ ask: string; hint?: string[]; why?: string[] }
  /** Straight to the wire. Only for the very first floor of the game. */
  | { kind: 'none' }

/** A job written for this building. Where there is none, the deck's own problem is used. */
export interface Job {
  mode: Mode
  /** the first two are shown on the night board, the rest stay shuttered until they run */
  checks: Check[]
  /** code that is already there */
  starter?: string
  /**
   * The answer with about a third of it missing, for whoever has never written
   * this idea alone. Only the parts in « » can be typed: 'total = « »'
   */
  frame?: string
  /** whatever is typed is right, as long as it is something */
  any?: boolean
  /**
   * For a job with many right answers. The nights then have no `want`, and this
   * looks at what the program did (judge.ts has words for it). The words on the
   * sign belong to the player.
   */
  test?: Test
  /** at least one, and every one passes every check */
  answers: string[]
  /** programs people really write by mistake, and what slipped, ≤14 words each. Glim tells it to whoever makes the same mistake: "Your program …" */
  wrong?: { code: string; slip: string }[]
  /** the same for the gaps of the frame: what stands in each one ('' where it's right), and what slipped */
  fills?: [gaps: string[], slip: string][]
  files?: Record<string, string>
  list?: boolean
  recursive?: boolean
  method?: string
  form?: string
  memberRule?: string
  exercise?: string
}

/** How much of each skill a job needs, by the ids in content/skills: 1 for what it is about, less for older ones it leans on. */
export type Uses = Record<string, number>

export interface Step {
  /** the problem behind this step: a deck id like '65-loops/1' or '65-loops/b3', or a job of its own */
  task: string | Job
  /** the memory lives from this, and so does the promise that nothing is asked before it was taught */
  uses?: Uses
  /** the owner says what they want, in their own world. ≤12 words */
  ask: string
  /** the exact order on the slip, as plain as a recipe. ≤35 words, backticks for names and exact text */
  job: string
  /** For a job with many right answers, where nothing dark hangs under the board to fill in: how the sign could look, as a little sign beside the words. `{name}` is what hangs there tonight. One of the answers has to make exactly this. */
  like?: string
  /** what each given lantern is, ≤6 words each: { crates: 'weights on the hook' } */
  given?: Record<string, string>
  /** what the program works on, as something to look at */
  picture?: Picture
  queue?: Queue
  ride?: Ride
  drive?: Drive
  /** the owner, when it works. ≤10 words */
  done: string
}

export interface Floor extends Step {
  opener: Opener
  /** the same for the program in the small game */
  openPicture?: Picture
  /** the older idea that looks as if it would do. Third floors have one, and nobody mentions it */
  trap?: string
  /** Glim, the machine: first line with the opener, second when it is over. ≤14 words each */
  tell: [string] | [string, string]
  /**
   * What the last lamplighter left pinned to the wires. A finished scrap of
   * program that shows the new piece, and three notes that climb: where to look,
   * the idea, the shape with ___ holes. ≤20 words each. Never the answer.
   */
  scrap: { code: string; notes: [string, string, string] }
  /** ≤60 words, only shown when the player asks for more */
  deep: string
  /** Git only: the small game plays in the folder of this exercise instead of the floor's own */
  folder?: string
}

/** A visitor days later, at another door, with a job that needs this idea and doesn't say so. */
export interface Return extends Step {
  /** who turns up, ≤4 words: 'A ferry clerk' */
  who: string
}

/**
 * How a house is played, so no two evenings feel alike.
 * climb: the answer becomes the stairs.  mend: its program is broken in three places.
 * argue: the owner is sure of something false, and you type the night that proves it.
 * market: strangers queue up with their own values, and each gets what your program says.
 * ride: a name's value is the height of the hook you stand on.
 * chase: your program drives something while things come at it, one after another.
 * cook: somebody does your steps to the letter.  duet: one writes it, the other one calls it.
 */
export type Shape = 'climb' | 'mend' | 'argue' | 'market' | 'ride' | 'chase' | 'cook' | 'duet'

/** Market and chase: who comes by, one for every night of the job. */
export interface Queue {
  /** ≤4 words each: 'a diver, still dripping' */
  who: string[]
  /** what the first one says who gets the wrong thing. ≤9 words */
  grumble: string
}

/** Ride: these names are hooks on ropes, and their value is how high they hang. */
export interface Ride {
  /** one or two names. Heights go from -3, under the water, to 12, the roof */
  hooks: string[]
  /** where they hang when the program is done, one for every night of the job */
  ends: Record<string, number>[]
  /** a cut through the harbor hangs under the sign and shows all of it (world/harbor.ts): what every name is worth when the program is done, one for every night */
  cut?: { crates: number; pile: number; hook: number }[]
}

/** Chase: what every word your program says makes the thing do that you stand on. */
export type Drive = Record<string, 'up' | 'half' | 'down' | 'left' | 'right' | 'wait'>

/** Something that really happened, told by the light the player has just made. Never asked about afterwards. */
export interface Moment {
  /** the step it belongs to. Without the history the job would make no sense */
  at: 'floor0' | 'floor1' | 'floor2' | 'beacon' | 'return0' | 'return1' | 'return2'
  /** ≤25 words: who was stuck on this, where, when */
  told: string
  /** what stays behind in the town, ≤5 words */
  thing: string
  /** two sources, opened */
  from: [string, string]
}

export interface Place {
  /** the house in content/skills, '65-loops' */
  id: string
  /** climb when not said */
  shape?: Shape
  /** ≤3 words */
  name: string
  /** what sort of building it is, for the people who cut it out of paper */
  kind: string
  /** two or three things that make this front unlike any other */
  features: string[]
  /** what moves, glows or sounds once it is lit */
  alive: string
  /** what it adds to the street once lit */
  gift?: 'bounce' | 'lift' | 'line' | 'rope' | 'swing' | 'tram' | 'fan' | 'music' | 'fountain' | 'telescope'
  owner: { name: string; look: OwnerLook; /** one habit you could imitate */ habit: string }
  /** what you can do after this, ≤8 words, starts with a verb */
  idea: string
  /** the word it adds to your own lamp's program, ≤2 lines of real code with one comment-free idea */
  pays?: { code: string; says: string }
  /** the piece this house gives to the machine of its street: a few lines the player has understood here */
  part?: { code: string; /** ≤14 words */ says: string }
  /** one short word that a boat far out on the water blinks back in Morse once the last program is right (world/fleet.ts). The owner reads it out in `lit` */
  far?: string
  /** N.'s own way of lighting the beacon, shown next to yours once it's lit. `line` is where it differs */
  another?: { code: string; line: number; /** ≤16 words */ says: string }
  moment?: Moment
  /** first words when you come near. ≤12 words */
  arrive: string
  /** when the beacon comes on. ≤10 words */
  lit: string
  floors: [Floor, Floor, Floor]
  /** alone on the roof */
  beacon: Step
  returns: [Return, Return, Return]
}

export interface Eye {
  /** the building whose idea this eye is about */
  lesson: string
  /** the program on the wings. It calls dark(n) for every ledge that goes out; ledges are 0 to 6 */
  read: string
  hit:
    /** it claims something false; one of the values shows it */
    | { kind: 'throw'; code: string; /** ≤10 words: "I say the lowest number." */ claim: string; truth: string; values: [string, string, string] }
    /** one line is wrong; the player rewrites that line */
    | { kind: 'mend'; code: string; line: number; right: string; /** ≤16 words: what it should do */ should: string }
}

export interface GreatMoth {
  /** 'The Miscount' */
  name: string
  /** ≤5 words under the name */
  epithet: string
  /** ≤12 words when the bell rings */
  hello: string
  /** ≤12 words when it goes out */
  bye: string
  /** wing pattern the artists cut */
  pattern: string
  /** three to five, hardest last */
  eyes: Eye[]
}

export interface District {
  island: IslandId
  index: number
  name: string
  places: Place[]
  moth: GreatMoth
}
