import type { Place } from '../../town'

export const place: Place = {
  id: '65-workshop',
  name: 'The Clock Mender',
  kind: 'clock workshop',
  features: ['a front covered in clock faces that all disagree', 'a dinner table in the window, laid with cogs and one fork', 'a big spring that has burst out through the roof'],
  alive: 'the clocks fall into step and every pendulum swings the same way',
  gift: 'fan',
  owner: { name: 'Adaeze', look: { build: 'tall', head: 'braid', extra: 'glasses' }, habit: 'takes things apart at dinner' },
  idea: 'Follow a wrong number back home',
  pays: { code: 'jump = jump * 2\nsay(str(jump))', says: 'Let the lamp say the number. Then nobody has to guess.' },
  arrive: "Don't sit there. That chair is also a clock.",
  lit: 'One tick, all of them. Now, who has my fork?',
  floors: [
    {
      task: {
        mode: 'function',
        starter: 'def as_minutes(hour, minute):\n    return hour * 60 + hour\n\ndef until_dinner(hour, minute):\n    now = as_minutes(hour, minute)\n    dinner = as_minutes(18, 0)\n    return dinner - now',
        checks: [
          { call: 'until_dinner(17, 30)', want: 30 },
          { call: 'until_dinner(12, 0)', want: 360 },
          { call: 'until_dinner(16, 45)', want: 75 },
          { call: 'until_dinner(18, 0)', want: 0 },
          { call: 'until_dinner(0, 1)', want: 1079 },
        ],
        answers: [
          'def as_minutes(hour, minute):\n    return hour * 60 + minute\n\ndef until_dinner(hour, minute):\n    now = as_minutes(hour, minute)\n    dinner = as_minutes(18, 0)\n    return dinner - now',
          'def as_minutes(hour, minute):\n    return hour * 60 + hour\n\ndef until_dinner(hour, minute):\n    now = hour * 60 + minute\n    dinner = 18 * 60\n    return dinner - now',
        ],
        wrong: [
          { code: 'def as_minutes(hour, minute):\n    return hour * 60 + hour\n\ndef until_dinner(hour, minute):\n    now = as_minutes(hour, minute)\n    dinner = as_minutes(18, 0)\n    return dinner - now - 31', slip: 'bends the last number until night 1 fits, and leaves the fault inside' },
          { code: 'def as_minutes(hour, minute):\n    return hour * 60\n\ndef until_dinner(hour, minute):\n    now = as_minutes(hour, minute)\n    dinner = as_minutes(18, 0)\n    return dinner - now', slip: 'drops the wrong part and never puts the minutes in' },
          { code: 'def as_minutes(hour, minute):\n    return hour + minute * 60\n\ndef until_dinner(hour, minute):\n    now = as_minutes(hour, minute)\n    dinner = as_minutes(18, 0)\n    return dinner - now', slip: 'multiplies the minutes and leaves the hours alone' },
        ],
      },
      ask: 'It says an hour until dinner. My stomach says half.',
      job: '`until_dinner(hour, minute)` should return how many minutes are left until 18:00. One line spoils it. Find that line and mend it.',
      given: { hour: 'the hour now, 0 to 18', minute: 'the minutes past it' },
      opener: {
        kind: 'carry',
        code: 'def double(eggs):\n    return eggs + 2\n\nbasket = double(5)\nlunch = basket + 1\nprint(lunch)',
        stops: [
          { line: 4, pick: 'road' },
          { line: 5, pick: 'value', wrong: ['11', '6'] },
        ],
      },
      tell: ['I go in with one number and come out with another.', 'Its name says double. The line inside says plus two. I follow lines.'],
      scrap: {
        code: 'def half(cake):\n    return cake - 2\n\npiece = half(10)\nprint("half gave me", piece)\nprint(piece * 3)',
        notes: ['Put a `print(now)` above the last line. If that is wrong already, the last line is innocent.', '17:30 is 1050 minutes into the day. Work that out by hand, then see what comes out of `as_minutes`.', 'def as_minutes(hour, minute):\n    return ___ * 60 + ___'],
      },
      deep: 'A wrong number is usually noticed far away from where it was made. So walk back. What went into the last line? Was that right? Who made it? Work out one case by hand and compare at every step. The first number that differs from yours was made by the line you are looking for.',
      done: 'Half an hour. I can take the pepper mill apart.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def split(total):\n    hour = total // 100\n    minute = total % 60\n    return hour, minute\n\ndef face(total):\n    minute, hour = split(total)\n    return f"{hour}:{minute:02d}"',
        checks: [
          { call: 'face(485)', want: '8:05' },
          { call: 'face(750)', want: '12:30' },
          { call: 'face(60)', want: '1:00' },
          { call: 'face(0)', want: '0:00' },
          { call: 'face(1439)', want: '23:59' },
        ],
        answers: [
          'def split(total):\n    hour = total // 60\n    minute = total % 60\n    return hour, minute\n\ndef face(total):\n    hour, minute = split(total)\n    return f"{hour}:{minute:02d}"',
          'def split(total):\n    hour = total // 60\n    minute = total % 60\n    return minute, hour\n\ndef face(total):\n    minute, hour = split(total)\n    return f"{hour}:{minute:02d}"',
        ],
        wrong: [
          { code: 'def split(total):\n    hour = total // 60\n    minute = total % 60\n    return hour, minute\n\ndef face(total):\n    minute, hour = split(total)\n    return f"{hour}:{minute:02d}"', slip: 'mends the hours, but they still arrive under the wrong name' },
          { code: 'def split(total):\n    hour = total // 100\n    minute = total % 60\n    return hour, minute\n\ndef face(total):\n    hour, minute = split(total)\n    return f"{hour}:{minute:02d}"', slip: 'puts the names right, but an hour still has 100 minutes' },
          { code: 'def split(total):\n    hour = total // 60\n    minute = total % 60\n    return minute, hour\n\ndef face(total):\n    hour, minute = split(total)\n    return f"{hour}:{minute:02d}"', slip: 'turns the pair round at both ends, so nothing changes' },
        ],
      },
      ask: 'Everybody blames the hands. It is never the hands.',
      job: '`face(total)` should return the time as text, like `8:05`, with two digits after the colon. Two lines are wrong. Mend one, run it, then find the other.',
      given: { total: 'minutes since midnight' },
      opener: {
        kind: 'toy',
        code: 'def pack(boxes, eggs):\n    return f"{boxes} boxes of {eggs}"\n\neggs = {{6|1..9}}\nboxes = {{2|1..9}}\nprint(pack(eggs, boxes))',
        goal: '3 boxes of 8',
        ask: 'Make it say 3 boxes of 8.',
      },
      tell: ['Two numbers go in. Turn them and watch where each comes out.', 'First goes to first. I never compare the names.'],
      scrap: {
        code: 'def ends(queue):\n    return queue[0], queue[-1]\n\nfirst, last = ends(["Ana", "Bo", "Cy"])\nprint(first)\nprint(last)',
        notes: ['One fault can hide behind another. Still wrong after mending one is good news if it is wrong differently.', 'One is inside a part. The other is where two parts meet. Look at what leaves and in which order.', 'hour = total // ___\n\n___, ___ = split(total)'],
      },
      deep: '`split` hands out two numbers side by side. `face` ties names to them in the order they come, whatever those names are. So both parts can look fine alone and still not fit together. 485 minutes is 8 hours and 5 minutes. Check what `split(485)` hands out, then check who receives it.',
      done: 'Five past eight. Somebody owes those hands an apology.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def worst(days):\n    days.sort()\n    return days[-1]\n\ndef report(days):\n    most = worst(days)\n    first = days[0]\n    return [first, most]',
        checks: [
          { call: 'report([3, 5, 1])', want: [3, 5] },
          { setup: 'days = [4, 9, 2]', call: '[report(days), days]', want: [[4, 9], [4, 9, 2]] },
          { call: 'report([9, 4, 4, 7])', want: [9, 9] },
          { call: 'report([2])', want: [2, 2] },
          { call: 'report([5, 0, 8, 3])', want: [5, 8] },
        ],
        answers: [
          'def worst(days):\n    return max(days)\n\ndef report(days):\n    most = worst(days)\n    first = days[0]\n    return [first, most]',
          'def worst(days):\n    order = sorted(days)\n    return order[-1]\n\ndef report(days):\n    most = worst(days)\n    first = days[0]\n    return [first, most]',
        ],
        wrong: [
          { code: 'def worst(days):\n    days.sort()\n    return days[-1]\n\ndef report(days):\n    first = days[0]\n    most = worst(days)\n    return [first, most]', slip: 'saves the first day in time, but the list still ends up shuffled' },
          { code: 'def worst(days):\n    days.sort()\n    return days[-1]\n\ndef report(days):\n    most = worst(days)\n    first = days[1]\n    return [first, most]', slip: 'moves to another place in a list that is already shuffled' },
          { code: 'def worst(days):\n    return days[-1]\n\ndef report(days):\n    most = worst(days)\n    first = days[0]\n    return [first, most]', slip: 'takes the sorting out, so the last day counts as the worst' },
          { code: 'def worst(days):\n    days = days.sort()\n    return days[-1]\n\ndef report(days):\n    most = worst(days)\n    first = days[0]\n    return [first, most]', slip: 'keeps what `sort()` gives back, and that is nothing' },
        ],
      },
      ask: "My mother's clock. How bad was it, that first day?",
      job: '`report(days)` should return a list: the minutes lost on the first day, then the most lost on any day. The first comes out wrong. Mend it. `days` itself must not change.',
      given: { days: 'minutes lost, one number a day' },
      opener: {
        kind: 'leap',
        code: 'def last(line):\n    return line.pop()\n\nqueue = ["Ana", "Bo", "Cy"]\nprint(last(queue))\nprint(len(queue))',
        planks: ['Cy\n3', 'Cy\n2', 'Ana\n2'],
        right: 1,
        why: 'One list with two names. What happens in there stays done.',
      },
      tell: ['I carry the list in. Watch what I leave behind.', 'Nobody said it would change. The line in there said so.'],
      scrap: {
        code: 'laps = [62, 58, 60]\nfast = sorted(laps)\nprint(fast[0], laps[0])\nlaps.sort()\nprint(laps[0])',
        notes: ['I stared at `first` for three weeks. Nothing wrong with `first`. I should have asked somebody.', 'Print `days` before the call and after it. Then go and see who touched it.', 'def worst(days):\n    order = ___(days)\n    return order[___]'],
      },
      deep: 'The line that shows the wrong number can be fine, and so can the line that calls. A list handed to a function is the same list, not a copy. `days.sort()` rearranges it for everybody. `sorted(days)` makes a new one and leaves the old one alone. So does `max(days)`, which only looks.',
      done: 'Three minutes, on the first day. She never said.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def on_dial(hour):\n    return hour % 12\n\ndef strikes(hours):\n    for hour in hours:\n        rings = []\n        rings.append(on_dial(hour))\n    return rings',
      checks: [
        { call: 'strikes([9, 12, 15])', want: [9, 12, 3] },
        { call: 'strikes([23, 0, 1])', want: [11, 12, 1] },
        { call: 'strikes([6])', want: [6] },
        { call: 'strikes([])', want: [] },
        { call: 'strikes([0, 12, 11, 13])', want: [12, 12, 11, 1] },
      ],
      answers: [
        'def on_dial(hour):\n    if hour % 12 == 0:\n        return 12\n    return hour % 12\n\ndef strikes(hours):\n    rings = []\n    for hour in hours:\n        rings.append(on_dial(hour))\n    return rings',
        'def on_dial(hour):\n    return (hour + 11) % 12 + 1\n\ndef strikes(hours):\n    rings = []\n    for hour in hours:\n        rings.append(on_dial(hour))\n    return rings',
        'def on_dial(hour):\n    if hour == 0:\n        return 12\n    if hour > 12:\n        return hour - 12\n    return hour\n\ndef strikes(hours):\n    rings = []\n    for hour in hours:\n        rings.append(on_dial(hour))\n    return rings',
      ],
      wrong: [
        { code: 'def on_dial(hour):\n    return hour % 12\n\ndef strikes(hours):\n    rings = []\n    for hour in hours:\n        rings.append(on_dial(hour))\n    return rings', slip: 'mends the list, but noon and midnight are still silent' },
        { code: 'def on_dial(hour):\n    if hour == 12:\n        return 12\n    return hour % 12\n\ndef strikes(hours):\n    rings = []\n    for hour in hours:\n        rings.append(on_dial(hour))\n    return rings', slip: 'gives noon its bells and forgets midnight' },
        { code: 'def on_dial(hour):\n    if hour % 12 == 0:\n        return 12\n    return hour % 12\n\ndef strikes(hours):\n    for hour in hours:\n        rings = []\n        rings.append(on_dial(hour))\n    return rings', slip: 'still starts a new list on every trip, so one hour is left' },
        { code: 'def on_dial(hour):\n    return hour % 13\n\ndef strikes(hours):\n    rings = []\n    for hour in hours:\n        rings.append(on_dial(hour))\n    return rings', slip: 'gets noon right by bending the number, and spoils the afternoon' },
      ],
    },
    ask: 'The harbour clock. The whole town eats supper when it rings.',
    job: '`strikes(hours)` should return a list: how often the bell rings at each `hour`. At 9, nine times. At 15, three times. At 0 and at 12, twelve times. Two things are wrong. Mend both.',
    given: { hours: 'hours of the day, 0 to 23' },
    done: 'All twelve at midnight. I was small, the last time.',
  },
  returns: [
    {
      who: 'The baker',
      task: {
        mode: 'function',
        starter: 'def trays(buns):\n    return buns // 12\n\ndef minutes(count):\n    return count * 20\n\ndef plan(buns):\n    count = trays(buns)\n    return [count, minutes(count)]',
        checks: [
          { call: 'plan(24)', want: [2, 40] },
          { call: 'plan(25)', want: [3, 60] },
          { call: 'plan(0)', want: [0, 0] },
          { call: 'plan(1)', want: [1, 20] },
          { call: 'plan(37)', want: [4, 80] },
        ],
        answers: [
          'def trays(buns):\n    return (buns + 11) // 12\n\ndef minutes(count):\n    return count * 20\n\ndef plan(buns):\n    count = trays(buns)\n    return [count, minutes(count)]',
          'def trays(buns):\n    count = buns // 12\n    if buns % 12 > 0:\n        count += 1\n    return count\n\ndef minutes(count):\n    return count * 20\n\ndef plan(buns):\n    count = trays(buns)\n    return [count, minutes(count)]',
        ],
        wrong: [
          { code: 'def trays(buns):\n    return buns // 12 + 1\n\ndef minutes(count):\n    return count * 20\n\ndef plan(buns):\n    count = trays(buns)\n    return [count, minutes(count)]', slip: 'bakes an empty tray whenever the buns fit exactly' },
          { code: 'def trays(buns):\n    return (buns + 6) // 12\n\ndef minutes(count):\n    return count * 20\n\ndef plan(buns):\n    count = trays(buns)\n    return [count, minutes(count)]', slip: 'needs half a tray of buns before it bakes them' },
          { code: 'def trays(buns):\n    return buns // 12\n\ndef minutes(count):\n    return count * 20 + 20\n\ndef plan(buns):\n    count = trays(buns)\n    return [count, minutes(count)]', slip: 'mends the minutes, though it was the trays that were wrong' },
        ],
      },
      ask: 'It says I am finished. This bun says I am not.',
      job: '`plan(buns)` should return a list: how many trays, then how many minutes. A tray holds 12 `buns`. One bun alone needs a tray too. Trays bake one by one, 20 minutes each. Mend it.',
      given: { buns: 'buns to bake tonight' },
      done: 'Three trays, not two. And I shouted at the oven.',
    },
    {
      who: 'A ladder maker',
      task: {
        mode: 'function',
        starter: 'def holds(step):\n    return step >= 3\n\ndef safe(steps):\n    for step in steps:\n        if holds(step):\n            return True\n    return False',
        checks: [
          { call: 'safe([5, 4, 3])', want: true },
          { call: 'safe([5, 1, 4])', want: false },
          { call: 'safe([2, 6])', want: false },
          { call: 'safe([3])', want: true },
          { call: 'safe([4, 4, 4, 2])', want: false },
        ],
        answers: [
          'def holds(step):\n    return step >= 3\n\ndef safe(steps):\n    for step in steps:\n        if not holds(step):\n            return False\n    return True',
          'def holds(step):\n    return step >= 3\n\ndef safe(steps):\n    return min(steps) >= 3',
        ],
        wrong: [
          { code: 'def holds(step):\n    return step >= 3\n\ndef safe(steps):\n    for step in steps:\n        if holds(step):\n            return True\n        else:\n            return False', slip: 'only ever looks at the first step' },
          { code: 'def holds(step):\n    return step > 3\n\ndef safe(steps):\n    for step in steps:\n        if holds(step):\n            return True\n    return False', slip: 'blames the test for one step, which was fine' },
        ],
      },
      ask: 'It called this ladder safe. My elbow has questions.',
      job: '`safe(steps)` should return `True` only when every `step` is 3 or thicker, and `False` as soon as one is not. It says `True` far too often. Mend it.',
      given: { steps: 'how thick each step is' },
      done: 'Not safe. Good. I mean, bad. But good.',
    },
    {
      who: 'A wedding fiddler',
      task: {
        mode: 'function',
        starter: 'def clean(name):\n    name.strip()\n    return name.lower()\n\ndef tally(slips):\n    votes = {}\n    for slip in slips:\n        song = clean(slip)\n        votes[song] = votes.get(song, 0) + 1\n    return votes',
        checks: [
          { call: 'tally(["Tide", " tide", "Moon"])', want: { tide: 2, moon: 1 } },
          { call: 'tally(["Moon", "moon", "MOON"])', want: { moon: 3 } },
          { call: 'tally(["Red Boat ", "red boat"])', want: { 'red boat': 2 } },
          { call: 'tally([])', want: {} },
          { call: 'tally(["  Gull  ", "Tide", "gull"])', want: { gull: 2, tide: 1 } },
        ],
        answers: [
          'def clean(name):\n    return name.strip().lower()\n\ndef tally(slips):\n    votes = {}\n    for slip in slips:\n        song = clean(slip)\n        votes[song] = votes.get(song, 0) + 1\n    return votes',
          'def clean(name):\n    name = name.strip()\n    return name.lower()\n\ndef tally(slips):\n    votes = {}\n    for slip in slips:\n        song = clean(slip)\n        votes[song] = votes.get(song, 0) + 1\n    return votes',
        ],
        wrong: [
          { code: 'def clean(name):\n    return name.strip()\n\ndef tally(slips):\n    votes = {}\n    for slip in slips:\n        song = clean(slip)\n        votes[song] = votes.get(song, 0) + 1\n    return votes', slip: 'trims the spaces and lets the capitals back in' },
          { code: 'def clean(name):\n    name.strip()\n    return name.lower()\n\ndef tally(slips):\n    votes = {}\n    for slip in slips:\n        song = clean(slip)\n        votes[song] = votes.get(song, 1) + 1\n    return votes', slip: 'changes the counting, which was right all along' },
        ],
      },
      ask: 'They all want the same song. It still came second.',
      job: '`tally(slips)` should count the votes for each song. Capitals, and spaces at the ends, make no difference. Store every `name` in small letters, with no spaces at the ends. Mend it.',
      given: { slips: 'one song name on each' },
      done: 'The sad one. At a wedding. Every single time.',
    },
  ],
}
