/** How a typed line is read: quotes, signs, options, and the names people misspell. */
import { describe, expect, it } from 'vitest'
import { demo } from '../../src/engine/git/core'
import { nearest } from '../../src/engine/git/spelling'
import { expand, fits, split } from '../../src/engine/git/words'

const words = (line: string): string[][] => split(line).map(command => command.words.map(word => word.text))
const refused = async (exercise: string, code: string) => (await demo(exercise, code)).error

describe('splitting a line', () => {
  it.each([
    ['git status', [['git', 'status']]],
    ['  git   status  ', [['git', 'status']]],
    ['git status # look first', [['git', 'status']]],
    ['# only a note', []],
    ['git commit -m "Raise the fare"', [['git', 'commit', '-m', 'Raise the fare']]],
    ["git commit -m 'Raise the fare'", [['git', 'commit', '-m', 'Raise the fare']]],
    ['git commit -m “Raise the fare”', [['git', 'commit', '-m', 'Raise the fare']]],
    ['git commit -m ‘Raise the fare’', [['git', 'commit', '-m', 'Raise the fare']]],
    ['git commit -m"Raise the fare"', [['git', 'commit', '-mRaise the fare']]],
    ['git commit -m "Hill\'s stop"', [['git', 'commit', '-m', "Hill's stop"]]],
    ['git commit -m "Say \\"hi\\""', [['git', 'commit', '-m', 'Say "hi"']]],
    ['git commit -m Raise\\ fare', [['git', 'commit', '-m', 'Raise fare']]],
    ['git commit -m "Note #4"', [['git', 'commit', '-m', 'Note #4']]],
    ['git commit -m ""', [['git', 'commit', '-m', '']]],
    ['git add fare.py && git status', [['git', 'add', 'fare.py'], ['git', 'status']]],
    ['git add fare.py; git status;', [['git', 'add', 'fare.py'], ['git', 'status']]],
    ['git status —short', [['git', 'status', '--short']]],
    ['git status –s', [['git', 'status', '-s']]],
    ['git checkout — fare.py', [['git', 'checkout', '--', 'fare.py']]],
    ['git diff main…new-fare', [['git', 'diff', 'main...new-fare']]],
  ])('%j', (line, parts) => expect(words(line)).toEqual(parts))

  it.each([
    ['git commit -m "Raise the fare', 'quote'],
    ['$ git status', 'prompt'],
    ['git status | cat', 'shell'],
    ['git status > out.txt >', 'shell'],
    ['&& git status', 'shell'],
    ['git status &&', 'shell'],
    ['echo $(git status)', 'shell'],
  ])('refuses %j', (line, reason) => {
    expect(() => split(line)).toThrow(expect.objectContaining({ why: expect.objectContaining({ reason }) }))
  })
})

describe('patterns', () => {
  it.each([
    ['fare.py', '*.py', true],
    ['fare.py', '*', true],
    ['fare.py', 'f*.p?', true],
    ['fare.py', '*a*e*', true],
    ['fare.py', '*.md', false],
    ['fare.py', 'fare', false],
    ['fare.py', 'fare.py?', false],
    ['', '*', true],
  ])('%s against %s', (name, pattern, answer) => expect(fits(name, pattern)).toBe(answer))

  it('answers at once when a pattern is nothing but stars', () => {
    const began = performance.now()
    expect(fits('a'.repeat(3000), '*a'.repeat(900) + 'b')).toBe(false)
    expect(performance.now() - began).toBeLessThan(100)
  })

  it('leaves a pattern in quotes to Git, as a shell does', () => {
    const [command] = split('git add *.py "*.md"')
    expect(expand(command!.words, ['a.md', 'a.py', 'b.py', '.git']).map(word => word.text)).toEqual(['git', 'add', 'a.py', 'b.py', '*.md'])
  })
})

describe('spelling', () => {
  it.each([
    ['stauts', 'status'],
    ['statsu', 'status'],
    ['stat', 'status'],
    ['comit', 'commit'],
    ['commmit', 'commit'],
    ['psuh', 'push'],
    ['pus', 'push'],
    ['swich', 'switch'],
    ['swtich', 'switch'],
    ['brnach', 'branch'],
    ['barnch', 'branch'],
    ['marge', 'merge'],
    ['chekout', 'checkout'],
    ['resotre', 'restore'],
    ['dif', 'diff'],
    ['lgo', 'log'],
    ['shwo', 'show'],
    ['fecth', 'fetch'],
    ['pul', 'pull'],
    ['clon', 'clone'],
    ['intit', 'init'],
    ['remot', 'remote'],
    ['adds', 'add'],
    ['upload', 'push'],
    ['save', 'commit'],
    ['history', 'log'],
  ])('git %s means git %s', async (typed, meant) => {
    const error = await refused('git-push-1', `git ${typed}`)
    // `git history` is a real command of newer versions, with no job here.
    if (typed === 'history') expect(error).toMatchObject({ detail: { reason: 'unknown-command' } })
    else expect(error).toMatchObject({ detail: { near: meant, name: typed } })
  })

  it.each([
    ['gti status', 'git'],
    ['gut status', 'git'],
    ['Git status', 'git'],
    ['gitstatus', 'git status'],
    ['git-status', 'git status'],
    ['status', 'git status'],
    ['ct fare.py', 'cat'],
    ['approve', 'review'],
  ])('%s', async (line, near) => expect(await refused('git-push-1', line)).toMatchObject({ detail: { near } }))

  it('does not guess when nothing is close', () => {
    expect(nearest('zebra', ['main', 'reroute'])).toBeUndefined()
    expect(nearest('a', ['b'])).toBeUndefined()
    expect(nearest('', ['main'])).toBeUndefined()
  })

  it('takes the closest of several', () => {
    expect(nearest('fare-synk', ['fare', 'fare-sync', 'fare-fix'])).toBe('fare-sync')
    expect(nearest('FARE.PY', ['route.py', 'fare.py'])).toBe('fare.py')
  })
})

describe('options', () => {
  it.each([
    ['git status -sb', 'git status --short --branch'],
    ['git log -1 --oneline', 'git log --oneline --max-count=1'],
    ['git log -n1 --oneline', 'git log --oneline -n 1'],
    ['git branch --show', 'git branch --show-current'],
    ['git --no-pager log --oneline', 'git log --oneline'],
  ])('%s is %s', async (line, same) => {
    const [a, b] = [await demo('git-push-1', line), await demo('git-push-1', same)]
    expect(a.error).toBeUndefined()
    expect(a.out).toBe(b.out)
  })

  it.each([
    ['git status --shrot', '--short'],
    ['git status --sho', '--short'],
    ['git status -short', '--short'],
    ['git log --onelin', '--oneline'],
    ['git switch --creat', undefined],
    ['git commit --massage "x"', '--message'],
  ])('%s', async (line, near) => {
    const error = await refused('git-push-1', line)
    expect(error?.detail?.near).toBe(near)
  })

  it('names a real option that has no job here, and does not call it unknown', async () => {
    expect(await refused('git-push-1', 'git push --force origin main')).toMatchObject({
      message: '--force is not used here',
      detail: { reason: 'outside', name: '--force' },
    })
  })
})

describe('names that mean something to JavaScript', () => {
  it.each(['constructor', 'toString', '__proto__', 'hasOwnProperty'])('%s is only a word', async name => {
    for (const line of [`git ${name}`, name, `git remote ${name}`, `git switch ${name}`, `git push ${name}`, `git config ${name}.x`, `git log ${name}`, `git add ${name}`, `review ${name}`, `git status --${name}`]) {
      expect(await refused('git-push-1', line), line).toMatchObject({ kind: 'Git' })
    }
    const { trace, error } = await demo('git-push-1', `git switch -c ${name}`)
    if (name === '__proto__') expect(error).toBeUndefined()
    const last = trace.findLast(event => event.k === 'repo')
    expect(last?.k === 'repo' && last.repo.branch).toBe(name)
    expect(last?.k === 'repo' && Object.hasOwn(last.repo.refs, name)).toBe(true)
  })
})
