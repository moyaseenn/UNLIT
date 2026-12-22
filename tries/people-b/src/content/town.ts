/**
 * The town plan: what each lesson is in the world, who lives there and what
 * everyone says. The programs and their tries live in the deck; this is the
 * place, the people, the words, and the small game before each piece of writing.
 *
 * Every limit in the comments is hard and is checked by tools/words.
 */

import type { Check, Mode } from '../engine/types'

export type IslandId = 'saltwick' | 'deepwick' | 'cogwick' | 'foxwick' | 'starwick' | 'dawnwick'

export interface OwnerLook {
  /** body shape */
  build: 'small' | 'tall' | 'round' | 'broad' | 'child' | 'old'
  head: 'headscarf' | 'cap' | 'curls' | 'bald' | 'bun' | 'hat' | 'braid' | 'hood' | 'turban' | 'short' | 'helmet' | 'goggles'
  extra?: 'beard' | 'moustache' | 'apron' | 'glasses' | 'shawl' | 'toolbelt' | 'cane' | 'cat' | 'bird' | 'book' | 'lamp' | 'bag'
  /** somebody who was drawn by hand from head to toe: the name of their page in src/world/drawn/cast */
  portrait?: 'nura' | 'tomasz' | 'marisol' | 'bo' | 'dov' | 'wen'
}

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
         * road: which line is next.  lantern: which name is read.
         * value: what this line makes or prints.  out: does the loop go round again or leave.
         */
        pick: 'road' | 'lantern' | 'value' | 'out'
        /** for 'value': two wrong answers a person would really give */
        wrong?: [string, string]
      }[]
    }
  /** A gap and three planks. The program's output is on one of them. */
  | { kind: 'leap'; code: string; planks: [string, string, string]; right: 0 | 1 | 2; /** ≤14 words, why the right one is right */ why: string }
  /**
   * The program is already running and its values are dials: {{6|1..9}},
   * {{0.5|0..1|0.1}} or {{"tea"|"tea","salt","rope"}}. Every turn runs it again.
   */
  | { kind: 'toy'; code: string; /** what it has to print, exactly */ goal: string; /** ≤10 words: "Make it say 18." */ ask: string }
  /** Night 3 hangs its lanterns over empty bulbs. You say what the board should show. */
  | { kind: 'set'; /** ≤10 words */ ask: string }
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
   * The very first jobs: a line where only the parts in « » can be typed.
   * 'print("«     »")'
   */
  frame?: string
  /** whatever is typed is right, as long as it is something */
  any?: boolean
  /** at least one, and every one passes every check */
  answers: string[]
  /** programs people really write by mistake, and what slipped, ≤14 words each */
  wrong?: { code: string; slip: string }[]
  files?: Record<string, string>
  list?: boolean
  recursive?: boolean
  method?: string
  form?: string
  memberRule?: string
  exercise?: string
}

export interface Step {
  /** the problem behind this step: a deck id like '65-loops/1' or '65-loops/b3', or a job of its own */
  task: string | Job
  /** the owner says what they want, in their own world. ≤12 words */
  ask: string
  /** the exact order on the slip, as plain as a recipe. ≤35 words, backticks for names and exact text */
  job: string
  /** what each given lantern is, ≤6 words each: { crates: 'weights on the hook' } */
  given?: Record<string, string>
  /** the owner, when it works. ≤10 words */
  done: string
}

export interface Floor extends Step {
  opener: Opener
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
}

/** A visitor days later, at another door, with a job that needs this idea and doesn't say so. */
export interface Return extends Step {
  /** who turns up, ≤4 words: 'A ferry clerk' */
  who: string
}

export interface Place {
  /** lesson id in the deck, '65-loops' */
  id: string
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
