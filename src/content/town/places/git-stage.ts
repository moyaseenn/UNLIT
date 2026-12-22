import type { Place } from '../../town'

export const place: Place = {
  id: 'git-stage',
  name: "Florin's Little Stage",
  kind: 'tiny theater for taking pictures, with a curtain and one painted sky',
  features: ['a small stage that leans out over the steps', 'a painted sky on rollers behind it', 'one chair in front of the curtain, a crowd of legs behind it'],
  alive: 'the curtain opens, the painted sky rolls on by one picture, the curtain shuts',
  gift: 'swing',
  owner: { name: 'Florin', look: { build: 'tall', head: 'cap', extra: 'bag' }, habit: 'says hold still to things that cannot move' },
  idea: 'Choose what goes in the next photograph',
  arrive: 'In front of the curtain is in the picture. Not you, moon.',
  lit: 'Curtain. Nobody blinked. I am going to cry.',
  floors: [
    {
      task: 'git-stage/0',
      ask: 'The price in front of the curtain, please. The guide can wait.',
      job: '`git add` and the name of a file puts that file on the stage for the next photograph. Put `fare.py` there and leave `guide.md` where it is.',
      opener: {
        kind: 'leap',
        code: 'git add fare.py\ngit diff',
        planks: ['-    return rides * 3\n+    return rides * 4', '-A ride costs 3 coins.\n+A ride costs 4 coins.', 'nothing at all'],
        right: 1,
        why: 'The price is on the stage now. Plain `git diff` shows who still waits.',
      },
      tell: ['Two files changed. One goes on the stage. What does plain `git diff` show?', '`git add` says nothing when it worked. Silence means yes.'],
      scrap: {
        code: 'git add route.py\ngit status',
        notes: ['One command, one file. Whoever you do not name stays outside.', '`git add`, a space, and the name of the file with its ending.', 'git add ___'],
      },
      deep: '`git add` makes no new file and keeps nothing for good. It says: this one, the way it is right now, in the next photograph. If you change the file again after that, the stage still has the older version. Add it once more and the newer one stands there.',
      done: 'The price in front, the guide behind. Nobody breathe.',
    },
    {
      task: 'git-stage/1',
      ask: 'Those two belong together. The letter is private, it stays out.',
      job: 'Put `fare.py` and `test_fare.py` on the stage with one command, a space between the names. `notes.txt` stays out. Then show what is chosen.',
      opener: {
        kind: 'toy',
        code: 'git add {{notes.txt|fare.py,notes.txt,test_fare.py}}\ngit status --short',
        goal: 'M  fare.py\n M test_fare.py\n?? notes.txt',
        ask: 'Letter out of the picture, price in.',
      },
      tell: ['The first letter of a row is the stage. The second one still waits.', 'Only the files you name go on the stage. Nobody else.'],
      scrap: {
        code: 'git add route.py guide.md\ngit diff --staged',
        notes: ['Think about who belongs in one picture. The code and its test tell one story.', 'One `git add` can take several names. Then ask for what is staged.', 'git add ___ ___\ngit diff ___'],
      },
      deep: 'A good photograph shows one thing that happened. The new price and the test for it are one thing, so they go in together. My letter is something else. Whatever is in a photograph can be seen by everybody who ever gets the album, so look who is on the stage before you press.',
      done: 'The price and its test. A couple, clearly.',
    },
    {
      task: 'git-stage/2',
      ask: 'The test is standing there alone. It looks nervous.',
      job: '`test_fare.py` is on the stage already. Put `fare.py` beside it, and leave the guide outside. Then ask for the status, to see who stands where.',
      opener: {
        kind: 'carry',
        code: 'git add guide.md\ngit diff --staged -- fare.py\ngit status --short -- guide.md',
        stops: [{ line: 3, pick: 'value' }],
      },
      tell: ['The test is there already. Now the guide goes up beside it.', 'Every `git add` puts one more on the stage. Nobody has to leave.'],
      scrap: {
        code: 'git add route.py\ngit status --short',
        notes: ['You do not have to name the test again. It never left.', 'First the add, then the question. The long status has a heading for each group.', 'git add ___\ngit ___'],
      },
      deep: 'The status has two headings. `Changes to be committed` are the ones on the stage. `Changes not staged for commit` are the ones that wait. So you can build one picture slowly, file by file, and look at the row in between as often as you want.',
      done: 'Now it stands up straight. Love, or the light.',
    },
  ],
  beacon: {
    task: 'git-stage/4',
    ask: 'Only the route tonight. The price and my letter can listen.',
    job: 'Put only `route.py` on the stage for the next photograph. Leave `fare.py` and `notes.txt` outside. Then show the lines that are chosen.',
    done: 'From Hill to Bay. That is the whole picture.',
  },
  returns: [
    {
      who: 'The night printer',
      task: 'git-stage/6',
      ask: 'Price and poster say the same number. Finally.',
      job: 'Put `copies.py` and `poster.md` on the stage for the next photograph and leave the paper outside. Then show what is chosen.',
      done: 'Six and six. I have waited years for that.',
    },
    {
      who: 'A paper cutter',
      task: 'git-stage/7',
      ask: 'The price is up there without its test. Brave.',
      job: '`copies.py` is on the stage already. Put `test_copies.py` beside it and nothing else. Then ask for the status.',
      done: 'Two in front of the curtain. The poster is sulking.',
    },
    {
      who: 'A baker\'s son',
      task: 'git-stage/b6',
      ask: 'We have bread and no album. Mother is asking.',
      job: 'Start an album here with `loaves` as its first branch. Put only `bread.py` and `test_bread.py` on the stage. Then show the short status.',
      done: 'Two in, two out. Mother will ask about the oven.',
    },
  ],
}
