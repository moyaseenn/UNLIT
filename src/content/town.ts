/**
 * The town plan: what each lesson is in the world, who lives there and what
 * everyone says. The programs and their checks live in the deck; this is the
 * place, the people and the words around them.
 */

export type IslandId = 'saltwick' | 'deepwick' | 'cogwick' | 'foxwick' | 'starwick' | 'dawnwick'

export interface OwnerLook {
  /** body shape */
  build: 'small' | 'tall' | 'round' | 'broad' | 'child' | 'old'
  /** main cloth colour name from the island palette, or a hex */
  cloth: string
  accent: string
  skin: 'deep' | 'brown' | 'tan' | 'fair'
  head: 'headscarf' | 'cap' | 'curls' | 'bald' | 'bun' | 'hat' | 'braid' | 'hood' | 'turban' | 'short' | 'helmet' | 'goggles'
  extra?: 'beard' | 'moustache' | 'apron' | 'glasses' | 'shawl' | 'toolbelt' | 'cane' | 'cat' | 'bird' | 'book' | 'lamp' | 'bag'
}

export interface StepWords {
  /** the owner says what they want, in their own world */
  ask: string
  /** the exact order, as plain as a recipe */
  job: string
  /** guided steps only: Glim teaches the new piece, bubble by bubble */
  say?: string[]
  /** the owner, when it works */
  done: string
  /** help that climbs: point, idea, shape with holes */
  nudge: [string, string, string]
}

export interface Place {
  /** lesson id in the deck, '65-loops' */
  id: string
  island: IslandId
  /** 0-based district on the island */
  district: number
  name: string
  /** what sort of building it is, a key the world builders draw */
  kind: string
  /** two or three things that make this one unlike any other of its kind */
  features: string[]
  /** what moves, glows or sounds once it is lit */
  alive: string
  /** what the player can use afterwards, if anything: 'lift', 'tram', 'bounce', 'zipline', 'music', … */
  gift?: string
  owner: { name: string; look: OwnerLook; habit: string }
  /** what you learn here, in eight words at most */
  idea: string
  arrive: string
  lit: string
  gold: string
  /** guided 1, guided 2, guided 3, beacon (solo), gold (recall) */
  steps: [StepWords, StepWords, StepWords, StepWords, StepWords]
}

export interface District {
  island: IslandId
  index: number
  name: string
  /** the Great Moth on its gate */
  moth: { name: string; epithet: string; trick: string; hello: string; bye: string; pattern: string }
}
