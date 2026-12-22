import type { Place } from '../../town'

export const place: Place = {
  id: 'git-merge',
  name: "Florin's Bridge",
  kind: 'bridge keeper\'s house with stairs on both banks and one roof over them',
  features: ['two flights of stairs that meet in the middle', 'a rope across the gap with two hooks', 'a lantern where the two ways join'],
  alive: 'the two halves of the bridge swing together, the lantern lights and photographs slide across on the rope',
  gift: 'line',
  owner: { name: 'Florin', look: { build: 'tall', head: 'cap', extra: 'bag' }, habit: 'says hold still to things that cannot move' },
  idea: 'Bring a side branch back into main',
  arrive: 'Two paths, one donkey. Main walks only when something is worth it.',
  lit: 'Two paths, one road. Main did not even stumble.',
  floors: [
    {
      task: 'git-merge/0',
      ask: 'The detour was a good idea. Main, please go and get it.',
      job: 'You are on `main`. `git merge` and the name of another branch brings its photographs over to where you stand. Bring in `detour`. Then ask for the status.',
      opener: {
        kind: 'carry',
        code: 'git merge detour\ngit log -1 --format=%s',
        stops: [{ line: 2, pick: 'value' }],
      },
      tell: ['Line two shows the newest note on `main`. The photographs hang right there.', 'Merge pulls toward you. You name the one who comes.'],
      scrap: {
        code: 'git merge spring\ngit status',
        notes: ['You are standing in the right place already. Say only whom to fetch.', 'One word after `git`, then the name of the branch. Status comes after.', 'git merge ___\ngit ___'],
      },
      deep: '`main` had nothing new of its own. So Git did not have to mix anything, it moved the name tag forward to the last photograph of `detour`. That is called a fast-forward. What comes in is photographed already, so nothing is left waiting, and the branch `detour` still hangs there too.',
      done: 'He went, he fetched, he wants a carrot.',
    },
    {
      task: 'git-merge/1',
      ask: 'You are on the wrong bank. Walk over, then pull it across.',
      job: 'You stand on `guide-fix`. Go to `main` first. Then bring in `guide-fix` with `--ff-only` right after `merge`, which allows only the straight way. Then show the short log.',
      opener: {
        kind: 'toy',
        code: 'git switch {{guide-fix|guide-fix,main}}\ngit merge guide-fix\ngit log --format=%s main',
        goal: 'Propose change\nOpen station',
        ask: 'Stand where `main` gets the new photograph.',
      },
      tell: ['A merge lands where you stand. Always. Git does not read minds.', '`--ff-only` says straight ahead, or not at all.'],
      scrap: {
        code: 'git switch main\ngit merge --ff-only spring\ngit log --oneline',
        notes: ['Stand on the one who should get it. Not on the one who has it.', 'Switch, merge, log. `main` has been there forever, so no `-c`.', 'git switch ___\ngit merge --ff-only ___\ngit log ___'],
      },
      deep: 'Straight ahead means that `main` only moves its name tag. If `main` had a new photograph of its own, that would not work, and with `--ff-only` Git stops and touches nothing. People like that, because then a merge never surprises them. Afterward both rows end with the same photograph.',
      done: 'Main has the guide now. He holds it upside down.',
    },
    {
      task: 'git-merge/2',
      ask: 'Both sides went on working. Keep everything, and lose nobody.',
      job: '`main` has a new route, `fare-sync` a new price. Show first what `fare-sync` wants to change. Bring it into `main`, and leave out `--ff-only`. Then send `main` to `origin`.',
      opener: {
        kind: 'leap',
        code: 'git merge fare-sync\ngit log -1 --format=%s',
        planks: ["Merge branch 'fare-sync'", 'Update destination', 'Propose change'],
        right: 0,
        why: 'Git takes a new one itself. It holds hands with both.',
      },
      tell: ['Each side has a new photograph. Which one hangs in front after the merge?', 'Look, merge, send. Up there nobody sees the bridge until you push.'],
      scrap: {
        code: 'git diff main...spring\ngit merge spring\ngit push origin main',
        notes: ['Look before you let somebody in. Then tell the balloon about it.', 'Three dots for looking. The merge needs only the name. The push needs `origin` and `main`.', 'git diff main...___\ngit merge ___\ngit push ___ ___'],
      },
      deep: 'A normal photograph holds on to the one before it. This one holds on to two, the end of each row. It is called a merge commit. That is how both stories stay whole, and nobody\'s work goes away. Git mixed it alone, because the two sides had changed different files.',
      done: 'Nobody lost anything. That never happens to me.',
    },
  ],
  beacon: {
    task: 'git-merge/3',
    ask: 'Look, decide, bridge, balloon. I will hold the donkey.',
    job: 'Read what `release` wants to change. A ride should cost 4 and two rides 8. If both are right, approve it, bring it into `main` and send `main` to `origin`.',
    done: 'From the easel to the balloon, in four lines. Magnificent.',
  },
  returns: [
    {
      who: 'The night printer',
      task: 'git-merge/5',
      ask: 'The matte paper feels like velvet. Make it official.',
      job: 'You are on `main`. Bring in the branch `matte`. Then ask for the status.',
      done: 'Everybody will touch it. I know I will.',
    },
    {
      who: 'A poster painter',
      task: 'git-merge/6',
      ask: 'The prices are finished, over on the side. Bring them home.',
      job: 'You stand on `printed-price`. Go to `main`, bring the branch in with `--ff-only`, and show the short log.',
      done: 'Home, and not one drop of paint spilled.',
    },
    {
      who: 'A baker\'s son',
      task: 'git-merge/b0',
      ask: 'The new baking time works. Mother says `main` has to know.',
      job: 'Bring `bake-time` into `main`, only the straight way. Then show the branch you are on, and after that the short status.',
      done: 'Main knows. The rolls came out like little suns.',
    },
  ],
}
