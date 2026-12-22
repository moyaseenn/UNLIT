// HOW THE RADIO TOWER GETS PAINTED, in the words of the renderer (unlit-try/engine/docs/PAINT.md): first a colour, then a strip. The same plan for people stands in ../PAINT-PLAN.md.
// Two main colours: deep sea blue worn down to orange wood, and warm wood with brass. With them cream (keys, lace, lamp, valves) and ONE red thing, the needle.
// The first rule that fits wins: a whole name, then the longest beginning of a name (or its end, with a star), then the word for what it is made of. A # stands for a number.
type Extra = { wear?: number; lines?: number; ink?: number; holds?: boolean | 'lit'; end?: string; seed?: number; lay?: 'front' | 'side' | 'above'; under?: [string, number]; own?: boolean }
export type Rule = string | [string, Extra] | Extra

/** three versions of the colours to choose from: ?v=a, b, c */
const V = typeof location === 'undefined' ? 'e' : new URLSearchParams(location.search).get('v') ?? 'e'
const [SEA, SEA2, POST, RING] = ({ a: ['#17a5a4', '#27b5b0', '#a9663c', '#cb8142'], b: ['#1a97b4', '#30a9c2', '#a9663c', '#cb8142'], c: ['#34b7bd', '#4cc5c6', '#b8753f', '#d08a45'], d: ['#1ab3ac', '#2fc3b8', '#b36d3d', '#cf8643'], e: ['#0cb1bf', '#1bbfc9', '#b36d3d', '#cb7a40'], f: ['#18bccb', '#30cdd6', '#b06a3e', '#c97643'], g: ['#12aec4', '#29c0d2', '#b06a3e', '#c97643'] } as Record<string, string[]>)[V]!
const WOOD = { wear: .25, lines: .42 }, BIG = { ink: 2 }, HONEY = RING + ' planks', LEATHER = 'leather leather', PAINT = SEA + ' board', PAINT2 = SEA2 + ' board', IRON = '#6f655d metal', STEEL = '#a2968a metal'
/** every board has its own fixed dice, so that chalk never lands on something when a piece gets added somewhere else */
const B = (seed: number) => ({ wear: .55, lines: .4, seed })
// The black line, as on her official pictures: thick round the whole building and round big things that stand in front of others, thin on small ones. ink 2 is about 5 dots in a picture that the house fills.
export const RULES: Record<string, Rule> = {
  // ---- what things are made of
  'painted plank': [PAINT, { wear: .55, lines: .4 }], 'bare wood': [POST + ' planks', { ...WOOD, ...BIG }], iron: [IRON, { wear: .4, lines: .4 }], brass: ['brass metal', { wear: .25, lines: .4 }], glass: ['glass skin', { lines: 0 }], 'clear glass': ['glass clear', { ink: 1.6 }], cloth: 'rust cloth', rope: 'hemp rope',
  feather: ['bone skin', { lines: .4 }], paper: 'bone plank', porcelain: ['bone skin', { wear: .4 }], plaster: ['cream skin', { lines: .4 }], stone: ['#8f8465 stone', { ink: 1.7, wear: .5, lines: .5 }], ivory: ['bone skin', { wear: .3, lines: 0, ink: 1.5 }], leather: [LEATHER, { wear: .4, ink: 1.8 }],
  // ---- one clear, bright blue-green for all boards, two tones of it that stand close together, nearly empty
  ...Object.fromEntries([...Array(6)].flatMap((_, i): [string, Rule][] => [['low' + i, [i % 2 ? PAINT2 : PAINT, { ...B(i * 13 - 30), wear: [1.6, 1.2, 1.9, 1.4, 1.8, 1.3][i]! }]], ['high' + i, [i % 2 ? PAINT : PAINT2, { ...B(i * 11 + 20), wear: [1.6, .7, .7, .9, 1.8, 1][i]! }]]])), ...Object.fromEntries([...Array(10)].flatMap((_, i): [string, Rule][] => ['left', 'right'].map((side, k) => [side + i, [i % 3 === 1 ? PAINT2 : PAINT, { ...B(k * 40 + i * 9 - 50), ink: 2 }]]))),
  // ---- the box: what nobody should look at stays dark. The boards of the sides make the outer line, so theirs is thick too
  inside: ['soot plain', { ink: 0 }], back: ['dark planks', BIG], crown: 'dark planks', floor: 'dark planks', 
  // ---- the frames of the radio's own parts are varnished, honey coloured, the posts and beams that carry the house stay rough and darker
  'speaker-rim': [HONEY, { ...WOOD, ...BIG }], 'dial-arch': [HONEY, { ...WOOD, ...BIG }], 'port-rim': [HONEY, { ...WOOD, ink: 1.6 }], 'door-ring': [HONEY, { ...WOOD, ink: 1.8 }], 'door-sleeve': ['#8a4a22 plain', { ink: .4 }], 'door-plank0': [PAINT2, B(-13)], 'door-plank1': [PAINT, B(0)], 'door-plank2': [PAINT2, B(13)], 'door-plank3': [PAINT, B(26)],
  // ---- the hall behind the door: a bright wall, and dark things you know at once by their outline. All of it is flat and painted
  'hall-wall': ['glass skin', { ink: 0, lines: 0 }], 'hall-panel': ['#7d3c1a planks', { ink: 0, lines: 1.2 }], 'hall-floor': ['#a05a2c planks', { ink: 0 }], 'hall-rail': ['#6e3417 plain', { ink: 0 }], 'hall-ledge': ['#c98544 plain', { ink: 0 }],
  'hall-coat': ['#14616b plain', { ink: .5 }], 'hall-coat-lines': ['#07282d plain', { ink: 0 }], 'hall-coat-light': ['#2f9298 plain', { ink: 0 }], 'hall-buttons': ['bone plain', { ink: 0 }], 'hall-umbrella': ['#8f3a22 plain', { ink: .5 }], 'hall-umbrella-stick': ['#4a2412 plain', { ink: 0 }], 'hall-umbrella-lines': ['#4a180e plain', { ink: 0 }],
  'hall-boot#': ['#eda925 plain', { ink: .5 }], 'hall-boot-line#': ['#3a1a0c plain', { ink: 0 }], 'hall-boot-light#': ['#ffe59a plain', { ink: 0 }],
  // ---- the loudspeaker shows a sunrise over the sea: brass sun, blue waves, rays of bare wood, and behind them the dark cone
  sun: ['#e08420 planks', { wear: .3, lines: .45, ink: 1.5 }], 'ray#': ['cut planks', { wear: .3, lines: .4, ink: 1.4 }], 'wave#': ['#1f8cc6 board', { wear: .5, lines: .4, ink: 2 }], 'speaker-lip': ['#7a4a24 skin', { wear: .5, lines: .5, ink: 1 }], 'speaker-roll': ['soot weave', { lay: 'front' }], 'speaker-cone': ['glass skin', { ink: .5 }], // the sky behind the rays is one picture from the own sheet and glows when the radio plays
  // ---- the dial: one red thing in the whole house
  needle: ['coral metal', { wear: .2, lines: .4 }], 'dial-moon': ['brass metal', { wear: .3 }],
  // ---- the headphones: worn steel, black shells, brown leather
  'band-front': [STEEL, { wear: .35, lines: .4, ink: 2 }], 'band-back': [STEEL, { wear: .35, lines: .4, ink: 2 }], 'cup-l': ['soot skin', { wear: .6, ink: 2 }], 'cup-r': ['soot skin', { wear: .6, ink: 2 }], 'cup-ring': ['soot skin', { wear: .6, ink: 1.2 }], 'cup-cloth': ['#2c2126 weave', { ink: .5, lines: .6 }], cushion: [LEATHER, { wear: .25, ink: 2 }], ear: [POST + ' planks', { ...WOOD, ...BIG }],
  // ---- the roof: valves burnt dark inside, a chair in faded blue
  '*-heater': ['glass plain', { ink: 0 }], '*-fire': ['#d9501c plain', { ink: 0 }], '*-core': ['#ff9d2e plain', { ink: 0 }], 'valve-one-post': ['#3b2219 plain', { ink: 0 }], 'valve-two-post': ['#3b2219 plain', { ink: 0 }], 'valve-three-post': ['#3b2219 plain', { ink: 0 }],
  'bulb-fire': ['glass skin', { lines: 0, ink: 0 }], 'bulb-wire': ['glass plain', { ink: 0 }], 'bulb-wire-edge': ['#b8481a plain', { ink: 0 }], 'bulb-stem': ['bone skin', { ink: .5 }],
  'valve-one-glass': ['#ffb347 clear', { ink: 1.5 }], 'valve-two-glass': ['#ffb347 clear', { ink: 1.5 }], 'valve-three-glass': ['#ffb347 clear', { ink: 1.5 }], 'valve-one-cup': ['brass metal', { wear: .3, ink: 1.6 }], 'valve-two-cup': ['brass metal', { wear: .3, ink: 1.6 }], 'valve-three-cup': ['brass metal', { wear: .3, ink: 1.6 }],
  chair: ['teal cloth', { wear: .6, lines: .5, ink: 1.5 }], 'chair-leg': 'dark post', tiny: ['mustard skin', { lines: .5 }], 'tiny-aerial': [IRON, { ink: .5 }], aerial: ['brass metal', { wear: .5, ink: 1.7 }], 'aerial-tip': ['brass metal', { wear: .3, ink: 1.7 }], 'aerial-foot': 'brass metal', sock: ['bone cloth', { ink: 1.25, lines: .3, wear: .3 }], 'sock-hoop': [IRON, { ink: .5 }], 'sock-rope': ['hemp rope', { ink: .72 }],
  // ---- animals and a plant
  'gull-body': ['bone skin', { lines: 0, ink: 1.4 }], 'gull-head': ['bone skin', { lines: 0, ink: 1.4, lay: 'front' }], 'gull-eye': ['#ffe08a plain', { ink: .5 }], 'gull-pupil': ['soot plain', { ink: 0 }], 'gull-lid': ['bone plain', { ink: .5 }], 'gull-wing': ['stone skin', { lines: .5 }], 'gull-tail': 'stone skin', 'gull-beak': ['mustard plain', { ink: 1.2 }], 'gull-leg': 'mustard skin', cat: ['bone skin', { wear: .3, lines: 0 }], 'cat-ear': '#dd8436 skin', 'cat-tail': ['#dd8436 skin', { lines: 0 }], 'cat-eye': ['soot plain', { ink: 0 }], 'cat-nose': ['#dd8436 plain', { ink: .3 }], 'cat-stripe': ['#dd8436 plain', { ink: 0 }], 'port-leaf': ['leaf skin', { lines: .4 }], 
  // ---- cable and plug: cloth over the wire, bakelite
  cable: ['hemp rope', { ink: 1.5 }], 'cable-hook': IRON, plug: ['#7c3a22 skin', { wear: .6, lines: .5, ink: 1.8 }], 'plug-pin': ['brass metal', { ink: .8 }],
  // ---- keys, door, book
  'key-t': [POST + ' planks', { ...WOOD, ...BIG }], 'key-c': [POST + ' planks', { ...WOOD, ink: 1.6 }], 'key-strut': IRON, 'door-knob': ['brass metal', { wear: .35, ink: 1.8 }], '*-bar': ['brass skin', { lines: .5, ink: 1.3 }], 'port-sill': [POST + ' planks', { ...WOOD, ink: 1.4 }], 'port-bar': [HONEY, { ...WOOD, ink: 1 }], 'door-lamp': ['bone skin', { wear: .5, ink: 1.3 }], 'door-lamp-arm': IRON, 'door-lamp-bulb': ['glass skin', { ink: .5, lines: 0 }], 'foot-': ['#96592f planks', { wear: .25, lines: .35, ink: 1.8 }],
  'book-low-': ['#17666b cloth', { lines: .3, ink: 1.5 }], 'book-high-': ['mustard cloth', { ink: 1.5 }], 'book-low-pages': 'bone plank', 'book-high-pages': 'bone plank',
  // ---- the four ledges
  sill: { holds: 'lit' }, 'key#': { holds: 'lit' }, doily: { own: true, holds: 'lit' }, pad1: { holds: 'lit' }, // the lace hangs over the edge of the roof, so the lace carries the line
}

/** Laid on by hand: what, where (x and y in metres, seen from the front), and how. foot = along the ground, from here to there. 'days' and 'turn' are the two chalk writings on the own sheet. */
export const MARKS: (['mark', string, [number, number], object?] | ['foot', string, [number, number], [number, number], object?])[] = [
  // small things are painted, never built from little pieces with a line of their own: the letters on the keys, the front of the tiny radio, every nail with its rust, the seam in the leather
  ['mark', 'kH', [2.03, 3.338], { size: 1.16 }], ['mark', 'kE', [2.75, 3.335], { size: 1.16, turn: 2 }], ['mark', 'kL', [3.46, 3.335], { size: 1.14 }], ['mark', 'kL', [4.17, 3.338], { size: 1.16, turn: -2 }], ['mark', 'kO', [4.855, 3.338], { size: 1.16, turn: 3 }],
  ['mark', 'face', [-1.8, 12.17], { size: 1.0 }], ['mark', 'seam', [0, 13.99], { size: 1.2 }], ['mark', 'seam', [-1.75, 13.84], { size: .84, turn: 12 }], ['mark', 'seam', [1.75, 13.83], { size: .84, turn: -12 }],
  // nails, with rust under two of them and no more
  ...([[3.005, 8.251, 1.35, .6], [3.254, 8.244, 1.35, 0], [4.92, 2.135, 1.1, 0], [4.92, 1.155, 1.1, .5]] as [number, number, number, number][])
    .flatMap(([x, y, size, rust]) => [...(rust ? [['mark', rust > .6 ? 'rust' : 'rust2', [x, y - .03], { size: rust }] as ['mark', string, [number, number], object]] : []), ['mark', 'nail', [x, y], { size }] as ['mark', string, [number, number], object]]),
]

/** Where light comes from, in the order in which it wakes up: x, y, z, how far it reaches. */
export const LAMPS: { what: string; at: [number, number, number]; reach: number; only?: [number, number]; when: string }[] = [
  { what: 'dial', at: [.24, 8.1, 1.4], reach: 5.2, when: '1. RADIO TOWER can be read from the end of the street' },
  { what: 'dial-left', at: [-.95, 7.95, 1.2], reach: 2.6, when: '1. with it, so that the whole name lies in the light' },
  { what: 'dial-right', at: [1.45, 7.95, 1.2], reach: 2.6, when: '1. with it' },
  { what: 'front', at: [-1.5, 9.5, 10], reach: 25, only: [-7, 7], when: '1. grows with the dial: the glow of all of it, thrown back by the fog. It puts the whole front into the warm steps, its edge falls on the sky and the street' },
  { what: 'loudspeaker', at: [-1.05, 4.25, 1.2], reach: 4.6, when: '2. the sky behind the rays: a small sunrise, for a moment the rays stand dark in front of it' },
  { what: 'door', at: [2.75, 2.0, 2.5], reach: 4.4, when: '3. the gap of the door, its peephole and the little lamp over the step' },
  { what: 'hall', at: [2.75, 2.25, -.35], reach: 2.6, when: '3. behind the open door: coat, umbrella, boots' },
  { what: 'window', at: [2.56, 5.62, 1.0], reach: 3.2, when: '4. the round window, and under it the cat has a golden back' },
  { what: 'valve-three', at: [1.95, 12.1, -.6], reach: 2.2, when: '5. the small one with the first floor. Every wire goes from dark red to white' },
  { what: 'valve-two', at: [.96, 12.4, -.8], reach: 2.6, when: '5. the middle one with the second floor' },
  { what: 'valve-one', at: [-.5, 12.75, -.5], reach: 3.0, when: '5. the tall one with the third floor' },
  { what: 'bulb', at: [0, 16.5, .2], reach: 7.5, when: '6. the beacon: the tower has the idea' },
]

/** Light that falls out of the open door and lies on the step and on the stones, only while the door is lit. c: its middle, a: half its width at the far end, b: half its length, away from the door, narrow: how wide it is at the door (1 = as wide as out there). One for every height it lies on. */
export const BEAMS: { c: [number, number, number]; a: [number, number, number]; b: [number, number, number]; narrow: number; k?: number }[] = [
  { c: [2.74, .41, .5], a: [.38, 0, 0], b: [-.03, 0, .3], narrow: .95, k: 1.5 },
  { c: [2.58, .242, .98], a: [.44, 0, 0], b: [-.05, 0, .18], narrow: .95, k: 1.5 },
  { c: [1.92, .014, 1.85], a: [1.25, 0, 0], b: [-.62, 0, 1.55], narrow: .3, k: 1.25 },
]

/** What grows here (the garden's work, src/plants.ts): the renderer calls it last, after the marks. */
export { towerPlants as PLANTS } from './plants.ts'
