/** A command that did not run, with Git's words for it and one sentence of help. */

import type { Word } from './words'

interface Reason {
  /** a short name for the kind of trouble, for the explainer */
  reason: string
  /** the word on the line that caused it */
  word?: Word
  /** the name that was not found, and the closest one that exists */
  name?: string
  near?: string
  /** the line that says what is wrong, when it is not the first one */
  key?: string
}

export class Refusal extends Error {
  constructor(
    /** what the terminal shows */
    readonly said: string,
    /** what to do about it, in one plain sentence */
    readonly help: string,
    readonly why: Reason,
  ) {
    super(why.key ?? said.split('\n')[0]!)
  }
}
