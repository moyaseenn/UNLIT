import type { Place } from '../../town'

export const place: Place = {
  id: '66-json',
  name: 'The Message Tubes',
  kind: 'tube post office',
  features: ['brass tubes that climb the whole front like ivy', 'a glass dome where the parcels land', "a long shelf of other people's lunch"],
  alive: 'parcels rush up the brass tubes and thump into the dome',
  gift: 'line',
  owner: { name: 'Edda', look: { build: 'small', head: 'goggles', extra: 'glasses' }, habit: "unwraps everything, including other people's lunch" },
  idea: 'Unpack a message and find things inside it',
  pays: { code: 'import json\nlook = json.loads(\'{"hat": "boat", "glow": "jade"}\')\nhat, glow = look["hat"], look["glow"]', says: 'Everything you wear, in one line of writing. Change it there.' },
  arrive: 'Is that for me? It is now. What is in it?',
  lit: 'All the tubes are breathing again. Is that a sandwich?',
  floors: [
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'who(\'{"to": "Hob", "from": "Silvan"}\')', want: 'Hob' },
          { call: 'who(\'{"from": "Silvan"}\')', want: 'NO NAME' },
          { call: 'who(\'{"from": "Marta", "to": "Perpetua"}\')', want: 'Perpetua' },
          { call: 'who(\'{"note": "to whom it may concern"}\')', want: 'NO NAME' },
          { call: 'who(\'{}\')', want: 'NO NAME' },
        ],
        frame: 'import json\n\ndef who(text):\n    label = «                »\n    return «         »("to", "NO NAME")',
        answers: [
          'import json\n\ndef who(text):\n    label = json.loads(text)\n    return label.get("to", "NO NAME")',
          'import json\n\ndef who(text):\n    label = json.loads(text)\n    if "to" in label:\n        return label["to"]\n    return "NO NAME"',
        ],
        wrong: [
          { code: 'import json\n\ndef who(text):\n    return text.get("to", "NO NAME")', slip: 'asks the writing before it is unpacked, and writing has no `get`' },
          { code: 'import json\n\ndef who(text):\n    label = json.loads(text)\n    return label["to"]', slip: 'expects a `to` on every label, so one without it stops everything' },
          { code: 'import json\n\ndef who(text):\n    return text.split(\'"\')[3]', slip: 'counts the quotes and takes whatever comes first on the label' },
          { code: 'import json\n\ndef who(text):\n    if "to" in text:\n        return json.loads(text)["to"]\n    return "NO NAME"', slip: 'finds the letters `to` anywhere, even in the middle of a note' },
        ],
      },
      ask: 'It says who it is for. Somewhere in all this ink.',
      job: '`text` is a label, written in JSON. Write `who(text)`. Unpack it and return what stands under `to`. If the label has no `to`, return `NO NAME`.',
      given: { text: 'a label, still only writing' },
      opener: {
        kind: 'carry',
        code: 'import json\ntext = \'{"cat": "Milo", "legs": 4}\'\nprint(text[0])\nbox = json.loads(text)\nprint(box["cat"])\nprint(box["legs"] + 1)',
        stops: [
          { line: 3, pick: 'value' },
          { line: 5, pick: 'value' },
          { line: 6, pick: 'value' },
        ],
      },
      tell: ['A dictionary, written out as text so it can travel. That is JSON.', '`json.loads` unpacks the writing. Now there is something to open.'],
      scrap: {
        code: 'import json\ntext = \'{"bun": 3, "tea": 0}\'\nshop = json.loads(text)\nprint(shop["bun"])\nprint(shop.get("pie", "NONE"))',
        notes: [
          'Do not hunt through the letters. Unpack it first and hang that up under a name.',
          'What comes out is an ordinary dictionary. You know those. `get` has a second place for when there is nothing.',
          'label = json.loads(___)\nreturn label.get(___, ___)',
        ],
      },
      deep: 'JSON is a way to write a dictionary or a list down as plain letters, so that it can travel. When it lands here it is still only letters. `json.loads` reads them and builds the real thing again. After that line you can use square brackets and `get`, as you do with any dictionary.',
      done: 'It is for Hob. I only opened it a little.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'lunch(\'[{"to": "Hob", "box": {"food": true}}, {"to": "Silvan", "box": {"food": false}}]\')', want: ['Hob'] },
          { call: 'lunch(\'[{"to": "Hob", "box": {"food": false}}, {"to": "Ana", "box": {"food": true}}, {"to": "Tam", "box": {"food": true}}]\')', want: ['Ana', 'Tam'] },
          { call: "lunch('[]')", want: [] },
          { call: 'lunch(\'[{"to": "Marta", "box": {"food": false}}]\')', want: [] },
          { call: 'lunch(\'[{"to": "Silvan", "box": {"food": true}}, {"box": {"food": true}, "to": "Silvan"}]\')', want: ['Silvan', 'Silvan'] },
        ],
        answers: [
          'import json\n\ndef lunch(text):\n    out = []\n    for p in json.loads(text):\n        if p["box"]["food"]:\n            out.append(p["to"])\n    return out',
          'import json\n\ndef lunch(text):\n    return [p["to"] for p in json.loads(text) if p["box"]["food"]]',
        ],
        wrong: [
          { code: 'import json\n\ndef lunch(text):\n    return [p["to"] for p in json.loads(text) if p["box"]["food"] == "true"]', slip: 'looks for the word true, but unpacking made it a real `True`' },
          { code: 'import json\n\ndef lunch(text):\n    return [p["to"] for p in json.loads(text) if p["food"]]', slip: 'looks for `food` on the outside, but it is written in the box' },
          { code: 'import json\n\ndef lunch(text):\n    return [p["to"] for p in json.loads(text) if p["box"]]', slip: 'asks whether there is a box, and there always is' },
          { code: 'import json\n\ndef lunch(text):\n    return [p for p in json.loads(text) if p["box"]["food"]]', slip: 'takes the whole parcel, not the name on it' },
        ],
        list: true,
      },
      ask: 'Which of these are lunch? I ask for no reason.',
      job: '`text` is a JSON list of parcels. Each has a `to` and a `box`. In the box, `food` is `true` or `false`. Write `lunch(text)`. It returns the `to` of every parcel with food, in order.',
      given: { text: 'a list of parcels, as text' },
      opener: {
        kind: 'toy',
        code: 'import json\ntext = \'[{"dog": "Rex", "bag": {"balls": {{2|0..6}}, "wet": {{true|true,false}}}}]\'\nfor pet in json.loads(text):\n    bag = pet["bag"]\n    if bag["wet"]:\n        print("WET DOG")\n    else:\n        print(pet["dog"], bag["balls"] * 2)',
        goal: 'Rex 10',
        ask: 'Make it say Rex 10.',
      },
      tell: ['The dials are in the writing this time. I unpack what you turn.', '`true` on paper comes out as `True`. One lid at a time.'],
      scrap: {
        code: 'import json\ntext = \'[{"cat": "Milo", "bed": {"soft": true}}]\'\ncats = json.loads(text)\nprint(cats[0]["bed"])\nfor cat in cats:\n    if cat["bed"]["soft"]:\n        print(cat["cat"], "sleeps")',
        notes: [
          'A list, with parcels in it, with a box in every parcel. Open them in that order.',
          'One pair of square brackets opens one lid. Two lids, two pairs, from the outside in.',
          'for p in json.loads(___):\n    if p[___][___]:\n        out.append(p[___])',
        ],
      },
      deep: 'Square brackets in the writing become a list. Curly ones become a dictionary. `true` and `false` become `True` and `False`, ready to go into an `if`. To reach something deep inside, open one lid at a time from the left. `cat["bed"]` gives me the bed, and `["soft"]` after it asks the bed.',
      done: "Hob's. Still warm. I was only asking.",
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'unwrap(\'{"say": "BOX", "inside": {"say": "TIN", "inside": null}}\')', want: ['BOX', 'TIN'] },
          { call: 'unwrap(\'{"say": "SACK", "inside": null}\')', want: ['SACK'] },
          { call: 'unwrap(\'{"say": "CRATE", "inside": {"say": "BOX", "inside": {"say": "TIN", "inside": {"say": "OLIVE", "inside": null}}}}\')', want: ['CRATE', 'BOX', 'TIN', 'OLIVE'] },
          { call: 'unwrap(\'{"say": "BAG", "inside": {"say": "BAG", "inside": {"say": "BAG", "inside": null}}}\')', want: ['BAG', 'BAG', 'BAG'] },
          { call: 'unwrap(\'{"inside": {"inside": null, "say":"KEY"}, "say":"HAT"}\')', want: ['HAT', 'KEY'] },
        ],
        answers: [
          'import json\n\ndef unwrap(text):\n    parcel = json.loads(text)\n    out = []\n    while parcel is not None:\n        out.append(parcel["say"])\n        parcel = parcel["inside"]\n    return out',
          'import json\n\ndef unwrap(text):\n    parcel = json.loads(text)\n    out = [parcel["say"]]\n    while parcel["inside"] is not None:\n        parcel = parcel["inside"]\n        out.append(parcel["say"])\n    return out',
        ],
        wrong: [
          { code: 'import json\n\ndef unwrap(text):\n    parcel = json.loads(text)\n    out = []\n    while parcel["inside"] is not None:\n        out.append(parcel["say"])\n        parcel = parcel["inside"]\n    return out', slip: 'stops one lid early, so the last one is never read' },
          { code: 'import json\n\ndef unwrap(text):\n    parcel = json.loads(text)\n    out = []\n    while parcel != "null":\n        out.append(parcel["say"])\n        parcel = parcel["inside"]\n    return out', slip: 'waits for the word null, but what comes out is `None`' },
          { code: 'import json\n\ndef unwrap(text):\n    parcel = json.loads(text)\n    return [parcel["say"], parcel["inside"]["say"]]', slip: 'opens two lids every time, and a sack has only one' },
          { code: 'import json\n\ndef unwrap(text):\n    parcel = json.loads(text)\n    out = [parcel["say"]]\n    if parcel["inside"] is not None:\n        out.append(parcel["inside"]["say"])\n    return out', slip: 'looks inside once and then gives up' },
        ],
        list: true,
      },
      ask: 'It rattles. And then the rattle rattles. May I?',
      job: 'Each parcel has a `say` and an `inside`. `inside` is another parcel, or `null` when there is nothing more. Write `unwrap(text)`. It returns a list of every `say`, from the outside in.',
      given: { text: 'one parcel, as text' },
      opener: {
        kind: 'leap',
        code: 'import json\ntext = \'{"size": 9, "in": {"size": 4, "in": null}}\'\ndoll = json.loads(text)\ndoll = doll["in"]\nprint(doll["size"])\nprint(doll["in"])\nprint(doll["in"] is None)',
        planks: ['4\nnull\nFalse', '4\nNone\nTrue', '9\nNone\nTrue'],
        right: 1,
        why: 'I opened one doll. In the small one is nothing: `None`.',
      },
      tell: ['A doll in a doll. On paper, inside the last one is `null`.', '`null` comes out as `None`. `is None` asks if nothing is there.'],
      scrap: {
        code: 'import json\ntext = \'{"step": 1, "down": {"step": 2, "down": null}}\'\nhere = json.loads(text)\nprint(here is not None)\nprint(here["step"])\nhere = here["down"]\nprint(here is not None)\nprint(here["step"])\nhere = here["down"]\nprint(here is not None)',
        notes: [
          'You cannot know how many lids there are. That is what `while` is for.',
          'Ask, read, move `here` one down. Ask, read, move. I wrote it all twice, with a pencil this short.',
          'while ___ is not None:\n    out.append(___[___])\n    ___ = ___[___]',
        ],
      },
      deep: 'A parcel in a parcel is a dictionary in a dictionary. Open one, and what you hold can be opened the same way. `null` comes out as `None`, which is not 0, not empty text and not the word null. `x is not None` is True as long as there is still something in there.',
      done: 'A crate, a box, a tin, and one olive. Respect.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      checks: [
        { call: 'to_pay(\'{"from": "N", "lines": [{"for": "oil", "coins": 4}, {"for": "wicks", "coins": 3}]}\')', want: 7 },
        { call: 'to_pay(\'{"from": "N", "lines": [{"for": "oil", "coins": 4}, {"for": "matches", "coins": null}, {"for": "your company", "coins": 0}]}\')', want: 6 },
        { call: 'to_pay(\'{"from": "N", "lines": [{"for": "string"}, {"for": "glass", "coins": 5}]}\')', want: 7 },
        { call: 'to_pay(\'{"from": "N", "lines": []}\')', want: 0 },
        { call: 'to_pay(\'{"from": "N", "lines": [{"for": "tea", "coins": 0}]}\')', want: 0 },
        { call: 'to_pay(\'{"from": "N", "lines": [{"for": "soap", "coins": null}, {"for": "cloth"}, {"for": "oil", "coins": 1}]}\')', want: 5 },
      ],
      answers: [
        'import json\n\ndef to_pay(text):\n    total = 0\n    for line in json.loads(text)["lines"]:\n        coins = line.get("coins")\n        if coins is None:\n            coins = 2\n        total += coins\n    return total',
        'import json\n\ndef to_pay(text):\n    total = 0\n    for line in json.loads(text)["lines"]:\n        if "coins" not in line or line["coins"] is None:\n            total += 2\n        else:\n            total += line["coins"]\n    return total',
      ],
      wrong: [
        { code: 'import json\n\ndef to_pay(text):\n    total = 0\n    for line in json.loads(text)["lines"]:\n        total += line.get("coins", 2)\n    return total', slip: 'is ready for a missing price, but `null` is there, and comes out `None`' },
        { code: 'import json\n\ndef to_pay(text):\n    total = 0\n    for line in json.loads(text)["lines"]:\n        coins = line.get("coins")\n        if not coins:\n            coins = 2\n        total += coins\n    return total', slip: 'charges 2 for a gift, because 0 also counts as not' },
        { code: 'import json\n\ndef to_pay(text):\n    total = 0\n    for line in json.loads(text)["lines"]:\n        if line["coins"] is None:\n            total += 2\n        else:\n            total += line["coins"]\n    return total', slip: 'is ready for `null`, but some lines have no `coins` at all' },
      ],
    },
    ask: 'This one says Edda. I have never opened it.',
    job: '`text` is a bill in JSON. Under `lines` is a list, each line with its `coins`. Write `to_pay(text)`. It returns the total. When `coins` is `null` or missing, add 2 coins. A 0 stays 0.',
    given: { text: 'the whole bill, as text' },
    done: 'Oil. Matches. And for my company, nothing. Oh.',
  },
  returns: [
    {
      who: 'A vote counter',
      task: {
        mode: 'function',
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
      given: { text: 'all the votes, as text' },
      done: 'Blue it is. The shy one can hold the ladder.',
    },
    {
      who: 'A trip leader',
      task: {
        mode: 'function',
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
      ask: 'Thirty children, one bus. I hope somebody is driving it.',
      job: '`text` is a trip in JSON. It has a `bus`, the bus has a `driver`, and the driver has a `name`. Write `at_the_wheel(text)`. It returns that name. When `driver` is `null`, it returns `NOBODY`.',
      given: { text: 'the plan for the trip, as text' },
      done: 'If Rosa drives, they will sing all the way there.',
    },
    {
      who: 'An uncle with a radio',
      task: {
        mode: 'function',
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
      done: 'He turned up the sound. He thinks I am deaf.',
    },
  ],
}
