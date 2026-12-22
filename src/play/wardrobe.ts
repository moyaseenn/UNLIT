/**
 * The things embers buy: what a lamplighter wears and carries, who walks beside
 * them, and what they fly and sail at the harbour.
 *
 * None of it makes anybody faster or stronger, and nothing is left to chance:
 * every thing has a price and stands on the shelf until somebody wants it. What a
 * line in the lamp's own program can do for free (docs/LAMP.md: colours, letters
 * as a trail, eight hats) is not for sale here. The wardrobe has what code cannot
 * make: cuts and patterns, the shape of the lamp, what its light does to a wall.
 *
 * These prices and PAY in progress.ts belong together. tests/play/economy.test.ts
 * plays them through and fails when somebody would wait too long for the first
 * things, or could have the best ones too soon.
 */
import { road } from '../content/path'
import type { IslandId } from '../content/town'
import { isObject, stamp } from './join'
import { isLighthouseOn, isLit, purse, speciesCaught, type At, type Player, type StreetId } from './progress'
import type { City } from './streets'

export const SLOTS = ['cloak', 'head', 'lantern', 'glow', 'trail', 'pet', 'kite', 'boat'] as const
export type Slot = (typeof SLOTS)[number]

/** The colour of the cloak, in the same words the lamp's own program uses. All of them are free. */
export const COLOURS = ['amber', 'rose', 'blue', 'jade', 'violet', 'lime', 'gold', 'ice', 'white', 'red'] as const
export type Colour = (typeof COLOURS)[number]

/** What has to have happened before a thing comes on the shelf. Everything asked for happens by itself to somebody who plays on. */
export type Need =
  | { readonly beacons: number }
  /** weathervanes that are gold, which takes weeks */
  | { readonly golds: number }
  /** kinds of moth in the Mothbook */
  | { readonly species: number }
  /** the Great Moth at the end of this street was beaten, and left something behind */
  | { readonly gate: StreetId }
  | { readonly island: IslandId }
  | { readonly lighthouse: IslandId }

export interface Ware {
  /** never changes and is never used again for something else, because saves remember it */
  readonly id: string
  readonly slot: Slot
  readonly name: string
  /** in embers. 0 is everybody's from the start */
  readonly price: number
  /** the label on it */
  readonly says: string
  /** left out for what is on the shelf from the first evening */
  readonly needs?: Need
}

/** One shelf: the slot is the first word of each id. */
const shelf = (slot: Slot, things: readonly [word: string, name: string, price: number, says: string, needs?: Need][]): Ware[] =>
  things.map(([word, name, price, says, needs]) => ({ id: `${slot}-${word}`, slot, name, price, says, ...(needs && { needs }) }))

/** Everything, shelf by shelf, the cheapest first. The notes at the end of the lines are for whoever draws it. */
export const WARES: readonly Ware[] = [
  // A cloak is a cut and a pattern. Its colour is COLOURS. Great Moths leave theirs behind.
  ...shelf('cloak', [
    ['plain', 'Plain cloak', 0, 'Keeps the wind out and asks for nothing.'], // no pattern, a straight hem
    ['patched', 'Patched cloak', 20, 'More patch than cloak by now.'], // four square patches, big stitches
    ['awning', 'Awning cloak', 40, 'Cut from the front of a shop that moved away.'], // broad stripes, a scalloped hem
    ['fish', 'Fish-scale cloak', 50, 'It smells of nothing, whatever people say.'], // rows of scales
    ['tiles', 'Tile cloak', 65, 'Heavier than it looks and cooler than you would like.'], // azulejo, blue on white whatever the colour
    ['dots', 'Dotted cloak', 75, 'One dot is missing, and you will find out which.', { gate: 'saltwick/1' }], // The Miscount: even rows of dots, one gap
    ['coins', 'Coin cloak', 80, 'Somebody has bitten every coin on it to make sure.', { gate: 'saltwick/2' }], // The Haggler: coins with bites out of them
    ['stitches', 'Loose-stitch cloak', 90, 'Do not pull the thread.', { gate: 'saltwick/3' }], // The Unraveller: running stitches, one end hanging free
    ['blots', 'Blotted cloak', 100, 'There was a letter on it once.', { gate: 'saltwick/4' }], // The Smudge: ink blots, half a word at the hem
    ['rings', 'Ring cloak', 110, 'Rings with rings in them, and so on until the tailor got tired.', { gate: 'deepwick/0' }], // The Repeater: rings in rings, unfinished at one corner
    ['evening', 'Evening cloak', 280, 'The stars are where they stood on the last evening.', { lighthouse: 'saltwick' }], // the sky of the opening scene, small gold stitches
    ['dawn', 'Dawn cloak', 800, 'The tailor has never seen a morning and had to guess.', { beacons: 90 }], // night at the shoulders turning to pink and gold at the hem, the only cloak that glows
  ]),
  ...shelf('head', [
    ['hood', 'Hood', 0, 'Up in the wind, down for company.'],
    ['headscarf', 'Headscarf', 0, 'Pinned once, and never thought about again.'],
    ['curls', 'Curls', 0, 'They do as they like and you follow.'],
    ['cap', 'Cap', 0, 'The peak keeps the drips off your nose.'],
    ['braid', 'Braid', 0, 'Done in the dark, and still straight.'],
    ['short', 'Short hair', 0, 'Dry before you are.'],
    ['bun', 'Bun', 0, 'Holds two pencils and the whole thing together.'],
    ['turban', 'Turban', 0, 'Your grandfather could tie it faster.'],
    ['straw', 'Straw hat', 15, 'Made for the sun, so somebody was hopeful.'], // wide brim, one straw sticking out
    ['bobble', 'Bobble hat', 25, 'The bobble takes corners a little later than you do.'], // knitted, big bobble that swings
    ['rain', 'Rain hat', 35, 'The brim leads the water round to your neck.'], // yellow, long at the back, like a fisherman's
    ['muffs', 'Ear muffs', 45, 'People say things twice now, which is restful.'], // round, on a thin bow
    ['goggles', 'Goggles', 55, 'Everything looks the same through them, only rounder.'], // pushed up on the forehead
    ['shade', 'Lampshade', 75, 'It had a lamp under it and now it has you.'], // cream, with a fringe
    ['twigs', 'Twig antlers', 105, 'Doorways need some planning.', { island: 'deepwick' }], // two forked branches with one leaf left
    ['feelers', 'Moth feelers', 120, 'The small ones come and look at you now.', { species: 12 }], // feathery, they lean towards the nearest moth
    ['diver', "Diver's helmet", 170, 'It is very quiet in there.', { beacons: 45 }], // round, copper, one window
  ]),
  // The lamp at the end of the pole. Every one of them has Glim inside.
  ...shelf('lantern', [
    ['tin', 'Tin lantern', 0, 'The dent was there when you got it.'], // the plain square one
    ['jar', 'Jam jar', 20, 'There is still some jam in it.'], // a jar on a wire, paper label half gone
    ['paper', 'Paper globe', 35, 'Keep it out of the rain, which is most evenings.'], // white ball with thin ribs
    ['ship', "Ship's lamp", 55, 'Swings as if the street were at sea.'], // brass cage, thick glass
    ['bees', 'Beehive lamp', 70, 'The bees moved out and left it clean.'], // woven dome, light from the little door
    ['star', 'Star lantern', 95, 'Eight points, and your elbow has met them all.'], // pierced metal star, coloured glass
    ['teapot', 'Teapot lamp', 115, 'The light comes out of the spout.', { beacons: 25 }], // hangs by the handle, a beam from the spout
    ['clockwork', 'Clockwork lamp', 150, 'Winds itself, as long as you remind it.', { island: 'cogwick' }], // turning gears, a key in its back
    ['lighthouse', 'Small lighthouse', 360, 'Boats have started to follow you home.', { lighthouse: 'saltwick' }], // the one on the hill, knee high, its beam goes round
    ['moon', 'Moon in a net', 600, 'It was resting on the water, and somebody had a net.', { golds: 20 }], // a full moon in a string bag
  ]),
  // What the light does to the walls it falls on. Its colour is the business of the lamp's program.
  ...shelf('glow', [
    ['plain', 'Plain light', 0, 'You see things with it.'], // an even circle
    ['window', 'Window light', 40, 'There is a window on every wall you walk past.'], // the shadow of a lattice window
    ['ripple', 'Harbour light', 60, 'Everything looks slightly under water, supper included.'], // moving bands, as off the sea
    ['leaves', 'Tree light', 80, 'All of the shade and none of the sweeping.', { beacons: 15 }], // leaf shadows that stir
    ['sleep', 'Sleeping light', 95, 'It comes and goes as slowly as somebody asleep.', { beacons: 30 }], // swells and sinks over six seconds
    ['snow', 'Snow light', 130, 'It never settles, so nobody gets the day off.', { beacons: 50 }], // flakes of light falling through the circle
    ['stars', 'Star map', 190, 'Whoever drew it had been up there.', { island: 'starwick' }], // constellations on the walls, joined by thin lines
  ]),
  // What drifts behind you while the lamp's program leaves nothing there itself.
  ...shelf('trail', [
    ['sawdust', 'Sawdust', 15, 'From a job you do not remember doing.'], // small curls that fall fast
    ['petals', 'Petals', 35, 'Nobody has found the tree.'], // five or six, slow, turning
    ['bubbles', 'Soap bubbles', 45, 'Everybody thinks you came straight from the bath.'], // they rise, and pop on roofs
    ['feathers', 'Feathers', 60, 'No bird has come forward.'], // they rock as they come down
    ['steps', 'Lit footsteps', 75, 'Now everybody knows where you went.', { beacons: 10 }], // prints that glow for three seconds
    ['thread', 'Red thread', 85, 'For people who mean to come back the same way.', { island: 'deepwick' }], // one unbroken line along your path, it fades from the far end
    ['fleet', 'Paper fleet', 115, 'Very small boats, and quite sure of themselves.', { beacons: 35 }], // folded boats sailing on nothing
    ['dust', 'Moth dust', 140, 'It is soft, it glows, and it is in everything you own.', { species: 18 }], // fine gold powder that hangs in the air
  ]),
  ...shelf('pet', [
    ['snail', 'Snail', 45, 'Rides on your shoulder, for the speed.'], // a striped shell
    ['crab', 'Harbour crab', 70, 'Always at your side, because that is how it walks.'], // sideways, one big claw
    ['hedgehog', 'Hedgehog', 100, 'Likes you, from a small distance.'], // rolls down stairs
    ['cat', 'Cat', 120, 'It is not yours, it has only stopped leaving.'], // sits with its back to you when you stand still
    ['frog', 'Frog', 125, 'Has one answer and gives it to every question.', { beacons: 20 }], // hops two of your steps at a time
    ['tortoise', 'Tortoise', 160, 'Never late, because it never says when.', { island: 'deepwick' }], // always there already when you arrive
    ['goat', 'Goat', 220, 'Has read half of your notes and eaten the rest.', { beacons: 40 }], // stands on anything high
    ['jellyfish', 'Jellyfish on a string', 280, 'It floats along and has no plans.', { beacons: 60 }], // drifts at head height, trailing threads of light
    ['fox', 'Clockwork fox', 420, 'Two moves ahead of you, and it will not say of what.', { lighthouse: 'foxwick' }], // brass, a key in its side
    ['dragon', 'Paper dragon', 550, 'Folded from one sheet, and careful with candles.', { beacons: 70 }], // cat-sized, sharp folds, warm light between them
  ]),
  // Flown from the quay, where your sister or brother can see them too.
  ...shelf('kite', [
    ['diamond', 'Diamond kite', 25, 'The kind everybody draws.'], // two sticks, four corners, bows on the tail
    ['fish', 'Fish kite', 55, 'It says the view is better than the water.'], // open mouth, fills with wind
    ['long', 'Long-tailed kite', 80, 'The tail turns up a while after the kite.'], // ten metres of tail
    ['lanterns', 'Lantern kite', 150, 'Seven small lamps, and somebody has to light each one.', { beacons: 30 }], // seven lamps along the string
    ['moth', 'Great Moth kite', 240, 'It flies badly on purpose, to look more real.', { lighthouse: 'saltwick' }], // the wings of the Great Moth beaten last
  ]),
  ...shelf('boat', [
    ['raft', 'Barrel raft', 40, 'It has not sunk yet, which is what a boat is.'], // four barrels, a door on top
    ['rowing', 'Rowing boat', 85, 'You sit with your back to where you are going.'], // clinker planks, one oar repaired
    ['bath', 'Bathtub', 95, 'Leave the plug alone.'], // enamel, lion feet in the water
    ['sail', 'Red sail', 180, 'The wind likes red, or so the seller said.', { beacons: 20 }], // one tall three-cornered sail
    ['tug', 'Small tug', 260, 'Pulls things twenty times its size and mentions it often.', { island: 'cogwick' }], // short, broad, a puff of steam
    ['house', 'Houseboat', 500, 'Two rooms, one window, and the sea knocking.', { lighthouse: 'deepwick' }], // the window is lit when your sibling is playing
  ]),
]

const byId = new Map(WARES.map(ware => [ware.id, ware]))

export const wareOf = (id: string): Ware | undefined => byId.get(id)

export const owns = (p: Player, ware: Ware): boolean => ware.price === 0 || p.bought[ware.id] !== undefined

/** Whether a thing has come on the shelf for this player. Once it is there it stays, because nothing anybody did is ever undone. */
export function isOnShelf(p: Player, city: City, { needs }: Ware): boolean {
  if (!needs) return true
  if ('gate' in needs) return p.gates[needs.gate] !== undefined
  if ('island' in needs) return p.islands[needs.island] !== undefined
  if ('lighthouse' in needs) return isLighthouseOn(p, city, needs.lighthouse)
  if ('species' in needs) return speciesCaught(p).length >= needs.species
  const [light, enough] = 'golds' in needs ? (['gold', needs.golds] as const) : (['beacon', needs.beacons] as const)
  return Object.keys(p.buildings).filter(id => isLit(p, id, light)).length >= enough
}

const placeName = (id: string): string => id[0]!.toUpperCase() + id.slice(1)
const gateName = (gate: StreetId): string => {
  const [island, district] = gate.split('/')
  return road.filter(stretch => stretch.island === island)[Number(district)]?.name ?? gate
}

/** Where a thing that is not on the shelf yet is waiting, to write under its outline. */
export function waitsFor(needs: Need): string {
  if ('gate' in needs) return `Left behind at the gate of ${gateName(needs.gate)}.`
  if ('island' in needs) return `Sold on ${placeName(needs.island)}.`
  if ('lighthouse' in needs) return `Comes when the lighthouse of ${placeName(needs.lighthouse)} is on.`
  if ('species' in needs) return `For somebody with ${needs.species} kinds of moth in their book.`
  if ('golds' in needs) return `Comes when ${needs.golds} weathervanes are gold.`
  return `Comes when ${needs.beacons} beacons are on.`
}

export interface Bought {
  readonly player: Player
  /** 'have': it is theirs already. 'waits': not on the shelf yet. 'dear': not enough embers. */
  readonly how: 'bought' | 'have' | 'waits' | 'dear'
}

/** Buy a thing and put it on. Buying it twice, here or in another tab, costs nothing the second time. */
export function buy(p: Player, city: City, ware: Ware, at: At): Bought {
  if (owns(p, ware)) return { player: p, how: 'have' }
  if (!isOnShelf(p, city, ware)) return { player: p, how: 'waits' }
  if (purse(p) < ware.price) return { player: p, how: 'dear' }
  const bought = { ...p.bought, [ware.id]: { n: ware.price, at: at.now } }
  return { player: wear({ ...p, bought }, ware, at), how: 'bought' }
}

/** What each slot holds when nothing was chosen. Nothing drifts behind somebody by themselves, and nobody follows them. */
const PLAIN: Record<Slot, string> = { cloak: 'cloak-plain', head: 'head-hood', lantern: 'lantern-tin', glow: 'glow-plain', trail: '', pet: '', kite: '', boat: '' }

export interface Look extends Readonly<Record<Slot, string>> {
  readonly colour: Colour
}

/** Everything somebody wears, from the words in their save or from another laptop. Words nobody here knows count as nothing chosen. */
export function readLook(raw: unknown): Look {
  const words = isObject(raw) ? raw : {}
  const worn = SLOTS.map((slot): [Slot, string] => {
    const word = words[slot]
    return [slot, typeof word === 'string' && wareOf(word)?.slot === slot ? word : PLAIN[slot]]
  })
  return { ...(Object.fromEntries(worn) as Record<Slot, string>), colour: COLOURS.find(colour => colour === words.colour) ?? 'amber' }
}

export const lookOf = (p: Player): Look => readLook(Object.fromEntries(Object.entries(p.look).map(([slot, word]) => [slot, word.v])))

const choose = (p: Player, slot: Slot | 'colour', word: string, at: At): Player =>
  p.look[slot]?.v === word ? p : { ...p, look: { ...p.look, [slot]: stamp(p.look[slot], word, at.now) } }

/** Put something on that is theirs. */
export const wear = (p: Player, ware: Ware, at: At): Player => (owns(p, ware) ? choose(p, ware.slot, ware.id, at) : p)

/** Leave a slot plain again. */
export const takeOff = (p: Player, slot: Slot, at: At): Player => (lookOf(p)[slot] === PLAIN[slot] ? p : choose(p, slot, PLAIN[slot] || 'none', at))

export const dye = (p: Player, colour: Colour, at: At): Player => choose(p, 'colour', colour, at)
