/** The little words that hold a sentence together, sorted by what they do. */

const words = (list: string): Set<string> => new Set(list.trim().split(/\s+/))

/** They turn the next thing that is said into its opposite. */
export const NEGATORS = words('not no never nothing nobody none nor neither without insteadof except hardly')

/** They may stand between two words of a phrase without getting in the way. */
export const FILLERS = words(`
  a the this that these those it itself be so very really just only too then now still even already anyway actually basically simply right well
  him her me you he she they we i my your his their our them of to do can will may there okay please like lol
`)

/** What a clause can start with, and what it then has to do with the one before. */
export type Tie = 'because' | 'so' | 'if' | 'but' | 'and' | 'or' | 'otherwise'
export const LINKS: Record<string, Tie> = {
  because: 'because', since: 'because', so: 'so', then: 'so', if: 'if', when: 'if', whenever: 'if', while: 'if', until: 'if', whether: 'if', unless: 'if',
  but: 'but', though: 'but', although: 'but', and: 'and', or: 'or', otherwise: 'otherwise', ifnot: 'otherwise',
}

/** Verbs that begin a piece of advice: "put it first". */
export const ADVICE = words(`
  put set do make give take write start move add hand return show say tell let use change subtract count create empty keep get send pass check
  reset place leave go begin remember try look change replace delete remove copy lower raise reduce store save print call turn switch place pull bring
`)

/** Verbs that only quote somebody or something: "you said more than ten". */
export const QUOTES = words('say ask check write use mean want test read type question tell put want look says')

/** Words that point at a group of people or things: "the ones older than ten". */
export const POINTERS = words('one those people anyone everyone everybody somebody someone who only just number child thing everything anything all for any which from somebody other whoever')

/** Words that nobody can leave out for long. Only key words, and none of these, is a heap. */
export const JOINTS = words(`
  a the this that these those it itself be to of for with from at in on into by because but so if when than and or while until as like what who which where how
  he she they you we i me him my your his their us them do can will must not have too up out off
`)

/** What may not follow what, in anything a person would write. Used to notice heaped and shuffled words. */
export const DETERMINERS = words('a the my your his her our their every')
export const PREPOSITIONS = words('of to for with from at in on into by')
export const CONJUNCTIONS = words('because but so if when than and or while until whether')
export const HELPERS = words('be do have must can will may')
export const SUBJECTS = words('he she they we i')
