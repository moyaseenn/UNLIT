import type { Place } from '../../town'

export const place: Place = {
  id: '66-links',
  name: 'The Chain Ferry',
  kind: 'chain ferry landing',
  features: ['a flat boat hanging on one long chain', 'a wheel of iron taller than the door', 'rings in the wall, each with a painted number'],
  alive: 'the wheel turns and the chain runs through the rings, one clink at a time',
  gift: 'line',
  owner: { name: 'Ragnhild', look: { build: 'broad', head: 'braid', extra: 'shawl' }, habit: 'never lets go of one thing before holding the next' },
  idea: 'Follow a chain from link to link',
  pays: { code: 'after = {1: 5, 5: 8}\nhum = [1, after[1], after[after[1]]]', says: 'Each note names the next one. Change a link, change the tune.' },
  arrive: 'Take my hand. Now let go of the rail. In that order.',
  lit: 'Hold the next one. Now let go. We are moving.',
  floors: [
    {
      task: {
        mode: 'function',
        frame: 'def trace(links, head):\n    path = []\n    while «                »:\n        path.append(«    »)\n        head = «           »\n    return path',
        checks: [
          { call: 'trace([2, None, 1], 0)', want: [0, 2, 1] },
          { call: 'trace([None, 0, 1, 2], 2)', want: [2, 1, 0] },
          { call: 'trace([2, 3, None, None], 1)', want: [1, 3] },
          { call: 'trace([None], 0)', want: [0] },
          { call: 'trace([], None)', want: [] },
        ],
        answers: [
          'def trace(links, head):\n    path = []\n    while head is not None:\n        path.append(head)\n        head = links[head]\n    return path',
          'def trace(links, head):\n    path = []\n    while head != None:\n        path.append(head)\n        head = links[head]\n    return path',
        ],
        wrong: [
          {
            code: 'def trace(links, head):\n    path = []\n    while head:\n        path.append(head)\n        head = links[head]\n    return path',
            slip: 'takes ring 0 for nobody, and stops there',
          },
          {
            code: 'def trace(links, head):\n    path = []\n    while head is not None:\n        path.append(links[head])\n        head = links[head]\n    return path',
            slip: 'writes down the next ring, not the one it stands on',
          },
          {
            code: 'def trace(links, head):\n    path = []\n    while head is not None:\n        head = links[head]\n        path.append(head)\n    return path',
            slip: 'steps on before it writes, so the first ring is missing',
          },
          {
            code: 'def trace(links, head):\n    path = []\n    for i in range(len(links)):\n        path.append(i)\n    return path',
            slip: 'goes along the wall, not along the chain',
          },
        ],
      },
      ask: 'The moths ate my chart. Which rings does the chain go through?',
      job: '`trace` begins at ring `head` and puts it in `path`. In `links[head]` stands the number of the ring after it. Go there next. `None` is the end. Return the rings in order.',
      given: { links: 'in each ring, the next one', head: 'the ring where the chain begins' },
      opener: {
        kind: 'carry',
        code: 'calls = [3, None, 0, 1]\nwho = 2\nwho = calls[who]\nprint(who is None)\nwho = calls[who]\nprint(who)',
        stops: [
          { line: 3, pick: 'value' },
          { line: 4, pick: 'value' },
          { line: 5, pick: 'value' },
        ],
      },
      tell: ['Four people. Each one calls the number in their place. 2 begins.', '0 is a person. `None` is nobody. I never mix them up.'],
      scrap: {
        code: 'doors = [None, 0, 1]\nhere = 2\nsteps = 0\nwhile here is not None:\n    steps = steps + 1\n    here = doors[here]\nprint(steps)',
        notes: ['The next ring is not the next number. Look inside the list to find it.', 'I wrote `while here:` once. It stopped at 0, and 0 was a real door.', 'while ___ is not None:\n    path.append(___)\n    head = links[___]'],
      },
      deep: '`links[4]` holds no ring. It holds the number of the ring that comes after ring 4. So `head = links[head]` means: read the number here, then go and stand there. I ask `is not None` because a plain `while head` treats 0 as nothing, and there is a ring with that number.',
      picture: { as: 'chain', of: 'links', marks: ['head'] },
      openPicture: { as: 'chain', of: 'calls', marks: ['who'] },
      done: 'Zero, two, one. My hands knew. My head had forgotten.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def bypass(links, i):\n    ',
        checks: [
          { call: 'bypass([2, None, 1], 0)', want: [1, null, 1] },
          { call: 'bypass([1, 2, 3, None], 1)', want: [1, 3, 3, null] },
          { call: 'bypass([None, 0, 1], 1)', want: [null, null, 1] },
          { call: 'bypass([None], 0)', want: [null] },
          { call: 'bypass([None, 2, 0], 2)', want: [null, 2, null] },
        ],
        answers: [
          'def bypass(links, i):\n    gone = links[i]\n    if gone is not None:\n        links[i] = links[gone]\n    return links',
          'def bypass(links, i):\n    if links[i] is not None:\n        links[i] = links[links[i]]\n    return links',
        ],
        wrong: [
          { code: 'def bypass(links, i):\n    links[i] = links[links[i]]\n    return links', slip: 'asks nobody who comes next, when the chain ends here' },
          {
            code: 'def bypass(links, i):\n    gone = links[i]\n    if gone is not None:\n        links[gone] = None\n    return links',
            slip: 'cuts the rusty ring loose from the rest, and we drop',
          },
          {
            code: 'def bypass(links, i):\n    gone = links[i]\n    if gone is not None:\n        links.pop(gone)\n    return links',
            slip: 'pulls the ring off the wall, and all the numbers after it are wrong',
          },
          {
            code: 'def bypass(links, i):\n    if links[i] is not None:\n        links[i] = links[i] + 1\n    return links',
            slip: 'counts one on, but the next ring is not the next number',
          },
        ],
      },
      ask: 'One ring is rusted through. Take it out. Do not drop us.',
      job: 'Write `bypass(links, i)`. Change only `links[i]`, so the chain skips the ring after `i` and goes to the one after that. If nothing comes after `i`, change nothing. Return `links`.',
      given: { links: 'for each ring, the one after it', i: 'the ring before the rusty one' },
      opener: {
        kind: 'leap',
        code: 'after = [1, 2, None]\nafter[0] = after[1]\nprint(after)',
        planks: ['[2, None]', '[2, 2, None]', '[1, 1, None]'],
        right: 1,
        why: 'I changed one number. Everything else stays where it hangs.',
      },
      tell: ['I copy one number into another place. Watch what does not move.', 'Place 1 still points to 2. Nobody points to place 1 now.'],
      scrap: {
        code: 'calls = {"Ana": "Bo", "Bo": "Cy", "Cy": None}\naway = calls["Ana"]\ncalls["Ana"] = calls[away]\nprint(calls)',
        notes: ['Three rings matter: this one, the rusty one, and the one after it.', 'Write down who gets skipped before you change anything. Then ask if there is anyone to skip.', 'gone = links[___]\nif gone is not None:\n    links[___] = links[___]\nreturn ___'],
      },
      deep: 'Nothing gets thrown away here. The skipped ring keeps its place in the list and its own number. It is out of the chain because no ring before it points there any more. First I read which ring is rusty, then I read where that one goes, and only then I change `links[i]`.',
      picture: { as: 'chain', of: 'links', marks: ['i', '*'] },
      openPicture: { as: 'chain', of: 'after' },
      done: 'It holds. The rusty one still thinks it is working.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def repeat(links, head):\n    ',
        checks: [
          { call: 'repeat([2, None, 3, 2], 0)', want: 2 },
          { call: 'repeat([2, 0, None], 1)', want: null },
          { call: 'repeat([1, 2, 0], 2)', want: 2 },
          { call: 'repeat([0], 0)', want: 0 },
          { call: 'repeat([None, 1], 0)', want: null },
          { call: 'repeat([], None)', want: null },
        ],
        answers: [
          'def repeat(links, head):\n    seen = set()\n    while head is not None:\n        if head in seen:\n            return head\n        seen.add(head)\n        head = links[head]\n    return None',
          'def repeat(links, head):\n    path = []\n    while head is not None and head not in path:\n        path.append(head)\n        head = links[head]\n    return head',
        ],
        wrong: [
          {
            code: 'def repeat(links, head):\n    seen = set()\n    while head is not None:\n        seen.add(head)\n        if head in seen:\n            return head\n        head = links[head]\n    return None',
            slip: 'writes the ring down first, so every ring has been seen',
          },
          {
            code: 'def repeat(links, head):\n    first = head\n    while head is not None:\n        head = links[head]\n        if head == first:\n            return head\n    return None',
            slip: 'only remembers the first ring, and the circle can begin later',
          },
          {
            code: 'def repeat(links, head):\n    seen = set()\n    while head:\n        if head in seen:\n            return head\n        seen.add(head)\n        head = links[head]\n    return None',
            slip: 'takes ring 0 for the end of the chain',
          },
        ],
      },
      ask: 'We have been pulling for hours. That ring looks familiar.',
      job: 'Write `repeat(links, head)`. Follow the chain from ring `head`. Return the first ring you come to a second time. If the chain comes to an end, return `None`.',
      given: { links: 'for each ring, the one after it', head: 'the ring where we begin' },
      opener: {
        kind: 'toy',
        code: 'after = [{{1|0..3}}, {{2|0..3}}, 3, {{0|0..3}}]\nspot = 0\nwalk = []\nfor step in range(6):\n    walk.append(spot)\n    spot = after[spot]\nprint(walk)',
        goal: '[0, 3, 1, 2, 3, 1]',
        ask: 'Walk me 0, 3, 1, 2, and round again.',
      },
      tell: ['Turn a number and my walk changes. I take six steps.', 'I stood on 3 twice. I did not notice. I never do.'],
      scrap: {
        code: 'visits = ["Ana", "Bo", "Cy", "Bo", "Ana"]\nseen = set()\nfor name in visits:\n    if name in seen:\n        print(name, "came back")\n        break\n    seen.add(name)',
        notes: ['The same walk as at the bottom. This time, remember every ring you stood on.', 'Ask first, then write it down. The other way round, everybody has been here before.', 'while head is not None:\n    if head in ___:\n        return ___\n    seen.add(___)\n    head = ___\nreturn ___'],
      },
      deep: 'A chain with an end reaches `None` sooner or later. A chain that bites its own tail never does, and then my loop would never stop. So I keep a set of the rings I stood on. Before I add a ring, I ask if it is in there. If it is, that is the ring.',
      picture: { as: 'chain', of: 'links', marks: ['head'] },
      openPicture: { as: 'chain', of: 'after', marks: ['spot'] },
      done: 'I have wished that ring good evening four times.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def last(links, first):\n    ',
      checks: [
        { call: 'last([2, None, 1], 0)', want: 1 },
        { call: 'last([2, None, 0], 0)', want: -1 },
        { call: 'last([], None)', want: null },
        { call: 'last([None, None], 1)', want: 1 },
        { call: 'last([1, 3, None, 2], 1)', want: 2 },
        { call: 'last([1, 0, None], 0)', want: -1 },
        { call: 'last([1, 2, 1], 0)', want: -1 },
        { call: 'last([None, 0], 1)', want: 0 },
      ],
      answers: [
        'def last(links, first):\n    ring = None\n    seen = set()\n    while first is not None:\n        if first in seen:\n            return -1\n        seen.add(first)\n        ring = first\n        first = links[first]\n    return ring',
        'def last(links, first):\n    if first is None:\n        return None\n    seen = [first]\n    while links[first] is not None:\n        first = links[first]\n        if first in seen:\n            return -1\n        seen.append(first)\n    return first',
      ],
      wrong: [
        { code: 'def last(links, first):\n    seen = set()\n    while first is not None:\n        if first in seen:\n            return -1\n        seen.add(first)\n        first = links[first]\n    return first', slip: 'walks one step too far and comes back with nobody' },
        { code: 'def last(links, first):\n    if first is None:\n        return None\n    if None not in links:\n        return -1\n    return links.index(None)', slip: 'finds an end, but never checks that this chain goes there' },
        { code: 'def last(links, first):\n    if first is None:\n        return None\n    while links[first] is not None:\n        first = links[first]\n    return first', slip: 'has no memory, so in a circle it walks for ever' },
        { code: 'def last(links, first):\n    if first is None:\n        return None\n    start = first\n    while links[first] is not None:\n        first = links[first]\n        if first == start:\n            return -1\n    return first', slip: 'only remembers the first ring, and the circle can begin later' },
      ],
    },
    ask: 'I pull, and nobody pulls back. Where does this chain end?',
    job: 'Write `last(links, first)`. Follow the chain from ring `first` and return the last ring. If `first` is `None`, return `None`. If you come to a ring a second time, return -1.',
    given: { links: 'for each ring, the one after it', first: 'the ring where we begin' },
    picture: { as: 'chain', of: 'links', marks: ['first', '*'] },
    done: 'Something down there pulled back. Twice. Get in, get in.',
  },
  returns: [
    {
      who: 'A boy with cards',
      task: '66-links/b0',
      ask: 'My sister wrote me a secret. Then she dropped it.',
      job: 'Card `i` has the word `words[i]` and names the next card in `links[i]`, or `None` at the end. Write `note(words, links, head)`. Return the words from card `head` on, a space between them. No card gives `""`.',
      given: { words: 'the word on each card', links: 'for each card, the next one', head: 'the first card' },
      picture: { as: 'chain', of: 'links', marks: ['head', '*'] },
      done: 'It says... no. I am not telling you.',
    },
    {
      who: 'A duck keeper',
      task: '66-links/b2',
      ask: 'Two lines of ducklings and I have one gate.',
      job: 'Write `join(links, a, b)`. One line begins at duckling `a`, another at `b`. Put line `b` behind the last duckling of line `a` and return `links`. If `b` is `None`, change nothing. `a` is never `None`.',
      given: { links: 'who walks behind each duckling', a: 'first of one line', b: 'first of the other line' },
      picture: { as: 'chain', of: 'links', marks: ['a', 'b', '*'] },
      done: 'One line. The gate was shut, but one line.',
    },
    {
      who: 'A funfair inspector',
      task: '66-links/b3',
      ask: 'I followed the arrows all evening. What did I miss?',
      job: 'Ride `i` sends you to ride `links[i]`, or out with `None`. Paths can run in circles. Write `missed(links, start)`. Return the rides you never reach from `start`, lowest first. A `start` of `None` reaches none.',
      given: { links: 'where each ride sends you', start: 'the first ride' },
      picture: { as: 'chain', of: 'links', marks: ['start', '*'] },
      done: 'The swings? All night, and I missed the swings?',
    },
  ],
}
