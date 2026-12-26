/**
 * What people get wrong in houses five to ten, and in the first two on Deepwick, in the house's own nights: every one of these programs came from somebody who
 * had never coded, or stands where they would. What Glim says has to name what is wrong there, and what helps has to help with exactly that.
 */
import { beforeAll, expect, it } from 'vitest'
import { metAt, strange } from '../../src/content/taught.ts'
import { places } from '../../src/content/town/all.ts'
import { stumbled } from '../../src/engine/explain/look.ts'
import { explain } from '../../src/engine/explain/index.ts'
import { specOf, type StepName } from '../../src/stage/spec.ts'
import { start } from '../python/start.ts'
import { faults } from './judge.ts'

let python: Awaited<ReturnType<typeof start>>
beforeAll(async () => { python = await start() })

const FARE = 'def fare(km):\n    if km > 9:\n        return 20\n    return 3 + km\n\n'
type Case = [house: string, step: StepName, code: string, say: RegExp, more: RegExp]
const CASES: Case[] = [
  // ---- questions
  ['65-booleans', 'floor1', 'print(flag == "red", "blue")', /Line 1 has a `,` in it.*`False blue`.*room for one/, /`or` makes one question out of two/],
  ['65-booleans', 'floor1', 'print(flag == "red")\nprint(flag == "blue")', /Lines 1 and 2 each ask.*2 answers.*room for 1/, /`or` makes one question out of two/],
  ['65-booleans', 'floor1', 'print(flag is "red" or "blue")', /word `is`.*`==`/, /both sides are the same/],
  ['65-booleans', 'floor2', 'print(hour is 9 or more and less than 12)\nprint(hour < 9 or hour >= 12)', /`9 or more`.*`>=`.*in front of the number/, /the number itself counts too/],
  ['65-booleans', 'floor2', 'print(hour between 9 and 12)\nprint(hour < 9 or hour >= 12)', /`between`/, /two questions, one for each end/],
  ['65-booleans', 'floor2', 'print(hour > 9 and hour < 12)\nprint(hour < 9 or hour > 12)', /`9 > 9`.*no/, /`>` leaves the limit itself out/],
  ['65-booleans', 'beacon', 'print(stamp == "SALT")\nprint(bag + box <= 20)', /Lines 1 and 2 each ask/, /`and` makes one question out of two/],
  ['65-booleans', 'beacon', 'print(stamp == "SALT" and bag, box <= 20)', /`,` between `bag` and `box`/, /need a `\+` between them/],
  ['65-booleans', 'beacon', 'print(stamp == "SALT" and (bag and box) <= 20)', /`and` never adds/, /`\+` between them/],
  ['65-booleans', 'beacon', 'print(stamp == "SALT" and bag box <= 20)', /`bag` and `box` stand side by side/, /`\+` between them/],
  ['65-booleans', 'beacon', 'print(stamp == "salt" and bag + box <= 20)', /`"salt"`.*`stamp` is `"SALT"`.*different words/, /A capital and a small letter/],
  ['65-booleans', 'beacon', 'print(stamp == "SALT" and bag + box is 20 or less)', /`20 or less`.*`<=`/, /the number itself counts too/],
  // ---- roads
  ['65-conditions', 'floor0', 'if mast > 4:\n    print("UP")\notherwise:\n    print("DOWN")', /Line 3 says `otherwise`/, /`else`/],
  ['65-conditions', 'floor0', 'if mast over 4:\n    print("UP")\nelse:\n    print("DOWN")', /Line 1 says `over`/, /`>`/],
  ['65-conditions', 'floor0', 'if mast > 4:\n    print("UP")\nelse mast <= 4:\n    print("DOWN")', /Line 3 asks something after `else`/, /only the word and its `:`/],
  ['65-conditions', 'floor0', 'if mast > 4:\n    print("UP")', /got a no tonight, and no line is there for that/, /`else` takes everything that is left/],
  ['65-conditions', 'floor0', 'if mast > 4:\n    print("UP")\nprint("DOWN")', /Line 3 runs on every road, also after the yes on line 1/, /stands under an `else`/],
  ['65-conditions', 'floor1', 'if mast > 4:\n    print("UP")\n    print("HOLD THE CAT")\n print("CLUNK")', /Line 4 starts 1 space in/, /`Backspace` until it stands right under the first letter of line 1/],
  ['65-conditions', 'floor1', 'if mast > 4:\n    print("UP")\n  print("HOLD THE CAT")\nprint("CLUNK")', /Line 3 starts 2 spaces in/, /the space bar until it stands right under the first letter of line 2/],
  ['65-conditions', 'floor1', 'if mast > 4:\n    print("UP")\n    print("HOLD THE CAT")\nelse:\nprint("CLUNK")', /`:`/, /.|x/],
  ['65-conditions', 'floor2', 'if mast > 8:\n    print("UP")\nelseif mast > 4:\n    print("HALF")\nelse:\n    print("DOWN")', /Line 3 says `elseif`/, /`elif`/],
  ['65-conditions', 'floor2', 'if mast > 8:\n    print("UP")\nelif:\n    print("HALF")\nelse:\n    print("DOWN")', /Line 3 says `elif` and asks nothing/, /two sides, with a mark between them/],
  ['65-conditions', 'beacon', 'fog = True\nif fog:\n    print("WAIT")\nelif mast > 4:\n    print("UP")\nelse:\n    print("DOWN")\nprint("CLUNK")', /Line 1 puts `True` into `fog` every night/, /Take line 1 out/],
  ['65-conditions', 'beacon', 'if there is fog:\n    print("WAIT")\nelif mast > 4:\n    print("UP")\nelse:\n    print("DOWN")\nprint("CLUNK")', /Line 1 says `there`/, /The name alone is the whole question/],
  ['65-conditions', 'beacon', 'if foggy:\n    print("WAIT")\nelif mast > 4:\n    print("UP")\nelse:\n    print("DOWN")\nprint("CLUNK")', /`foggy`.*There is a `fog`/, /letter by letter/],
  // ---- rows
  ['65-sequences', 'floor0', 'print(shirts, peg)\nprint(shirts, peg - 1)', /`,` between `shirts` and `peg`/, /stands in `\[ \]`, right behind the name of the row/],
  ['65-sequences', 'floor0', 'print(shirts[peg])\nprint(shirts[peg] - 1)', /Line 2 works out `"Nura" - 1`/, /The `-` belongs to the place/],
  ['65-sequences', 'floor0', 'print(shirts[2])\nprint(shirts[1])', /The `2` on line 1 is typed in\. `peg` changes every night/, /Write the name in that place/],
  ['65-sequences', 'floor0', 'print(shirts.peg)\nprint(shirts.peg - 1)', /`\.peg`/, /`\[ \]`/],
  ['65-sequences', 'floor0', 'print(shirts peg)\nprint(shirts peg - 1)', /`shirts` and `peg` stand side by side/, /`\[ \]`/],
  ['65-sequences', 'floor0', 'print(peg[shirts])\nprint(peg[shirts] - 1)', /a number, and it has no places/, /First comes the row/],
  ['65-sequences', 'floor0', 'print(shirts["peg"])\nprint(shirts["peg" - 1])', /Line 1 has `peg` in quotes/, /Without the quotes/],
  ['65-sequences', 'floor1', 'print(count(shirts))\nprint(name in shirts)', /Line 1 calls `count\(\)`/, /`len`/],
  ['65-sequences', 'floor1', 'print(len(shirts))\nprint(shirts[name])', /`"Bo"`.*places are whole numbers/, /put `in` between the two/],
  ['65-sequences', 'floor2', 'print(shirts[-1])\nprint(shirts[1-3])', /Line 2 has a `-` between the two places/, /written with `:`/],
  ['65-sequences', 'floor2', 'print(shirts[-1])\nprint(shirts[1])\nprint(shirts[2])', /takes one of them out, `Dov`.*a whole piece of the row/, /`:` between the two/],
  ['65-sequences', 'beacon', 'print(len(shirts) - lost)\nprint("N" in shirts[:-lost])', /Tonight `lost` is `0`\. On line 2, `\[:-0\]` stops before the very first one/, /Say where to stop counted from the front.*line 1 works it out already/],
  ['65-sequences', 'beacon', 'print(len(shirts) - lost)\nprint("N" in shirts[0:-lost])', /On line 2, `\[0:-0\]` stops before the very first one/, /line 1 works it out already/],
  ['65-sequences', 'floor2', 'print(shirts[-1])\nprint(shirts[1:2])', /Line 2 stops too early\. `Wen` is missing at the end/, /right before the place behind the `:`/],
  ['65-sequences', 'floor2', 'print(shirts[-1])\nprint(shirts[0:3])', /Line 2 starts too early\. `Bo` is too much at the front/, /places count from `0`/],
  ['65-sequences', 'beacon', 'print(len(shirts) - lost)\nprint("N" in shirts[lost:])', /Line 2 starts at place `lost` and goes on to the end/, /where I start.*where I stop/],
  // ---- rounds
  ['65-loops', 'floor0', 'for bells:\n    print(bell)\nprint("QUIET")', /says `for` and then only `bells`/, /then `in`, then the row/],
  ['65-loops', 'floor0', 'for i in bells:\n    print(bell)\nprint("QUIET")', /Line 2 says `bell`.*each one is called `i`/, /The name behind `for`/],
  ['65-loops', 'floor0', 'for bells in bell:\n    print(bell)\nprint("QUIET")', /the two names the wrong way round.*`bells`/, /Behind `for` comes a new name/],
  ['65-loops', 'floor0', 'for bell in bells:\n    print(bell)', /No line says `QUIET`/, /level with the `for`, runs once/],
  ['65-loops', 'floor0', 'print(bells[0])\nprint(bells[1])\nprint("QUIET")', /You take 2 out of `bells`, one by one\. Tonight there are \d/, /A `for` takes them all/],
  ['65-loops', 'floor1', 'print(len(rings))', /how many there are, `3`.*added up, `11`/, /Begin with `0` above a `for`/],
  ['65-loops', 'floor1', 'print(rings)', /all of them side by side.*added up, `11`/, /Begin with `0` above a `for`/],
  ['65-loops', 'floor1', 'print(rings[0] + rings[1] + rings[2])', /Line 1 asks for place `1`.*only 1 thing/, /A `for` takes them all/],
  ['65-loops', 'floor1', 'total = 0\nfor n in rings:\n    total += n\nprint(n)', /Line 4 shows `n`.*only the last one is left/, /has a name of its own/],
  ['65-loops', 'floor2', 'for hour in range(1, last + 1):\n    print(hour)\n    if hour == nap:\n        print("ZZZ")', /Line 2 prints before anybody has asked/, /stands under an `else`/],
  ['65-loops', 'floor2', 'for hour in range(1, last + 1):\n    if hour == nap:\n        print("ZZZ")\n    print(hour)', /Line 4 runs on every road, also after the yes on line 2/, /stands under an `else`/],
  ['65-loops', 'floor2', 'for hour in range(1, last + 1):\n    if hour == nap:\n        print("ZZZ")\nelse:\n    print(hour)', /The `else` on line 4 stands level with the `for`/, /right under the `if` it belongs to/],
  ['65-loops', 'floor2', 'for hour in range(1, last + 1):\n    if hour == nap:\n        print(222)\n    else:\n        print(hour)', /Line 3 printed the number `222`\. The sign needs `SNORE`, and that is a word/, /A word is made of letters, and it stands in quotes/],
  ['65-loops', 'floor2', 'for hour in range(1, 4):\n    if hour == nap:\n        print("ZZZ")\n    else:\n        print(hour)', /The `4` on line 1 is typed in\. `last` changes every night/, /Write the name in that place/],
  ['65-loops', 'beacon', 'print(views < clear)', /neither can be the bigger one/, /A `for` takes them out one by one/],
  // ---- functions
  ['65-functions', 'floor0', 'def fare(km, rate):\n    return "km * rate"', /gives back `"km \* rate"`.*only say it/, /Without the quotes I work it out/],
  ['65-functions', 'floor0', 'def fare(km, rate):\n    return km, rate', /comma/, /`\*` stands between them/],
  ['65-functions', 'floor0', 'def fare(km, rate):\n    return price', /`price`, and nothing has that name/, /called `km` and `rate`/],
  ['65-functions', 'floor0', 'def fare(km, rate):\n    price = km * rate', /^The function ends with line 2, and no `return` came before that/, /hands the answer to whoever called/],
  ['65-functions', 'floor0', 'fare = km * rate', /`km`.*comes in when somebody calls `fare`.*no `def` yet/, /The first line says `def`/],
  ['65-functions', 'floor1', 'def shortage(need, have):\n    if have >= need:\n        return "0"\n    return need - have', /gives back `"0"`.*a number was needed/, /without quotes/],
  ['65-functions', 'floor1', 'def shortage(need, have):\n    if have > need:\n        0\n    return need - have', /Line 3 says `0`, and then it is gone/, /`return` hands the answer/],
  ['65-functions', 'floor2', `${FARE}def day(rides):\n    total = 0\n    for km in rides:\n        fare(km)\n    return total`, /works out `fare\(km\)`, and then it is gone.*`total`/, /`total \+=`/],
  ['65-functions', 'floor2', `${FARE}def day(rides):\n    return sum(rides)`, /`fare` stands ready.*no line calls it/, /Its name calls it/],
  ['65-functions', 'beacon', 'def voice(loud, fog, limit):\n    if fog:\n        return loud twice\n    return loud', /Line 3 says `twice`/, /`\* 2`/],
  // ---- kinds
  ['65-types', 'floor0', 'print(found)\nprint(type found)', /`type` without parentheses/, /comes a `\(`/],
  ['65-types', 'floor0', 'print(found)\nprint(found type)', /`type` behind `found`.*in front/, /First the tool/],
  ['65-types', 'floor0', 'print(found.type)', /`\.type`/, /`type` stands in front/],
  ['65-types', 'floor0', 'print(found)\nprint(type[found])', /`\[ \]` behind `type`/, /between `\(` and `\)`/],
  ['65-types', 'floor0', 'type(print(found))', /`print` inside of `type\( \)`/, /goes around all of it/],
  ['65-types', 'floor1', 'hook = one\nmonday = two\ntuesday = three\nprint("HOOK " + hook)\nprint(monday + tuesday + tonight)', /numbers only in digits, like `1`/, /Digits need no quotes/],
  ['65-types', 'floor1', 'hook = "1"\nmonday = 2\ntuesday = 3\nprint("HOOK " + hook)\nprint(monday, tuesday, tonight)', /A `,` only puts them side by side/, /a `\+` goes between them/],
  ['65-types', 'floor1', 'hook = "HOOK 1"\nmonday = 2\ntuesday = 3\nprint("HOOK " + hook)\nprint(monday + tuesday + tonight)', /`HOOK` stands on line 4, and once more on line 1/, /One of the two is enough/],
  ['65-types', 'floor2', 'coins = 0\nfor thing in pockets:\n    if thing == int:\n        coins += thing\nprint(coins)', /never its own kind/, /`type\( \)`/],
  ['65-types', 'floor2', 'coins = 0\nfor thing in pockets:\n    coins += thing\nprint(coins)', /`\+` cannot mix them/, /Ask first what kind it is/],
  ['65-types', 'beacon', 'if type(found) != type(claim):\n    print("WRONG KIND")\nelif found == claim:\n    print("YOURS")', /Both questions got a no tonight/, /`else` takes everything/],
  // the first two houses of Deepwick
  ['66-indices', 'floor0', 'def pulling(line, shift):\n    return line[shift::1]', /Line 2 goes in steps of `1`, so it leaves nobody out/, /The last number in the brackets says how far I step/],
  ['66-indices', 'floor0', 'def pulling(line, shift):\n    return line[shift:2]', /On line 2 the `2` stands behind the first `:`\. There it says where I stop/, /Behind a second `:`/],
  ['66-indices', 'floor0', 'def pulling(line, shift):\n    return line[shift:]', /No step stands in its brackets/, /how far I step/],
  ['66-indices', 'floor1', 'def places(line, name):\n    return line.index(name)', /`\.index\( \)` on line 2 stops at the first one it finds/, /write down every/],
  ['66-indices', 'floor1', 'def places(line, name):\n    out = []\n    for who in line:\n        if who == name:\n            out.append(line.index(who))\n    return out', /`\.index\( \)` on line 5 stops at the first one it finds/, /write down every/],
  ['66-indices', 'floor2', 'def after(line, bells):\n    return line[bells:] + line[:bells]', /So line 2 cuts behind the last one/, /`%` says how much is left over then/],
  ['65-types', 'floor0', 'print(found)\nprint(int(found))', /works out `int\(7\)` and gets `7`/, /`type\( \)` finds out/],
  ['65-types', 'floor2', 'coins = 0\nfor thing in pockets:\n    if thing == int:\n        coins = coins + thing\nprint(coins)', /A value is never its own kind/, /`type\( \)`/],
  ['65-types', 'beacon', 'if found == claim:\n    print("YOURS")\nelif type(found) == type(claim):\n    print("NOT YOURS")\nelse:\n    print("WRONG KIND")', /That is a yes, and out came `YOURS`/, /The question from line 3 has to come first/],
  ['66-cost', 'floor0', 'def knocks(doors, name):\n    count = 0\n    for door in doors:\n        count += 1\n        if door == name:\n            return\n    return count', /Line 6 says `return` with nothing behind it/, /`break` leaves only the loop/],
  ['66-cost', 'floor2', 'def ways(doors):\n    count = 0\n    while doors > 0:\n        count += 1\n        doors = doors // 2\n    return [doors, count]', /Line 5 changes `doors` itself in every round/, /a second name above the loop/],
  ['66-cost', 'beacon', 'def owed(doors, visits):\n    total = 0\n    for name in visits:\n        top = doors.index(name) + 1\n        bottom = len(doors) - doors.index(name)\n        total += top - bottom\n    return total', /Line 6 runs every single time\. Nobody asks first if it should/, /Put an `if` over it/],
]

it.each(CASES.map(c => [`${c[0]} ${c[1]}: ${c[2].replace(FARE, '').replaceAll('\n', ' / ')}`, c] as const))('%s', async (_, [id, step, code, say, more]) => {
  const spec = await specOf(places.get(id)!, step), met = metAt(id, step), report = python.run(code, spec.task), answer = spec.answers[0]!
  expect(report.ok).toBe(false)
  const e = explain({ task: spec.task, code, report, lang: 'python', known: spec.known, answer, clear: text => !met || !strange(text, met, code).length })
  expect(e.say).toMatch(say)
  expect(e.more ?? '').toMatch(more)
  expect(faults(e, code)).toEqual([])
  // an example shows the way with something else, never the line that is wanted here
  for (const row of (e.fix ?? '').split('\n')) if (row.trim() && !/^\w+:?$/.test(row.trim())) expect(spec.answers.flatMap(a => a.split('\n').map(r => r.trim()))).not.toContain(row.trim())
})

it('no rule has stumbled over any of these', () => { expect(stumbled).toEqual([]) })
