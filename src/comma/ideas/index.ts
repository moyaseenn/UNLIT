/** Every idea Comma can be taught. */
import type { Idea } from '../types'
import { atLeast } from './at-least'
import { firstTime } from './first-time'
import { handBack } from './hand-back'
import { mustChange } from './must-change'
import { startOnce } from './start-once'
import { stopsBefore } from './stops-before'
import { twoNames } from './two-names'

export const ideas: Idea[] = [atLeast, startOnce, handBack, twoNames, stopsBefore, mustChange, firstTime]
