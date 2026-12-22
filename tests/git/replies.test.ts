/** The engine's replies next to the ones the real Git gave. */
import { describe, expect, it } from 'vitest'
import { cases } from './cases'
import { lastReply } from './play'
import { replies } from './replies.json'

/**
 * What the game leaves out of Git's words on purpose:
 *   - advice, in brackets, after `hint:` or in the last lines, because it names
 *     commands nobody has met yet and changes from one version to the next
 *   - the names of branches beside a commit, unless they were asked for
 *   - the counting while objects travel
 * and then the empty lines and spaces that are left behind.
 */
const lean = (text: string): string =>
  text
    .replace(/\nUse '--' to separate paths from revisions, like this:\n.*|\nConsider "git merge --quit".*|\nSee git-pull\(1\) for details\.[^]*/, '')
    .split('\n')
    .filter(line => !/^(\s*\(.*\)$|hint:|remote: |Unpacking objects:)/.test(line))
    .map(line =>
      line
        .replace(/^(no(?:thing| changes) .*) \((?:use|create\/copy) .*\)$/, '$1')
        .replace(/^([*|\\/ ]*(?:commit )?[0-9a-f]{7,40}) \([^)]+\)/, '$1')
        .trimEnd(),
    )
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd()

describe('the most common commands answer like the real Git', () => {
  it('has a recorded reply for each', () => {
    expect(replies).toHaveLength(cases.length)
  })

  it.each(cases.map((one, i) => [...one, replies[i]!] as const))('%s after %j: %s', async (exercise, before, line, real) => {
    expect(await lastReply(exercise, before ? `${before}\n${line}` : line)).toBe(lean(real))
  })
})
