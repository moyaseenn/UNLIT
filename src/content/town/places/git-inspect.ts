import type { Place } from '../../town'

export const place: Place = {
  id: 'git-inspect',
  name: "Florin's Magnifier",
  kind: 'workshop behind a magnifying glass as wide as the street',
  features: ['one round glass that takes up half the front', 'pairs of photographs hung side by side, almost the same', 'an eye in the attic window, blinking'],
  alive: 'the great glass swings along the front and whatever is behind it looks huge',
  gift: 'fan',
  owner: { name: 'Florin', look: { build: 'tall', head: 'cap', extra: 'bag' }, habit: 'says hold still to things that cannot move' },
  idea: 'Look at what changed since the last photograph',
  arrive: 'Something in here moved. Do not blink. I blinked.',
  lit: 'Now I see everything. I should have dusted.',
  floors: [
    {
      task: 'git-inspect/0',
      ask: 'Somebody touched the tram papers. Show me where. Exactly where.',
      job: 'There is one photograph of this folder, and since then a file was changed. Ask Git for its status. Then type `git diff`, which shows the lines that are different.',
      opener: {
        kind: 'leap',
        code: 'git diff',
        planks: ['-    return rides * 4\n+    return rides * 3', '-    return rides * 3\n+    return rides * 4', '     return rides * 4'],
        right: 1,
        why: 'Minus is the line that went. Plus is the line that came.',
      },
      tell: ['A ride cost 3. Now it costs 4. How does Git show that?', 'A line never changes for Git. One goes and another one comes.'],
      scrap: {
        code: 'git init\ngit status',
        notes: ['First which file, then which line. That makes two commands.', '`git status` names the files. `git diff` shows what is different inside them.', 'git ___\ngit ___'],
      },
      deep: 'The top lines are only the label: which file, and where in it. A line with nothing in front has not changed, it is there so you know where you are. Minus went, plus came. Looking changes nothing, so look before every photograph.',
      done: 'Three coins, now four. The trams do not look richer.',
    },
    {
      task: 'git-inspect/1',
      ask: 'Two of them moved. Hold the glass on the test.',
      job: 'Show the short status. Then show only what is different in `test_fare.py`. For one file, write `--` and its name after `git diff`, with a space before each.',
      opener: {
        kind: 'toy',
        code: 'git diff -- {{guide.md|fare.py,guide.md,route.py,test_fare.py}}',
        goal: 'diff --git a/test_fare.py b/test_fare.py\nindex 5270a1b..a8dde66 100644\n--- a/test_fare.py\n+++ b/test_fare.py\n@@ -1,2 +1,2 @@\n from fare import fare\n-assert fare(2) == 6\n+assert fare(2) == 8',
        ask: 'Find the file with `assert` in it.',
      },
      tell: ['The dial picks one file. Two of the four have something to say.', 'A file nobody touched gives nothing. That is an answer too.'],
      scrap: {
        code: 'git status --short\ngit diff -- route.py',
        notes: ['One command for all of them, one for the test alone.', '`--` tells Git that a file name comes next. `--short` belongs to the status.', 'git status ___\ngit diff -- ___'],
      },
      deep: 'In the short list `M` stands for modified, so somebody changed that file since the last photograph. A test is a small program that checks another one. `assert` says: this has to be true, or stop. The price went up, so the test had to go up with it.',
      done: 'Two rides, eight coins. The test knew before I did.',
    },
    {
      task: 'git-inspect/2',
      ask: 'One is posing already. The other still combs its hair.',
      job: '`fare.py` is chosen for the next photograph, `guide.md` is not. Show what is chosen with `git diff --staged`. Then show what still waits with plain `git diff`.',
      opener: {
        kind: 'carry',
        code: 'git diff --staged -- guide.md\ngit status --short -- fare.py',
        stops: [{ line: 2, pick: 'value' }],
      },
      tell: ['`fare.py` is chosen, so its `M` stands in front. `guide.md` waits.', 'Chosen is called staged. Plain `git diff` leaves out what is staged.'],
      scrap: {
        code: 'git diff --staged\ngit status',
        notes: ['The same question twice, about two different groups.', '`--staged` asks about the chosen ones. Without it, Git talks about those that wait.', 'git diff ___\ngit ___'],
      },
      deep: 'There are three places. The last photograph, the stage for the next one, and your folder. `git diff --staged` lays the stage beside the last photograph. Plain `git diff` lays your folder beside the stage. So a file that is chosen and left alone says nothing in the second one.',
      done: 'One in front, one behind. Both ignore me.',
    },
  ],
  beacon: {
    task: 'git-inspect/4',
    ask: 'Three of them moved tonight. The guide looks guilty.',
    job: 'Ask for the status of the folder. Then show only what is different in `guide.md` and not chosen yet. Change nothing.',
    done: 'Four coins, in blue ink. The guide did it.',
  },
  returns: [
    {
      who: 'The night printer',
      task: 'git-inspect/6',
      ask: 'Something on my poster is new. I did not draw it.',
      job: 'Show the short list of changed files. Then show only what is different in `poster.md`.',
      done: 'Six coins. My boss draws better than I thought.',
    },
    {
      who: 'A paper cutter',
      task: 'git-inspect/7',
      ask: 'I changed the price. Then I changed it again. Help.',
      job: '`copies.py` was changed and chosen, and then it was changed once more. Show what is chosen for the next photograph. Then show the newer change that is not.',
      done: 'Six is posing. Nine is waiting. I say seven.',
    },
    {
      who: 'A quiet apprentice',
      task: 'git-inspect/9',
      ask: 'Nobody told me which paper we use now.',
      job: 'Ask Git which files have changed. Then show only what is different in `paper.py` and not chosen yet.',
      done: 'Linen. Fancy. I cut mine from old maps.',
    },
  ],
}
