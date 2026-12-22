/**
 * The four small projects the exercises are about, and how each exercise finds
 * them: what is saved already, what was edited, what a teammate did.
 */

import { copyOf, HOME, SETTINGS, OWNER, signature, TEAMMATE, type Computer } from './computer'
import { Files } from './files'
import { Repo } from './repo'
import { scenarios, type Seed } from './scenarios'

/** What stands in a file at first, after the usual edit, and after an edit with a mistake in it. */
type Texts = [first: string, edited: string, wrong?: string]

interface Project {
  files: Record<string, Texts>
  /** the program once it was edited a second time */
  later: string
  /** a loose file Git has never been told about */
  notes: string
  /** the file a teammate works on, and the message that goes with it */
  other: string
  change: string
  open: string
  crew: { name: string; email: string }
}

const PROJECTS: Record<string, Project> = {
  station: {
    files: {
      'fare.py': ['def fare(rides):\n    return rides * 3\n', 'def fare(rides):\n    return rides * 4\n'],
      'test_fare.py': [
        'from fare import fare\nassert fare(2) == 6\n',
        'from fare import fare\nassert fare(2) == 8\n',
        'from fare import fare\nassert fare(2) == 7\n',
      ],
      'route.py': ['destination = "Hill"\n', 'destination = "Bay"\n'],
      'guide.md': [
        'A ride costs 3 coins.\nNext stop is Hill.\n',
        'A ride costs 4 coins.\nNext stop is Hill.\n',
        'A ride costs 5 coins.\nNext stop is Hill.\n',
      ],
    },
    later: 'def fare(rides):\n    return rides * 9\n',
    notes: 'notes.txt',
    other: 'route.py',
    change: 'Update destination',
    open: 'Open station',
    crew: { name: 'Station Crew', email: 'station@example.com' },
  },
  press: {
    files: {
      'copies.py': [
        'def price(count):\n    return count * 5\n',
        'def price(count):\n    return count * 6\n',
        'def price(count):\n    return count * 7\n',
      ],
      'test_copies.py': [
        'from copies import price\nassert price(3) == 15\n',
        'from copies import price\nassert price(3) == 18\n',
        'from copies import price\nassert price(3) == 16\n',
      ],
      'paper.py': ['stock = "Gloss"\n', 'stock = "Linen"\n', 'stock = "Card"\n'],
      'poster.md': ['One copy costs 5 coins.\nPaper is Gloss.\n', 'One copy costs 6 coins.\nPaper is Gloss.\n'],
    },
    later: 'def price(count):\n    return count * 9\n',
    notes: 'draft.txt',
    other: 'paper.py',
    change: 'Update paper',
    open: 'Open print shop',
    crew: { name: 'Print Crew', email: 'press@example.com' },
  },
  bakery: {
    files: {
      'bread.py': [
        'def bill(loaves):\n    return loaves * 2\n',
        'def bill(loaves):\n    return loaves * 3\n',
        'def bill(loaves):\n    return loaves + 3\n',
      ],
      'test_bread.py': [
        'from bread import bill\nassert bill(4) == 8\n',
        'from bread import bill\nassert bill(4) == 12\n',
        'from bread import bill\nassert bill(4) == 11\n',
      ],
      'oven.py': ['minutes = 18\n', 'minutes = 20\n', 'minutes = 22\n'],
      'menu.md': ['One loaf costs 2 coins.\n', 'One loaf costs 3 coins.\n', 'One loaf costs 4 coins.\n'],
    },
    later: 'def bill(loaves):\n    return loaves * 4\n',
    notes: 'orders.txt',
    other: 'oven.py',
    change: 'Longer bake',
    open: 'Open bakery',
    crew: { name: 'Bakery Crew', email: 'bakery@example.com' },
  },
  harbor: {
    files: {
      'rent.py': [
        'def hire(hours):\n    return hours * 7\n',
        'def hire(hours):\n    return hours * 8\n',
        'def hire(hours):\n    return hours + 8\n',
      ],
      'test_rent.py': [
        'from rent import hire\nassert hire(3) == 21\n',
        'from rent import hire\nassert hire(3) == 24\n',
        'from rent import hire\nassert hire(3) == 32\n',
      ],
      'dock.py': ['pier = "North"\n', 'pier = "South"\n', 'pier = "East"\n'],
      'rates.md': ['An hour costs 7 coins.\n', 'An hour costs 8 coins.\n', 'An hour costs 9 coins.\n'],
    },
    later: 'def hire(hours):\n    return hours * 9\n',
    notes: 'crew.txt',
    other: 'dock.py',
    change: 'Switch piers',
    open: 'Open harbor',
    crew: { name: 'Harbor Crew', email: 'harbor@example.com' },
  },
}

const NOTES = 'My private draft for later.\n'

/** A project to try things on when no exercise is named. */
const PLAIN: Seed = { remote: true }

const ready = new Map<string, Promise<Computer>>()

/** The starting point of an exercise. Built once; every run gets a copy of its own. */
export async function worldOf(exercise?: string): Promise<Computer> {
  const name = exercise ?? ''
  let made = ready.get(name)
  if (!made) {
    made = build(scenarios[name]?.seed ?? PLAIN)
    ready.set(name, made)
    made.catch(() => ready.delete(name))
  }
  return copyOf(await made)
}

async function build(seed: Seed): Promise<Computer> {
  const name = seed.project ?? 'station'
  const project = PROJECTS[name]!
  const files = new Files()
  const dir = `${HOME}/${name}`
  const server = `${HOME}/${name}.git`
  const computer: Computer = { files, cwd: dir, time: 1_788_285_600 }
  files.makeFolder(SETTINGS)
  files.write(SETTINGS + '/config', `[user]\n\tname = ${OWNER.name}\n\temail = ${OWNER.email}\n`)

  const first = Object.entries(project.files).map(([path, [text]]): [string, string] => [path, text])
  if (seed.conflict) first.find(([path]) => path === seed.conflict!.file)![1] = seed.conflict.initial + '\n'
  const edited = (path: string): string => seed.texts?.[path] ?? project.files[path]![seed.bad === path ? 2 : 1]!

  /** Edits some files, stages them and saves them, as one of the two people here. */
  const save = async (repo: Repo, texts: Iterable<[string, string]>, message: string, mate = false): Promise<void> => {
    const list = [...texts]
    for (const [path, text] of list) repo.put(path, text)
    await repo.stage(list.map(([path]) => path))
    const state = await repo.state()
    const who = { ...signature(computer, state), ...(mate ? TEAMMATE : {}) }
    await repo.move(state, await repo.commit(message, state.head ? [state.head] : [], who, who))
  }
  const send = async (from: Repo, to: Repo, branch: string): Promise<void> => {
    const state = await from.state()
    const id = state.branches.get(branch)!
    to.receive(from, id, state.history)
    await to.point('refs/heads/' + branch, id)
    await from.point('refs/remotes/origin/' + branch, id)
  }
  const link = async (repo: Repo): Promise<void> => {
    await repo.set('remote.origin.url', server)
    await repo.set('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*')
  }

  if (seed.fresh) {
    files.makeFolder(dir)
    for (const [path, text] of first) files.write(`${dir}/${path}`, text)
    if (seed.openedOn) await Repo.create(files, dir, seed.openedOn)
    return computer
  }

  const repo = await Repo.create(files, dir, 'main')
  await save(repo, first, project.open)

  if (seed.sync) {
    // The copy was made first, and the teammate sent something new after that.
    const shared = await Repo.create(files, server, 'main', true)
    computer.server = server
    await link(repo)
    await send(repo, shared, 'main')
    await repo.set('branch.main.remote', 'origin')
    await repo.set('branch.main.merge', 'refs/heads/main')
    if (seed.sync === 'clone') {
      files.remove(dir)
      return { ...computer, cwd: HOME, crew: project.crew }
    }
    const theirs = await Repo.create(files, '/mate', 'main')
    const state = await repo.state()
    theirs.receive(repo, state.head!, state.history)
    await theirs.point('refs/heads/main', state.head!)
    await save(theirs, [...first, [project.other, project.files[project.other]![1]]], project.change, true)
    await send(theirs, shared, 'main')
    files.remove('/mate')
  } else {
    if (seed.proposal) {
      const before = await repo.state()
      const opened = before.history.get(before.head!)!
      await repo.point('refs/heads/' + seed.topic, opened.id)
      await repo.enter(seed.topic!)
      const texts = seed.proposal.map((path): [string, string] => [path, seed.conflict ? seed.conflict.incoming + '\n' : edited(path)])
      await save(repo, texts, 'Propose change', !seed.sendTopic)
      await repo.enter('main')
      await repo.restore(seed.proposal.map(path => [path, opened.tree.get(path)]))
      computer.previous = seed.topic
      if (!seed.sendTopic) computer.proposal = { branch: seed.topic!, files: seed.proposal }
      if (seed.conflict) await save(repo, [[seed.conflict.file, seed.conflict.current + '\n']], 'Update ' + seed.conflict.file)
      else if (seed.diverged) await save(repo, [[project.other, project.files[project.other]![1]]], project.change)
    }
    if (seed.remote) {
      const shared = await Repo.create(files, server, 'main', true)
      computer.server = server
      await link(repo)
      if (seed.remote !== 'empty') await send(repo, shared, 'main')
    }
    if (seed.saved) await save(repo, seed.saved.map(path => [path, edited(path)]), 'Save local update')
    if (seed.onTopic) {
      const state = await repo.state()
      const there = state.history.get(state.branches.get(seed.topic!)!)!.tree
      await repo.enter(seed.topic!)
      await repo.restore(there)
      computer.previous = 'main'
    }
  }

  for (const path of seed.edit ?? []) repo.put(path, edited(path))
  await repo.stage(seed.ready ?? [])
  if (seed.later) repo.put(seed.later, project.later)
  if (seed.notes) repo.put(project.notes, seed.notes === true ? NOTES : seed.notes)
  return computer
}
