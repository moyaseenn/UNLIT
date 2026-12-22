/**
 * The sentences the engine writes itself, next to Git's own words: what is
 * wrong, what was found and what was wanted. A fourteen-year-old reads them at
 * night in a game, so they stay short, calm and plain.
 */
import { expect, it } from 'vitest'
import { cases } from './cases'
import { judge, problems } from './play'
import { wrong } from './tries'

/** Words that belong to a school or a machine, praise, and signs that shout or hedge. */
const NOT_OURS =
  /\b(?:lessons?|tasks?|exercises?|checks?|courses?|students?|kids|correct(?:ly)?|incorrect|display(?:s|ed|ing)?|reconcile|great|awesome|oops|simply|just|easy)\b|\bpractice (?:git|area|folder|repository|copy|origin)\b|[!?;—–]|\p{Extended_Pictographic}/iu

/** Odd lines, each for a refusal that no other list in these tests runs into. */
const ODD = [
  'git',
  'git log -x',
  'git log --nothere',
  'git diff --nothere',
  'git -x status',
  'git rebase main',
  'git status > out.txt',
  'git status | cat',
  'git push origin :main',
  'git push origin main:',
  'git push origin nothere',
  'git remote remove nothere',
  'git remote show origin',
  'git config nothere.name',
  'git config user.name a b c',
  'git branch -m',
  'git branch -d',
  'git branch -d main',
  'git reset --hard nothere',
  'git reset --hard fare.py',
  'git restore',
  'git restore nothere.py',
  'git rm',
  'git rm nothere.py',
  'git switch',
  'git switch -c',
  'git switch -',
  'git merge',
  'git merge --continue',
  'git merge fare.py',
  'git clone',
  'git clone nowhere.git',
  'git show nothere',
  'git rev-parse nothere',
  'review',
  'review maybe',
  'review changes',
  'edit',
  'cat',
  'cat nothere.md',
  'cd nowhere',
  'ls nowhere',
  'vim fare.py',
]

it('every sentence is short and plain', { timeout: 60_000 }, async () => {
  const said = new Set<string>()
  const listen = async (exercise: string, code: string): Promise<void> => {
    const { checks, error } = await judge(exercise, code)
    for (const text of [error?.detail?.help, ...checks.flatMap(one => [one.gotText, one.wantText, one.error?.detail?.help])]) if (text) said.add(text)
  }
  for (const problem of problems) {
    await listen(problem.exercise!, '')
    await listen(problem.exercise!, 'git status')
    for (const { code } of 'wrong' in problem ? problem.wrong : []) await listen(problem.exercise!, code)
  }
  for (const [exercise, lines] of wrong) await listen(exercise, lines)
  for (const [exercise, before, line] of cases) await listen(exercise, `${before}\n${line}`)
  for (const line of ODD) for (const exercise of ['git-start-1', 'git-merge-3', 'git-conflict-1']) await listen(exercise, line)

  expect(said.size).toBeGreaterThan(400)
  const sentences = [...said].flatMap(text => text.split(/(?<=\.)\s+(?=[A-Z])/))
  expect(sentences.filter(text => NOT_OURS.test(text))).toEqual([])
  expect(sentences.filter(text => text.split(' ').length > 24)).toEqual([])
  expect(sentences.filter(text => !/^\S.*\.$/.test(text))).toEqual([])
})
