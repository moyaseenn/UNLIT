import type { Place } from '../../town'

export const place: Place = {
  id: 'git-start',
  name: "Florin's Empty Album",
  kind: 'photo shop whose front is one enormous album',
  features: ['a front that opens like a cover, with a ribbon for a door', 'rows of empty photo corners all the way up', 'a camera on three wooden legs that never moves'],
  alive: 'the big cover opens and shuts, and the empty corners light up one row after another',
  gift: 'rope',
  owner: { name: 'Florin', look: { build: 'tall', head: 'cap', extra: 'bag' }, habit: 'says hold still to things that cannot move' },
  idea: 'Start an album for a folder',
  arrive: 'Hold still, stairs. An album this empty scares even me.',
  lit: 'Hold still, everybody. The past starts now.',
  floors: [
    {
      task: 'git-start/0',
      ask: 'The tram people have a folder and no past. Fix that.',
      job: 'Git is a program that keeps old versions of a folder. You talk to it in commands, one on each line. Type `git init` to start an album in this folder.',
      opener: {
        kind: 'leap',
        code: 'git init\ngit status',
        planks: ['4 files changed', 'No commits yet', 'fatal: no files here'],
        right: 1,
        why: 'A new album is empty. Git sees four files and kept none.',
      },
      tell: ['`git init` starts an album. Then I ask what is in it.', 'A commit is one photograph of the folder. There are none yet.'],
      scrap: {
        code: 'git status',
        notes: ['Nobody asks about the files. Only the album has to exist.', 'A command is the word `git`, a space, and one word that says what to do.', 'git ___'],
      },
      deep: 'The album is a hidden folder called `.git`, right inside this one. It lives on this laptop and needs no internet. It never looks by itself, it waits until you tell it something. GitHub is something else, a place on the web where copies of albums can live.',
      done: 'An empty album. My favorite kind. Nothing is blurry yet.',
    },
    {
      task: 'git-start/1',
      ask: 'Who is in the folder, and who is in the album?',
      job: 'Here every evening begins with a plain folder, so start the album again. On the next line type `git status`. It asks Git what it sees in there.',
      opener: {
        kind: 'toy',
        code: 'git init\ngit status {{--long|--long,--short}}',
        goal: '?? fare.py\n?? guide.md\n?? route.py\n?? test_fare.py',
        ask: 'Make the answer short.',
      },
      tell: ['`git status` asks what Git sees in the folder.', '`??` stands for a file Git sees and has never kept.'],
      scrap: {
        code: 'git init\ngit branch --show-current',
        notes: ['Two commands, and the order counts. No album, no answer.', 'One command on each line. The first one starts the album, the second one asks.', 'git ___\ngit ___'],
      },
      deep: 'Untracked does not mean broken. It means Git sees the file and no photograph has it yet. `git status` changes nothing, so ask as often as you like. If you ask before `git init`, Git says fatal. That is only its word for stopped.',
      done: 'Four out here, none in the album. Hold still, files.',
    },
    {
      task: 'git-start/2',
      ask: 'Main is my donkey. Call this row launch, or he comes.',
      job: 'A row of photographs is a branch, and the first one is called main unless you say something else. Start the album with `launch` as the first branch. Then make Git say the name.',
      opener: {
        kind: 'carry',
        code: 'git init -b winter\ngit branch --show-current',
        stops: [{ line: 2, pick: 'value' }],
      },
      tell: ['`-b` gives the first branch a name. Then I ask for it.', 'Without `-b` it is called `main`, here and on most laptops.'],
      scrap: {
        code: 'git init -b winter\ngit status',
        notes: ['The name belongs on the first line, right where the album starts.', '`-b`, a space, the name. `--show-current` makes Git say which branch you are on.', 'git init -b ___\ngit branch ___'],
      },
      deep: 'A branch is only a name, stuck to the newest photograph in a row. Right now there is no photograph, so the name waits for the first one. `git branch -m` and another name changes it later. Two names can stand in one album, and then it has two rows.',
      done: 'Launch it is. The donkey looks hurt. He is fine.',
    },
  ],
  beacon: {
    task: 'git-start/4',
    ask: 'The festival starts in an hour. Its folder has no past.',
    job: 'Start an album for the festival, with `festival` as the name of its first branch. Then ask Git what it sees in the folder. Keep nothing yet.',
    done: 'On branch festival. I brought confetti, and a broom.',
  },
  returns: [
    {
      who: 'The night printer',
      task: 'git-start/7',
      ask: 'My posters need an album too. Proofs first.',
      job: 'This is the folder of a print shop. Start its album on a branch called `proof`, then make Git say the name of the branch you are on.',
      done: 'Proof. At last somebody here can prove something.',
    },
    {
      who: 'A flower seller',
      task: 'git-start/b1',
      ask: 'Somebody was in a hurry. The name on it is wrong.',
      job: 'This album exists already, but its first branch was started as `main`. `git branch -m`, a space and a name gives the branch you are on a new one. Call it `orchid`.',
      done: 'Orchid. It smells better already.',
    },
    {
      who: 'Somebody with paint on',
      task: 'git-start/8',
      ask: 'Spring posters. In December. Do not ask.',
      job: 'Start an album whose first branch is called `spring`. Ask what Git sees, in the short form with the question marks. Then make Git say the name of the branch.',
      done: 'Four question marks. That is how I feel about spring.',
    },
  ],
}
