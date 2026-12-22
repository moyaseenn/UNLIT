/** What a command leaves behind, where the words on the screen do not show it. */
import { describe, expect, it } from 'vitest'
import { demo } from '../../src/engine/git/core'
import type { RepoView } from '../../src/engine/types'

/** The repository after the last line. */
async function after(exercise: string | undefined, code: string): Promise<RepoView> {
  const { trace, error } = await demo(exercise, code)
  expect(error).toBeUndefined()
  const last = trace.findLast(event => event.k === 'repo')
  return last!.k === 'repo' ? last!.repo : (undefined as never)
}
type FileState = RepoView['files'][number]['state']
const files = (repo: RepoView, state: FileState): string[] => repo.files.filter(file => file.state === state).map(file => file.name)

describe('moving', () => {
  it('git checkout HEAD stays on the branch', async () => expect((await after('git-sync-2', 'git checkout HEAD')).branch).toBe('main'))

  it('a new branch takes unsaved edits along', async () => {
    const repo = await after('git-branch-1', 'echo "Rain." > guide.md\ngit switch -c idea')
    expect(repo.branch).toBe('idea')
    expect(files(repo, 'changed')).toContain('guide.md')
  })

  it('git switch - goes back and forth', async () => {
    expect((await after('git-merge-3', 'git switch fare-sync\ngit switch -')).branch).toBe('main')
    expect((await after('git-merge-3', 'git switch fare-sync\ngit switch -\ngit switch -')).branch).toBe('fare-sync')
  })

  it('a switch that would lose an edit changes nothing', async () => {
    const { trace, error } = await demo('git-merge-3', 'echo "fare = 9" > fare.py\ngit switch fare-sync')
    expect(error?.message).toContain('would be overwritten by checkout')
    const repos = trace.flatMap(event => (event.k === 'repo' ? [event.repo] : []))
    expect(repos.at(-1)).toEqual(repos.at(-2))
  })
})

describe('merging', () => {
  it('a straight line needs no new commit', async () => {
    const [before, now] = [await after('git-merge-1', ''), await after('git-merge-1', 'git merge detour')]
    expect(now.commits).toHaveLength(before.commits.length)
    expect(now.refs.main).toBe(now.refs.detour)
  })

  it('--no-ff makes one, with two parents', async () => {
    const repo = await after('git-merge-1', 'git merge --no-ff detour')
    expect(repo.commits.find(commit => commit.id === repo.refs.main)?.parents).toHaveLength(2)
  })

  it('a conflict leaves the merge open until it is saved or left', async () => {
    const open = await after('git-conflict-1', 'git merge platform')
    expect(files(open, 'conflict')).toEqual(['guide.md'])
    expect(open.merging).toBeTruthy()
    const left = await after('git-conflict-1', 'git merge platform\ngit merge --abort')
    expect(left).toEqual(await after('git-conflict-1', ''))
    const saved = await after('git-conflict-1', 'git merge platform\nedit file "Fare 4. Stop Bay."\ngit add guide.md\ngit commit -m "Join them"')
    expect(saved.merging).toBeFalsy()
    expect(saved.commits.find(commit => commit.id === saved.refs.main)?.parents).toHaveLength(2)
  })

  it('git checkout -b in the middle keeps the conflict but forgets the merge', async () => {
    const repo = await after('git-conflict-1', 'git merge platform\ngit checkout -b aside')
    expect(repo.branch).toBe('aside')
    expect(files(repo, 'conflict')).toEqual(['guide.md'])
    expect(repo.merging).toBeFalsy()
  })
})

describe('names Git makes up', () => {
  /** The line for the newest commit after the last command. */
  const newest = async (code: string): Promise<string> => (await demo('git-merge-3', `${code}\ngit log --oneline -1`)).out.trimEnd().split('\n').at(-1)!.slice(8)

  it('a merge without a name takes the linked branch, and writes its name in full', async () =>
    expect(await newest('git branch -u origin/main\ngit commit --allow-empty -m "Mine"\ngit switch -c aside HEAD~1\ngit commit --allow-empty -m "Theirs"\ngit push origin aside\ngit switch main\ngit branch -u origin/aside\ngit merge')).toBe(
      "Merge remote-tracking branch 'refs/remotes/origin/aside'",
    ))

  it('the sign - becomes the name it stands for', async () =>
    expect(await newest('git switch fare-sync\ngit switch main\ngit merge -')).toBe("Merge branch 'fare-sync'"))
})

describe('remotes', () => {
  it('a deleted branch takes its link along', async () => {
    const { out } = await demo('git-push-3', 'git push -u origin main\ngit switch -c idea\ngit branch -D main\ngit switch -c main\ngit push')
    expect(out).toContain('fatal: The current branch main has no upstream branch.')
  })


  it('a fetch moves only the remote branch', async () => {
    const [before, now] = [await after('git-sync-2', ''), await after('git-sync-2', 'git fetch origin')]
    expect(now.refs.main).toBe(before.refs.main)
    expect(now.refs['origin/main']).not.toBe(before.refs['origin/main'])
  })

  it('a pushed branch is there for the next one who copies the project', async () => {
    const repo = await after('git-push-1', 'git switch -c idea\ngit push -u origin idea')
    expect(repo.refs['origin/idea']).toBe(repo.refs.idea)
  })
})

describe('without an exercise', () => {
  it('starts in a small project with an origin', async () => {
    const { out, error } = await demo(undefined, 'git status\ngit remote')
    expect(error).toBeUndefined()
    expect(out).toBe('On branch main\nnothing to commit, working tree clean\norigin\n')
  })

  it('an unknown exercise is a mistake of the page, and is said loudly', async () => {
    await expect(demo('git-nowhere-1', 'git status')).rejects.toThrow('no Git scenario called git-nowhere-1')
  })
})

describe('limits', () => {
  it.each([
    ['too many commands', 'git status\n'.repeat(41)],
    ['too much text', 'echo ' + 'a'.repeat(4000)],
  ])('%s', async (_name, code) => {
    const { error } = await demo(undefined, code)
    expect(error?.detail?.reason).toBe('too-long')
  })
})
