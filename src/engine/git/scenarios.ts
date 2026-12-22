/**
 * Every exercise: how its folder starts, and what has to be true at the end.
 *
 * `git-start-1` to `git-conflict-10` are the steps of the ten lessons.
 * `bank-start-0` to `bank-conflict-8` are the extra problems beside them.
 */

import type { Goal } from './goals'

export interface Seed {
  /** 'station' when it is not named; see world.ts */
  project?: 'press' | 'bakery' | 'harbor'
  /** a folder Git has never seen */
  fresh?: true
  /** a repository with no commit, on this branch */
  openedOn?: string
  /** the first branch has to carry this name for a while */
  startName?: string
  /** the branch the exercise is about: one to make, or the one with the proposal */
  topic?: string
  /** files the commit on the topic branch changes */
  proposal?: readonly string[]
  /** the one of them with a mistake in it */
  bad?: string
  /** edits that differ from the usual ones */
  texts?: Readonly<Record<string, string>>
  /** the topic branch is the player's own, and is the one to push */
  sendTopic?: true
  /** main has a commit of its own that the topic lacks */
  diverged?: true
  /** one line that both branches changed */
  conflict?: { file: string; initial: string; current: string; incoming: string; result: string }
  /** a repository on the server; 'empty' has no branch yet */
  remote?: true | 'empty'
  /** files of a commit that was never sent */
  saved?: readonly string[]
  /** the topic branch is the current one */
  onTopic?: true
  /** work with a teammate through the server. 'clone' starts without a copy */
  sync?: 'clone' | 'fetch' | 'pull' | 'compare' | 'undo'
  edit?: readonly string[]
  /** edits that are staged already */
  ready?: readonly string[]
  /** a staged file that was edited again */
  later?: string
  /** a loose file, with the usual text or this one */
  notes?: true | string
  /** the files that belong in the staging area or the commit */
  selected?: readonly string[]
  /** which edit of the `later` file belongs there */
  version?: 'staged' | 'latest'
  /** files whose waiting edit has to be looked at alone */
  focus?: string | readonly string[]
  /** the file whose staged edit has to be looked at alone */
  readyFocus?: string
  /** the right decision about the proposal: 'approve', or the file with the mistake */
  verdict?: string
}

export interface Scenario {
  seed: Seed
  goals: readonly Goal[]
}

// prettier-ignore
export const scenarios: Readonly<Record<string, Scenario>> = {
  'git-start-1': { seed: { fresh: true }, goals: ['init'] },
  'git-start-2': { seed: { fresh: true }, goals: ['init', 'status'] },
  'git-start-3': { seed: { fresh: true, topic: 'launch' }, goals: ['init', 'topic', 'branch'] },
  'git-start-4': { seed: { fresh: true, topic: 'archive' }, goals: ['init', 'topic', 'branch', 'short'] },
  'git-start-5': { seed: { fresh: true, topic: 'festival' }, goals: ['init', 'topic', 'status'] },
  'git-start-6': { seed: { project: 'press', fresh: true }, goals: ['init'] },
  'git-start-7': { seed: { project: 'press', fresh: true }, goals: ['init', 'status'] },
  'git-start-8': { seed: { project: 'press', fresh: true, topic: 'proof' }, goals: ['init', 'topic', 'branch'] },
  'git-start-9': { seed: { project: 'press', fresh: true, topic: 'spring' }, goals: ['init', 'topic', 'short', 'branch'] },
  'git-start-10': { seed: { project: 'press', fresh: true, topic: 'summer' }, goals: ['init', 'topic', 'status'] },
  'git-inspect-1': { seed: { edit: ['fare.py'] }, goals: ['status', 'diff'] },
  'git-inspect-2': { seed: { edit: ['fare.py', 'test_fare.py'], focus: 'test_fare.py' }, goals: ['short', 'focused'] },
  'git-inspect-3': { seed: { edit: ['fare.py', 'guide.md'], ready: ['fare.py'] }, goals: ['stagedDiff', 'diff'] },
  'git-inspect-4': { seed: { edit: ['fare.py', 'guide.md', 'route.py'], ready: ['fare.py'], notes: true, focus: 'route.py' }, goals: ['status', 'stagedDiff', 'focused'] },
  'git-inspect-5': { seed: { edit: ['guide.md', 'route.py', 'test_fare.py'], ready: ['test_fare.py'], focus: 'guide.md' }, goals: ['status', 'focused'] },
  'git-inspect-6': { seed: { project: 'press', edit: ['paper.py'] }, goals: ['status', 'diff'] },
  'git-inspect-7': { seed: { project: 'press', edit: ['copies.py', 'poster.md'], focus: 'poster.md' }, goals: ['short', 'focused'] },
  'git-inspect-8': { seed: { project: 'press', edit: ['copies.py'], ready: ['copies.py'], later: 'copies.py' }, goals: ['stagedDiff', 'diff'] },
  'git-inspect-9': { seed: { project: 'press', edit: ['copies.py', 'paper.py', 'poster.md'], ready: ['paper.py'], notes: true, focus: 'copies.py' }, goals: ['status', 'stagedDiff', 'focused'] },
  'git-inspect-10': { seed: { project: 'press', edit: ['test_copies.py', 'paper.py', 'poster.md'], ready: ['poster.md'], focus: 'paper.py' }, goals: ['status', 'focused'] },
  'git-stage-1': { seed: { edit: ['fare.py', 'guide.md'], selected: ['fare.py'] }, goals: ['staged'] },
  'git-stage-2': { seed: { edit: ['fare.py', 'test_fare.py'], notes: true, selected: ['fare.py', 'test_fare.py'] }, goals: ['staged', 'finalDiff'] },
  'git-stage-3': { seed: { edit: ['fare.py', 'test_fare.py', 'guide.md'], ready: ['test_fare.py'], selected: ['fare.py', 'test_fare.py'] }, goals: ['staged', 'finalStatus'] },
  'git-stage-4': { seed: { edit: ['guide.md', 'route.py', 'fare.py'], notes: true, selected: ['guide.md', 'route.py'] }, goals: ['staged', 'finalStatus', 'finalDiff'] },
  'git-stage-5': { seed: { edit: ['fare.py', 'route.py'], notes: true, selected: ['route.py'] }, goals: ['staged', 'finalDiff'] },
  'git-stage-6': { seed: { project: 'press', edit: ['copies.py', 'poster.md'], selected: ['poster.md'] }, goals: ['staged'] },
  'git-stage-7': { seed: { project: 'press', edit: ['copies.py', 'poster.md', 'paper.py'], selected: ['copies.py', 'poster.md'] }, goals: ['staged', 'finalDiff'] },
  'git-stage-8': { seed: { project: 'press', edit: ['copies.py', 'test_copies.py', 'poster.md'], ready: ['copies.py'], selected: ['copies.py', 'test_copies.py'] }, goals: ['staged', 'finalStatus'] },
  'git-stage-9': { seed: { project: 'press', edit: ['copies.py', 'paper.py', 'poster.md'], notes: true, selected: ['copies.py', 'paper.py'] }, goals: ['staged', 'finalStatus', 'finalDiff'] },
  'git-stage-10': { seed: { project: 'press', edit: ['test_copies.py', 'poster.md'], notes: true, selected: ['test_copies.py'] }, goals: ['staged', 'finalDiff'] },
  'git-commit-1': { seed: { edit: ['fare.py', 'test_fare.py', 'guide.md'], ready: ['fare.py', 'test_fare.py'], selected: ['fare.py', 'test_fare.py'] }, goals: ['commit', 'files'] },
  'git-commit-2': { seed: { edit: ['guide.md', 'route.py'], selected: ['guide.md'] }, goals: ['commit', 'files', 'log'] },
  'git-commit-3': { seed: { fresh: true, selected: ['fare.py', 'test_fare.py'] }, goals: ['init', 'commit', 'files'] },
  'git-commit-4': { seed: { edit: ['fare.py', 'guide.md', 'test_fare.py'], ready: ['fare.py'], notes: true, selected: ['fare.py', 'test_fare.py'] }, goals: ['commit', 'files', 'preview', 'finalStatus'] },
  'git-commit-5': { seed: { edit: ['route.py', 'guide.md'], ready: ['route.py'], selected: ['route.py'] }, goals: ['commit', 'files', 'log'] },
  'git-commit-6': { seed: { project: 'press', edit: ['paper.py', 'poster.md'], ready: ['paper.py'], selected: ['paper.py'] }, goals: ['commit', 'files'] },
  'git-commit-7': { seed: { project: 'press', edit: ['copies.py', 'paper.py'], selected: ['copies.py'] }, goals: ['commit', 'files', 'log'] },
  'git-commit-8': { seed: { project: 'press', fresh: true, selected: ['paper.py', 'poster.md'] }, goals: ['init', 'commit', 'files'] },
  'git-commit-9': { seed: { project: 'press', edit: ['test_copies.py', 'copies.py', 'paper.py'], ready: ['test_copies.py'], notes: true, selected: ['test_copies.py', 'copies.py'] }, goals: ['commit', 'files', 'preview', 'finalStatus'] },
  'git-commit-10': { seed: { project: 'press', edit: ['poster.md', 'paper.py'], ready: ['poster.md'], selected: ['poster.md'] }, goals: ['commit', 'files', 'log'] },
  'git-push-1': { seed: { remote: true, saved: ['route.py'], edit: ['guide.md'] }, goals: ['pushed'] },
  'git-push-2': { seed: { remote: 'empty' }, goals: ['pushed', 'upstream'] },
  'git-push-3': { seed: { remote: true, edit: ['fare.py', 'test_fare.py', 'guide.md'], selected: ['fare.py', 'test_fare.py'] }, goals: ['commit', 'files', 'pushed'] },
  'git-push-4': { seed: { remote: true, saved: ['route.py'], edit: ['test_fare.py'], ready: ['test_fare.py'], notes: true }, goals: ['stagedDiff', 'pushed'] },
  'git-push-5': { seed: { remote: true, saved: ['guide.md'], edit: ['fare.py'] }, goals: ['short', 'pushed'] },
  'git-push-6': { seed: { project: 'press', remote: true, saved: ['poster.md'], edit: ['paper.py'] }, goals: ['pushed'] },
  'git-push-7': { seed: { project: 'press', remote: 'empty' }, goals: ['pushed', 'upstream'] },
  'git-push-8': { seed: { project: 'press', remote: true, edit: ['test_copies.py', 'paper.py', 'poster.md'], selected: ['paper.py', 'poster.md'] }, goals: ['commit', 'files', 'pushed'] },
  'git-push-9': { seed: { project: 'press', remote: true, saved: ['copies.py'], edit: ['paper.py'], ready: ['paper.py'], notes: true }, goals: ['stagedDiff', 'pushed'] },
  'git-push-10': { seed: { project: 'press', remote: true, saved: ['paper.py'], edit: ['poster.md'] }, goals: ['short', 'pushed'] },
  'git-branch-1': { seed: { topic: 'reroute' }, goals: ['created', 'topic', 'branch'] },
  'git-branch-2': { seed: { topic: 'guide-fix', edit: ['guide.md', 'route.py'], selected: ['guide.md'] }, goals: ['created', 'visited', 'commit', 'files', 'preserved'] },
  'git-branch-3': { seed: { topic: 'fare-update', sendTopic: true, remote: true, edit: ['fare.py', 'test_fare.py'], selected: ['fare.py', 'test_fare.py'] }, goals: ['created', 'commit', 'files', 'preserved', 'pushed'] },
  'git-branch-4': { seed: { topic: 'track-fix', edit: ['route.py'], notes: true, selected: ['route.py'] }, goals: ['created', 'commit', 'files', 'preserved', 'main', 'branch'] },
  'git-branch-5': { seed: { topic: 'pricing', edit: ['fare.py'] }, goals: ['created', 'topic', 'branch'] },
  'git-branch-6': { seed: { project: 'press', topic: 'sample' }, goals: ['created', 'topic', 'branch'] },
  'git-branch-7': { seed: { project: 'press', topic: 'new-paper', edit: ['paper.py', 'copies.py'], selected: ['paper.py'] }, goals: ['created', 'visited', 'commit', 'files', 'preserved'] },
  'git-branch-8': { seed: { project: 'press', topic: 'shop-prices', sendTopic: true, remote: true, edit: ['copies.py', 'poster.md', 'paper.py'], selected: ['copies.py', 'poster.md'] }, goals: ['created', 'commit', 'files', 'preserved', 'pushed'] },
  'git-branch-9': { seed: { project: 'press', topic: 'test-run', edit: ['test_copies.py'], notes: true, selected: ['test_copies.py'] }, goals: ['created', 'commit', 'files', 'preserved', 'main', 'branch'] },
  'git-branch-10': { seed: { project: 'press', topic: 'layout', edit: ['poster.md'] }, goals: ['created', 'topic', 'branch'] },
  'git-review-1': { seed: { topic: 'new-fare', proposal: ['fare.py', 'test_fare.py'], verdict: 'approve' }, goals: ['compared', 'reviewed'] },
  'git-review-2': { seed: { topic: 'ticket-check', proposal: ['fare.py', 'test_fare.py'], bad: 'test_fare.py', verdict: 'test_fare.py' }, goals: ['compared', 'reviewed'] },
  'git-review-3': { seed: { topic: 'fare-guide', proposal: ['fare.py', 'test_fare.py', 'guide.md'], bad: 'guide.md', verdict: 'guide.md' }, goals: ['compared', 'reviewed'] },
  'git-review-4': { seed: { topic: 'bay-stop', proposal: ['route.py', 'guide.md'], texts: { 'guide.md': 'A ride costs 3 coins.\nNext stop is Bay.\n' }, verdict: 'approve' }, goals: ['compared', 'reviewed'] },
  'git-review-5': { seed: { topic: 'price-board', proposal: ['fare.py', 'guide.md'], bad: 'guide.md', verdict: 'guide.md' }, goals: ['compared', 'reviewed'] },
  'git-review-6': { seed: { project: 'press', topic: 'print-quote', proposal: ['copies.py', 'test_copies.py'], bad: 'copies.py', verdict: 'copies.py' }, goals: ['compared', 'reviewed'] },
  'git-review-7': { seed: { project: 'press', topic: 'bulk-price', proposal: ['copies.py', 'test_copies.py'], verdict: 'approve' }, goals: ['compared', 'reviewed'] },
  'git-review-8': { seed: { project: 'press', topic: 'print-order', proposal: ['copies.py', 'test_copies.py', 'poster.md'], bad: 'test_copies.py', verdict: 'test_copies.py' }, goals: ['compared', 'reviewed'] },
  'git-review-9': { seed: { project: 'press', topic: 'linen', proposal: ['paper.py', 'poster.md'], bad: 'paper.py', texts: { 'poster.md': 'One copy costs 5 coins.\nPaper is Linen.\n' }, verdict: 'paper.py' }, goals: ['compared', 'reviewed'] },
  'git-review-10': { seed: { project: 'press', topic: 'counter', proposal: ['copies.py', 'poster.md'], verdict: 'approve' }, goals: ['compared', 'reviewed'] },
  'git-merge-1': { seed: { topic: 'detour', proposal: ['route.py'] }, goals: ['merged', 'finalStatus'] },
  'git-merge-2': { seed: { topic: 'guide-fix', proposal: ['guide.md'], onTopic: true }, goals: ['main', 'merged', 'fast', 'log'] },
  'git-merge-3': { seed: { topic: 'fare-sync', proposal: ['fare.py', 'test_fare.py'], diverged: true, remote: true }, goals: ['compared', 'merged', 'parents', 'pushed'] },
  'git-merge-4': { seed: { topic: 'release', proposal: ['fare.py', 'test_fare.py'], remote: true, verdict: 'approve' }, goals: ['compared', 'reviewed', 'merged', 'pushed'] },
  'git-merge-5': { seed: { topic: 'new-guide', proposal: ['guide.md'], onTopic: true }, goals: ['main', 'merged', 'finalStatus'] },
  'git-merge-6': { seed: { project: 'press', topic: 'matte', proposal: ['paper.py'] }, goals: ['merged', 'finalStatus'] },
  'git-merge-7': { seed: { project: 'press', topic: 'printed-price', proposal: ['copies.py'], onTopic: true }, goals: ['main', 'merged', 'fast', 'log'] },
  'git-merge-8': { seed: { project: 'press', topic: 'print-total', proposal: ['copies.py', 'test_copies.py'], diverged: true, remote: true }, goals: ['compared', 'merged', 'parents', 'pushed'] },
  'git-merge-9': { seed: { project: 'press', topic: 'edition', proposal: ['copies.py', 'poster.md'], remote: true, verdict: 'approve' }, goals: ['compared', 'reviewed', 'merged', 'pushed'] },
  'git-merge-10': { seed: { project: 'press', topic: 'bulk-test', proposal: ['test_copies.py'], onTopic: true }, goals: ['main', 'merged', 'finalStatus'] },
  'git-sync-1': { seed: { sync: 'clone' }, goals: ['cloned', 'author', 'email'] },
  'git-sync-2': { seed: { sync: 'fetch', edit: ['guide.md'], ready: ['guide.md'] }, goals: ['fetched', 'kept', 'trackedStatus'] },
  'git-sync-3': { seed: { sync: 'pull' }, goals: ['pulled', 'log'] },
  'git-sync-4': { seed: { sync: 'compare' }, goals: ['fetched', 'comparedRemote', 'pulled', 'finalStatus'] },
  'git-sync-5': { seed: { sync: 'undo', edit: ['guide.md'], ready: ['guide.md'] }, goals: ['undone', 'fetched', 'trackedStatus'] },
  'git-sync-6': { seed: { project: 'press', sync: 'clone' }, goals: ['cloned', 'author', 'email'] },
  'git-sync-7': { seed: { project: 'press', sync: 'fetch', edit: ['poster.md'], ready: ['poster.md'] }, goals: ['fetched', 'kept', 'trackedStatus'] },
  'git-sync-8': { seed: { project: 'press', sync: 'pull' }, goals: ['pulled', 'log'] },
  'git-sync-9': { seed: { project: 'press', sync: 'compare' }, goals: ['fetched', 'comparedRemote', 'pulled', 'finalStatus'] },
  'git-sync-10': { seed: { project: 'press', sync: 'undo', edit: ['poster.md'], ready: ['poster.md'] }, goals: ['undone', 'fetched', 'trackedStatus'] },
  'git-conflict-1': { seed: { topic: 'platform', proposal: ['guide.md'], diverged: true, conflict: { file: 'guide.md', initial: 'Fare 3. Stop Hill.', current: 'Fare 4. Stop Hill.', incoming: 'Fare 3. Stop Bay.', result: 'Fare 4. Stop Bay.' }, selected: ['guide.md'] }, goals: ['conflict', 'resolved', 'commit', 'merged', 'parents'] },
  'git-conflict-2': { seed: { topic: 'transfer', proposal: ['guide.md'], diverged: true, conflict: { file: 'guide.md', initial: 'Fare 3. Stop Hill.', current: 'Fare 3. Stop Pier.', incoming: 'Fare 6. Stop Hill.', result: 'Fare 6. Stop Pier.' }, selected: ['guide.md'] }, goals: ['conflict', 'resolved', 'commit', 'merged', 'parents', 'preview'] },
  'git-conflict-3': { seed: { topic: 'shuttle', proposal: ['guide.md'], diverged: true, conflict: { file: 'guide.md', initial: 'Fare 3. Stop Hill.', current: 'Fare 5. Stop Hill.', incoming: 'Fare 3. Stop West.', result: 'Fare 5. Stop West.' }, selected: ['guide.md'] }, goals: ['compared', 'conflict', 'resolved', 'commit', 'merged', 'parents', 'finalStatus'] },
  'git-conflict-4': { seed: { topic: 'express', proposal: ['guide.md'], diverged: true, conflict: { file: 'guide.md', initial: 'Fare 3. Stop Hill.', current: 'Fare 3. Stop Park.', incoming: 'Fare 8. Stop Hill.', result: 'Fare 8. Stop Park.' }, selected: ['guide.md'] }, goals: ['conflict', 'resolved', 'commit', 'merged', 'parents', 'log'] },
  'git-conflict-5': { seed: { topic: 'loop', proposal: ['guide.md'], diverged: true, conflict: { file: 'guide.md', initial: 'Fare 3. Stop Hill.', current: 'Fare 2. Stop Hill.', incoming: 'Fare 3. Stop Lake.', result: 'Fare 2. Stop Lake.' }, onTopic: true, selected: ['guide.md'] }, goals: ['main', 'conflict', 'resolved', 'commit', 'merged', 'parents', 'finalStatus'] },
  'git-conflict-6': { seed: { project: 'press', topic: 'flyers', proposal: ['poster.md'], diverged: true, conflict: { file: 'poster.md', initial: 'Price 5. Paper Gloss.', current: 'Price 6. Paper Gloss.', incoming: 'Price 5. Paper Linen.', result: 'Price 6. Paper Linen.' }, selected: ['poster.md'] }, goals: ['conflict', 'resolved', 'commit', 'merged', 'parents'] },
  'git-conflict-7': { seed: { project: 'press', topic: 'brochure', proposal: ['poster.md'], diverged: true, conflict: { file: 'poster.md', initial: 'Price 5. Paper Gloss.', current: 'Price 5. Paper Card.', incoming: 'Price 8. Paper Gloss.', result: 'Price 8. Paper Card.' }, selected: ['poster.md'] }, goals: ['conflict', 'resolved', 'commit', 'merged', 'parents', 'preview'] },
  'git-conflict-8': { seed: { project: 'press', topic: 'booklet', proposal: ['poster.md'], diverged: true, conflict: { file: 'poster.md', initial: 'Price 5. Paper Gloss.', current: 'Price 7. Paper Gloss.', incoming: 'Price 5. Paper Matte.', result: 'Price 7. Paper Matte.' }, selected: ['poster.md'] }, goals: ['compared', 'conflict', 'resolved', 'commit', 'merged', 'parents', 'finalStatus'] },
  'git-conflict-9': { seed: { project: 'press', topic: 'invites', proposal: ['poster.md'], diverged: true, conflict: { file: 'poster.md', initial: 'Price 5. Paper Gloss.', current: 'Price 5. Paper Silk.', incoming: 'Price 9. Paper Gloss.', result: 'Price 9. Paper Silk.' }, selected: ['poster.md'] }, goals: ['conflict', 'resolved', 'commit', 'merged', 'parents', 'log'] },
  'git-conflict-10': { seed: { project: 'press', topic: 'catalog', proposal: ['poster.md'], diverged: true, conflict: { file: 'poster.md', initial: 'Price 5. Paper Gloss.', current: 'Price 4. Paper Gloss.', incoming: 'Price 5. Paper Satin.', result: 'Price 4. Paper Satin.' }, onTopic: true, selected: ['poster.md'] }, goals: ['main', 'conflict', 'resolved', 'commit', 'merged', 'parents', 'finalStatus'] },
  'bank-start-0': { seed: { fresh: true, topic: 'album' }, goals: ['init', 'topic'] },
  'bank-start-1': { seed: { fresh: true, openedOn: 'main', topic: 'orchid' }, goals: ['topic'] },
  'bank-start-2': { seed: { fresh: true, topic: 'stock' }, goals: ['init', 'topic', 'finalShort'] },
  'bank-start-3': { seed: { fresh: true, openedOn: 'rough', topic: 'ship' }, goals: ['topic', 'branch'] },
  'bank-start-4': { seed: { fresh: true, startName: 'main', topic: 'flags' }, goals: ['init', 'initialBranch', 'topic'] },
  'bank-start-5': { seed: { fresh: true, openedOn: 'draft', topic: 'market' }, goals: ['initialBranch', 'initialFiles', 'topic', 'branch'] },
  'bank-start-6': { seed: { fresh: true, topic: 'gallery' }, goals: ['init', 'topic', 'finalLong'] },
  'bank-start-7': { seed: { fresh: true, openedOn: 'trial', topic: 'lettering' }, goals: ['topic', 'finalShort', 'branch'] },
  'bank-start-8': { seed: { fresh: true, startName: 'proofs', topic: 'catalog' }, goals: ['init', 'initialShort', 'topic', 'finalLong'] },
  'bank-inspect-0': { seed: { project: 'bakery', edit: ['bread.py', 'test_bread.py', 'oven.py'], ready: ['bread.py', 'test_bread.py'], later: 'bread.py', readyFocus: 'bread.py' }, goals: ['stagedFile', 'stagedDiff'] },
  'bank-inspect-1': { seed: { project: 'harbor', edit: ['rent.py', 'test_rent.py', 'dock.py'], ready: ['rent.py', 'test_rent.py'], readyFocus: 'rent.py' }, goals: ['stagedFile'] },
  'bank-inspect-2': { seed: { project: 'bakery', edit: ['bread.py', 'menu.md', 'oven.py'], focus: ['bread.py', 'menu.md'] }, goals: ['focused'] },
  'bank-inspect-3': { seed: { project: 'harbor', edit: ['test_rent.py', 'rates.md'], ready: ['test_rent.py', 'rates.md'], notes: true, readyFocus: 'test_rent.py' }, goals: ['short', 'stagedFile'] },
  'bank-inspect-4': { seed: { project: 'bakery', edit: ['bread.py', 'menu.md', 'oven.py'], ready: ['bread.py', 'menu.md'], later: 'bread.py', focus: 'bread.py', readyFocus: 'bread.py' }, goals: ['stagedFile', 'focused'] },
  'bank-inspect-5': { seed: { project: 'harbor', edit: ['rent.py', 'rates.md', 'dock.py', 'test_rent.py'], ready: ['rent.py', 'rates.md'], focus: 'dock.py' }, goals: ['stagedDiff', 'focused'] },
  'bank-inspect-6': { seed: { project: 'bakery', edit: ['menu.md', 'test_bread.py', 'oven.py', 'bread.py'], ready: ['menu.md', 'test_bread.py'], readyFocus: 'menu.md' }, goals: ['status', 'stagedFile', 'diff'] },
  'bank-inspect-7': { seed: { project: 'harbor', edit: ['rates.md', 'dock.py', 'rent.py', 'test_rent.py'], ready: ['rates.md', 'dock.py'], focus: 'rent.py', readyFocus: 'rates.md' }, goals: ['short', 'stagedFile', 'focused'] },
  'bank-inspect-8': { seed: { project: 'bakery', edit: ['menu.md', 'oven.py', 'bread.py'], ready: ['menu.md', 'bread.py'], later: 'bread.py', focus: ['oven.py', 'bread.py'], readyFocus: 'menu.md' }, goals: ['stagedFile', 'focused'] },
  'bank-stage-0': { seed: { project: 'bakery', edit: ['bread.py', 'test_bread.py', 'menu.md'], ready: ['test_bread.py'], selected: ['test_bread.py', 'bread.py'] }, goals: ['staged', 'finalWaiting'] },
  'bank-stage-1': { seed: { project: 'harbor', edit: ['rent.py', 'rates.md', 'dock.py'], notes: true, selected: ['rent.py', 'rates.md'] }, goals: ['staged', 'finalShort'] },
  'bank-stage-2': { seed: { project: 'bakery', edit: ['bread.py', 'oven.py'], ready: ['bread.py'], later: 'bread.py', selected: ['bread.py'], version: 'latest' }, goals: ['staged', 'version', 'finalDiff'] },
  'bank-stage-3': { seed: { project: 'harbor', edit: ['rent.py', 'test_rent.py'], ready: ['rent.py'], later: 'rent.py', selected: ['rent.py', 'test_rent.py'], version: 'staged' }, goals: ['staged', 'version', 'finalDiff', 'finalWaiting'] },
  'bank-stage-4': { seed: { project: 'bakery', edit: ['bread.py', 'oven.py'], notes: 'Morning orders\n4 loaves for the cafe\n6 loaves for the school\n', selected: ['oven.py', 'orders.txt'], readyFocus: 'orders.txt' }, goals: ['staged', 'stagedFile'] },
  'bank-stage-5': { seed: { project: 'harbor', edit: ['rent.py', 'test_rent.py', 'rates.md', 'dock.py'], notes: true, selected: ['rent.py', 'test_rent.py', 'rates.md'] }, goals: ['staged', 'finalDiff'] },
  'bank-stage-6': { seed: { project: 'bakery', fresh: true, topic: 'loaves', selected: ['bread.py', 'test_bread.py'] }, goals: ['init', 'topic', 'staged', 'finalShort'] },
  'bank-stage-7': { seed: { project: 'harbor', edit: ['rates.md', 'rent.py', 'test_rent.py', 'dock.py'], ready: ['rates.md'], selected: ['rates.md', 'rent.py', 'test_rent.py'] }, goals: ['staged', 'finalShort', 'finalWaiting'] },
  'bank-stage-8': { seed: { project: 'bakery', edit: ['bread.py', 'menu.md', 'test_bread.py'], ready: ['bread.py'], later: 'bread.py', notes: true, selected: ['bread.py', 'test_bread.py', 'menu.md'], version: 'staged' }, goals: ['staged', 'version', 'finalLong', 'finalDiff'] },
  'bank-commit-0': { seed: { project: 'bakery', edit: ['bread.py', 'test_bread.py', 'menu.md'], ready: ['bread.py'], selected: ['bread.py', 'test_bread.py'] }, goals: ['commit', 'files', 'finalWaiting'] },
  'bank-commit-1': { seed: { project: 'harbor', edit: ['rates.md', 'dock.py', 'rent.py'], ready: ['rates.md'], selected: ['rates.md'] }, goals: ['commit', 'files', 'preview', 'log'] },
  'bank-commit-2': { seed: { project: 'bakery', fresh: true, topic: 'starter', selected: ['oven.py', 'menu.md'] }, goals: ['init', 'topic', 'commit', 'files', 'log'] },
  'bank-commit-3': { seed: { project: 'harbor', edit: ['rent.py', 'rates.md'], ready: ['rent.py'], later: 'rent.py', selected: ['rent.py'], version: 'latest' }, goals: ['commit', 'files', 'version', 'finalShort'] },
  'bank-commit-4': { seed: { project: 'bakery', edit: ['bread.py', 'test_bread.py'], ready: ['bread.py'], later: 'bread.py', selected: ['bread.py', 'test_bread.py'], version: 'staged' }, goals: ['commit', 'files', 'preview', 'version', 'log'] },
  'bank-commit-5': { seed: { project: 'harbor', edit: ['dock.py', 'rent.py'], notes: true, selected: ['crew.txt', 'dock.py'] }, goals: ['commit', 'files', 'finalLong'] },
  'bank-commit-6': { seed: { project: 'bakery', edit: ['bread.py', 'test_bread.py', 'menu.md'], notes: true, selected: ['bread.py', 'test_bread.py', 'menu.md'] }, goals: ['commit', 'files', 'log', 'finalShort'] },
  'bank-commit-7': { seed: { project: 'harbor', bad: 'test_rent.py', edit: ['rent.py', 'test_rent.py', 'rates.md', 'dock.py'], selected: ['rent.py', 'rates.md'] }, goals: ['diff', 'commit', 'files'] },
  'bank-commit-8': { seed: { project: 'harbor', fresh: true, topic: 'wharf', selected: ['rates.md'] }, goals: ['init', 'topic', 'commit', 'files', 'preview', 'finalShort'] },
  'bank-push-0': { seed: { project: 'bakery', topic: 'bake', proposal: ['oven.py'], sendTopic: true, remote: true, onTopic: true, notes: true }, goals: ['pushed', 'finalShort'] },
  'bank-push-1': { seed: { project: 'harbor', topic: 'south', proposal: ['dock.py'], sendTopic: true, remote: 'empty', onTopic: true }, goals: ['pushed', 'upstream', 'finalLong'] },
  'bank-push-2': { seed: { project: 'bakery', remote: true, saved: ['menu.md'], edit: ['bread.py', 'test_bread.py'], ready: ['bread.py', 'test_bread.py'], readyFocus: 'bread.py' }, goals: ['stagedFile', 'pushed'] },
  'bank-push-3': { seed: { project: 'harbor', remote: true, edit: ['rent.py', 'test_rent.py', 'rates.md'], ready: ['test_rent.py'], selected: ['rent.py', 'test_rent.py'] }, goals: ['commit', 'files', 'pushed', 'upstream'] },
  'bank-push-4': { seed: { project: 'bakery', topic: 'prices', proposal: ['bread.py', 'test_bread.py'], sendTopic: true, remote: true, edit: ['oven.py'] }, goals: ['main', 'branch', 'pushed'] },
  'bank-push-5': { seed: { project: 'harbor', remote: 'empty', edit: ['dock.py', 'rent.py'], notes: true, selected: ['dock.py', 'crew.txt'] }, goals: ['commit', 'files', 'preview', 'pushed', 'upstream', 'finalLong'] },
  'bank-push-6': { seed: { project: 'bakery', remote: true, edit: ['bread.py', 'test_bread.py'], ready: ['bread.py'], later: 'bread.py', selected: ['bread.py', 'test_bread.py'], version: 'staged' }, goals: ['commit', 'files', 'preview', 'version', 'pushed', 'finalShort'] },
  'bank-push-7': { seed: { project: 'harbor', topic: 'weekend', proposal: ['dock.py'], sendTopic: true, remote: true, onTopic: true, edit: ['rent.py', 'rates.md', 'test_rent.py'], ready: ['rent.py', 'test_rent.py'] }, goals: ['short', 'stagedDiff', 'pushed'] },
  'bank-push-8': { seed: { project: 'bakery', remote: true, edit: ['bread.py', 'test_bread.py', 'menu.md'], notes: true, selected: ['bread.py', 'test_bread.py', 'menu.md'] }, goals: ['commit', 'files', 'pushed', 'upstream', 'finalLong'] },
  'bank-branch-0': { seed: { project: 'press', topic: 'proof', edit: ['poster.md', 'paper.py'], selected: ['poster.md'] }, goals: ['created', 'topic', 'staged', 'finalDiff'] },
  'bank-branch-1': { seed: { topic: 'meter', edit: ['test_fare.py', 'fare.py'], ready: ['test_fare.py'], selected: ['test_fare.py'] }, goals: ['created', 'topic', 'commit', 'files', 'preserved', 'log'] },
  'bank-branch-2': { seed: { project: 'press', topic: 'ink', edit: ['paper.py'], notes: true }, goals: ['created', 'visited', 'main', 'finalStatus'] },
  'bank-branch-3': { seed: { topic: 'signs', texts: { 'guide.md': 'A ride costs 3 coins.\nNext stop is Bay.\n' }, edit: ['route.py', 'guide.md', 'fare.py'], selected: ['route.py', 'guide.md'] }, goals: ['created', 'topic', 'commit', 'files', 'preserved', 'preview'] },
  'bank-branch-4': { seed: { project: 'press', topic: 'linen', sendTopic: true, remote: true, edit: ['paper.py', 'poster.md'], selected: ['paper.py'] }, goals: ['created', 'commit', 'files', 'preserved', 'pushed', 'upstream'] },
  'bank-branch-5': { seed: { topic: 'day-pass', edit: ['test_fare.py', 'fare.py', 'route.py'], ready: ['test_fare.py'], selected: ['fare.py', 'test_fare.py'] }, goals: ['created', 'topic', 'staged', 'finalWaiting'] },
  'bank-branch-6': { seed: { project: 'press', topic: 'sample', sendTopic: true, remote: true, edit: ['test_copies.py'], ready: ['test_copies.py'], notes: true, selected: ['test_copies.py'] }, goals: ['created', 'commit', 'files', 'preserved', 'pushed', 'main'] },
  'bank-branch-7': { seed: { topic: 'detour', texts: { 'guide.md': 'A ride costs 3 coins.\nNext stop is Bay.\n' }, edit: ['route.py', 'guide.md'], notes: true, selected: ['route.py', 'guide.md'] }, goals: ['created', 'topic', 'staged', 'finalStatus'] },
  'bank-branch-8': { seed: { project: 'press', topic: 'print-run', sendTopic: true, remote: true, edit: ['copies.py', 'test_copies.py', 'poster.md'], notes: true, selected: ['copies.py', 'test_copies.py'] }, goals: ['created', 'commit', 'files', 'preserved', 'pushed', 'upstream', 'main', 'finalWaiting'] },
  'bank-review-0': { seed: { project: 'bakery', topic: 'bakery-price', proposal: ['bread.py', 'test_bread.py'], verdict: 'approve' }, goals: ['branch', 'compared', 'reviewed'] },
  'bank-review-1': { seed: { project: 'harbor', topic: 'rent-code', proposal: ['rent.py', 'test_rent.py'], bad: 'rent.py', edit: ['rates.md', 'dock.py'], ready: ['rates.md', 'dock.py'], readyFocus: 'rates.md', verdict: 'rent.py' }, goals: ['stagedFile', 'compared', 'reviewed'] },
  'bank-review-2': { seed: { project: 'bakery', topic: 'morning', proposal: ['bread.py', 'test_bread.py'], bad: 'test_bread.py', edit: ['oven.py', 'menu.md'], focus: 'oven.py', verdict: 'test_bread.py' }, goals: ['focused', 'compared', 'reviewed'] },
  'bank-review-3': { seed: { project: 'harbor', topic: 'south-pier', proposal: ['dock.py', 'rates.md'], notes: true, verdict: 'rates.md' }, goals: ['short', 'branch', 'compared', 'reviewed'] },
  'bank-review-4': { seed: { project: 'bakery', topic: 'loaf-board', proposal: ['bread.py', 'menu.md', 'test_bread.py'], bad: 'menu.md', diverged: true, verdict: 'menu.md' }, goals: ['log', 'compared', 'reviewed'] },
  'bank-review-5': { seed: { project: 'harbor', topic: 'hire-rate', proposal: ['rent.py', 'test_rent.py', 'rates.md'], edit: ['dock.py'], ready: ['dock.py'], verdict: 'approve' }, goals: ['stagedDiff', 'compared', 'reviewed'] },
  'bank-review-6': { seed: { project: 'bakery', topic: 'timer', proposal: ['oven.py', 'menu.md'], bad: 'oven.py', notes: true, verdict: 'oven.py' }, goals: ['status', 'branch', 'compared', 'reviewed'] },
  'bank-review-7': { seed: { project: 'harbor', topic: 'harbor-move', proposal: ['dock.py', 'rates.md'], bad: 'dock.py', edit: ['rent.py', 'test_rent.py'], ready: ['test_rent.py'], focus: 'rent.py', verdict: 'dock.py' }, goals: ['stagedDiff', 'focused', 'compared', 'reviewed'] },
  'bank-review-8': { seed: { project: 'harbor', topic: 'hourly', proposal: ['rent.py', 'test_rent.py', 'rates.md'], bad: 'test_rent.py', diverged: true, notes: true, verdict: 'test_rent.py' }, goals: ['short', 'log', 'compared', 'reviewed'] },
  'bank-merge-0': { seed: { project: 'bakery', topic: 'bake-time', proposal: ['oven.py'] }, goals: ['merged', 'fast', 'branch', 'finalShort'] },
  'bank-merge-1': { seed: { project: 'bakery', topic: 'crust-rate', proposal: ['bread.py', 'oven.py'], onTopic: true, verdict: 'approve' }, goals: ['compared', 'reviewed', 'main', 'merged', 'fast'] },
  'bank-merge-2': { seed: { project: 'bakery', topic: 'loaf-cost', proposal: ['bread.py', 'test_bread.py'], diverged: true }, goals: ['merged', 'parents', 'log', 'finalStatus'] },
  'bank-merge-3': { seed: { project: 'harbor', topic: 'hour-rate', proposal: ['rent.py', 'test_rent.py'], verdict: 'approve' }, goals: ['compared', 'reviewed', 'merged', 'fast', 'finalShort'] },
  'bank-merge-4': { seed: { project: 'bakery', topic: 'bakers', proposal: ['menu.md'], remote: true, onTopic: true }, goals: ['main', 'merged', 'fast', 'pushed', 'upstream', 'finalLong'] },
  'bank-merge-5': { seed: { project: 'harbor', topic: 'dock-fees', proposal: ['rates.md', 'rent.py'], diverged: true, onTopic: true }, goals: ['main', 'compared', 'merged', 'parents', 'log'] },
  'bank-merge-6': { seed: { project: 'bakery', topic: 'menu-rate', proposal: ['menu.md'], diverged: true, remote: true, onTopic: true }, goals: ['main', 'merged', 'parents', 'pushed', 'finalShort'] },
  'bank-merge-7': { seed: { project: 'harbor', topic: 'sign-off', proposal: ['rent.py', 'rates.md'], onTopic: true, verdict: 'approve' }, goals: ['main', 'compared', 'reviewed', 'merged', 'log'] },
  'bank-merge-8': { seed: { project: 'bakery', topic: 'counter-rate', proposal: ['bread.py', 'test_bread.py', 'menu.md'], diverged: true, remote: true, verdict: 'approve' }, goals: ['compared', 'reviewed', 'merged', 'parents', 'pushed', 'finalLong'] },
  'bank-sync-0': { seed: { project: 'bakery', sync: 'clone' }, goals: ['cloned', 'branch', 'author'] },
  'bank-sync-1': { seed: { project: 'harbor', sync: 'clone' }, goals: ['cloned', 'email', 'trackedStatus'] },
  'bank-sync-2': { seed: { project: 'harbor', sync: 'undo', edit: ['rates.md'], ready: ['rates.md'] }, goals: ['undone', 'fetched', 'comparedRemote', 'finalWaiting'] },
  'bank-sync-3': { seed: { project: 'bakery', sync: 'fetch', edit: ['bread.py'], ready: ['bread.py'], later: 'bread.py' }, goals: ['fetched', 'kept', 'finalDiff', 'finalWaiting'] },
  'bank-sync-4': { seed: { project: 'bakery', sync: 'clone' }, goals: ['cloned', 'log', 'author', 'email'] },
  'bank-sync-5': { seed: { project: 'harbor', sync: 'pull', edit: ['rates.md'], ready: ['rates.md'] }, goals: ['undone', 'pulled', 'trackedStatus'] },
  'bank-sync-6': { seed: { project: 'harbor', sync: 'pull', edit: ['test_rent.py'], ready: ['test_rent.py'] }, goals: ['pulled', 'kept', 'finalDiff', 'log'] },
  'bank-sync-7': { seed: { project: 'bakery', sync: 'undo', edit: ['menu.md', 'test_bread.py'], ready: ['menu.md', 'test_bread.py'] }, goals: ['undone', 'fetched', 'comparedRemote', 'trackedStatus'] },
  'bank-sync-8': { seed: { project: 'bakery', sync: 'compare', edit: ['bread.py'], ready: ['bread.py'], later: 'bread.py' }, goals: ['fetched', 'comparedRemote', 'pulled', 'kept', 'finalDiff', 'finalWaiting', 'trackedStatus'] },
  'bank-conflict-0': { seed: { project: 'bakery', topic: 'pickup', proposal: ['menu.md'], diverged: true, conflict: { file: 'menu.md', initial: 'Loaf 2. Counter East.', current: 'Loaf 3. Counter East.', incoming: 'Loaf 2. Counter South.', result: 'Loaf 3. Counter South.' }, selected: ['menu.md'] }, goals: ['conflict', 'resolved', 'commit', 'merged', 'parents', 'finalShort'] },
  'bank-conflict-1': { seed: { project: 'harbor', topic: 'dock-fee', proposal: ['rates.md'], diverged: true, conflict: { file: 'rates.md', initial: 'Dock West. Fee 8.', current: 'Dock West. Fee 9.', incoming: 'Dock North. Fee 8.', result: 'Dock North. Fee 9.' }, onTopic: true, selected: ['rates.md'] }, goals: ['main', 'conflict', 'resolved', 'commit', 'merged', 'parents', 'preview', 'log'] },
  'bank-conflict-2': { seed: { project: 'bakery', topic: 'weekend', proposal: ['menu.md'], diverged: true, conflict: { file: 'menu.md', initial: 'Day Friday. Count 8.', current: 'Day Sunday. Count 8.', incoming: 'Day Friday. Count 12.', result: 'Day Sunday. Count 12.' }, selected: ['menu.md'] }, goals: ['compared', 'conflict', 'resolved', 'commit', 'merged', 'parents', 'preview'] },
  'bank-conflict-3': { seed: { project: 'harbor', topic: 'ferry', proposal: ['rates.md'], diverged: true, conflict: { file: 'rates.md', initial: 'Open 8. Close 17.', current: 'Open 8. Close 19.', incoming: 'Open 7. Close 17.', result: 'Open 7. Close 19.' }, remote: true, selected: ['rates.md'] }, goals: ['conflict', 'resolved', 'commit', 'merged', 'parents', 'pushed', 'finalLong'] },
  'bank-conflict-4': { seed: { project: 'bakery', topic: 'labels', proposal: ['menu.md'], diverged: true, conflict: { file: 'menu.md', initial: 'Tray Blue. Rolls 6. Shelf Low.', current: 'Tray Red. Rolls 6. Shelf Top.', incoming: 'Tray Blue. Rolls 9. Shelf Low.', result: 'Tray Red. Rolls 9. Shelf Top.' }, selected: ['menu.md'] }, goals: ['conflict', 'resolved', 'commit', 'merged', 'parents', 'log', 'finalShort'] },
  'bank-conflict-5': { seed: { project: 'harbor', topic: 'evening', proposal: ['rates.md'], diverged: true, conflict: { file: 'rates.md', initial: 'Berth 2. Hour 17. Fee 8.', current: 'Berth 2. Hour 19. Fee 8.', incoming: 'Berth 4. Hour 17. Fee 7.', result: 'Berth 4. Hour 19. Fee 7.' }, selected: ['rates.md'] }, goals: ['compared', 'conflict', 'resolved', 'commit', 'merged', 'parents', 'log'] },
  'bank-conflict-6': { seed: { project: 'bakery', topic: 'pies', proposal: ['menu.md'], diverged: true, conflict: { file: 'menu.md', initial: 'Size Small. Trays 2. Due Monday.', current: 'Size Large. Trays 4. Due Monday.', incoming: 'Size Small. Trays 2. Due Tuesday.', result: 'Size Large. Trays 4. Due Tuesday.' }, remote: true, onTopic: true, selected: ['menu.md'] }, goals: ['main', 'compared', 'conflict', 'resolved', 'commit', 'merged', 'parents', 'pushed'] },
  'bank-conflict-7': { seed: { project: 'harbor', topic: 'lockers', proposal: ['rates.md'], diverged: true, conflict: { file: 'rates.md', initial: 'Rent 5. Key West. Due Monday.', current: 'Rent 5. Key West. Due Friday.', incoming: 'Rent 6. Key East. Due Monday.', result: 'Rent 6. Key East. Due Friday.' }, selected: ['rates.md'] }, goals: ['conflict', 'resolved', 'commit', 'merged', 'parents', 'preview', 'finalShort'] },
  'bank-conflict-8': { seed: { project: 'bakery', topic: 'festival', proposal: ['menu.md'], diverged: true, conflict: { file: 'menu.md', initial: 'Cakes 4. Room East. Hour 15.', current: 'Cakes 4. Room South. Hour 16.', incoming: 'Cakes 7. Room East. Hour 15.', result: 'Cakes 7. Room South. Hour 16.' }, remote: true, onTopic: true, selected: ['menu.md'] }, goals: ['main', 'compared', 'conflict', 'resolved', 'commit', 'merged', 'parents', 'preview', 'pushed', 'finalLong'] },
}
