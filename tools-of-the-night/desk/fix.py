R='/Users/yaseenmo/Developer/unlit/src/content/town/places/'
def go(name, subs):
    s=open(R+name).read()
    for a,b in subs:
        assert s.count(a)==1,(name,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+name,'w').write(s)
def block(s,start,end):
    i=s.index(start); j=s.index(end,i); return s[i:j+len(end)]

f=open(R+'66-functional.ts').read()
cook_old=block(f,"    {\n      who: \"A ship's cook\"","\n    },\n")
coup_old=block(f,"    {\n      who: 'A man with coupons'","\n    },\n")
cook_new=r'''    {
      who: "A ship's cook",
      task: {
        mode: 'function',
        starter: 'def cook(orders, machines):\n    pass',
        checks: [
          { setup: 'def chop(n):\n    return n * 4\ndef mash(n):\n    return n - 1\nkitchen = {"chop": chop, "mash": mash}', call: 'cook([["chop", 2], ["mash", 5]], kitchen)', want: [8, 4] },
          { setup: 'def boil(n):\n    return n + 10\ndef slice(n):\n    return n * 6\nharbour = {"boil": boil, "slice": slice}', call: 'cook([["slice", 1], ["boil", 4], ["slice", 0]], harbour)', want: [6, 14, 0] },
          { setup: 'def mash(n):\n    return n - 1\nkitchen = {"mash": mash}', call: 'cook([], kitchen)', want: [] },
          { setup: 'def mash(n):\n    return n - 1\nkitchen = {"mash": mash}', call: 'cook([["mash", 1], ["mash", 9]], kitchen)', want: [0, 8] },
          { setup: 'def chop(n):\n    return n * 4\ndef peel(n):\n    return n\nkitchen = {"onions": peel, "carrots": chop}', call: 'cook([["carrots", 3], ["onions", 5]], kitchen)', want: [12, 5] },
        ],
        answers: [
          'def cook(orders, machines):\n    out = []\n    for name, amount in orders:\n        machine = machines[name]\n        out.append(machine(amount))\n    return out',
          'def cook(orders, machines):\n    return [machines[name](amount) for name, amount in orders]',
        ],
        wrong: [
          { code: 'def cook(orders, machines):\n    return [machines[name] for name, amount in orders]', slip: 'finds the right machine and never puts anything in' },
          { code: 'def cook(orders, machines):\n    out = []\n    for name, amount in orders:\n        if name == "chop":\n            out.append(chop(amount))\n        else:\n            out.append(mash(amount))\n    return out', slip: 'knows two machines by heart, and another ship has others' },
          { code: 'def cook(orders, machines):\n    return [machines[amount](name) for name, amount in orders]', slip: 'takes the amount for the name of a machine' },
        ],
        list: true,
      },
      ask: 'I shout CHOP and every machine in the kitchen starts. Every one.',
      job: '`machines` is a dictionary: a name, and the function that goes with it. An order is a name and an amount. Write `cook(orders, machines)`. Put each amount into the machine it names. Return a list of what comes out.',
      given: { orders: 'a name and an amount, each time', machines: 'names, each with a function' },
      done: 'CHOP TWO! Eight pieces, and the masher never blinked.',
    },
'''
coup_new=r'''    {
      who: 'A man with coupons',
      task: {
        mode: 'function',
        starter: 'def cheapest(price, a, b):\n    pass',
        checks: [
          { setup: 'def half(p):\n    return p // 2\ndef ten_off(p):\n    return p - 10', call: 'cheapest(100, half, ten_off)', want: 40 },
          { setup: 'def half(p):\n    return p // 2\ndef ten_off(p):\n    return p - 10', call: 'cheapest(60, ten_off, half)', want: 20 },
          { setup: 'def ten_off(p):\n    return p - 10\ndef never_over_50(p):\n    return min(p, 50)', call: 'cheapest(55, ten_off, never_over_50)', want: 40 },
          { setup: 'def ten_off(p):\n    return p - 10\ndef two_off(p):\n    return p - 2', call: 'cheapest(30, ten_off, two_off)', want: 18 },
          { setup: 'def half(p):\n    return p // 2', call: 'cheapest(9, half, half)', want: 2 },
          { setup: 'def half(p):\n    return p // 2\ndef never_over_50(p):\n    return min(p, 50)', call: 'cheapest(80, never_over_50, half)', want: 25 },
        ],
        answers: [
          'def cheapest(price, a, b):\n    one = b(a(price))\n    two = a(b(price))\n    return min(one, two)',
          'def cheapest(price, a, b):\n    one = b(a(price))\n    two = a(b(price))\n    if one < two:\n        return one\n    return two',
        ],
        wrong: [
          { code: 'def cheapest(price, a, b):\n    return b(a(price))', slip: 'only goes one way round, and some nights the other is cheaper' },
          { code: 'def cheapest(price, a, b):\n    return min(a(price), b(price))', slip: 'uses one coupon or the other, never both' },
          { code: 'def cheapest(price, a, b):\n    price = b(a(price))\n    other = a(b(price))\n    return min(price, other)', slip: 'starts the second way from a price that is already cut' },
        ],
      },
      ask: 'It matters which one goes first. The clerk will not say how.',
      job: 'Coupons `a` and `b` are functions: a price goes in, a new price comes out. Write `cheapest(price, a, b)`. From `price`, use `a` and then `b`. From `price` again, `b` and then `a`. Return the smaller result.',
      given: { price: 'what it costs before the coupons', a: 'one coupon, a function', b: 'the other coupon, a function' },
      done: 'Forty. The line behind me has gone home, but forty.',
    },
'''
go('66-functional.ts',[
 (cook_old,cook_new),(coup_old,coup_new),
 ("job: '`sacks` is what each full sack weighs. The cloth alone weighs 2. Write `sand(sacks)`. It returns a list of the sand in each sack, in order. Leave out sacks with no sand.'",
  "job: '`sacks` is what each sack weighs. An empty sack weighs 2. Write `sand(sacks)`. It returns a list of how much sand is in each one, in order. Leave out the empty sacks.'"),
 ("given: { sacks: 'what each sack weighs, cloth and all' }","given: { sacks: 'what the scale says for each sack' }"),
 ("What stands at the front is what I put in the new list. The old list stays as it was. Leave the `if` out and everybody comes along.",
  "What stands at the front goes into the new list. It can be a sum, a word, even a question. Leave the `if` out and everybody comes along."),
 ("planks: ['HO!\\nHO!', 'loud HO\\ntwice HO', 'HO!\\nHOHO']","planks: ['HO!\\nHO!', 'HO!\\nHO!HO!', 'HO!\\nHOHO']"),
 ("code: 'def long_word(w):\\n    return len(w) > 3\\n\\ndef count(words, test):\\n    total = 0\\n    for w in words:\\n        if test(w):\\n            total += 1\\n    return total\\n\\nprint(count([\"sea\", \"lamp\", \"rope\"], long_word))'",
  "code: 'def is_long(word):\\n    return len(word) > 3\\ndef count(words, test):\\n    total = 0\\n    for word in words:\\n        if test(word):\\n            total += 1\\n    return total\\nprint(count([\"sea\", \"lamp\", \"rope\"], is_long))\\ndrawer = {\"long\": is_long}\\nprint(drawer[\"long\"](\"lamp\"))'"),
 ("`long_word` alone is the tool lying on the bench. `long_word(\"lamp\")` is the tool at work, and an answer comes out. When you hand a function over, it gets a second tag, like any other value. In there I use it by that tag. What it was called at home does not matter to me.",
  "`is_long` alone is the tool lying on the bench. `is_long(\"lamp\")` is the tool at work, and an answer comes out. Hand it over and it gets a second tag, like any other value. I use it by that tag. It can lie in a dictionary too. `drawer[\"long\"]` takes it out, and the parentheses after that use it."),
 ("code: 'def half(n):\\n    return n // 2\\ndef add_4(n):\\n    return n + 4\\nprint({{half|half,add_4}}({{half|half,add_4}}({{10|6..16}})))'",
  "code: 'def half(n):\\n    return n // 2\\ndef add_4(n):\\n    return n + 4\\ndef double(n):\\n    return n * 2\\nprint({{half|half,add_4,double}}({{add_4|half,add_4,double}}(10)))'"),
 ("Put each sack through `first`, and what comes out through `second`. Return the new weights.","Put each sack through `first`. Put the result through `second`. Return a list of the new weights."),
 ("It returns what stays in all of them, in order. With no sieves, everything stays.","It returns the sizes that every sieve lets stay, in order. With no sieves, everything stays."),
 ("job: '`temps` is how warm each day was. Write `suns(temps)`. It returns a list with one entry for every day: `True` if it was 20 or more, `False` if not.'",
  "job: '`temps` is how warm each day was. A day of 20 or more gets a sun. Write `suns(temps)`. It returns a list with `True` or `False` for every day, in order: sun or no sun.'"),
])

j=open(R+'66-json.ts').read()
ret_old=j[j.index("  returns: ["):]
ret_new=r'''  returns: [
    {
      who: 'A vote counter',
      task: {
        mode: 'function',
        starter: 'import json\n\ndef tally(text):\n    pass',
        checks: [
          { call: 'tally(\'{"Ana": true, "Ben": false, "Cy": null, "Dee": true}\')', want: [2, 1, 1] },
          { call: 'tally(\'{"a true friend": false, "Ben": null}\')', want: [0, 1, 1] },
          { call: 'tally(\'{}\')', want: [0, 0, 0] },
          { call: 'tally(\'{"Eli":null,"Fay":null}\')', want: [0, 0, 2] },
          { call: 'tally(\'{"Gus":true, "null and void": false,  "Ida" : false, "Jo": true, "Kit": false}\')', want: [2, 3, 0] },
        ],
        answers: [
          'import json\n\ndef tally(text):\n    votes = json.loads(text)\n    yes = 0\n    no = 0\n    silent = 0\n    for name in votes:\n        if votes[name] is None:\n            silent += 1\n        elif votes[name]:\n            yes += 1\n        else:\n            no += 1\n    return [yes, no, silent]',
          'import json\n\ndef tally(text):\n    votes = list(json.loads(text).values())\n    return [votes.count(True), votes.count(False), votes.count(None)]',
        ],
        wrong: [
          { code: 'import json\n\ndef tally(text):\n    return [text.count("true"), text.count("false"), text.count("null")]', slip: 'counts words in the writing, and one of the names has `true` in it' },
          { code: 'import json\n\ndef tally(text):\n    votes = json.loads(text)\n    yes = 0\n    no = 0\n    silent = 0\n    for name in votes:\n        if votes[name]:\n            yes += 1\n        elif not votes[name]:\n            no += 1\n        else:\n            silent += 1\n    return [yes, no, silent]', slip: 'takes no answer for a no, because `not None` is also True' },
          { code: 'import json\n\ndef tally(text):\n    yes = 0\n    no = 0\n    silent = 0\n    for vote in json.loads(text):\n        if vote is None:\n            silent += 1\n        elif vote:\n            yes += 1\n        else:\n            no += 1\n    return [yes, no, silent]', slip: 'looks at the names and never at what they said' },
        ],
        list: true,
      },
      ask: 'Should the bridge be blue? Some of them only looked at me.',
      job: '`text` is a dictionary in JSON, with a vote under each name. `true` is yes, `false` is no, `null` is no answer. Write `tally(text)`. It returns a list of three counts: yes, no, no answer.',
      given: { text: 'all the votes, still only writing' },
      done: 'Blue it is. The shy one can hold the ladder.',
    },
    {
      who: 'A trip leader',
      task: {
        mode: 'function',
        starter: 'import json\n\ndef at_the_wheel(text):\n    pass',
        checks: [
          { call: 'at_the_wheel(\'{"bus": {"driver": {"name": "Rosa"}}}\')', want: 'Rosa' },
          { call: 'at_the_wheel(\'{"bus": {"driver": null}}\')', want: 'NOBODY' },
          { call: 'at_the_wheel(\'{"day": null, "bus": {"seats": 40, "driver": {"name": "Li", "age": 50}}}\')', want: 'Li' },
          { call: 'at_the_wheel(\'{"name": "Sea trip", "bus": {"driver": null, "seats": 30}}\')', want: 'NOBODY' },
          { call: 'at_the_wheel(\'{"bus": {"driver": {"hat": null, "name": "Tejal"}, "seats": 12}}\')', want: 'Tejal' },
        ],
        answers: [
          'import json\n\ndef at_the_wheel(text):\n    trip = json.loads(text)\n    driver = trip["bus"]["driver"]\n    if driver is None:\n        return "NOBODY"\n    return driver["name"]',
        ],
        wrong: [
          { code: 'import json\n\ndef at_the_wheel(text):\n    trip = json.loads(text)\n    name = trip["bus"]["driver"]["name"]\n    if name is None:\n        return "NOBODY"\n    return name', slip: 'asks nobody for a name, before looking if somebody is there' },
          { code: 'import json\n\ndef at_the_wheel(text):\n    if "null" in text:\n        return "NOBODY"\n    return json.loads(text)["bus"]["driver"]["name"]', slip: 'sees `null` anywhere and thinks it is about the driver' },
          { code: 'import json\n\ndef at_the_wheel(text):\n    trip = json.loads(text)\n    if trip["driver"] is None:\n        return "NOBODY"\n    return trip["driver"]["name"]', slip: 'looks for the driver outside the bus' },
        ],
      },
      ask: 'Forty children, one bus. I hope somebody is driving it.',
      job: '`text` is a trip in JSON. It has a `bus`, the bus has a `driver`, and the driver has a `name`. Write `at_the_wheel(text)`. It returns that name. When `driver` is `null`, it returns `NOBODY`.',
      given: { text: 'the plan for the trip' },
      done: 'If Rosa drives, they will sing all the way there.',
    },
    {
      who: 'An uncle with a radio',
      task: {
        mode: 'function',
        starter: 'import json\n\ndef changed(before, after):\n    pass',
        checks: [
          { call: 'changed(\'{"sound": 5, "bass": true}\', \'{"sound": 9, "bass": true}\')', want: ['sound'] },
          { call: 'changed(\'{"sound": 3, "voice": "low"}\', \'{"voice": "high", "sound": 4}\')', want: ['voice', 'sound'] },
          { call: 'changed(\'{"bass": 0, "tune": null}\', \'{"tune": null, "bass": 0}\')', want: [] },
          { call: 'changed(\'{"tune": null, "bass": 2}\', \'{"tune": "jazz", "bass": 2}\')', want: ['tune'] },
          { call: 'changed(\'{"clock": true, "sound": 3}\', \'{"clock": false, "sound": 0}\')', want: ['clock', 'sound'] },
          { call: 'changed(\'{}\', \'{}\')', want: [] },
        ],
        answers: [
          'import json\n\ndef changed(before, after):\n    old = json.loads(before)\n    new = json.loads(after)\n    out = []\n    for name in new:\n        if new[name] != old[name]:\n            out.append(name)\n    return out',
          'import json\n\ndef changed(before, after):\n    old = json.loads(before)\n    new = json.loads(after)\n    return [name for name in new if new[name] != old[name]]',
        ],
        wrong: [
          { code: 'import json\n\ndef changed(before, after):\n    old = json.loads(before)\n    new = json.loads(after)\n    return [name for name in old if new[name] != old[name]]', slip: 'walks through the old settings, so the names come in the old order' },
          { code: 'import json\n\ndef changed(before, after):\n    old = json.loads(before)\n    new = json.loads(after)\n    return [new[name] for name in new if new[name] != old[name]]', slip: 'hands back the new values, not the names' },
          { code: 'import json\n\ndef changed(before, after):\n    old = json.loads(before)\n    new = json.loads(after)\n    return [name for name in new if new[name] and new[name] != old[name]]', slip: 'misses whatever was switched off, because `False` and 0 say no' },
        ],
        list: true,
      },
      ask: 'My nephew fixed it. Now I need to know what he touched.',
      job: '`before` and `after` are settings in JSON. Both have the same names, maybe in another order. Write `changed(before, after)`. It returns a list of the names whose value is different now, in the order of `after`.',
      given: { before: 'the settings as they were', after: 'the settings as they are now' },
      done: 'He turned the sound up. So he thinks I am deaf.',
    },
  ],
}
'''
go('66-json.ts',[
 (ret_old,ret_new),
 ("tell: ['It looks like a dictionary. To me it is one long word.', ","tell: ['A dictionary, written out as text so it can travel. That is JSON.', "),
 ("done: 'Hob. That explains the smell of wet rope.'","done: 'It is for Hob. I only opened it a little.'"),
 ("{ call: 'lunch(\\'[{\"to\": \"Hob\", \"box\": {\"food\": true}}, {\"to\": \"Hob\", \"box\": {\"food\": true}}]\\')', want: ['Hob', 'Hob'] }",
  "{ call: 'lunch(\\'[{\"to\": \"Silvan\", \"box\": {\"food\": true}}, {\"box\": {\"food\": true}, \"to\": \"Silvan\"}]\\')', want: ['Silvan', 'Silvan'] }"),
 ("Each has a `to`, and a `box` that says if it is `food`. Write","Each has a `to` and a `box`. In the box, `food` is `true` or `false`. Write"),
 ("code: 'import json\\nbox = json.loads(\\'{\"cat\": null, \"mice\": 0}\\')\\nprint(box[\"cat\"])\\nprint(box[\"cat\"] is None)\\nprint(box[\"mice\"] is not None)'",
  "code: 'import json\\ntext = \\'{\"door\": \"RED\", \"behind\": {\"door\": \"BLUE\", \"behind\": null}}\\'\\nroom = json.loads(text)\\nroom = room[\"behind\"]\\nprint(room[\"door\"])\\nprint(room[\"behind\"])\\nprint(room[\"behind\"] is None)'"),
 ("planks: ['null\\nFalse\\nTrue', 'None\\nTrue\\nTrue', '0\\nTrue\\nFalse']","planks: ['BLUE\\nnull\\nFalse', 'BLUE\\nNone\\nTrue', 'RED\\nNone\\nTrue']"),
 ("why: '`null` comes out as `None`: nothing there. A 0 is something.'","why: 'I went one door further. Behind the blue one is nothing: `None`.'"),
 ("tell: ['On paper it says `null`. Watch what comes out.', '`is None` asks if there is nothing. 0 is not nothing.']",
  "tell: ['A room behind a room. On paper, the last one says `null`.', '`null` comes out as `None`. `is None` asks if nothing is there.']"),
 ("here = json.loads(text)\\nprint(here[\"step\"])\\nhere = here[\"down\"]\\nprint(here[\"step\"])\\nhere = here[\"down\"]\\nprint(here is None)'",
  "here = json.loads(text)\\nprint(here is not None)\\nprint(here[\"step\"])\\nhere = here[\"down\"]\\nprint(here is not None)\\nprint(here[\"step\"])\\nhere = here[\"down\"]\\nprint(here is not None)'"),
 ("'I move the tag `here` one step down, and the same line works again. Why did I write it twice?'","'Ask, read, move `here` one down. Ask, read, move. I wrote it all twice, with a pencil this short.'"),
 ("which is not 0, not empty text and not the word null. `x is None` asks for it. `x is not None` is True as long as there is still something.",
  "which is not 0, not empty text and not the word null. `x is not None` is True as long as there is still something in there."),
 ("want: ['BAG', 'BAG', 'BAG'] },\n","want: ['BAG', 'BAG', 'BAG'] },\n          { call: 'unwrap(\\'{\"inside\": {\"inside\": null, \"say\":\"KEY\"}, \"say\":\"HAT\"}\\')', want: ['HAT', 'KEY'] },\n"),
 ("It returns the total. When `coins` is `null` or missing, count 2. A 0 stays 0.","It returns all the coins together. When `coins` is `null` or missing, add 2 for that line. A 0 stays 0."),
])
