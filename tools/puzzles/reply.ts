/**
 * Git talks a lot, so what a player guesses is a piece of its last reply. These
 * are the rules for when such a piece is in there.
 */

/** What a player reads when Git has nothing to say. */
const SILENCE = 'Nothing at all.'

/**
 * Whether these lines stand together in a reply, each of them whole or at least
 * from its start. The number of a commit is not part of an answer, because
 * nobody can know it.
 */
export function within(reply: string, part: string): boolean {
  if (part === SILENCE) return !reply.trim()
  const said = reply.split('\n').map(l => l.trim().replace(/^[0-9a-f]{7}(\.\.[0-9a-f]{7})? +/, ''))
  const wanted = part.split('\n').map(l => l.trim())
  return said.some((_, at) => wanted.every((w, i) => said[at + i]?.startsWith(w)))
}

/** The same for a wrong answer, which may not be in there in any form. */
export const mentions = (reply: string, part: string): boolean => within(reply, part) || (part !== SILENCE && reply.includes(part))
