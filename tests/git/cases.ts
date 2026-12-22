/**
 * The most common commands, each in a place where it has something to say, and
 * then the situations that are easy to get wrong.
 * record.mjs asks the real Git what it answers, and replies.test.ts compares.
 *
 * Three families are missing: `git push`, `git add .` and `git commit -a`. The
 * computer these were recorded on keeps scripts from running them, so what the
 * engine says to them was never compared with the real thing.
 */

const settled = 'git merge platform\nedit file "Fare 4. Stop Bay."\ngit add guide.md'
const joined = settled + '\ngit commit -m "Join them"'

/** [where to start, what was typed before, the command] */
export const cases: [exercise: string, before: string, line: string][] = [
  ['git-start-1', '', 'git status'],
  ['git-start-1', '', 'git init'],
  ['git-start-1', 'git init', 'git init'],
  ['git-start-1', '', 'git init -b launch'],
  ['git-start-1', 'git init', 'git status'],
  ['git-start-1', 'git init', 'git status --short'],
  ['git-start-1', 'git init\ngit add fare.py', 'git status'],
  ['git-start-1', 'git init', 'git log'],
  ['git-start-1', 'git init\ngit add fare.py test_fare.py', 'git commit -m "Start"'],
  ['git-start-1', 'git init', 'git stauts'],

  ['git-stage-2', '', 'git status'],
  ['git-stage-2', '', 'git status --short'],
  ['git-stage-2', '', 'git diff'],
  ['git-stage-2', '', 'git diff fare.py'],
  ['git-stage-2', '', 'git add fare.py'],
  ['git-stage-2', '', 'git add nothere.py'],
  ['git-stage-2', '', 'git commit -m "Too early"'],
  ['git-stage-2', '', 'git restore fare.py'],
  ['git-stage-2', '', 'git restore nothere.py'],
  ['git-stage-2', '', 'git checkout -- fare.py'],
  ['git-stage-2', 'git add fare.py', 'git status'],
  ['git-stage-2', 'git add fare.py', 'git status --short --branch'],
  ['git-stage-2', 'git add fare.py notes.txt', 'git diff --staged'],
  ['git-stage-2', 'git add fare.py', 'git restore --staged fare.py'],
  ['git-stage-2', 'git add fare.py', 'git reset'],
  ['git-stage-2', 'git add fare.py', 'git reset --hard'],
  ['git-stage-2', 'git add fare.py notes.txt', 'git commit -m "Raise the fare"'],
  ['git-stage-2', 'git add fare.py\ngit commit -m "Raise the fare"', 'git log'],
  ['git-stage-2', 'git add fare.py\ngit commit -m "Raise the fare"', 'git log --oneline'],
  ['git-stage-2', 'git add fare.py\ngit commit -m "Raise the fare"', 'git show'],
  ['git-stage-2', 'git add fare.py\ngit commit -m "Raise the fare"', 'git commit --amend -m "Raise it to 4"'],
  ['git-stage-2', 'git rm --cached route.py', 'git status'],
  ['git-stage-2', '', 'git rm route.py'],

  ['git-merge-3', '', 'git branch'],
  ['git-merge-3', '', 'git branch --show-current'],
  ['git-merge-3', '', 'git branch fare-sync'],
  ['git-merge-3', '', 'git branch -d fare-sync'],
  ['git-merge-3', '', 'git switch -c idea'],
  ['git-merge-3', '', 'git switch fare-sync'],
  ['git-merge-3', '', 'git switch nothere'],
  ['git-merge-3', '', 'git checkout -b idea'],
  ['git-merge-3', '', 'git checkout fare-sync'],
  ['git-merge-3', '', 'git diff main...fare-sync'],
  ['git-merge-3', '', 'git merge fare-sync'],
  ['git-merge-3', '', 'git merge --ff-only fare-sync'],
  ['git-merge-3', '', 'git merge nothere'],
  ['git-merge-3', 'git merge fare-sync', 'git log --oneline --graph --all'],
  ['git-merge-3', 'git merge fare-sync', 'git merge fare-sync'],
  ['git-merge-3', '', 'git remote -v'],
  ['git-merge-1', '', 'git merge detour'],
  ['git-merge-1', '', 'git merge --no-ff detour'],

  ['git-conflict-1', '', 'git merge platform'],
  ['git-conflict-1', 'git merge platform', 'git status'],
  ['git-conflict-1', 'git merge platform', 'git diff'],
  ['git-conflict-1', 'git merge platform', 'git commit -m "Join both"'],
  ['git-conflict-1', 'git merge platform', 'git merge --abort'],
  ['git-conflict-1', 'git merge platform\nedit file "Fare 4. Stop Bay."\ngit add guide.md', 'git commit -m "Join both"'],

  ['git-sync-1', '', 'git clone station.git'],
  ['git-sync-1', 'git clone station.git', 'git config --local user.name'],
  ['git-sync-2', '', 'git fetch origin'],
  ['git-sync-3', 'git fetch origin', 'git status'],
  ['git-sync-3', '', 'git pull --ff-only origin main'],

  // Going nowhere, and leaving a place that was no branch.
  ['git-sync-2', '', 'git checkout'],
  ['git-sync-2', '', 'git checkout HEAD'],
  ['git-sync-2', '', 'git switch origin/main'],
  ['git-merge-3', '', 'git switch HEAD'],
  ['git-merge-3', '', 'git switch --detach'],
  ['git-merge-3', 'git switch --detach fare-sync', 'git switch main'],
  ['git-merge-3', 'git switch --detach fare-sync', 'git commit --amend -m "Better words"'],
  ['git-merge-3', 'git switch --detach fare-sync', 'git pull'],
  ['git-merge-3', 'git switch --detach\necho "Rain." > guide.md\ngit add guide.md\ngit commit -m "Note the rain"', 'git switch main'],
  ['git-stage-2', 'git rm --cached route.py', 'git switch main'],
  ['git-branch-1', '', 'git pull'],

  // With a merge that waits.
  ['git-conflict-1', 'git merge platform', 'git switch main'],
  ['git-conflict-1', 'git merge platform', 'git switch nothere'],
  ['git-conflict-1', 'git merge platform', 'git checkout main'],
  ['git-conflict-1', 'git merge platform', 'git checkout -b aside'],
  ['git-conflict-1', 'git merge platform', 'git checkout HEAD -- fare.py'],
  ['git-conflict-1', 'git merge platform', 'git merge nothere'],
  ['git-conflict-1', 'git merge platform', 'git pull'],
  ['git-conflict-1', 'git merge platform', 'git commit --amend -m "Again"'],
  ['git-conflict-1', 'git merge platform', 'git commit guide.md -m "Only this"'],
  ['git-conflict-1', 'git merge platform', 'git diff --stat'],
  ['git-conflict-1', 'git merge platform', 'git diff --name-status'],
  ['git-conflict-1', 'git merge platform', 'git reset fare.py'],
  ['git-conflict-1', settled, 'git status'],
  ['git-conflict-1', settled, 'git merge platform'],
  ['git-conflict-1', settled, 'git merge --continue'],
  ['git-conflict-1', 'git merge platform\nedit file "Fare 4. Stop Hill."\ngit add guide.md', 'git status'],
  ['git-conflict-1', joined, 'git show'],
  ['git-conflict-1', joined, 'git show --stat'],
  ['git-conflict-1', joined, 'git show --oneline'],
  ['git-conflict-1', joined, 'git log --graph'],
  ['git-conflict-1', joined, 'git log --oneline --graph -- guide.md'],
  ['git-conflict-1', joined, 'git commit --amend -m "Again"'],
  ['git-conflict-1', '', 'git merge --squash platform'],

  // Names that are not there, and edits in the way.
  ['git-merge-3', '', 'git diff nothere'],
  ['git-merge-3', '', 'git checkout nothere.py lost.py'],
  ['git-merge-3', '', 'git checkout nothere -- fare.py'],
  ['git-merge-3', '', 'git remote rename backup spare'],
  ['git-merge-3', 'echo "fare = 9" > fare.py', 'git merge fare-sync'],
  ['git-merge-3', 'echo "Rain." > guide.md\ngit add guide.md', 'git merge fare-sync'],
  ['git-stage-2', 'git add fare.py', 'git commit guide.md -m "Only the guide"'],
  ['git-stage-2', '', 'git log --stat'],

  // The sign - goes back to the place before this one, and Git remembers more than branches.
  ['git-merge-3', 'git switch fare-sync\ngit switch main\ngit switch main', 'git switch -'],
  ['git-merge-3', 'git switch --detach fare-sync\ngit switch main', 'git switch -'],
  ['git-merge-3', 'git switch fare-sync\ngit switch main', 'git merge -'],
  ['git-merge-3', '', 'git switch -c idea -'],
  ['git-merge-3', '', 'git checkout -b idea -'],
  ['git-merge-3', '', 'git switch -c fare-sync HEAD~5'],

  // Taking out what can be found nowhere else.
  ['git-stage-3', 'echo "x" > test_fare.py', 'git rm --cached test_fare.py'],
  ['git-stage-3', 'echo "x" > test_fare.py', 'git rm fare.py guide.md test_fare.py'],
  ['git-start-1', 'git init', 'git rm fare.py'],

  // Two histories with nothing in common, and a merge into files that wait already.
  ['git-sync-2', 'git switch --detach\ngit commit --amend --no-edit', 'git diff main...HEAD'],
  ['git-sync-2', 'git switch --detach\ngit commit --amend --no-edit', 'git merge --ff-only main'],
  ['git-merge-3', 'git merge --no-commit fare-sync\ngit merge --quit', 'git merge fare-sync'],
]
