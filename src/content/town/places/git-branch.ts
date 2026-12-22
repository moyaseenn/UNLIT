import type { Place } from '../../town'

export const place: Place = {
  id: 'git-branch',
  name: "Florin's Forked Path",
  kind: 'narrow house where one front door leads to two staircases',
  features: ['two staircases that start at the same door', 'a signpost with a lamp where they part', 'a donkey in the window who never moves'],
  alive: 'the lamp at the fork swings from the left stairs to the right ones, and the donkey turns his head after it',
  gift: 'swing',
  owner: { name: 'Florin', look: { build: 'tall', head: 'cap', extra: 'bag' }, habit: 'says hold still to things that cannot move' },
  idea: 'Try something on the side, main stays put',
  arrive: 'Two ways up. Main takes neither. He is a donkey, he stands.',
  lit: 'Try anything you like. Main has seen worse.',
  floors: [
    {
      task: 'git-branch/0',
      ask: 'A side path called `reroute`, please. Main gets nervous when I experiment.',
      job: 'A branch is a row of photographs with a name. `git switch -c` and a new name starts one and moves you there. Start `reroute`. Then `git branch --show-current` says where you are.',
      opener: {
        kind: 'toy',
        code: 'git switch -c side\ngit switch {{side|side,main}}\ngit branch --show-current',
        goal: 'main',
        ask: 'You stand on `side`. Walk back to `main`.',
      },
      tell: ['The yellow tag is where you stand. Turn the word and watch it.', 'With `-c` it makes the branch. Without it, the branch has to exist.'],
      scrap: {
        code: 'git switch -c spring\ngit branch --show-current',
        notes: ['First make the path, then ask where you are standing.', 'The name of the new branch comes right after `-c`.', 'git switch -c ___\ngit branch ___'],
      },
      deep: 'A branch is no copy of your files. It is a name tag that hangs on one photograph, and a new one hangs on the same photograph as the old. That is why it takes no time, even with a thousand files. The tag you stand on is called HEAD. You will meet that word again.',
      done: 'A side path. Main did not even look up.',
    },
    {
      task: 'git-branch/1',
      ask: 'Fix the guide on the side. Main keeps his old one.',
      job: 'Start a branch called `guide-fix`. On it, put only `guide.md` on the stage and take the photograph, with a note. Do not go back to `main`, and leave `route.py` alone.',
      opener: {
        kind: 'leap',
        code: 'git switch -c side\ngit add route.py\ngit commit -m "Go to Bay"\ngit switch main\ngit log --format=%s',
        planks: ['Go to Bay\nOpen station', 'Open station', 'Go to Bay'],
        right: 1,
        why: 'The new one hangs on `side`. `main` still ends with the old one.',
      },
      tell: ['I take one on `side`, then walk back. Which notes hang on `main`?', 'The newest photograph always hangs on the row where you stand.'],
      scrap: {
        code: 'git switch -c poster-idea\ngit add route.py\ngit commit -m "Try Bay"',
        notes: ['Be on the path before you press. The picture hangs where you stand.', 'Switch, add, commit. One file in the middle line.', 'git switch -c ___\ngit add ___\ngit commit -m "___"'],
      },
      deep: 'What you changed and did not photograph belongs to no branch. It walks along with you when you switch. So you can notice halfway that this should be a side path, make one, and nothing is lost. If a change would get run over by the switch, Git stops you first.',
      done: 'Fixed, over there. Main still believes the old guide.',
    },
    {
      task: 'git-branch/2',
      ask: 'A branch for the new fare, and up with it. Main sleeps.',
      job: 'Start a branch called `fare-update`. Take one photograph there of `fare.py` and `test_fare.py`, with a note. Then send the branch to `origin` by its own name, instead of `main`.',
      opener: {
        kind: 'carry',
        code: 'git switch -c side\ngit add fare.py\ngit commit -m "Four coins"\ngit push origin side\ngit log --format=%s origin/main',
        stops: [{ line: 5, pick: 'value' }],
      },
      tell: ['I send only `side` up. What does `main` look like up there?', '`git push origin` and the name of the branch. Not always `main`.'],
      scrap: {
        code: 'git switch -c poster\ngit add route.py\ngit commit -m "Try Bay"\ngit push origin poster',
        notes: ['Four lines. You have written all of them before, in other houses.', 'Switch, add, commit, push. The branch has the same name in the first and the last line.', 'git switch -c ___\ngit add ___ ___\ngit commit -m "___"\ngit push origin ___'],
      },
      deep: 'Now both rows hang up there, and the `main` up there has not moved. This is how people work together on one album. Everybody tries things on a row of their own, and somebody looks at it before it joins `main`. You will meet that somebody at an easel.',
      done: 'Two rows up there. Main is still chewing.',
    },
  ],
  beacon: {
    task: 'git-branch/3',
    ask: 'Out onto a side path, one picture, and home to Main.',
    job: 'Start a branch called `track-fix`. Take a photograph there of only `route.py`, with a note. Go back to `main`. That branch exists already, so leave out the `-c`. Then show where you are.',
    done: 'Home again. He pretends he was not worried.',
  },
  returns: [
    {
      who: 'The night printer',
      task: 'git-branch/9',
      ask: 'I want to try a layout. Quietly. The boss is asleep.',
      job: 'Start a branch called `layout` and show that you are on it. The poster has changed. Leave it waiting.',
      done: 'A side path for my margins. He will never know.',
    },
    {
      who: 'A poster painter',
      task: 'git-branch/7',
      ask: 'New prices, on the side. Then up, so my partner sees.',
      job: 'Start a branch called `shop-prices`. Take one photograph there of `copies.py` and `poster.md`, with a note. Then send that branch to `origin`. Leave `paper.py` alone.',
      done: 'She saw it. She says more yellow. Always more yellow.',
    },
    {
      who: 'An ink seller',
      task: 'git-branch/b2',
      ask: 'I wanted to look at the side path. Now I want home.',
      job: 'Start a branch called `ink`. Take no photograph there. Go back to `main` and show the status. What was waiting still waits, because it walked along with you.',
      done: 'There and back, and I still have all my papers.',
    },
  ],
}
