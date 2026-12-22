p='/Users/yaseenmo/Developer/unlit/src/content/town/places/65-loopctl.ts'
s=open(p).read()
i=s.index("  floors: ["); 
s=s[:i].replace("idea: 'Leave a loop early, or skip one'","idea: 'Leave a loop early, or skip a turn'")+r"""  floors: [
    {
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'bids = [2, 3, 5, 9]\nprice = 4', want: '5\nNEXT' },
          { setup: 'bids = [2, 3, 1]\nprice = 4', want: 'NEXT' },
          { setup: 'bids = [6, 8, 7]\nprice = 8', want: '8\nNEXT' },
          { setup: 'bids = []\nprice = 3', want: 'NEXT' },
          { setup: 'bids = [10, 4, 12]\nprice = 10', want: '10\nNEXT' },
        ],
        answers: ['for bid in bids:\n    if bid >= price:\n        print(bid)\n        break\nprint("NEXT")'],
        wrong: [
          { code: 'for bid in bids:\n    if bid >= price:\n        print(bid)\nprint("NEXT")', slip: 'never leaves the loop, so later bids get the fish as well' },
          { code: 'for bid in bids:\n    if bid > price:\n        print(bid)\n        break\nprint("NEXT")', slip: 'turns away a bid of exactly the price' },
          { code: 'for bid in bids:\n    if bid >= price:\n        break\n        print(bid)\nprint("NEXT")', slip: 'leaves first, so the line below `break` never happens' },
          { code: 'for bid in bids:\n    if bid >= price:\n        print(bid)\n        break\n    else:\n        print("NEXT")', slip: 'says NEXT after every bid that is too low' },
        ],
      },
      ask: 'Who gives four, who gives four, you, sold, stop looking, next.',
      job: 'Go through `bids` in order. Show the first one that is `price` or more, and stop looking. After that show `NEXT`, even when no bid was high enough.',
      given: { bids: 'offers, in the order they came', price: 'the least the fish may cost' },
      opener: {
        kind: 'carry',
        code: 'for key in ["brass", "iron", "gold"]:\n    print(key)\n    if key == "iron":\n        break\nprint("OPEN")',
        stops: [
          { line: 3, visit: 1, pick: 'road' },
          { line: 3, visit: 2, pick: 'road' },
          { line: 4, visit: 1, pick: 'out' },
        ],
      },
      tell: ['One door, three keys. I try them in order.', '`break` ends the whole loop at once. The gold key stays in the pocket.'],
      scrap: {
        code: 'for tall in [120, 135, 150, 160]:\n    if tall > 140:\n        print("YOU", tall)\n        break\nprint("RIDE STARTS")',
        notes: ['Ask every bid the same question. At the first yes, do your work and get out.', 'Show it, then `break`. I had them the other way round for a week.', 'for bid in ___:\n    if ___ >= ___:\n        print(___)\n        ___\nprint("___")'],
      },
      deep: '`break` ends the loop at once. I do not finish the trip, and I do not look at the rest of the list. I go to the first line below the loop. If nothing ever says `break`, I get to that same line anyway, after the last bid. `break` sits under an `if`, so it waits for its moment.',
      done: 'Five. Sold. Nine came late. Nine is always late.',
    },
    {
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'tray = ["4", "BAD", "1", "6"]\nleast = 2', want: '2\n10' },
          { setup: 'tray = ["BAD", "3", "2", "BAD"]\nleast = 3', want: '1\n3' },
          { setup: 'tray = ["12", "5", "BAD", "1", "4"]\nleast = 5', want: '2\n17' },
          { setup: 'tray = ["BAD", "7"]\nleast = 8', want: '0\n0' },
          { setup: 'tray = []\nleast = 1', want: '0\n0' },
        ],
        answers: [
          'count = 0\ntotal = 0\nfor fish in tray:\n    if fish == "BAD":\n        continue\n    if int(fish) < least:\n        continue\n    count = count + 1\n    total = total + int(fish)\nprint(count)\nprint(total)',
          'count = 0\ntotal = 0\nfor fish in tray:\n    if fish == "BAD" or int(fish) < least:\n        continue\n    count += 1\n    total += int(fish)\nprint(count)\nprint(total)',
          'count = 0\ntotal = 0\nfor fish in tray:\n    if fish != "BAD":\n        kilos = int(fish)\n        if kilos >= least:\n            count += 1\n            total += kilos\nprint(count)\nprint(total)',
        ],
        wrong: [
          { code: 'count = 0\ntotal = 0\nfor fish in tray:\n    if fish == "BAD":\n        break\n    if int(fish) < least:\n        continue\n    count = count + 1\n    total = total + int(fish)\nprint(count)\nprint(total)', slip: 'closes the whole sale at the first bad fish' },
          { code: 'count = 0\ntotal = 0\nfor fish in tray:\n    count = count + 1\n    if fish == "BAD":\n        continue\n    if int(fish) < least:\n        continue\n    total = total + int(fish)\nprint(count)\nprint(total)', slip: 'counts every fish before throwing any out' },
          { code: 'count = 0\ntotal = 0\nfor fish in tray:\n    if int(fish) < least:\n        continue\n    if fish == "BAD":\n        continue\n    count = count + 1\n    total = total + int(fish)\nprint(count)\nprint(total)', slip: 'weighs the fish before asking if it is `BAD`, and that stops me' },
          { code: 'count = 0\ntotal = 0\nfor fish in tray:\n    if fish == "BAD":\n        continue\n    if int(fish) <= least:\n        continue\n    count = count + 1\n    total = total + int(fish)\nprint(count)\nprint(total)', slip: 'throws back a fish of exactly `least`' },
        ],
      },
      ask: 'Good, bad, skip it, too small, skip it, good, keep going.',
      job: '`tray` holds weights written as text, and sometimes the word `BAD`. Skip every `BAD`. Skip every fish that weighs less than `least`. Show how many are left, then what they weigh together.',
      given: { tray: 'a weight or `BAD` for each fish', least: 'the smallest weight he sells' },
      opener: {
        kind: 'leap',
        code: 'for n in [1, 2, 3]:\n    if n == 2:\n        continue\n    print(n)\nprint("END")',
        planks: ['1\n3\nEND', '1\nEND', '1\n2\n3\nEND'],
        right: 0,
        why: '`continue` drops this one and fetches the next. The loop goes on.',
      },
      tell: ['A new word, `continue`. Does it end the loop, or only this trip?', 'I skip what is left of this trip. Nothing more.'],
      scrap: {
        code: 'for age in ["12", "NONE", "8"]:\n    if age == "NONE":\n        continue\n    print(int(age) + 1)\nprint("DOORS SHUT")',
        notes: ['Throw out what you do not want first, one reason at a time. Count what is left.', 'Ask about `BAD` before you ask about the weight. Nobody can weigh a word.', 'for fish in tray:\n    if fish == ___:\n        continue\n    if int(___) < ___:\n        continue\n    count = ___\n    total = total + int(___)'],
      },
      deep: '`continue` ends one trip, not the loop. I drop what I am holding, go back to the top and take the next one. So the lines below it only ever see what you let through. That matters here, because `int("BAD")` would stop me dead. Two reasons to skip can be two short questions, one after the other.',
      done: 'One for the cat, one back in the sea, next.',
    },
    {
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'price = 20\ndrop = 4\nmost = 10', want: '20\n16\n12\n8\nSOLD' },
          { setup: 'price = 20\ndrop = 4\nmost = 12', want: '20\n16\n12\nSOLD' },
          { setup: 'price = 6\ndrop = 1\nmost = 9', want: '6\nSOLD' },
          { setup: 'price = 15\ndrop = 5\nmost = 1', want: '15\n10\n5\n0\nSOLD' },
          { setup: 'price = 9\ndrop = 7\nmost = 3', want: '9\n2\nSOLD' },
        ],
        answers: [
          'while True:\n    print(price)\n    if price <= most:\n        break\n    price = price - drop\nprint("SOLD")',
          'while price > most:\n    print(price)\n    price = price - drop\nprint(price)\nprint("SOLD")',
        ],
        wrong: [
          { code: 'while price > most:\n    print(price)\n    price = price - drop\nprint("SOLD")', slip: 'leaves before saying the price that was sold at' },
          { code: 'while True:\n    price = price - drop\n    print(price)\n    if price <= most:\n        break\nprint("SOLD")', slip: 'lowers the price before calling the first one' },
          { code: 'while True:\n    print(price)\n    if price < most:\n        break\n    price = price - drop\nprint("SOLD")', slip: 'misses the nod when the price lands exactly on `most`' },
        ],
      },
      ask: 'No takers? Then down, down, down, until somebody nods.',
      job: 'Show `price`. If it is `most` or less, the buyer nods: stop and show `SOLD`. If not, subtract `drop` from `price` and go round again. One thing on each line.',
      given: { price: 'where the calling starts', drop: 'how much it falls each time', most: 'the most the buyer will pay' },
      opener: {
        kind: 'toy',
        code: 'step = {{5|1..6}}\ntop = {{9|6..20}}\nn = 0\nwhile True:\n    n = n + step\n    print(n)\n    if n >= top:\n        break',
        goal: '4\n8\n12\n16',
        ask: 'Make it stop at 16, in four steps.',
      },
      tell: ['`while True` never says no. Something inside has to.', 'This way I may leave from the middle, not only from the top.'],
      scrap: {
        code: 'knocks = 0\nwhile True:\n    knocks = knocks + 1\n    print("KNOCK")\n    if knocks == 3:\n        break\nprint("COME IN")',
        notes: ['Say it first. Then look round. Then lower it. He never does it any other way.', 'The way out is an `if` with a `break` under it. I write that early now. Ask me why.', 'while True:\n    print(___)\n    if ___ <= ___:\n        break\n    price = ___\nprint("___")'],
      },
      deep: 'An ordinary `while` asks at the top, before anything has happened. Here the price has to be called before anybody can nod, so the question belongs in the middle. `while True` sends me round without asking, and the `if` with `break` is the only door. Forget the door and I go round for ever. I would not mind. You would.',
      done: 'That was a nod. Or a sneeze. Sold, at eight.',
    },
  ],
  beacon: {
    task: {
      mode: 'stdout',
      checks: [
        { setup: 'calls = ["4", "", "7", "SOLD"]', want: '7\n2' },
        { setup: 'calls = ["9", "", "5", "SOLD", "8"]', want: '5\n2' },
        { setup: 'calls = ["", "3", "12", "", "", "6", "SOLD", "SOLD"]', want: '6\n3' },
        { setup: 'calls = ["", "SOLD", "8"]', want: 'NO SALE\n0' },
        { setup: 'calls = ["12", "", "SOLD", "", "15"]', want: '12\n1' },
      ],
      answers: [
        'last = "NO SALE"\ncount = 0\nfor call in calls:\n    if call == "SOLD":\n        break\n    if call == "":\n        continue\n    last = call\n    count = count + 1\nprint(last)\nprint(count)',
        'last = ""\ncount = 0\nfor call in calls:\n    if call == "SOLD":\n        break\n    if call != "":\n        last = call\n        count += 1\nif count == 0:\n    print("NO SALE")\nelse:\n    print(last)\nprint(count)',
      ],
      wrong: [
        { code: 'last = "NO SALE"\ncount = 0\nfor call in calls:\n    if call == "SOLD" or call == "":\n        continue\n    last = call\n    count = count + 1\nprint(last)\nprint(count)', slip: 'skips `SOLD` like a cough and lets latecomers bid' },
        { code: 'last = "NO SALE"\ncount = 0\nfor call in calls:\n    if call == "SOLD" or call == "":\n        break\n    last = call\n    count = count + 1\nprint(last)\nprint(count)', slip: 'ends the sale because somebody coughed' },
        { code: 'last = "NO SALE"\ncount = 0\nfor call in calls:\n    if call == "SOLD":\n        break\n    last = call\n    count = count + 1\nprint(last)\nprint(count)', slip: 'takes a cough for a bid' },
        { code: 'best = 0\ncount = 0\nfor call in calls:\n    if call == "SOLD":\n        break\n    if call == "":\n        continue\n    if int(call) > best:\n        best = int(call)\n    count = count + 1\nif count == 0:\n    print("NO SALE")\nelse:\n    print(best)\nprint(count)', slip: 'keeps the highest bid, not the last one' },
      ],
    },
    ask: 'One whole sale, first cough to last bid, keep up, keep up.',
    job: '`calls` are bids and coughs. Skip each cough, `""`. The first `SOLD` ends the sale. Nothing after it counts. Show the last bid, then the number of bids. If nobody bid, show `NO SALE` and `0`.',
    given: { calls: 'all text, in the order he heard it' },
    done: 'Sold. To. A. Person.',
  },
  returns: [
    {
      who: 'A sailor packing',
      task: '65-loopctl/b0',
      ask: 'When it does not fit, I close the bag. I never repack.',
      job: 'Put `weights` in the bag in order. Stop at the first one that would take it over `limit`. Nothing after it goes in. Show how many went in, then what they weigh.',
      given: { weights: 'what each thing weighs', limit: 'the most the bag can hold' },
      done: 'It closed. One of them is a teapot. No regrets.',
    },
    {
      who: 'A sleepy baker',
      task: '65-loopctl/b5',
      ask: 'I think I counted a tray twice. I was asleep, standing.',
      job: 'Find the first tray in `rolls` that has the same number as the tray before it. Show its place. The first tray is place 0. If there is no such tray, show `none`.',
      given: { rolls: 'rolls on each tray, in order' },
      done: 'There. I also buttered the table.',
    },
    {
      who: 'A night nurse',
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'chairs = ["Li", "", "Bo", "Jan"]\ndesks = 2', want: 'Li\nBo\nCLOSED' },
          { setup: 'chairs = ["Ana", "Rui"]\ndesks = 0', want: 'CLOSED' },
          { setup: 'chairs = ["", "Wen", "Wen", "Jo"]\ndesks = 2', want: 'Wen\nWen\nCLOSED' },
          { setup: 'chairs = ["", "Pia", ""]\ndesks = 4', want: 'Pia\nCLOSED' },
          { setup: 'chairs = ["Ida", "Tom", "", "Eve"]\ndesks = 3', want: 'Ida\nTom\nEve\nCLOSED' },
        ],
        answers: [
          'for name in chairs:\n    if desks == 0:\n        break\n    if name == "":\n        continue\n    print(name)\n    desks = desks - 1\nprint("CLOSED")',
          'called = 0\nfor name in chairs:\n    if called == desks:\n        break\n    if name != "":\n        print(name)\n        called += 1\nprint("CLOSED")',
        ],
        wrong: [
          { code: 'for name in chairs:\n    if name == "":\n        continue\n    print(name)\n    desks = desks - 1\n    if desks == 0:\n        break\nprint("CLOSED")', slip: 'calls somebody first and only then looks for a desk' },
          { code: 'for name in chairs:\n    if desks == 0:\n        break\n    desks = desks - 1\n    if name == "":\n        continue\n    print(name)\nprint("CLOSED")', slip: 'gives a desk to an empty chair' },
          { code: 'for name in chairs:\n    if desks == 0 or name == "":\n        break\n    print(name)\n    desks = desks - 1\nprint("CLOSED")', slip: 'goes home at the first empty chair' },
        ],
      },
      ask: 'I close in ten minutes. They all heard me say it.',
      job: 'Call the names in `chairs`, in order, one on each line. Skip each empty chair, `""`. There is one desk for each person, so stop after `desks` names. If `desks` is 0, call nobody. Then show `CLOSED`.',
      given: { chairs: 'a name or `""` for each chair', desks: 'free desks tonight' },
      done: 'That is everyone for tonight. Drink some water.',
    },
  ],
}
"""
open(p,'w').write(s)
