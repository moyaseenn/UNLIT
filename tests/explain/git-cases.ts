/**
 * Git lines that beginners really type, each with the moth that has to sit on it
 * and the words that have to name the right thing. git.test.ts runs them on the
 * game's own Git.
 */
export interface GitTry {
  /** the job these lines were typed for */
  exercise: string
  code: string
  species: string
  /** what `say` has to name */
  says: RegExp
}

const ADDED = 'git add test_fare.py\ngit diff --staged\n'

export const GIT: GitTry[] = ([
  // ---- the word git, and the command behind it
  ['git-start-1', 'git inti', 'nearly', /`inti`.*`init`/],
  ['git-start-1', 'git int', 'nearly', /`int`.*`init`/],
  ['git-start-1', 'gti init', 'nearly', /`gti`.*`git`/],
  ['git-start-1', 'Git init', 'tall-letter', /`Git`.*`git`, in small letters/],
  ['git-start-1', 'git Init', 'tall-letter', /`Init`.*`init`, in small letters/],
  ['git-start-1', 'gitinit', 'wide-gap', /`gitinit` is one word/],
  ['git-start-1', 'git-init', 'wide-gap', /`git-init` is one word/],
  ['git-start-1', 'init', 'mumbled-order', /Line 1 starts with `init`/],
  ['git-start-1', '$ git init', 'wrong-hook', /`\$` at the start/],
  ['git-start-1', 'start a repository', 'wrong-handle', /`start` is not a command/],
  ['git-start-1', 'git start', 'wrong-handle', /`start`.*`init`/],
  ['git-start-1', 'git rebase', 'wrong-handle', /`rebase` is not a command here/],
  ['git-start-1', '', 'missing-rung', /Nothing is typed yet/],
  ['git-start-1', 'git', 'missing-rung', /No line starts a repository/],
  ['git-start-1', 'ls', 'missing-rung', /No line starts a repository/],
  ['git-start-1', 'git status', 'missing-rung', /Line 1 needs a repository/],
  ['git-start-1', 'git init tower', 'wrong-perch', /new folder `tower`/],
  ['git-merge-2', 'approve', 'wrong-handle', /`approve`.*`review`/],
  ['git-merge-2', 'review aprove', 'nearly', /`aprove`.*`approve`/],

  // ---- options, quotes and signs
  ['git-start-1', 'git init --bracnh main', 'wrong-handle', /`git init` has no option `--bracnh`/],
  ['git-start-1', 'git -init', 'mumbled-order', /`-init` starts with a dash/],
  ['git-start-1', 'git init | ls', 'wrong-handle', /a sign that only a full terminal understands/],
  ['git-start-1', 'git "init', 'half-quote', /quote opens on line 1 and never closes/],
  ['git-commit-4', 'git add -all', 'nearly', /`-all`.*`--all`/],
  ['git-commit-4', 'git add test_fare.py\ngit diff --stage', 'nearly', /`--stage`.*`--staged`/],
  ['git-commit-4', 'git add test_fare.py, fare.py', 'nearly', /comma as part of the name/],
  ['git-commit-4', "git add 'test_fare.py fare.py'", 'wrong-hook', /`test_fare\.py fare\.py` one single name/],
  ['git-commit-4', 'git commit -m Update fare', 'half-quote', /not all inside one pair of quotes/],
  ['git-commit-4', `${ADDED}git commit -m 'Update fare\ngit status`, 'half-quote', /quote opens on line 3/],
  ['git-commit-4', 'git commit "Update fare"', 'mumbled-order', /come after `-m`/],

  // ---- names
  ['git-commit-4', 'git add test_fair.py', 'nearly', /`test_fair\.py`.*`test_fare\.py`/],
  ['git-commit-4', 'git add test_fare', 'nearly', /`test_fare`.*`test_fare\.py`/],
  ['git-sync-1', 'cd station', 'nearly', /`station`.*`station\.git`/],
  ['git-sync-1', 'git clone nowhere.git', 'wrong-hook', /no repository called `nowhere\.git`/],
  ['git-sync-3', 'git fetch orign', 'nearly', /`orign`.*`origin`/],
  ['git-push-2', 'git push orgin main', 'nearly', /`orgin`.*`origin`/],
  ['git-push-2', 'git push origin mian', 'nearly', /`mian`.*`main`/],
  ['git-push-2', 'git push main', 'mumbled-order', /`main` stands where the name of the remote belongs/],
  ['git-merge-2', 'review changes nothing.py', 'wrong-hook', /`nothing\.py`, and there is no such file/],
  ['git-merge-2', 'git merge nowhere', 'missing-rung', /no branch `nowhere`/],
  ['git-branch-2', 'git switch nowhere', 'missing-rung', /no branch `nowhere`/],
  ['git-branch-2', 'git branch my branch', 'mumbled-order', /two names, so I read `branch` as the place to start/],
  ['git-branch-2', 'git checkout -b "my branch"', 'wrong-hook', /`my branch` cannot be the name/],
  ['git-branch-2', 'git switch -c main', 'wrong-hook', /branch called `main` already/],
  ['git-branch-2', 'git branch -d main', 'wrong-perch', /You are on `main` right now/],

  // ---- something is missing on the line, or before it
  ['git-commit-4', 'git add', 'mumbled-order', /Line 1 names no file after `git add`/],
  ['git-commit-4', 'git commit', 'mumbled-order', /needs a message, and line 1 gives none/],
  ['git-commit-4', 'git commit -m', 'mumbled-order', /`-m` needs something after it/],
  ['git-commit-4', `${ADDED}git commit -m ""`, 'mumbled-order', /needs a message, and line 3 gives none/],
  ['git-commit-4', `${ADDED}git commit -m "Update"\ngit commit -m "Update"`, 'hasty-packer', /Nothing is staged, so line 4/],
  ['git-push-2', 'git push', 'mumbled-order', /`main` is not linked/],
  ['git-conflict-2', 'git merge', 'mumbled-order', /`git merge` needs one more word/],
  ['git-conflict-2', 'git merge --continue', 'missing-rung', /No merge is waiting/],
  ['git-conflict-2', 'git commit -m "Join"', 'missing-rung', /Nothing has changed since the last commit/],
  ['git-merge-2', 'review', 'mumbled-order', /`review` needs one more word/],
  ['git-sync-1', 'git clone', 'mumbled-order', /`git clone` needs one more word/],
  ['git-sync-1', 'git status', 'missing-rung', /Line 1 needs a repository/],

  // ---- every line ran, and the job is not done
  ['git-commit-4', 'git add .\ngit commit -m "Update fare"', 'hasty-packer', /Line 1 takes every changed file at once/],
  ['git-commit-4', 'git add test_fare.py\ngit commit -m "Update fare"\ngit diff --staged\ngit status', 'stale-loaf', /Line 3 looks at the staged lines, and line 2 was there first/],
  ['git-start-2', 'git init\nls', 'wrong-handle', /Line 2 shows the names in the folder/],
  ['git-merge-1', 'git merge detour\nls', 'wrong-handle', /Line 2 shows the names in the folder/],
  ['git-merge-2', 'git switch main\ngit merge --ff-only guide-fix\ngit log --oneline\ngit commit --allow-empty -m "One more"', 'missing-rung', /Line 4 saved one more commit on `main`/],
  ['git-sync-1', 'git clone station.git\ngit clone station.git\ngit config --local user.name\ngit config --local user.email', 'missing-rung', /line 2 finds no `station\.git`/],
  ['git-sync-2', 'git pull --ff', 'missing-rung', /pull brought the news and joined it in one go/],

  // ---- two histories, and a proposal
  ['git-conflict-1', 'git merge platform\ngit commit -m "Join both"', 'tangled-thread', /`guide\.md` is still in conflict/],
  ['git-merge-3', 'git merge --ff-only fare-sync', 'tangled-thread', /Both sides have a commit that the other one lacks/],
  ['git-review-2', 'git diff main...ticket-check\nreview approve', 'quick-nod', /Line 2 says yes to every file/],
] as [string, string, string, RegExp][]).map(([exercise, code, species, says]) => ({ exercise, code, species, says }))
