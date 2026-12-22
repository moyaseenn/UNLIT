/**
 * Every tune in the game, written by hand.
 *
 * A tune is eight bars: four that ask and four that answer. The answer has two
 * endings, one that goes on and one that comes home. Under each bar is the step
 * the harmony stands on (h, a and s are home, away and side, for the tunes that
 * are sung in every mode).
 *
 * Two shapes hold the whole score together. The lamps are five notes that rise,
 * U N dark and L I T glowing: 1 2 3 5 8. The moths are the same five falling:
 * 8 7 5 3 1. They were always one tune, and at the end they are sung at once.
 */
export interface Tune {
  name: string
  /** how the pulses of a bar are grouped */
  meter: readonly number[]
  call: string
  callOver: string
  answer: string
  answerOver: string
  /** the last two bars of the answer when the music is not finished yet */
  onward: string
  onwardOver: string
  /** sung better by a breath than by a string */
  long?: boolean
}

const four = [4, 4] as const
const six = [3, 3] as const
const waltz = [2, 2, 2] as const
const seven = [2, 2, 3] as const
const five = [3, 2] as const

export const saltwick: readonly Tune[] = [
  {
    name: 'Harbour lamps', meter: four,
    call: '1 2 3:2 5:3 - | 6 5 4:2 5:3 - | 8 7 6:2 5 4 3:2 | 4:5 -:3', callOver: '1 1 4 7',
    answer: '5 4 3:2 4:3 - | 4 3 2:2 3:3 - | 2 3 2 1 7, 1 2:2 | 1:5 -:3', answerOver: '1 1 7 1',
    onward: '2 3 4:2 3 4 5:2 | 5:5 -:3', onwardOver: '7 1',
  },
  {
    name: 'Stair dance', meter: four,
    call: '5:2 5 6 5 4 3:2 | 4:2 4 5 4 3 2:2 | 3:2 3 4 3 2 1 2 | 3:4 -:4', callOver: '1 4 1 1',
    answer: '5 5 5 6 5 4 3 4 | 4 4 4 5 4 3 2 3 | 2:2 1 7, 1 2 3 2 | 1:2 5, 1:3 -:2', answerOver: '1 4 7 1',
    onward: '2:2 3 4 5 4 3 4 | 5:2 4 5:3 -:2', onwardOver: '7 1',
  },
  {
    name: 'Across the water', meter: four, long: true,
    call: '8:3 7 6:4 | 5:2 6:2 7:4 | 6:3 5 4:2 5:2 | 1:5 -:3', callOver: '4 7 4 1',
    answer: '8:2 9:2 8:3 7 | 7:2 8:2 7:3 6 | 6 7 6 5 4:2 3:2 | 4:5 -:3', answerOver: '4 7 1 4',
    onward: '6 7 6 5 4:2 3:2 | 5:5 -:3', onwardOver: '4 1',
  },
  {
    name: 'The lighthouse', meter: four,
    call: '8:4 9:2 8 7 | 6:2 7:2 8:4 | 7:3 6 5:2 6:2 | 5:6 -:2', callOver: '1 4 7 1',
    answer: '6:2 5 4 5:4 | 4:2 3 2 3:4 | 2 3 4 3 2 1 7, 2 | 1:6 -:2', answerOver: '1 1 7 1',
    onward: '2 3 4 5 6 5 4 3 | 5:6 -:2', onwardOver: '4 1',
  },
]

export const deepwick: readonly Tune[] = [
  {
    name: 'The shaft', meter: six, long: true,
    call: '5:2 4 3:3 | 4:2 3 2:3 | 3:2 2 1:3 | 5,:5 -', callOver: '1 7 6 1',
    answer: '6,:2 7, 1:3 | 7,:2 1 2:3 | 3:2 2 1:2 7, | 1:5 -', answerOver: '6 7 7 1',
    onward: '3:2 4 5:2 6 | 5:5 -', onwardOver: '6 1',
  },
  {
    name: 'Lifts', meter: six,
    call: '1 3 5 8:3 | 7 5 3 5:3 | 6 4 2 4:3 | 3:5 -', callOver: '1 3 2 1',
    answer: '1 3 5 8:3 | 9 7 5 7:3 | 6 4 2 7,:3 | 1:5 -', answerOver: '1 7 7 1',
    onward: '6 5 4 3:3 | 5:5 -', onwardOver: '4 1',
  },
  {
    name: 'Roots', meter: six, long: true,
    call: '8:5 7 | 6:3 5:3 | 6:5 5 | 4:3 3:3', callOver: '6 1 4 1',
    answer: '4:2 5 6:3 | 5:2 4 3:3 | 2:2 3 2:2 7, | 1:5 -', answerOver: '4 1 7 1',
    onward: '2:2 3 4:2 3 | 5:5 -', onwardOver: '7 1',
  },
]

export const cogwick: readonly Tune[] = [
  {
    name: 'Escapement', meter: seven,
    call: '1 1 3 3 5:3 | 4 4 3 3 2:3 | 3 3 2 2 1 2 3 | 2:2 5,:2 -:3', callOver: '1 2 1 5',
    answer: '1 1 3 3 5:3 | 6 6 5 5 4:3 | 5 4 3 2 3 2 7, | 1:2 1,:2 -:3', answerOver: '1 2 5 1',
    onward: '5 4 3 2 3 4 5 | 5:2 5,:2 -:3', onwardOver: '1 5',
  },
  {
    name: 'Moulds', meter: five,
    call: '5:3 4:2 | 5:3 3:2 | 2 3 4 5:2 | 2:3 -:2', callOver: '1 1 2 5',
    answer: '6:3 5:2 | 4:3 3:2 | 2 3 2 7,:2 | 1:3 -:2', answerOver: '2 2 5 1',
    onward: '2 3 4 6:2 | 5:3 -:2', onwardOver: '2 5',
  },
  {
    name: 'Casting', meter: seven, long: true,
    call: '2:4 3:3 | 4:4 5:3 | 6:4 5:3 | 4:4 -:3', callOver: '2 2 5 2',
    answer: '5:4 4:3 | 3:4 2:3 | 4 3 2:2 3 2 7, | 1:4 -:3', answerOver: '5 1 2 1',
    onward: '4 5 6:2 5 4 5 | 2:4 -:3', onwardOver: '2 5',
  },
]

export const foxwick: readonly Tune[] = [
  {
    name: 'The bluff', meter: waltz,
    call: '5:2 4 5 3:2 | -:2 2 3 1:2 | -:2 1 2 4:2 | 5:2 -:4', callOver: '1 1 5 5',
    answer: '8:2 7 8 6:2 | -:2 5 6 4:2 | -:2 3 2 7,:2 | -:4 1 -', answerOver: '6 5 5 1',
    onward: '-:2 5 4 3:2 | 5:2 -:4', onwardOver: '1 5',
  },
  {
    name: 'Carousel', meter: waltz,
    call: '1 3 5 8 5 3 | 1 3 6 8 6 3 | 2 4 5 7 5 4 | 5:4 -:2', callOver: '1 6 5 5',
    answer: '8 7 8 5 3 5 | 6 5 6 3 1 3 | 2 1 2 7, 5, 7, | 1:4 -:2', answerOver: '1 6 5 1',
    onward: '2 3 4 5 6 7 | 8:4 -:2', onwardOver: '5 1',
  },
  {
    name: 'The tell', meter: waltz, long: true,
    call: '5:5 4 | 5:4 -:2 | 3:5 2 | 3:4 -:2', callOver: '1 1 6 6',
    answer: '2:2 3:2 4:2 | 5:2 6:2 5:2 | 4:2 2:2 7,:2 | 1:4 -:2', answerOver: '5 5 5 1',
    onward: '4:2 5:2 7:2 | 5:4 -:2', onwardOver: '5 5',
  },
]

export const starwick: readonly Tune[] = [
  {
    name: 'Rings', meter: four, long: true,
    call: '5:6 6:2 | 3:8 | 4:6 5:2 | 2:8', callOver: '1 1 2 2',
    answer: '1:4 3:4 | 5:6 7:2 | 6:4 2:4 | 1:6 -:2', answerOver: '1 1 2 1',
    onward: '6:4 4:4 | 5:6 -:2', onwardOver: '2 1',
  },
  {
    name: 'Constellation', meter: four,
    call: '1:2 2:2 3:4 | 5:8 | 8:6 7:2 | 5:6 -:2', callOver: '1 1 1 5',
    answer: '6:4 3:4 | 4:4 2:4 | 3:2 2:2 7,:4 | 1:6 -:2', answerOver: '6 2 5 1',
    onward: '3:2 4:2 6:4 | 5:6 -:2', onwardOver: '2 5',
  },
  {
    name: 'Bridges', meter: four, long: true,
    call: '8:6 7:2 | 5:8 | 6:6 5:2 | 3:6 -:2', callOver: '1 5 6 1',
    answer: '4:6 3:2 | 2:4 3:4 | 5,:4 7,:4 | 1:6 -:2', answerOver: '2 2 5 1',
    onward: '5,:4 2:4 | 3:6 -:2', onwardOver: '5 1',
  },
]

export const dawnwick: readonly Tune[] = [
  {
    name: 'Climb', meter: four,
    call: '1 2 3:2 5:4 | 2 3 4:2 6:4 | 3 4 5:2 7:2 8:2 | 5:6 -:2', callOver: '1 4 5 1',
    answer: '8:2 7 6 5:4 | 6:2 5 4 3:4 | 4 3 2:2 5,:2 2:2 | 1:6 -:2', answerOver: '1 6 5 1',
    onward: '4 3 2:2 3:2 4:2 | 5:6 -:2', onwardOver: '4 5',
  },
  {
    name: 'Lantern by lantern', meter: four, long: true,
    call: '3:4 2 1 2:2 | 3:4 5:4 | 4:4 3 2 3:2 | 2:6 -:2', callOver: '1 1 4 5',
    answer: '5:4 4 3 4:2 | 3:2 5:2 8:4 | 7:3 6 5:2 2:2 | 1:6 -:2', answerOver: '1 6 5 1',
    onward: '7:3 6 5:2 6:2 | 5:6 -:2', onwardOver: '4 5',
  },
  {
    name: 'Morning', meter: four,
    call: '5:2 5 6 5:2 3:2 | 5:2 5 6 8:4 | 9:2 8 7 6:2 7:2 | 8:6 -:2', callOver: '1 1 5 1',
    answer: '8:2 8 9 8:2 6:2 | 5:2 5 6 5:2 3:2 | 4:2 3 2 3 2 1 2 | 1:6 -:2', answerOver: '4 1 5 1',
    onward: '4:2 3 2 3 4 5 6 | 5:6 -:2', onwardOver: '4 5',
  },
]

/** The title: the five lamps, slowly, over the harbour. */
export const title: readonly Tune[] = [
  {
    name: 'Unlit', meter: four,
    call: '1:2 2:2 3:4 | 5:4 8:4 | 7:2 6:2 5:3 4 | 5:6 -:2', callOver: '1 1 4 1',
    answer: '6:2 5:2 4:4 | 5 4 3:2 2:4 | 3 2 1:2 7,:2 2:2 | 1:6 -:2', answerOver: '4 2 7 1',
    onward: '3 4 5:2 4:2 3:2 | 5:6 -:2', onwardOver: '1 1',
  },
  saltwick[2]!,
]

/**
 * The Great Moths, in the walk of whichever island they sit on: the five notes
 * coming down. It never changes; what changes is who dares to play against it.
 */
export const moth: Record<6 | 7 | 8, Tune> = {
  8: {
    name: 'Paper wings', meter: four,
    call: '8:2 7 5 3:2 1:2 | 2:2 1 2 1:4 | 8:2 7 5 3:2 5:2 | 4:3 3 2:4', callOver: 'h a h a',
    answer: '5:2 4 3 2:2 4:2 | 3:2 2 3 1:4 | 7,:2 1 2 3:2 2:2 | 1:6 -:2', answerOver: 'a h a h',
    onward: '7,:2 1 2 3:2 4:2 | 5:6 -:2', onwardOver: 'a h',
  },
  7: {
    name: 'Paper wings', meter: seven,
    call: '8:2 7 5 3:3 | 2:2 1 2 1:3 | 8:2 7 5 3 4 5 | 4:2 3:2 2:3', callOver: 'h a h a',
    answer: '5:2 4 3 2:3 | 3:2 2 3 1:3 | 7,:2 1 2 3 2 7, | 1:4 -:3', answerOver: 'a h a h',
    onward: '7,:2 1 2 3 4 3 | 5:4 -:3', onwardOver: 'a h',
  },
  6: {
    name: 'Paper wings', meter: six,
    call: '8 7 5 3:3 | 2 1 2 1:3 | 8 7 5 3:2 5 | 4:3 2:3', callOver: 'h a h a',
    answer: '5 4 3 2:3 | 3 2 3 1:3 | 7,:2 1 3:2 2 | 1:5 -', answerOver: 'a h a h',
    onward: '7,:2 1 3:2 4 | 5:5 -', onwardOver: 'a h',
  },
}

/**
 * The five notes going up. Bar for bar it is the other half of the moths' tune:
 * where one falls the other climbs, over the same harmony, so from the fourth
 * round of a fight on, and at the very end of the game, both are sung at once.
 */
export const lamps: Record<6 | 7 | 8, Tune> = {
  8: {
    name: 'Five lamps', meter: four,
    call: '1:2 2 3 5:2 8:2 | 7:2 6 7 5:4 | 1:2 2 3 5:2 3:2 | 2:3 5 4:4', callOver: 'h a h a',
    answer: '7,:2 2 3 4:2 2:2 | 5:2 4 5 3:4 | 2:2 3 4 5:2 4:2 | 8:6 -:2', answerOver: 'a h a h',
    onward: '2:2 3 4 5:2 6:2 | 8:6 -:2', onwardOver: 'a h',
  },
  7: {
    name: 'Five lamps', meter: seven,
    call: '1 2 3 5 8:3 | 7:2 6 7 5:3 | 1 2 3 5 5 4 3 | 2:2 5:2 4:3', callOver: 'h a h a',
    answer: '7,:2 2 3 4:3 | 5:2 4 5 3:3 | 2:2 3 4 5 4 2 | 8:4 -:3', answerOver: 'a h a h',
    onward: '2:2 3 4 5 6 5 | 8:4 -:3', onwardOver: 'a h',
  },
  6: {
    name: 'Five lamps', meter: six,
    call: '1 2 3 5:2 8 | 7 6 7 5:3 | 1 2 3 5:2 3 | 2:3 4:3', callOver: 'h a h a',
    answer: '7, 2 3 4:3 | 5 4 5 3:3 | 2:2 3 5:2 4 | 8:5 -', answerOver: 'a h a h',
    onward: '2:2 3 5:2 6 | 8:5 -', onwardOver: 'a h',
  },
}

/** A race across the harbour. Short words, quick feet. */
export const race: readonly Tune[] = [
  {
    name: 'Two lamps running', meter: four,
    call: '1 1 3 1 5 3 1 3 | 1 1 3 1 5:2 -:2 | 5 5 4 3 4 4 3 2 | 3 2 1 2 5:2 -:2', callOver: 'h h a h',
    answer: '8 8 7 6 7 7 6 5 | 6 6 5 4 5:2 -:2 | 4 3 4 5 4 3 2 3 | 1:2 5, 5, 1:2 -:2', answerOver: 's h a h',
    onward: '4 3 4 5 4 5 6 7 | 8:2 5 5 8:2 -:2', onwardOver: 'a h',
  },
  {
    name: 'Rope across the harbour', meter: four,
    call: '5:3 4 5:2 8:2 | 7 6 5 4 5:4 | 5:3 4 5:2 3:2 | 4 3 2 3 1:2 -:2', callOver: 'h s h a',
    answer: '3 4 5 3 4 5 6 4 | 5:2 8:2 7 6 5:2 | 4 5 4 3 2 3 2 7, | 1:3 5, 1:2 -:2', answerOver: 'h s a h',
    onward: '4 5 4 3 2 3 4 6 | 5:3 5, 5:2 -:2', onwardOver: 'a h',
  },
  {
    name: 'Last one on the quay', meter: four,
    call: '8 5 8 5 9 8 7 6 | 5 3 5 3 6 5 4 3 | 4:2 4 5 6 5 4 6 | 5:2 8:2 5:2 -:2', callOver: 'h h s h',
    answer: '8 5 8 5 9 8 7 6 | 5 3 5 3 6 5 4 3 | 2 3 4 2 3 4 5 7, | 1 1 5, 5, 1:2 -:2', answerOver: 'h h a h',
    onward: '2 3 4 2 3 4 5 6 | 7 7 5 5 7:2 -:2', onwardOver: 'a a',
  },
]

/** Inside a shop, warm, with a kettle on. */
export const shop: readonly Tune[] = [
  {
    name: 'The lamp-maker', meter: six,
    call: '5:2 3 5:2 6 | 5:2 3 1:3 | 2:2 3 4:2 5 | 3:5 -', callOver: 'h h a h',
    answer: '8:2 5 6:2 5 | 4:2 3 2:3 | 3 4 3 2:2 7, | 1:5 -', answerOver: 's a a h',
    onward: '3 4 5 6:2 5 | 5:5 -', onwardOver: 's h',
  },
  {
    name: 'Thread and wax', meter: six,
    call: '1:2 5 3:2 5 | 2:2 5 3:3 | 1:2 5 3:2 5 | 4 3 2 1:3', callOver: 'h a h h',
    answer: '3:2 4 5:3 | 6:2 5 4:3 | 3 2 1 2:2 7, | 1:5 -', answerOver: 'h s a h',
    onward: '3 2 1 2:2 3 | 5:5 -', onwardOver: 'a h',
  },
]

/** What the one string in the dark plays before anything is lit. All questions, no answers. */
export const embers: readonly string[] = [
  '1 2 3:6',
  '5 4 3:2 2:4',
  '1 2 3:2 5:4',
  '8 7 5:6',
  '6 5 4:6',
  '3 2 3 5:5',
]
