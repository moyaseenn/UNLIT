// HOW THE RADIO TOWER GETS PAINTED, in the words of the renderer (unlit-try/engine/docs/PAINT.md): first a colour, then a strip. The same plan for people stands in ../PAINT-PLAN.md.
// Two main colours: deep sea blue worn down to orange wood, and warm wood with brass. With them cream (keys, lace, lamp, valves) and ONE red thing, the needle.
// The first rule that fits wins: a whole name, then the longest beginning of a name (or its end, with a star), then the word for what it is made of. A # stands for a number.
type Extra = { wear?: number; lines?: number; ink?: number; holds?: boolean | 'lit'; end?: string; seed?: number; lay?: 'front' | 'side' | 'above'; under?: [string, number]; own?: boolean }
export type Rule = string | [string, Extra] | Extra

const WOOD = { wear: .3, lines: .6 }, BIG = { ink: 2 }, HONEY = '#c47a38 planks', LEATHER = '#9a4a2a leather', DEEP = '#14507e board', BLUE = '#2380a8 board', PALE = '#57a9b5 board', BARE = '#d8702a planks', B = { wear: 1.1, lines: 1.3 }
// The black line, as on her official pictures: thick round the whole building and round big things that stand in front of others, thin on small ones. ink 2 is about 5 dots in a picture that the house fills.
export const RULES: Record<string, Rule> = {
  // ---- what things are made of
  'painted plank': ['#1a6896 board', { wear: 1.3, lines: 1.3 }], 'bare wood': ['wood planks', { ...WOOD, ...BIG }], iron: ['iron metal', { wear: .5 }], brass: ['brass metal', { wear: .35 }], glass: ['glass skin', { lines: 0 }], 'clear glass': ['glass clear', { ink: 1.6 }], cloth: 'rust cloth', rope: 'hemp rope',
  feather: ['bone skin', { lines: .4 }], paper: 'bone plank', porcelain: ['bone skin', { wear: .4 }], plaster: ['cream skin', { lines: .4 }], stone: ['stone stone', { ink: 1.7 }], ivory: ['bone skin', { wear: .3, lines: 0, ink: 1.5 }], leather: [LEATHER, { wear: .4, ink: 1.8 }],
  // ---- three blues that you can tell apart from the street: deep like the sea at night, the blue it was painted with, and one bleached by the sun. Where the paint is gone: orange wood
  low0: [DEEP, B], low1: [BLUE, B], low2: [PALE, B], low3: [DEEP, B], low4: [BLUE, B], low5: [PALE, B], low6: [DEEP, B], low7: [BLUE, B], high0: [DEEP, B], high1: [BLUE, B], high2: [PALE, B], high3: [DEEP, B], high4: [BLUE, B], high5: [PALE, B], high6: [DEEP, B], '*-foot': [BARE, { wear: .3, lines: 1.3, ink: 0 }], '*-side': [BARE, { wear: .3, lines: 1.3, ink: 0 }],
  // ---- the box: what nobody should look at stays dark. The boards of the sides make the outer line, so theirs is thick too
  'left#': { ink: 2 }, 'right#': { ink: 2 }, inside: ['soot plain', { ink: 0 }], back: ['dark planks', BIG], crown: 'dark planks', floor: 'dark planks', 'crack-glow': ['glass skin', { lines: 0, ink: 0 }], patch: ['cut planks', { wear: .3, lines: 1.4, ink: 1.5 }],
  // ---- the frames of the radio's own parts are varnished, honey coloured, the posts and beams that carry the house stay rough and darker
  'speaker-rim': [HONEY, { ...WOOD, ...BIG }], 'dial-arch': [HONEY, { ...WOOD, ...BIG }], 'port-rim': [HONEY, { ...WOOD, ink: 1.6 }], 'door-ring': [HONEY, { ...WOOD, ink: 1.8 }], 'door-inside': ['#6b2310 skin', { lines: 0, ink: 0 }], 'door-sleeve': ['dark plain', { ink: .4 }],
  // ---- the loudspeaker shows a sunrise over the sea: brass sun, blue waves, rays of bare wood, and behind them the dark cone
  sun: ['#e08420 planks', { wear: .4, lines: .9, ink: 1.5 }], 'ray#': ['cut planks', { wear: .3, lines: 1, ink: 1.4 }], 'wave#': ['sea board', { wear: 1.2, lines: 1.4, ink: 1.3 }], 'speaker-roll': ['soot weave', { lay: 'front' }], 'speaker-cap': 'rust cloth', // the cone itself wears the cloth with gold diamonds from the own sheet
  // ---- the dial: one red thing in the whole house
  needle: ['coral metal', { wear: .2, lines: .4 }], 'dial-moon': ['brass metal', { wear: .3 }],
  // ---- the headphones: worn steel, black shells, brown leather
  'band-front': ['stone metal', { wear: .45, ink: 2 }], 'band-back': ['stone metal', { wear: .45, ink: 2 }], 'cup-l': ['soot skin', { wear: .6, ink: 2 }], 'cup-r': ['soot skin', { wear: .6, ink: 2 }], cushion: [LEATHER, { wear: .25, ink: 2 }], ear: ['wood planks', { ...WOOD, ...BIG }],
  // ---- the roof: valves burnt dark inside, a chair in faded blue
  '*-heater': ['glass plain', { ink: 0 }], '*-fire': ['#d9501c plain', { ink: 0 }], '*-core': ['#ff9d2e plain', { ink: 0 }], 'valve-one-post': ['#3b2219 plain', { ink: 0 }], 'valve-two-post': ['#3b2219 plain', { ink: 0 }], 'valve-three-post': ['#3b2219 plain', { ink: 0 }],
  'bulb-fire': ['glass skin', { lines: 0, ink: 0 }], 'bulb-wire': ['glass plain', { ink: 0 }], 'bulb-wire-edge': ['#b8481a plain', { ink: 0 }], 'bulb-stem': ['bone skin', { ink: .5 }],
  'valve-one-glass': ['#ffb347 clear', { ink: 1.5 }], 'valve-two-glass': ['#ffb347 clear', { ink: 1.5 }], 'valve-three-glass': ['#ffb347 clear', { ink: 1.5 }], 'valve-one-cup': ['brass metal', { wear: .3, ink: 1.6 }], 'valve-two-cup': ['brass metal', { wear: .3, ink: 1.6 }], 'valve-three-cup': ['brass metal', { wear: .3, ink: 1.6 }],
  chair: ['teal cloth', { wear: 1.2, ink: 1.5 }], 'chair-leg': 'dark post', tiny: ['mustard skin', { lines: .5 }], 'tiny-aerial': ['iron metal', { ink: .5 }], aerial: ['brass metal', { wear: .5, ink: 1.7 }], 'aerial-tip': ['brass metal', { wear: .3, ink: 1.7 }], 'aerial-foot': 'brass metal',
  // ---- animals and a plant
  'gull-body': ['bone skin', { lines: 0, ink: 1.4 }], 'gull-head': ['bone skin', { lines: 0, ink: 1.4, lay: 'front' }], 'gull-eye': ['#ffe08a plain', { ink: .5 }], 'gull-pupil': ['soot plain', { ink: 0 }], 'gull-lid': ['bone plain', { ink: .5 }], 'gull-wing': ['stone skin', { lines: .5 }], 'gull-tail': 'stone skin', 'gull-beak': ['mustard plain', { ink: 1.2 }], 'gull-leg': 'mustard skin', cat: ['bone skin', { wear: .3, lines: 0 }], 'cat-ear': '#dd8436 skin', 'cat-tail': ['#dd8436 skin', { lines: 0 }], 'cat-eye': ['soot plain', { ink: 0 }], 'cat-nose': ['#dd8436 plain', { ink: .3 }], 'cat-stripe': ['#dd8436 plain', { ink: 0 }], 'port-leaf': ['leaf skin', { lines: .4 }], 'port-pot': ['cream skin', { wear: .5, lines: .5 }],
  // ---- cable and plug: cloth over the wire, bakelite
  cable: ['hemp rope', { ink: 1.5 }], 'cable-hook': 'iron metal', plug: ['#7c3a22 skin', { wear: .6, lines: .5, ink: 1.8 }], 'plug-pin': ['brass metal', { ink: 1.3 }],
  // ---- keys, door, book
  'key-t': ['wood planks', { ...WOOD, ...BIG }], 'key-c': ['wood planks', { ...WOOD, ink: 1.6 }], 'key-strut': 'iron metal', 'door-knob': ['brass metal', { wear: .35, ink: 1.8 }], '*-bar': ['brass skin', { lines: .5, ink: 1.3 }], 'port-sill': ['wood board', { ...WOOD, ink: 1.4 }], 'port-cap': ['brass metal', { wear: .35, ink: 1.5 }], 'port-bar': ['wood planks', { ...WOOD, ink: 1 }], 'door-lamp': ['bone skin', { wear: .5, ink: 1.3 }], 'door-lamp-arm': 'iron metal', 'door-lamp-bulb': 'glass skin', 'foot-': ['#6e4128 skin', { wear: .8, lines: .6, ink: 1.8 }],
  'book-low-': ['sea cloth', { ink: 1.5 }], 'book-high-': ['mustard cloth', { ink: 1.5 }], '*-pages': 'bone plank',
  // ---- the four ledges
  sill: { holds: 'lit' }, 'key#': { holds: 'lit' }, doily: { own: true, holds: 'lit' }, pad1: { holds: 'lit' }, // the lace hangs over the edge of the roof, so the lace carries the line
  // ---- rust runs down from these. Under every painted nail it is laid on by hand, see MARKS
  'port-hinge': { under: ['rust', .6] },
}

/** Laid on by hand: what, where (x and y in metres, seen from the front), and how. foot = along the ground, from here to there. 'days' and 'turn' are the two chalk writings on the own sheet. */
export const MARKS: (['mark', string, [number, number], object?] | ['foot', string, [number, number], [number, number], object?])[] = [
  ['foot', 'tide', [-3.9, 1.13], [2.7, 1.13], { high: 1.2 }], ['foot', 'moss', [-4.4, 0], [-2.2, 0], { high: .9 }], ['foot', 'moss', [4.2, 0], [5.6, 0], { high: .8 }], ['foot', 'dirt', [-1.9, .62], [1.9, .62], { high: 1 }],
  ['mark', 'sill', [-1.9, 6.82], { size: 1.5, k: .9 }], ['mark', 'sill', [.9, 6.82], { size: 1.5, k: .9, flip: true }], ['mark', 'drip', [2.6, 3.98], { size: 1.0 }], ['mark', 'sill', [3.2, 2.75], { size: 1.4, k: .9 }],
  ['mark', 'stain', [-2.7, 1.75], { size: .8, k: .7 }], ['mark', 'crack2', [.68, 2.35], { size: .7 }], ['mark', 'crack2', [.66, 1.3], { size: .6, flip: true }], ['mark', 'scratch', [3.0, 8.9], { size: .8 }], ['mark', 'stain', [2.95, 9.3], { size: .7, k: .6 }], ['mark', 'soot', [-.6, 13.5], { size: .5, k: .6 }],
  ['mark', 'days', [-2.08, 9.33], { size: 1.1, turn: 3 }], ['mark', 'turn', [1.67, 1.68], { size: 1.45, turn: -4 }],
  // small things are painted, never built from little pieces with a line of their own: the letters on the keys, the front of the tiny radio, every nail with its rust, the seam in the leather
  ['mark', 'kH', [2.03, 3.338], { size: 1.16 }], ['mark', 'kE', [2.75, 3.335], { size: 1.16, turn: 2 }], ['mark', 'kL', [3.46, 3.335], { size: 1.14 }], ['mark', 'kL', [4.17, 3.338], { size: 1.16, turn: -2 }], ['mark', 'kO', [4.855, 3.338], { size: 1.16, turn: 3 }],
  ['mark', 'face', [-1.8, 12.17], { size: 1.0 }], ['mark', 'seam', [0, 13.99], { size: 1.2 }], ['mark', 'seam', [-1.75, 13.84], { size: .84, turn: 12 }], ['mark', 'seam', [1.75, 13.83], { size: .84, turn: -12 }],
  ...([[.06, 1.57, 1, .35], [.12, 1.74, 1, 0], [1.02, 1.8, 1, .35], [-1.5, .96, 1, .4], [-4.6, 7.0, 1.15, .3], [-2.5, 7.0, 1.15, .3], [-3.647, 4.966, 1.35, .75], [-3.404, 4.905, 1.35, 0], [-3.22, 9.13, 1.35, 0], [-2.973, 9.166, 1.35, .7], [3.372, 5.512, 1.35, .7], [3.614, 5.575, 1.35, 0], [3.005, 8.251, 1.35, .8], [3.254, 8.244, 1.35, 0], [4.92, 2.135, 1.1, .4], [4.92, 1.155, 1.1, .4]] as [number, number, number, number][])
    .flatMap(([x, y, size, rust]) => [...(rust ? [['mark', rust > .6 ? 'rust' : 'rust2', [x, y - .03], { size: rust }] as ['mark', string, [number, number], object]] : []), ['mark', 'nail', [x, y], { size }] as ['mark', string, [number, number], object]]),
]

/** Where light comes from, in the order in which it wakes up: x, y, z, how far it reaches. */
export const LAMPS: { what: string; at: [number, number, number]; reach: number; when: string }[] = [
  { what: 'dial', at: [.24, 8.1, 1.4], reach: 5.2, when: '1. RADIO TOWER can be read from the end of the street' },
  { what: 'dial-left', at: [-.95, 7.95, 1.2], reach: 2.6, when: '1. with it, so that the whole name lies in the light' },
  { what: 'dial-right', at: [1.45, 7.95, 1.2], reach: 2.6, when: '1. with it' },
  { what: 'front', at: [-1.5, 9.5, 10], reach: 25, when: '1. grows with the dial: the glow of all of it, thrown back by the fog. It puts the whole front into the warm steps, its edge falls on the sky and the street' },
  { what: 'loudspeaker', at: [-1.08, 3.7, 1.2], reach: 4.6, when: '2. red brown from inside, for a moment the rays stand dark in front of it' },
  { what: 'door', at: [2.75, 2.0, 2.5], reach: 4.4, when: '3. the gap of the door, its peephole and the little lamp over the step' },
  { what: 'window', at: [2.56, 5.62, 1.0], reach: 3.2, when: '4. the round window, and under it the cat has a golden back' },
  { what: 'valve-three', at: [1.95, 12.1, -.6], reach: 2.2, when: '5. the small one with the first floor. Every wire goes from dark red to white' },
  { what: 'valve-two', at: [.96, 12.4, -.8], reach: 2.6, when: '5. the middle one with the second floor' },
  { what: 'valve-one', at: [-.5, 12.75, -.5], reach: 3.0, when: '5. the tall one with the third floor' },
  { what: 'bulb', at: [0, 16.5, .2], reach: 7.5, when: '6. the beacon: the tower has the idea' },
]
export const TINTS = [[[-2.95, 8.6, .95], 1.3, 2.2, 'copper', 1], [[2.9, 6.2, .95], 1.0, 1.6, 'copper', 1], [[0, 5.9, .9], 3.4, .7, '#e08030', .8]]
LAMPS.forEach(l => { if (l.what === 'front') (l as any).only = [-90, 90] })
;(RULES as any)['port-glass'] = ['glass skin', { lines: 0 }]
