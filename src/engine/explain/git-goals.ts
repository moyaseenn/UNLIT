/**
 * Git ran every line, and something the job asks for is not so.
 *
 * The practice computer says in one sentence how things stand. This table lays
 * that sentence beside what each line did, so Glim can name the line that led
 * there. When no line did, the missing line is what is told.
 */
import { nearest } from '../git/spelling'
import type { TraceEvent } from '../types'
import { changes, filesIn, isCommand, namesOf, stepsOf, type Step } from './git-steps'
import { tick, type Finding, type Ways } from './say'

type Test = (s: Step) => boolean

/** One run, with short ways to find the step that matters. */
interface Run {
  steps: Step[]
  /** the sentence that would have been true */
  want: string
  last: (test: Test) => Step | undefined
  first: (test: Test) => Step | undefined
  /** the first line after this one that changed something */
  spoiled: (s: Step) => Step | undefined
  end: Step['after']
}

type Told = { species: string; say: Ways; more?: Ways; at?: Step; fix?: string }
type Tell = (r: Run, a: string, b: string) => Told

const is = (name: string): Test => s => isCommand(s, name)
const look = (kind: Step['look']): Test => s => s.look === kind
const has = (s: Step | undefined, ...words: string[]): boolean => !!s && s.words.some(w => words.includes(w))
const commits = (v: Step['after']): number => v.commits.length
const saves: Test = s => commits(s.after) > commits(s.before) && (isCommand(s, 'commit') || isCommand(s, 'merge'))
const L = (s: Step): string => `Line ${s.line}`

// --- sentences that many goals share ------------------------------------------------------

const missing = (say: Ways, more?: Ways, fix?: string): Told => ({ species: 'missing-rung', say, more, fix })

/** A look came first and the change after it, so the look is of the old state. */
function tooSoon(r: Run, seen: Step | undefined, what: string): Told {
  const after = seen && r.spoiled(seen)
  return {
    species: 'stale-loaf', at: seen,
    say: [seen && after && `${L(seen)} showed ${what}, and line ${after.line} changed something after that. So that look is old.`, `${what.charAt(0).toUpperCase() + what.slice(1)} changed after the last look at it.`],
    more: 'A look shows one moment. Put it after the last line that changes anything.',
  }
}

const SETS = { staged: 'the staged lines', waiting: 'the lines that are not staged' } as const
type Set = keyof typeof SETS
const STAGED_WORD = '`git diff --staged` shows what the next commit will save. Without that word, `git diff` shows what the commit would leave out.'
const NAMED = 'A name at the end of `git diff` keeps everything else away. Without a name, all changed files are shown.'
const namedIn = (s: Step): string[] => s.words.slice(2).filter(w => !w.startsWith('-'))

/**
 * Why a set of changed lines was never seen: the look came before the change, it
 * asked for the other set, it named another file, or there was no look at all.
 */
function unseen(r: Run, set: Set, { file, until, last }: { file?: string; until?: Step; last?: boolean } = {}): Told {
  const other = set === 'staged' ? 'waiting' : 'staged', early = until ? r.steps.slice(0, r.steps.indexOf(until)) : r.steps
  const lines = (which: Set): string => which === 'staged' ? `staged lines${file ? ` of ${tick(file)}` : ''}` : `lines${file ? ` of ${tick(file)}` : ''} that are not staged`
  const goal = lines(set)
  const right = early.findLast(look(set)), wrong = early.findLast(s => look(other)(s) && !!file && namedIn(s).includes(file)) ?? early.findLast(look(other))
  const names = right ? namedIn(right) : [], change = right && r.spoiled(right), late = until && r.steps.slice(r.steps.indexOf(until)).find(look(set))
  // `git diff --staged lamp.py` before `git add lamp.py` finds nothing to show.
  const hollow = right && !right.shown.length && (!names.length || !file || names.includes(file))
  if (right && change && change !== until && (last || hollow)) return tooSoon(r, right, hollow ? `no ${goal}` : `the ${goal}`)
  if (right && file && names.length && !names.includes(file)) return { species: 'wrong-hook', at: right, say: `${L(right)} names ${namesOf(names)}. The ${goal} were needed, and no line shows them.`, more: NAMED }
  if (right && names.length) return { species: 'mumbled-order', at: right, say: `${L(right)} names ${namesOf(names)}, so I showed ${names.length > 1 ? 'those files' : 'that file'} and left the others out.`, more: NAMED }
  if (wrong && file && namedIn(wrong).includes(file) && !wrong.shown.length) return { species: 'mumbled-order', at: wrong, say: `${L(wrong)} asks for the ${lines(other)}, and there are none. Its change is ${set === 'staged' ? 'staged already' : 'not staged'}.`, more: STAGED_WORD }
  if (wrong) return { species: 'mumbled-order', at: wrong, say: `${L(wrong)} showed ${wrong.shown.includes(file ?? '') ? `the ${lines(other)}` : SETS[other]}. ${set === 'staged' ? 'The staged ones' : 'The ones that are not staged'} are another set, and they were needed.`, more: STAGED_WORD }
  if (late) return { species: 'stale-loaf', at: late, say: `${L(late)} looks at ${SETS[set]}, and line ${until!.line} was there first. By then they were gone.`, more: 'Look first, then do the thing that cannot be taken back.' }
  return { ...missing(`No line shows the ${goal}${until ? ` before line ${until.line}` : ''}.`, STAGED_WORD), at: until ?? r.steps.at(-1) }
}

/** Two looks the wrong way round, or a look after the push. */
function outOfOrder(r: Run, first: Step | undefined, what: string, other: string): Told {
  const push = r.last(is('push')), pushed = other === 'the push' && push
  return {
    species: 'shuffler', at: first,
    say: [first && pushed && `Line ${push.line} pushed, and line ${first.line} showed ${what} after that. The job has them the other way round.`, first && !pushed && `${L(first)} showed ${what}, and ${other} came after that. The job has them the other way round.`, `${what.charAt(0).toUpperCase() + what.slice(1)} and ${other} are the wrong way round.`],
    more: 'Lines run from top to bottom. Put them in the order in which the job names the steps.',
  }
}

/** `git add` alone is no error, and it adds nothing. */
function emptyAdd(r: Run): Told | undefined {
  const add = r.last(s => isCommand(s, 'add') && s.words.length === 2)
  return add && { species: 'mumbled-order', at: add, say: `${L(add)} names no file after \`git add\`, so nothing was staged.`, more: 'Write the names of the files on the same line, with a space between them.', fix: 'git add lamp.py door.py' }
}

/** Which files a line picked, and what lies beside them. Only facts: the job says which ones belong. */
function picked(r: Run, step: Step | undefined, names: string, said: string): Told {
  const files = names.split(', '), upTo = step ? r.steps.slice(0, r.steps.indexOf(step) + 1) : r.steps
  const sweep = upTo.findLast(s => (isCommand(s, 'add') && s.words.some(w => ['.', '-A', '--all', '-u', '--update'].includes(w) || w.includes('*'))) || (isCommand(s, 'commit') && s.words.some(w => /^-[a-z]*a[a-z]*$|^--all$/.test(w))))
  const early = files.filter(f => filesIn(r.steps[0]!.before, 'staged', 'both').includes(f)), beside = filesIn((step ?? r.steps.at(-1)!).after, 'changed', 'both', 'staged').filter(f => !files.includes(f))
  const all = namesOf(files)
  return {
    species: 'hasty-packer', at: sweep ?? step ?? upTo.findLast(is('add')) ?? upTo.at(-1),
    say: [
      sweep && `${L(sweep)} takes every ${sweep.words.some(w => w.includes('*')) ? 'file that fits the `*`' : 'changed file'} at once. ${said} ${all}.`,
      early.length > 0 && early.length < files.length && `${said} ${all}. ${namesOf(early)} ${early.length > 1 ? 'were' : 'was'} staged before line 1.`,
      beside.length > 0 && `${said} ${all}. Changed and left out: ${namesOf(beside, 3)}.`,
      `${said} ${all}. That is not the set of files the job names.`,
    ],
    more: step ? 'A commit saves everything that is staged at that moment, and nothing else. Lay the list beside the files the job names.' : 'Lay this list beside the files the job names. `git add` puts a file in, `git restore --staged` takes it out again.',
  }
}

/** You are not where the job needs you. */
function place(r: Run, now: string): Told {
  const need = /current branch is (\S+)\.$/.exec(r.want)?.[1] ?? 'main', move = r.last(s => s.before.branch !== s.after.branch && s.before.branch !== null)
  const walk = 'You stay on a branch until a line moves you. `git switch` and a name do that.', again = r.last(s => isCommand(s, 'init') && s.before.branch !== null)
  if (move && (has(move, '-m', '-M', '--move'))) return { species: 'wrong-hook', at: move, say: `${L(move)} changed the name of the branch from ${tick(move.before.branch!)} to ${tick(now)}. ${tick(need)} was needed.` }
  if (move) return { species: 'wrong-perch', at: move, say: `${L(move)} moved you from ${tick(move.before.branch!)} to ${tick(now)}, and you are still there. ${tick(need)} was needed.`, more: walk }
  const made = r.first(s => !(need in s.before.refs) && need in s.after.refs), born = r.first(s => s.before.branch === null && s.after.branch === now)
  if (made) return { species: 'wrong-perch', at: made, say: `${L(made)} made ${tick(need)} and left you where you were. You are still on ${tick(now)}.`, more: '`git branch` and a name only make a branch. `git switch` and the name move you onto it.', fix: 'git switch garden' }
  if (again && has(again, need)) return { species: 'missing-rung', at: again, say: `There is a repository here already, so line ${again.line} starts nothing new. The branch is still called ${tick(now)}.`, more: '`git branch -m` and a name change what the branch you are on is called.', fix: 'git branch -m garden' }
  if (need in r.end.refs) return { species: 'wrong-perch', at: r.steps.at(-1), say: `You are on ${tick(now)}, and no line moves you to ${tick(need)}.`, more: walk, fix: 'git switch garden' }
  if (born) return { species: 'mumbled-order', at: born, say: `${L(born)} started the repository, and its first branch is called ${tick(now)}. ${tick(need)} was needed.`, more: 'Without a name, the first branch gets the usual one. `-b` and a name after `git init` choose it.', fix: 'git init -b garden' }
  return { species: 'missing-rung', at: r.steps.at(-1), say: `You are on ${tick(now)}, and no line makes a branch called ${tick(need)}.`, more: walk }
}

/** Something should have been on the screen while the branch still had its first name. */
function firstName(r: Run, name: string, what: string): Told {
  if (r.end.branch === name) return { ...missing(`The branch is called ${tick(name)} all the way through. ${what} came, and no other name either.`, 'The job goes in steps: the first name, a look at it, then the new name.'), at: r.steps.at(-1) }
  const change = r.first(s => s.before.branch === name && s.after.branch !== name), born = r.first(s => s.before.branch === null && s.after.branch !== null)
  if (change) return { species: 'stale-loaf', at: change, say: `${L(change)} changed the name from ${tick(name)} to ${tick(change.after.branch ?? '')}. ${what} came before that.`, more: 'After a change the old state is gone from the screen. Look first, then change it.' }
  return { species: 'missing-rung', at: born, say: [born && `${L(born)} called the branch ${tick(born.after.branch!)} from the start. It was never called ${tick(name)}, so there was nothing to show.`, `The branch was never called ${tick(name)}.`], more: 'The job goes in steps: the first name, a look at it, then the new name.' }
}

const STEP_TOO_MANY = 'Lay your lines beside the job. A line that nothing in the job asks for can go.'
const TWO_DOTS = 'Two dots compare the two ends. Three dots start where the branches parted, so only the proposal is shown.'

// --- the table ------------------------------------------------------------------------------

const GOALS: [RegExp, Tell][] = [
  // a repository, and where you are in it
  [/^The repository is in a new folder called (.+), and not in this one\.$/, (r, name) => ({
    species: 'wrong-perch', at: r.first(is('init')), say: `The word after \`git init\` made a new folder ${tick(name)}, and the repository is in there. This folder still has none.`,
    more: 'Without a name after it, `git init` starts the repository in the folder you are in.',
  })],
  [/^(This folder has no repository|There is no repository here) yet\.$/, r => ({ ...missing('No line starts a repository, so Git is not watching this folder.', '`git init` starts one. Nearly every other Git command needs it first.'), at: r.steps.at(-1) })],
  [/^The current branch is (\S+)\.$/, place],
  [/^No branch is current\.$/, r => ({ species: 'wrong-perch', at: r.last(s => s.before.branch !== s.after.branch), say: 'You are on a single commit, and on no branch at all.', more: 'A new commit made here belongs to no branch. `git switch` and the name of a branch bring you back.' })],
  [/^A branch name was shown, but the branch changed after that\.$/, r => tooSoon(r, r.last(s => s.look === 'name' || s.look === 'files'), 'the name of the branch')],
  [/^No branch name was shown\.$/, r => {
    const list = r.last(s => isCommand(s, 'branch') && s.words.length === 2)
    return list
      ? { species: 'mumbled-order', at: list, say: `${L(list)} lists the branches that have a commit. There is none yet, so the list is empty.`, more: '`git branch --show-current` says the name even before the first commit.' }
      : { ...missing('No line shows the name of the branch.', '`git branch --show-current` prints that name and nothing else.'), at: r.steps.at(-1) }
  }],
  [/^The name (\S+) was never shown\.$/, (r, name) => firstName(r, name, 'No look at the name')],
  [/^The files were not listed while the branch was called (\S+)\.$/, (r, name) => firstName(r, name, 'No list of the files')],
  [/^The short list was not shown while the branch was called (\S+)\.$/, (r, name) => firstName(r, name, 'No short list')],
  [/^No branch was made\.$/, r => ({ ...missing([/called (\S+)\.$/.test(r.want) && `No line makes the branch ${tick(/called (\S+)\.$/.exec(r.want)![1]!)}.`, 'No line makes a branch.'], '`git switch -c` and a name make a branch and move you onto it.', 'git switch -c garden'), at: r.steps.at(-1) })],
  [/^The new branch is called (.+)\.$/, (r, made) => {
    const need = /called (\S+)\.$/.exec(r.want)?.[1] ?? '', names = made.split(', '), at = r.last(s => names.some(n => !(n in s.before.refs) && n in s.after.refs))
    const near = !!nearest(made, [need])
    return { species: near ? 'nearly' : 'wrong-hook', at, say: [at && `${L(at)} makes a branch called ${namesOf(names)}. ${tick(need)} was needed.`, `The new branch is called ${namesOf(names)}. ${tick(need)} was needed.`], more: near ? 'Put the two names side by side and go letter by letter.' : 'The job names the branch. Other people look for it under that name.' }
  }],
  [/^You never moved onto (\S+)\.$/, (r, name) => {
    const made = r.first(s => name in s.after.refs)
    return { species: 'wrong-perch', at: made, say: [made && `${L(made)} made ${tick(name)}, and you stayed on ${tick(made.after.branch ?? 'main')}. No line moves you over.`, `No line moves you to ${tick(name)}.`], more: '`git branch` and a name only make a branch. `git switch` and the name move you onto it.', fix: 'git switch garden' }
  }],
  [/^main has a new commit\.$/, r => {
    const save = r.first(s => s.before.branch === 'main' && saves(s))
    return { species: 'wrong-perch', at: save, say: [save && `You were on \`main\` when line ${save.line} saved, so the commit went onto \`main\`.`, 'The commit went onto `main`, and `main` was to stay as it is.'], more: 'A commit goes onto the branch you are on. Make the new branch first, move onto it, and then save.' }
  }],

  // the list of files
  [/^The files were listed after the push\.$|^The short list came after the push\.$/, r => outOfOrder(r, r.last(look('files')), 'the list of files', 'the push')],
  [/^The files were not listed\.$/, r => {
    const ls = r.last(s => s.words[0] === 'ls'), more = '`git status` lists what is staged, what is changed, and what is new.'
    return ls ? { species: 'wrong-handle', at: ls, say: `${L(ls)} shows the names in the folder. It says nothing about which of them changed.`, more } : { ...missing('No line asks Git for its list of files.', more), at: r.steps.at(-1) }
  }],
  [/^Something changed after the files were listed\.$/, r => tooSoon(r, r.last(look('files')), 'the list of files')],
  [/^The files were listed in the long form\.$/, r => ({ species: 'mumbled-order', at: r.last(look('files')), say: 'Plain `git status` gives the long report. The short list was needed, with one line for each file.', more: 'The word `--short`, or `-s`, turns the report into that list.' })],
  [/^The files were listed in the short form\.$/, r => ({ species: 'mumbled-order', at: r.last(look('files')), say: [r.last(look('files')) && `${L(r.last(look('files'))!)} asked for the short list. The long report was needed.`, 'The short list was shown. The long report was needed.'], more: 'Without a word after it, `git status` gives the long report.' })],
  [/^The last list had no line about the branch/, r => {
    const list = r.last(look('files')), brief = list?.words.some(w => /^-s|^--short$/.test(w))
    return { species: 'mumbled-order', at: list, say: brief ? 'The short list was shown, and the line about the branch was not on top of it.' : 'The long report was shown. The short list was needed, with the line about the branch on top.', more: '`--short` makes the list short, and `--branch` puts the line about the branch on top of it.' }
  }],

  // changed lines, staged and not staged
  [/^(\S+) was shown together with other files\.$/, (r, name) => {
    const at = r.last(s => s.shown.length > 1 && s.shown.includes(name))
    return { species: 'mumbled-order', at, say: [at && `${L(at)} showed ${namesOf(at.shown)} in one look. ${tick(name)} was needed by itself.`, `${tick(name)} was shown together with others. It was needed by itself.`], more: 'The name of a file after `git diff` keeps the others away. Write `--` before the name.', fix: at?.look === 'staged' ? 'git diff --staged -- lamp.py' : 'git diff -- lamp.py' }
  }],
  [/^Only (.+) was shown\. (?:There is more|The proposal changes more files)\.$/, (r, names) => {
    const kind = /proposal/.test(r.want) ? 'between' : /not staged/.test(r.want) ? 'waiting' : 'staged'
    const at = r.last(s => s.look === kind && names.split(', ').some(n => s.shown.includes(n))), named = at?.words.some(w => names.split(', ').includes(w))
    return { species: 'mumbled-order', at, say: [at && named && `${L(at)} names ${namesOf(names.split(', '))}, so I showed that and nothing else. There is more to see.`, `Only ${namesOf(names.split(', '))} was shown. There is more to see.`], more: 'The name of a file after `git diff` keeps all the others away. Without a name, every changed file is shown.' }
  }],
  [/^What was shown is something else: (the staged lines|the lines that are not staged|other changes were mixed in)\.$/, (r, what) => {
    const kind = what === 'the staged lines' ? 'staged' : what === 'the lines that are not staged' ? 'waiting' : undefined, at = r.last(kind ? look(kind) : s => s.shown.length > 0)
    return { species: 'mumbled-order', at, say: [at && kind && `${L(at)} showed ${what}. ${kind === 'staged' ? 'The ones that are not staged' : 'The staged ones'} were needed.`, 'Other changes were mixed in with the lines that were needed.'], more: STAGED_WORD }
  }],
  [/^The (changed|staged) lines(?: of \S+)? were shown (?:before|after) (.+)\.$/, (r, set, other) => outOfOrder(r, r.first(look(set === 'staged' ? 'staged' : 'waiting')), `the ${set} lines`, other)],
  [/^The (changed|staged) lines(?: of (\S+))? were not shown\.$/, (r, set, file) => unseen(r, set === 'staged' ? 'staged' : 'waiting', { file })],
  [/^(\S+) is not staged\.$/, (r, name) => ({ species: 'hasty-packer', at: r.steps.at(-1), say: `${tick(name)} is not staged, so it has no staged lines to show.`, more: '`git add` and the name of the file stage it.' })],
  [/^Something changed after (the staged lines|the lines that are not staged) were shown\.$/, (r, what) => tooSoon(r, r.last(look(what === 'the staged lines' ? 'staged' : 'waiting')), what)],
  [/^The (staged lines|lines that are not staged) were not shown(?: at the end)?\.$/, (r, what) => unseen(r, what === 'staged lines' ? 'staged' : 'waiting', { last: true })],

  // staging
  [/^Nothing is staged\.$/, r => {
    const save = r.last(saves), out = r.last(s => filesIn(s.before, 'staged', 'both').length > 0 && !filesIn(s.after, 'staged', 'both').length)
    const hollow = emptyAdd(r)
    if (hollow) return hollow
    if (save) return { species: 'missing-rung', at: save, say: `${L(save)} saved what was staged, and after a commit nothing is staged any more.`, more: 'The job stops at staging. A commit is a step more than it asks for.' }
    return { species: 'hasty-packer', at: out ?? r.steps.at(-1), say: out ? `${L(out)} took everything off the stage again.` : 'No line staged a file, so the next commit would be empty.', more: '`git add` and the names of the files stage them, as they are at that moment.', fix: 'git add lamp.py' }
  }],
  [/^Staged now: (.+)\.$/, (r, names) => {
    const again = /^Your staged edit/.test(r.want) && r.last(s => isCommand(s, 'add') && filesIn(s.before, 'both').some(f => has(s, f, '.', '-A', '-u')))
    if (!again) return picked(r, undefined, names, 'Staged now:')
    return { species: 'hasty-packer', at: again, say: `${L(again)} staged ${namesOf(filesIn(again.before, 'both').filter(f => filesIn(again.after, 'staged').includes(f)))} again, so the newest edit took the place of the one that was staged.`, more: 'A staged edit waits as it was. Another `git add` of the same file writes over it.' }
  }],
  [/^It (?:holds|has|is) the (first|newest) edit of (\S+)\.$/, (r, which, name) => {
    const add = r.last(s => isCommand(s, 'add') && (has(s, name) || has(s, '.', '-A', '--all', '-u'))), save = /^The commit/.test(r.want) ? r.last(saves) : undefined
    return which === 'first'
      ? { species: 'hasty-packer', at: save ?? r.steps.at(-1), say: `${tick(name)} was edited again after it was staged. ${save ? `Line ${save.line} saved the first edit.` : 'What is staged is still the first edit.'}`, more: '`git add` takes a file as it is at that moment. A later edit needs another `git add`.' }
      : { species: 'hasty-packer', at: add, say: [add && `${L(add)} staged ${tick(name)} again, so the newest edit took the place of the first one.`, `The newest edit of ${tick(name)} was taken. The first one was needed.`], more: 'What was staged before you began was the first edit. Without a new `git add`, it stays as it is.' }
  }],
  [/^It (?:holds|has) no edit of (\S+)\.$/, (r, name) => ({ species: 'hasty-packer', at: r.last(saves) ?? r.steps.at(-1), say: `No edit of ${tick(name)} is in it.`, more: '`git add` and the name of the file put it in, as it is at that moment.' })],
  [/^Still staged: (.+)\.$/, (r, names) => ({ species: 'missing-rung', at: r.steps.at(-1), say: `${namesOf(names.split(', '))} ${names.includes(', ') ? 'are' : 'is'} still staged. No line took ${names.includes(', ') ? 'them' : 'it'} back out.`, more: '`git restore --staged` and a name take a file off the stage. The file itself stays as it is.', fix: 'git restore --staged lamp.py' })],
  [/^Your edit is not staged any more\.$/, r => {
    const out = r.last(s => filesIn(s.before, 'staged', 'both').length > filesIn(s.after, 'staged', 'both').length)
    return { species: 'missing-rung', at: out, say: [out && `${L(out)} took the edit off the stage, and the job leaves it there.`, 'The edit was taken off the stage, and the job leaves it there.'], more: 'Every line does something. A line that nobody asked for can undo what was already right.' }
  }],
  [/^Your edit in (\S+) is gone\.$/, (r, name) => {
    const lost = r.last(s => has(s, name, '.') && (isCommand(s, 'restore') || isCommand(s, 'checkout') || isCommand(s, 'reset')))
    return { species: 'mumbled-order', at: lost, say: [lost && `${L(lost)} put the old text back into ${tick(name)}, so the edit is gone.`, `The edit in ${tick(name)} is gone. The old text is back.`], more: '`git restore --staged` takes a file off the stage and leaves its text alone. Without that word, the text itself goes back.' }
  }],

  // commits
  [/^No commit was saved\.$|^There is no new commit (?:to look at|yet)\.$/, r => emptyAdd(r) ?? ({ ...missing('No line saves a commit, so the history is as it was.', '`git add` only stages. `git commit -m` and a message save it.', 'git commit -m "Paint the door"'), at: r.steps.at(-1) })],
  [/^(\d+) new commits were saved\.$/, (r, n) => ({ species: 'missing-rung', at: r.last(saves), say: `There are ${n} new commits, and the job asks for one.`, more: 'One commit can take several files. Stage them all first, then save once.' })],
  [/^The new commit is on (\S+)\.$/, (r, name) => {
    const save = r.last(saves)
    return { species: 'wrong-perch', at: save, say: [save && `You were on ${tick(name)} when line ${save.line} saved, so the commit is on ${tick(name)}.`, `The new commit is on ${tick(name)}.`], more: 'A commit goes onto the branch you are on. Move first, and then save.' }
  }],
  [/^The merge is not saved yet\.$|^The merge has begun, but it is not saved yet\.$/, r => filesIn(r.end, 'conflict').length
    ? { ...missing('The merge stopped in the middle, and no line settles it.', 'Settle the line in conflict, stage the file with `git add`, then save with `git commit`.'), at: r.steps.at(-1) }
    : { ...missing('The merge is settled and staged, and no line saves it.', '`git commit -m` and a message finish the merge.', 'git commit -m "Join the garden"'), at: r.steps.at(-1) }],
  [/^The commit (?:holds|has) (?!no change)(.+)\.$/, (r, names) => picked(r, r.last(saves), names, 'The commit has')],
  [/^The commit (?:holds|has) no change\.$/, r => ({ species: 'hasty-packer', at: r.last(saves), say: 'The commit is there, and there is nothing in it.', more: 'A commit saves what is staged. Stage the files first.' })],
  [/^The staging area changed after the staged lines were shown\.$/, r => tooSoon(r, r.steps.slice(0, r.steps.indexOf(r.last(saves) ?? r.steps.at(-1)!)).findLast(look('staged')), 'the staged lines')],
  [/^The staged lines were not shown before the commit\.$/, r => unseen(r, 'staged', { until: r.first(saves) })],
  [/^The history was shown before the newest commit was there\.$/, r => tooSoon(r, r.last(look('history')), 'the history')],
  [/^The short history was not shown\.$/, r => {
    const long = r.last(look('history'))
    return long
      ? { species: 'mumbled-order', at: long, say: `${L(long)} gave the long history. The short one was needed, with one line for each commit.`, more: 'The word `--oneline` puts each commit on a single line.' }
      : { ...missing('No line shows the history.', '`git log` shows it. With `--oneline`, each commit takes one line.'), at: r.steps.at(-1) }
  }],

  // origin
  [/^origin (?:still has the older commits of|has no branch called) (\S+)\.$/, (r, name) => {
    const push = r.last(is('push')), save = r.last(s => s.before.refs[name] !== s.after.refs[name]), [from, to] = push?.words.slice(2).filter(w => !w.startsWith('-')).at(-1)?.split(':') ?? []
    const sent = from === 'HEAD' ? push!.before.branch ?? from : from
    if (!push) return { ...missing('No line sends anything, so `origin` knows nothing about the new commit.', 'A commit stays on this computer until a push sends it.', 'git push origin garden'), at: r.steps.at(-1) }
    if (save && save.line > push.line) return { species: 'stale-loaf', at: push, say: `${L(push)} sent ${tick(name)}, and line ${save.line} brought the new commit after that. So \`origin\` never got it.`, more: 'A push sends the commits that are there at that moment. Save first, then send.' }
    if (to && sent !== name) return { species: 'wrong-hook', at: push, say: `${L(push)} sent ${tick(sent!)} and called it ${tick(to)} on \`origin\`. The commits of ${tick(name)} itself stayed here.`, more: 'What stands before the colon is sent. What stands after it is the name it gets over there.' }
    return { species: 'wrong-hook', at: push, say: [sent && sent !== name && `${L(push)} sent ${tick(sent)}. The new commit is on ${tick(name)}, and \`origin\` did not get that one.`, `${L(push)} ran, and the newest commit of ${tick(name)} is not on \`origin\`.`], more: 'A push sends the branch that is named in it, whichever branch you are on.' }
  }],
  [/^(\S+) is not linked to a branch on origin\.$/, (r, name) => ({
    species: 'mumbled-order', at: r.last(is('push')) ?? r.steps.at(-1), say: `${tick(name)} was sent, and nothing was written down about where it belongs. So the two are not linked.`,
    more: '`-u` in a push saves that link. After it, a plain `git push` knows where to go.', fix: 'git push -u origin garden',
  })],

  // a proposal, and the decision about it
  [/^The proposal was shown after the branches were joined\.$/, r => ({ species: 'stale-loaf', at: r.last(look('between')), say: 'The branches were joined first, and the proposal was shown after that.', more: 'Reading comes first. After joining, it is too late to say no.' })],
  [/^The proposal was shown the wrong way round/, r => ({ species: 'mirror-wing', at: r.last(look('between')), say: 'The two names stand the wrong way round, so every new line looks as if it were taken away.', more: 'The branch that is there already comes first, and the one with the new work second.', fix: 'git diff main...garden' })],
  [/^The proposal was shown, with newer work from main mixed in\.$/, r => {
    const at = r.last(look('between'))
    return { species: 'mumbled-order', at, say: [at && `${L(at)} compares the two branches as they are today, so newer work on \`main\` is mixed in.`, 'Newer work on `main` is mixed in with the proposal.'], more: TWO_DOTS, fix: 'git diff main...garden' }
  }],
  [/^The proposal was not shown\.$/, r => {
    const at = r.last(look('between')), join = r.first(is('merge'))
    if (at && join && join.line < at.line) return { species: 'stale-loaf', at, say: `${L(join)} joined the two branches, and line ${at.line} compared them after that. By then there was no difference left.`, more: 'Reading comes first. After joining, both sides are the same.' }
    if (at && !at.words.some(w => w.includes('...'))) return { species: 'mumbled-order', at, say: `${L(at)} compares the two branches as they are today, so what \`main\` changed is mixed in.`, more: TWO_DOTS, fix: 'git diff main...garden' }
    return { ...missing('No line shows what the proposal changes.', 'Three dots between two branches show what the second one adds.', 'git diff main...garden'), at: at ?? r.steps.at(-1) }
  }],
  [/^No decision was made\.$/, r => ({ ...missing('No line says yes or no to the proposal.', 'After reading comes one decision: `review approve`, or `review changes` and the name of the wrong file.'), at: r.steps.at(-1) })],
  [/^(\d+) decisions were made\.$/, (r, n) => ({ species: 'missing-rung', at: r.last(s => s.words[0] === 'review'), say: `There are ${n} decisions about one proposal. One was needed.`, more: 'Leave the one you mean, and take the others out.' })],
  [/^The decision was made before the proposal was shown\.$/, r => ({ species: 'quick-nod', at: r.first(s => s.words[0] === 'review'), say: 'The decision came first, and the proposal was read after it.', more: 'Read the changed lines, then decide. The other order is a guess.' })],
  [/^The decision came after the branches were joined\.$/, r => ({ species: 'quick-nod', at: r.last(s => s.words[0] === 'review'), say: 'The branches were joined first, and the decision came after that. By then it changes nothing.', more: 'Read, decide, and only then join.' })],
  [/^The changed lines do not support that decision\.$/, r => {
    const at = r.last(s => s.words[0] === 'review'), file = at?.words[2]
    return { species: 'quick-nod', at, say: [at && !file && `${L(at)} says yes to every file. In one of them, a changed line is wrong.`, at && file && `${L(at)} asks for changes in ${tick(file)}. The changed lines in that file are right.`, 'The changed lines say something else than that decision.'], more: 'Read each line that starts with `+` and work it out with real numbers. Then compare it with what the job wants.' }
  }],

  // joining branches
  [/^main was brought into (\S+), and not the other way\.$/, (r, name) => ({ species: 'wrong-perch', at: r.last(is('merge')), say: `You were on ${tick(name)}, so \`main\` was joined into ${tick(name)}. It was needed the other way round.`, more: 'A merge changes the branch you are on. Move to the one that should get the work, and merge there.' })],
  [/^main has the lines, but its history does not know where they came from\.$/, r => ({ species: 'mumbled-order', at: r.last(is('merge')), say: 'The lines are on `main`, and the history does not say where they came from.', more: 'A plain `git merge` brings the commits along, not only the lines.' })],
  [/^main does not have the work from (\S+) yet\.$|^main has not moved yet\.$|^No commit joins them yet\.$/, (r, name) => {
    const at = r.last(is('merge'))
    if (at && at.before.branch && has(at, at.before.branch)) return { species: 'wrong-hook', at, say: `You are on ${tick(at.before.branch)}, and line ${at.line} joins ${tick(at.before.branch)} to itself. So nothing changes.`, more: 'Name the other branch after `git merge`. It comes into the one you are on.', fix: 'git merge garden' }
    if (at && at.before.branch !== 'main') return { species: 'wrong-perch', at, say: `You were on ${tick(at.before.branch ?? 'no branch')} when line ${at.line} ran, so \`main\` did not change.`, more: 'A merge changes the branch you are on. Move to `main` first, then merge.' }
    return { ...missing([name && `No line brings the work from ${tick(name)} into \`main\`.`, 'No line joins the two branches.'], 'Move to the branch that should get the work. There, `git merge` and the other name bring it in.', 'git merge garden'), at: at ?? r.steps.at(-1) }
  }],
  [/^An extra merge commit was made\.$/, r => {
    const at = r.last(saves)
    return at && isCommand(at, 'commit')
      ? { species: 'missing-rung', at, say: `${L(at)} saved one more commit on ${tick(at.after.branch ?? '')}. After a straight move there is nothing left to save.`, more: STEP_TOO_MANY }
      : { species: 'mumbled-order', at, say: '`main` could have moved straight ahead, and an extra commit was made to join the two.', more: '`--ff-only` moves the branch forward and makes no new commit.' }
  }],
  [/^main (?:moved straight ahead|has the new commit), but the command would have allowed a merge commit too\.$/, r => {
    const at = r.last(s => isCommand(s, 'merge') || isCommand(s, 'pull'))
    return { species: 'mumbled-order', at, say: [at && `\`main\` moved straight ahead, and line ${at.line} would also have allowed an extra commit. Only the straight move was asked for.`, '`main` moved straight ahead, and an extra commit would have been allowed as well.'], more: 'With `--ff-only`, Git moves straight ahead or stops. It never makes a commit of its own.', fix: 'git merge --ff-only garden' }
  }],

  // the copy, and news from origin
  [/^There is no copy yet\.$/, r => ({ ...missing('No line copies the project, so there is nothing here to work with.', '`git clone` and the name of the project copy it, history and all.', 'git clone garden.git'), at: r.steps.at(-1) })],
  [/^The (name|email) that was shown is the one for the whole computer\.$/, (r, what) => ({ species: 'mumbled-order', at: r.last(s => isCommand(s, 'config') && has(s, `user.${what}`)), say: `That is the ${what} for the whole computer. This copy has its own.`, more: '`--local` asks this copy only. `--global` asks for the whole computer.' })],
  [/^The (name|email) saved in the copy was not shown\.$/, (r, what) => {
    const other = what === 'name' ? 'email' : 'name', at = r.last(s => isCommand(s, 'config') && has(s, `user.${other}`))
    return at
      ? { species: 'wrong-hook', at, say: `${L(at)} asks for the ${other}. The ${what} was needed.`, more: 'A setting has two parts with a dot between them. The part after the dot says which one you mean.' }
      : { ...missing(`No line shows the ${what} saved in this copy.`, `\`git config --local user.${what}\` prints it.`), at: r.steps.at(-1) }
  }],
  [/^origin\/main is still the old one\.$|^The news from origin is not here yet\.$/, r => ({ ...missing('No line asks `origin` for news, so `origin/main` is still the old one.', '`git fetch` brings the news here and leaves your own branch alone.', 'git fetch origin'), at: r.steps.at(-1) })],
  [/^The news came with a pull, and there was no fetch before it\.$/, r => ({ species: 'missing-rung', at: r.last(is('pull')), say: 'The pull brought the news and joined it in one go. There was no moment to look at it.', more: '`git fetch` only brings the news. Then you can read it, and join it when you are ready.' })],
  [/^The new lines were shown after main had them already\.$/, r => ({ species: 'stale-loaf', at: r.last(look('between')), say: '`main` had the new lines already when they were shown.', more: 'Fetch, then read, then join. The reading belongs in the middle.' })],
  [/^The new lines from origin were not shown\.$/, r => {
    const at = r.last(look('waiting')) ?? r.last(look('staged')), late = r.last(look('between'))
    if (late) return { species: 'stale-loaf', at: late, say: `${L(late)} compared the two sides at a moment when they were the same.`, more: 'Fetch first, then compare `main` with `origin/main`, and join them after that.' }
    return at
      ? { species: 'mumbled-order', at, say: `${L(at)} showed your own edits. The new lines from \`origin\` are in \`origin/main\`, and nothing looked there.`, more: 'Two names with dots between them compare two branches. With no names, `git diff` looks only at your own files.' }
      : { ...missing('No line shows the new lines from `origin`.', 'After a fetch they are in `origin/main`. Two names with dots between them compare two branches.', 'git diff garden..origin/garden'), at: r.steps.at(-1) }
  }],
  [/^main does not have the new commit from origin\.$/, r => {
    const fetch = r.last(is('fetch'))
    return { ...missing([fetch && `${L(fetch)} brought the news here and left \`main\` where it was. No line moves \`main\` forward.`, 'No line brings the new commit into `main`.'], '`git pull --ff-only` brings the news and moves your branch straight to it.'), at: fetch ?? r.steps.at(-1) }
  }],

  // a conflict
  [/^The merge ran on (\S+), and it belongs on main\.$/, (r, name) => ({ species: 'wrong-perch', at: r.last(is('merge')), say: `You were on ${tick(name)} when the merge ran. It belongs on \`main\`.`, more: 'A merge changes the branch you are on. Move to `main` first, then merge.' })],
  [/^No merge has stopped at a conflict yet\.$/, r => ({ ...missing('No line joins the two branches, so there is no conflict to settle yet.', '`git merge` and the name of the other branch start it.', 'git merge garden'), at: r.steps.at(-1) })],
  [/^(\S+) still (?:holds|has) both versions and the marks around them\.$/, (r, name) => ({ species: 'tangled-thread', at: r.last(is('add')) ?? r.steps.at(-1), say: `${tick(name)} still has both versions in it, and the marks Git put around them.`, more: 'Write the one line you want in their place. Take what is new from each side.' })],
  [/^The new line is in the folder, but the commit has an older one\.$/, r => ({ species: 'hasty-packer', at: r.last(s => s.words[0] === 'edit'), say: 'The file has the right line, and the commit was saved with an older one.', more: '`git add` takes a file as it is at that moment. After an edit, add it again and then save.' })],
  [/^(\S+) has only the line from (\S+)\.$/, (r, file, side) => {
    const at = r.last(s => s.words[0] === 'edit'), off = r.last(s => has(s, '--abort', '--quit') || (isCommand(s, 'reset') && has(s, '--hard', '--merge')))
    if (off) return { species: 'missing-rung', at: off, say: `${L(off)} called the merge off, so ${tick(file)} is back to the line it had on ${tick(side)}.`, more: 'After a conflict there are two ways on: settle the line and save, or call it all off.' }
    if (!at) return { ...missing(`No line settles ${tick(file)}. It has the line from ${tick(side)}, and nothing from the other side.`, 'After the merge stops, `edit file` and the new line in quotes settle it.'), at: r.last(changes) ?? r.steps.at(-1) }
    return { species: 'tangled-thread', at, say: `The line in ${tick(file)} is the one from ${tick(side)}, whole. What the other side changed is lost.`, more: 'Lay both versions under each other and find the part that each side changed. The new line needs both parts.' }
  }],
  [/^(\S+) now says: (.+)$/, (r, file, text) => ({ species: 'tangled-thread', at: r.last(s => s.words[0] === 'edit'), say: [`${tick(file)} now says ${tick(text)}. That is not both changes put together.`, `The line in ${tick(file)} is not both changes put together.`], more: 'Lay both versions under each other and find the part that each side changed. Copy those parts letter by letter.' })],

  // everything asked for is there, and something else happened too
  [/^(\S+) moved to another commit\.$/, (r, name) => {
    const at = r.last(s => s.before.refs[name] !== undefined && s.before.refs[name] !== s.after.refs[name])
    return { species: 'missing-rung', at, say: [at && `${L(at)} moved ${tick(name)} to another commit, and the job leaves ${tick(name)} where it was.`, `${tick(name)} moved to another commit, and the job leaves it where it was.`], more: 'Fetching brings news and moves none of your branches. Pulling and merging move the branch you are on.' }
  }],
  [/^(\S+) was sent to origin too\.$/, (r, name) => ({ species: 'missing-rung', at: r.last(is('push')), say: `${tick(name)} was sent to \`origin\` as well, and nobody asked for that.`, more: 'A push sends what is named in it. Name one branch, and only that one goes.' })],
  [/^A commit was saved that nobody asked for\.$/, r => ({ species: 'missing-rung', at: r.last(saves), say: 'Everything the job asks for is there, and one commit more.', more: STEP_TOO_MANY })],
  [/^(\S+) is staged too\.$/, (r, name) => ({ species: 'hasty-packer', at: r.last(s => isCommand(s, 'add')), say: `Everything the job asks for is there, and ${tick(name)} is staged as well.`, more: 'Name the files you want after `git add`, one by one. A dot takes them all.' })],
  [/^(\S+) is not staged any more\.$/, (r, name) => ({ species: 'missing-rung', at: r.last(s => filesIn(s.before, 'staged', 'both').includes(name) && !filesIn(s.after, 'staged', 'both').includes(name)), say: `${tick(name)} was staged at the start, and it is not staged any more.`, more: 'Every line does something. A line that nobody asked for can undo what was already right.' })],
  [/^(\S+) is (?:not as you left it|gone from the folder)\.$|^The files in the folder are not as you left them\.$/, (r, name) => ({ species: 'missing-rung', at: r.last(changes), say: [name && `${tick(name)} was to stay as it was, and one of these lines changed it.`, 'The files were to stay as they were, and one of these lines changed them.'], more: '`git restore`, `git reset --hard` and `echo` write into files. The other commands leave your text alone.' })],
  [/^Something new is in the folder: (.+)\.$/, (r, name) => ({ species: 'missing-rung', at: r.last(s => filesIn(s.after, 'new').includes(name) && !filesIn(s.before, 'new').includes(name)), say: `There is something new in the folder, ${tick(name)}, and nobody asked for it.`, more: STEP_TOO_MANY })],
  [/^The message of the commit does not say what changed\.$/, r => ({ species: 'mumbled-order', at: r.last(saves), say: 'The message of the commit has no word in it. The history shows only that line, so nobody can tell what changed.', more: 'A few words are enough, such as what you did and to what.', fix: 'git commit -m "Paint the door"' })],
]

export function goalFinding(got: string, want: string, code: string, trace: readonly TraceEvent[]): Finding {
  const steps = stepsOf(code, trace)
  const run: Run = {
    steps, want, end: steps.at(-1)?.after ?? { branch: null, commits: [], refs: {}, files: [] },
    last: test => steps.findLast(test), first: test => steps.find(test), spoiled: s => steps.slice(steps.indexOf(s) + 1).find(changes),
  }
  for (const [pattern, tell] of GOALS) {
    const m = pattern.exec(got)
    if (!m) continue
    const { species, say, more, at, fix } = tell(run, m[1] ?? '', m[2] ?? '')
    return { species, say: [...[say].flat(), got], more, line: at?.line, fix }
  }
  return { species: 'plain-moth', say: [got, 'Every line ran, and one thing the job asks for is not so yet.'], more: [`What was needed: ${want}`, 'Read the job again, one sentence at a time, and find the line that does it.'], line: steps.at(-1)?.line }
}
