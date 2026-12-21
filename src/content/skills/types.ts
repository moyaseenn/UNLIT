/**
 * What there is to know. Everything that decides what a player meets next reads
 * this map: which house teaches what, what has to be there first, what people
 * mix up, which bigger build uses it and which big problem proves it weeks later.
 */
export type CourseId = 'base' | '65' | '66' | '67' | 'ai' | 'math' | 'ml'

/** One thing a person has down, or not. */
export interface Skill {
  /** course.word.word, for example '65.loop.total' */
  id: string
  /** what they can do once they have it, said the way a ninth grader would: "add up the numbers in a list with a loop" */
  can: string
  /** direct prerequisites only, from any course. 'base.*' is school maths and everyday computer knowledge. */
  needs: string[]
  /** skills people take for this one, or swap with it */
  mixes?: string[]
  /** wrong ideas people really have about it, one plain sentence each, said the way they would say it */
  slips?: string[]
  /** how it shows: written from nothing, read and predicted, worked out by hand, or explained to somebody */
  shows: ('write' | 'read' | 'hand' | 'say')[]
}

/** One house. 2 to 6 new skills, three floors and a beacon. */
export interface Lesson {
  /** an id we already have ('65-loops') or a new one in the same style */
  id: string
  title: string
  /** what it is about in one sentence without jargon */
  idea: string
  skills: Skill[]
  /** false when we already have this house and it can stay as it is; true for a new one; 'grow' when ours has to teach more */
  isNew: boolean | 'grow'
}

/** The bigger build at the end of a street: an empty file, a real program, something you can use in the town afterwards. */
export interface Build {
  id: string
  title: string
  /** the whole job in a few sentences, original, never taken from anybody's assignment */
  job: string
  /** what stands in the town once it runs, and what you and your sister do with it */
  toy: string
  /** about how many lines a good answer has */
  lines: number
  uses: string[]
}

export interface Street { name: string; about: string; lessons: Lesson[]; build: Build }

/** A problem nobody has seen, weeks later, no hints, as big as a real course project. Then it breaks. Then you teach it. */
export interface Final {
  id: string
  title: string
  /** who needs it and why it matters to them */
  story: string
  /** the complete job: what goes in, what comes out, what must hold. Enough to write the tests from. */
  job: string
  lines: number
  uses: string[]
  /** what changes or fails after it works, so that it has to be fixed */
  breaks: string
  /** who has to learn what from you, and the wrong idea they start with */
  teach: string
}

/** Where the course's contents come from, so nothing gets lost. */
export interface Topic {
  /** a topic of the real course, in a few words */
  topic: string
  from: 'drake' | 'top'
  /** lesson ids that teach it; empty only with a reason */
  lessons: string[]
  why?: string
}

export interface Course { id: CourseId; name: string; streets: Street[]; finals: Final[]; topics: Topic[] }
