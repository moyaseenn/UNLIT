import type { Place } from '../../town'

export const place: Place = {
  id: '66-network',
  name: 'The Tram Depot',
  kind: 'tram depot',
  features: ['rails that run straight up the front and in at the windows', 'a long board of stops and prices with every number gone', 'two trams asleep nose to nose behind a gate'],
  alive: 'the numbers roll over on the board and a tram slides out with its bell going',
  gift: 'tram',
  owner: { name: 'Nadira', look: { build: 'broad', head: 'cap', extra: 'bag' }, habit: 'gives directions by tram, even to the next room' },
  idea: 'Put a price on every way there',
  pays: { code: 'price = {"climb": 5, "walk": 1}\nspent = height * price["climb"] + steps * price["walk"]\nsize = 1.8 - spent / 500', says: 'Climbing costs five, walking costs one. Spend a lot and you shrink.' },
  arrive: 'The door? Take the 2 to the mat, change there.',
  lit: 'Two bowls. He carried two bowls home on the tram.',
  floors: [
    {
      task: {
        mode: 'function',
        checks: [
          { setup: 'lines = {"Depot": {"Kiln": 3, "Well": 4},\n    "Kiln": {"Canteen": 2, "Well": 0},\n    "Canteen": {"Depot": 6}, "Well": {}}', call: 'fare(lines, ["Depot", "Kiln", "Canteen"])', want: 5 },
          { setup: 'lines = {"Depot": {"Kiln": 3, "Well": 4},\n    "Kiln": {"Canteen": 2, "Well": 0},\n    "Canteen": {"Depot": 6}, "Well": {}}', call: 'fare(lines, ["Canteen", "Depot", "Kiln", "Well"])', want: 9 },
          { setup: 'lines = {"Depot": {"Kiln": 3, "Well": 4},\n    "Kiln": {"Canteen": 2, "Well": 0},\n    "Canteen": {"Depot": 6}, "Well": {}}', call: 'fare(lines, ["Kiln", "Depot"])', want: null },
          { setup: 'lines = {"Depot": {"Kiln": 3, "Well": 4},\n    "Kiln": {"Canteen": 2, "Well": 0},\n    "Canteen": {"Depot": 6}, "Well": {}}', call: 'fare(lines, ["Depot", "Well", "Kiln"])', want: null },
          { setup: 'lines = {"Depot": {"Kiln": 3, "Well": 4},\n    "Kiln": {"Canteen": 2, "Well": 0},\n    "Canteen": {"Depot": 6}, "Well": {}}', call: 'fare(lines, ["Well"])', want: 0 },
          { setup: 'lines = {"Baths": {"Vault": 7}, "Vault": {"Baths": 1}}', call: 'fare(lines, ["Baths", "Vault", "Baths", "Vault"])', want: 15 },
        ],
        answers: [
          'def fare(lines, route):\n    total = 0\n    for i in range(len(route) - 1):\n        a = route[i]\n        b = route[i + 1]\n        if b not in lines[a]:\n            return None\n        total += lines[a][b]\n    return total',
          'def fare(lines, route):\n    here = route[0]\n    total = 0\n    for stop in route[1:]:\n        price = lines[here].get(stop)\n        if price is None:\n            return None\n        total += price\n        here = stop\n    return total',
        ],
        wrong: [
          { code: 'def fare(lines, route):\n    total = 0\n    for i in range(len(route) - 1):\n        total += lines[route[i]].get(route[i + 1], 0)\n    return total', slip: 'rides for nothing where there is no line at all' },
          { code: 'def fare(lines, route):\n    total = 0\n    for i in range(len(route) - 1):\n        price = lines[route[i]].get(route[i + 1])\n        if not price:\n            return None\n        total += price\n    return total', slip: 'thinks a free ride is no ride' },
          { code: 'def fare(lines, route):\n    total = 0\n    for stop in route[1:]:\n        price = lines[route[0]].get(stop)\n        if price is None:\n            return None\n        total += price\n    return total', slip: 'asks for every price at the first stop and never moves along' },
        ],
      },
      ask: 'He wants the Canteen by way of the Kiln. How much?',
      job: '`lines[a][b]` is what one ride from `a` to `b` costs. Write `fare(lines, route)`. It returns what the whole `route` costs, or `None` when a ride on it does not exist. One stop alone costs `0`.',
      given: { lines: 'stop, next stop, coins. `0` is free', route: 'the stops, in order' },
      opener: {
        kind: 'carry',
        code: 'boat = {"Mill": {"Port": 4, "Farm": 1}, "Farm": {"Port": 2}, "Port": {}}\nhere = "Mill"\nprint(boat[here]["Farm"])\nhere = "Farm"\nprint(boat[here]["Port"])\nprint(boat["Port"].get("Farm"))',
        stops: [
          { line: 3, pick: 'value', wrong: ['4', '2'] },
          { line: 5, pick: 'value', wrong: ['4', '1'] },
          { line: 6, pick: 'value', wrong: ['2', '0'] },
        ],
      },
      tell: ['First the place I am at. Then the place I want. Then a price.', 'Same Port, another row, another price. Nothing goes back, so `get` gives None.'],
      scrap: {
        code: 'price = {"tea": {"cup": 2, "pot": 5}, "bun": {"plain": 0}}\norder = price["tea"]["cup"] + price["bun"]["plain"]\nprint(order)\nprint(price["bun"].get("cherry"))',
        notes: [
          'You ride in pairs. This stop and the next one, then that one and the next.',
          'A plain bun costs 0. A cherry bun is not there at all. I mixed those two up for years.',
          'total = 0\nfor i in range(len(route) - 1):\n    a, b = route[___], route[___]\n    if ___ not in lines[a]:\n        return ___\n    total += lines[___][___]\nreturn total',
        ],
      },
      deep: 'Each stop has a row, and the row says where you can ride from there and for how much. Two pairs of brackets, two questions: from where, to where. A trip costs all its rides added up. When you get off, you are at a new stop, so the next price is in another row.',
      done: 'He is counting it out for me. In buttons.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'board([["Depot", "Kiln", 3], ["Kiln", "Baths", 2]])', want: { Depot: { Kiln: 3 }, Kiln: { Depot: 3, Baths: 2 }, Baths: { Kiln: 2 } } },
          { call: 'board([["Depot", "Kiln", 5], ["Depot", "Baths", 4], ["Kiln", "Depot", 3]])', want: { Depot: { Kiln: 3, Baths: 4 }, Kiln: { Depot: 3 }, Baths: { Depot: 4 } } },
          { call: 'board([["Well", "Vault", 0]])', want: { Well: { Vault: 0 }, Vault: { Well: 0 } } },
          { call: 'board([])', want: {} },
          { call: 'board([["Well", "Kiln", 1], ["Vault", "Kiln", 6], ["Well", "Vault", 2], ["Well", "Kiln", 9]])', want: { Well: { Kiln: 9, Vault: 2 }, Kiln: { Well: 9, Vault: 6 }, Vault: { Kiln: 6, Well: 2 } } },
        ],
        answers: [
          'def board(slips):\n    table = {}\n    for a, b, coins in slips:\n        if a not in table:\n            table[a] = {}\n        if b not in table:\n            table[b] = {}\n        table[a][b] = coins\n        table[b][a] = coins\n    return table',
          'def board(slips):\n    table = {}\n    for a, b, coins in slips:\n        for stop in [a, b]:\n            if stop not in table:\n                table[stop] = {}\n        table[a][b] = coins\n        table[b][a] = coins\n    return table',
        ],
        wrong: [
          { code: 'def board(slips):\n    table = {}\n    for a, b, coins in slips:\n        table[a] = {b: coins}\n        table[b] = {a: coins}\n    return table', slip: 'hangs up a new row every time, so only the last line stays' },
          { code: 'def board(slips):\n    table = {}\n    for a, b, coins in slips:\n        if a not in table:\n            table[a] = {}\n        if b not in table:\n            table[b] = {}\n        table[a][b] = coins\n    return table', slip: 'sells the ride there and not the ride back' },
          { code: 'def board(slips):\n    table = {}\n    for a, b, coins in slips:\n        table[a][b] = coins\n        table[b][a] = coins\n    return table', slip: 'puts a price in a row that is not hanging there yet' },
          { code: 'def board(slips):\n    table = {}\n    for a, b, coins in slips:\n        for stop in [a, b]:\n            if stop not in table:\n                table[stop] = {}\n        if b in table[a]:\n            coins = max(coins, table[a][b])\n        table[a][b] = coins\n        table[b][a] = coins\n    return table', slip: 'keeps the dearest price, though the newest slip says less' },
        ],
      },
      ask: 'Old prices, new prices, all with soup on. Make one board.',
      job: 'Each slip is `[a, b, coins]`, the same price both ways. For the same two stops, the newest slip counts. Write `board(slips)`. It returns a table where `table[a][b]` is the price. No slips: `{}`.',
      given: { slips: 'stop, stop, coins. Oldest first' },
      opener: {
        kind: 'leap',
        code: 'shop = {}\nshop["tea"] = {"cup": 2}\nshop["tea"] = {"pot": 5}\nprint(shop)',
        planks: ["{'tea': {'cup': 2, 'pot': 5}}", "{'tea': {'cup': 2}}", "{'tea': {'pot': 5}}"],
        right: 2,
        why: 'A new row takes the place of the old one. No more cups.',
      },
      tell: ['I hang up a row for tea. Then I hang another in its place.', 'To add to a row, go into it first. Two keys, one price.'],
      scrap: {
        code: 'shop = {"tea": {"cup": 2}}\nshop["tea"]["pot"] = 5\nif "bun" not in shop:\n    shop["bun"] = {}\nshop["bun"]["plain"] = 1\nprint(shop)',
        notes: [
          'Every slip touches two rows. Are they hanging there yet? Ask that before anything else.',
          'Hang up an empty row when there is none. After that, only ever put things in it.',
          'table = {}\nfor a, b, coins in slips:\n    if a not in table:\n        table[a] = ___\n    if ___ not in table:\n        ...\n    table[a][b] = ___\n    table[___][___] = coins\nreturn table',
        ],
      },
      deep: '`table["Kiln"]` is a whole row, everywhere you can ride from there. `table["Kiln"]["Baths"]` is one price in it. If the row is not there yet, I cannot go into it, and I stop. If it is there and you hang a new one on top, the old prices are gone. So make a row once, then only add.',
      done: 'Over the stairs with it. Take the 3.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { setup: 'lines = {"Depot": {"Vault": 9, "Kiln": 3, "Canteen": 4},\n    "Kiln": {"Vault": 5}, "Canteen": {"Vault": 2},\n    "Vault": {}}', call: 'cheapest(lines, "Depot", "Vault")', want: ['Depot', 'Canteen', 'Vault'] },
          { setup: 'lines = {"Depot": {"Vault": 5, "Kiln": 3, "Canteen": 4},\n    "Kiln": {"Vault": 5}, "Canteen": {"Vault": 2},\n    "Vault": {}}', call: 'cheapest(lines, "Depot", "Vault")', want: ['Depot', 'Vault'] },
          { setup: 'lines = {"Well": {"Kiln": 6}, "Kiln": {"Baths": 6, "Well": 1},\n    "Baths": {}}', call: 'cheapest(lines, "Well", "Baths")', want: ['Well', 'Kiln', 'Baths'] },
          { setup: 'lines = {"Depot": {"Kiln": 1}, "Kiln": {"Canteen": 1},\n    "Canteen": {"Vault": 1}, "Vault": {}}', call: 'cheapest(lines, "Depot", "Vault")', want: [] },
          { setup: 'lines = {"Depot": {"Vault": 0, "Kiln": 1}, "Kiln": {"Vault": 1},\n    "Vault": {}}', call: 'cheapest(lines, "Depot", "Vault")', want: ['Depot', 'Vault'] },
          { setup: 'lines = {"Depot": {"Vault": 1, "Kiln": 0}, "Kiln": {"Vault": 0},\n    "Vault": {}}', call: 'cheapest(lines, "Depot", "Vault")', want: ['Depot', 'Kiln', 'Vault'] },
        ],
        answers: [
          'def cheapest(lines, a, b):\n    best, way = None, []\n    if b in lines[a]:\n        best, way = lines[a][b], [a, b]\n    for mid in lines[a]:\n        if b in lines[mid]:\n            total = lines[a][mid] + lines[mid][b]\n            if best is None or total < best:\n                best, way = total, [a, mid, b]\n    return way',
          'def cheapest(lines, a, b):\n    ways = []\n    if b in lines[a]:\n        ways.append((lines[a][b], [a, b]))\n    for mid in lines[a]:\n        if b in lines[mid]:\n            ways.append((lines[a][mid] + lines[mid][b], [a, mid, b]))\n    if not ways:\n        return []\n    return min(ways)[1]',
        ],
        wrong: [
          { code: 'def cheapest(lines, a, b):\n    if b in lines[a]:\n        return [a, b]\n    for mid in lines[a]:\n        if b in lines[mid]:\n            return [a, mid, b]\n    return []', slip: 'goes straight when it can, whatever that costs' },
          { code: 'def cheapest(lines, a, b):\n    best, way = None, []\n    if b in lines[a]:\n        best, way = lines[a][b], [a, b]\n    for mid in lines[a]:\n        if b in lines[mid]:\n            total = lines[a][mid]\n            if best is None or total < best:\n                best, way = total, [a, mid, b]\n    return way', slip: 'compares only the first ride and forgets the second has a price' },
          { code: 'def cheapest(lines, a, b):\n    best, way = None, []\n    if b in lines[a]:\n        best, way = lines[a][b], [a, b]\n    for mid in lines[a]:\n        if b in lines[mid]:\n            total = lines[a][mid] + lines[mid][b]\n            if not best or total < best:\n                best, way = total, [a, mid, b]\n    return way', slip: 'takes a price of 0 for no price yet' },
        ],
      },
      ask: 'The 9 goes straight to the Vault. Always empty. Why?',
      job: 'Write `cheapest(lines, a, b)`. It returns the stops on the cheapest way from `a` to `b`, straight or with one change. No two ways cost the same. If there is no such way, return `[]`.',
      given: { lines: '`lines[a][b]` is the price of one ride', a: 'where you get on', b: 'where you want to be, never `a`' },
      opener: {
        kind: 'toy',
        code: 'home = {"School": {{6|5..7}}, "Baker": {{4|2..6}}}\nbaker = {"School": {{5|1..6}}}\nstraight = home["School"]\nbuns = home["Baker"] + baker["School"]\nprint("BUNS SAVE", straight - buns)',
        goal: 'BUNS SAVE 3',
        ask: 'Make the way past the baker save 3 minutes.',
      },
      tell: ['Straight to school, or past the baker. Every road has its minutes.', 'Two short roads can beat a long one. I add minutes, not roads.'],
      scrap: {
        code: 'bus = {"Elm": {"Oak": 2, "Ash": 5}, "Oak": {"Bay": 3}, "Ash": {}}\nfor mid in bus["Elm"]:\n    if "Bay" in bus[mid]:\n        print(mid, bus["Elm"][mid], bus[mid]["Bay"])',
        notes: [
          'I always took the straight one. Years of it. Nobody told me about the Canteen.',
          'Every stop in the row of `a` is a place to change. Does its own row go on to `b`?',
          'best, way = None, []\nif b in lines[a]:\n    best, way = lines[a][b], [a, b]\nfor mid in lines[a]:\n    if b in lines[___]:\n        total = ___ + ___\n        if best is None or total < ___:\n            ...\nreturn way',
        ],
      },
      deep: 'A price belongs to one ride. A trip costs all of its rides together. So the trip with the fewest trams is not always the cheapest. Here you try every place to change, once, and keep the best so far. With more changes there are far too many ways to try them all. That is somebody else\'s trade, further down.',
      done: 'Everybody changes at the Canteen, and comes out with soup.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      checks: [
        { setup: 'lines = {"Depot": {"Kiln": 2, "Well": 5},\n    "Kiln": {"Depot": 1, "Baths": 4, "Canteen": 3},\n    "Canteen": {"Kiln": 4, "Depot": 2, "Vault": 6},\n    "Baths": {}, "Well": {"Baths": 1}, "Vault": {}}', call: 'trace(lines, "Depot", 9)', want: ['Depot', 'Kiln', 'Canteen'] },
        { setup: 'lines = {"Depot": {"Kiln": 2, "Well": 5},\n    "Kiln": {"Depot": 1, "Baths": 4, "Canteen": 3},\n    "Canteen": {"Kiln": 4, "Depot": 2, "Vault": 6},\n    "Baths": {}, "Well": {"Baths": 1}, "Vault": {}}', call: 'trace(lines, "Depot", 11)', want: ['Depot', 'Kiln', 'Canteen', 'Vault'] },
        { setup: 'lines = {"Depot": {"Kiln": 2, "Well": 5},\n    "Kiln": {"Depot": 1, "Baths": 4, "Canteen": 3},\n    "Canteen": {"Kiln": 4, "Depot": 2, "Vault": 6},\n    "Baths": {}, "Well": {"Baths": 1}, "Vault": {}}', call: 'trace(lines, "Well", 9)', want: ['Well', 'Baths'] },
        { setup: 'lines = {"Depot": {"Kiln": 2, "Well": 5},\n    "Kiln": {"Depot": 1, "Baths": 4, "Canteen": 3},\n    "Canteen": {"Kiln": 4, "Depot": 2, "Vault": 6},\n    "Baths": {}, "Well": {"Baths": 1}, "Vault": {}}', call: 'trace(lines, "Depot", 1)', want: ['Depot'] },
        { setup: 'lines = {"Depot": {"Kiln": 0, "Well": 1}, "Kiln": {"Depot": 0},\n    "Well": {}}', call: 'trace(lines, "Depot", 0)', want: ['Depot', 'Kiln'] },
      ],
      answers: [
        'def trace(lines, start, coins):\n    stops = [start]\n    while True:\n        row = lines[stops[-1]]\n        best = None\n        for stop in row:\n            if stop not in stops and (best is None or row[stop] < row[best]):\n                best = stop\n        if best is None or row[best] > coins:\n            return stops\n        coins -= row[best]\n        stops.append(best)',
        'def trace(lines, start, coins):\n    stops = [start]\n    here = start\n    while here is not None:\n        ways = sorted([price, stop] for stop, price in lines[here].items() if stop not in stops)\n        here = None\n        if ways and ways[0][0] <= coins:\n            coins -= ways[0][0]\n            here = ways[0][1]\n            stops.append(here)\n    return stops',
      ],
      wrong: [
        { code: 'def trace(lines, start, coins):\n    stops = [start]\n    here = start\n    while lines[here]:\n        row = lines[here]\n        best = min(row, key=lambda stop: row[stop])\n        if row[best] > coins:\n            break\n        coins -= row[best]\n        here = best\n        stops.append(here)\n    return stops', slip: 'rides back to where he has been, because it is cheap' },
        { code: 'def trace(lines, start, coins):\n    stops = [start]\n    while True:\n        row = lines[stops[-1]]\n        best = None\n        for stop in row:\n            if stop not in stops and (best is None or row[stop] < row[best]):\n                best = stop\n        if best is None or row[best] >= coins:\n            return stops\n        coins -= row[best]\n        stops.append(best)', slip: 'stays put when he has exactly enough' },
        { code: 'def trace(lines, start, coins):\n    stops = [start]\n    while True:\n        row = lines[stops[-1]]\n        best = None\n        for stop in row:\n            if stop not in stops and (best is None or row[stop] < row[best]):\n                best = stop\n        if best is None or row[best] > coins:\n            return stops\n        stops.append(best)', slip: 'never takes the coins out of his pocket' },
        { code: 'def trace(lines, start, coins):\n    stops = [start]\n    while True:\n        row = lines[stops[-1]]\n        best = None\n        for stop in row:\n            if stop not in stops[-2:] and (best is None or row[stop] < row[best]):\n                best = stop\n        if best is None or row[best] > coins:\n            return stops\n        coins -= row[best]\n        stops.append(best)', slip: 'remembers only the stop before, so he can ride round in a circle' },
      ],
    },
    ask: 'My Paulo went out with nine coins. He is very careful.',
    job: 'From each stop he takes the cheapest ride to a stop he has not been to. If he cannot pay it, or there is none, he stays. `trace(lines, start, coins)` returns his stops, `start` first.',
    given: { lines: 'prices, no two alike from one stop', start: 'where he set out', coins: 'what he had in his pocket' },
    done: 'The Canteen. Tonight is dumplings. He was never lost.',
  },
  returns: [
    {
      who: 'A mushroom picker',
      task: {
        mode: 'function',
        checks: [
          { call: 'rebuild({2: 1, 4: 2}, 1, 4)', want: [1, 2, 4] },
          { call: 'rebuild({3: 2, 2: 3}, 1, 3)', want: [] },
          { call: 'rebuild({8: 5}, 1, 8)', want: [] },
          { call: 'rebuild({0: 1, 1: 9, 9: 0}, 9, 0)', want: [9, 1, 0] },
          { call: 'rebuild({6: 5, 5: 7, 7: 5}, 1, 6)', want: [] },
          { call: 'rebuild({}, 0, 0)', want: [0] },
        ],
        answers: [
          'def rebuild(before, start, end):\n    way = [end]\n    while way[-1] != start:\n        here = way[-1]\n        if here not in before or before[here] in way:\n            return []\n        way.append(before[here])\n    return way[::-1]',
          'def rebuild(before, start, end):\n    way = []\n    seen = set()\n    while end != start:\n        if end in seen or end not in before:\n            return []\n        seen.add(end)\n        way.append(end)\n        end = before[end]\n    way.append(start)\n    way.reverse()\n    return way',
        ],
        wrong: [
          { code: 'def rebuild(before, start, end):\n    way = [end]\n    while way[-1] != start:\n        here = way[-1]\n        if here not in before or before[here] in way:\n            return []\n        way.append(before[here])\n    return way', slip: 'hands her the way backwards, from the last fork home' },
          { code: 'def rebuild(before, start, end):\n    way = [end]\n    for step in range(20):\n        if way[-1] == start:\n            return way[::-1]\n        if way[-1] not in before:\n            return []\n        way.append(before[way[-1]])\n    return way[::-1]', slip: 'notices a missing note and forgets that notes can go round' },
        ],
      },
      ask: 'At every fork I wrote down where I had come from.',
      job: '`before[x]` is where she was before `x`. Write `rebuild(before, start, end)`. It returns the way from `start` to `end`, both included. If a note is missing, or the notes go round without reaching `start`, return `[]`.',
      given: { before: 'each fork, and the one before it', start: 'where she set out', end: 'where she is standing now' },
      done: 'That is all? I told everybody it was thirty forks.',
    },
    {
      who: 'A flatmate',
      task: {
        mode: 'function',
        checks: [
          { call: 'short({"Ana": {"Kit": 4}, "Kit": {"Bo": 6}, "Bo": {"Ana": 1}})', want: "Ana" },
          { call: 'short({"Ana": {"Kit": 2}, "Kit": {"Bo": 6}, "Bo": {"Ana": 1}})', want: "Kit" },
          { call: 'short({"Kit": {"Bo": 4}, "Lu": {"Ana": 3, "Bo": 3}, "Ana": {"Lu": 1}, "Bo": {}})', want: "Lu" },
          { call: 'short({"Ana": {"Bo": 5}, "Kit": {}, "Bo": {"Ana": 5, "Kit": 1}})', want: "Bo" },
          { call: 'short({"Bo": {}, "Ana": {"Bo": 2}})', want: "Ana" },
        ],
        answers: [
          'def short(owes):\n    left = {}\n    for name in owes:\n        left[name] = 0\n    for a, row in owes.items():\n        for b, coins in row.items():\n            left[a] -= coins\n            left[b] += coins\n    worst = None\n    for name in left:\n        if worst is None or left[name] < left[worst]:\n            worst = name\n    return worst',
          'def short(owes):\n    def left(name):\n        paid = sum(owes[name].values())\n        got = sum(row.get(name, 0) for row in owes.values())\n        return got - paid\n    return min(owes, key=left)',
        ],
        wrong: [
          { code: 'def short(owes):\n    return max(owes, key=lambda name: sum(owes[name].values()))', slip: 'finds who pays the most and forgets what comes back in' },
          { code: 'def short(owes):\n    worst, most = None, -1\n    for a in owes:\n        for b in owes[a]:\n            if owes[a][b] > most:\n                worst, most = a, owes[a][b]\n    return worst', slip: 'looks for the biggest single debt, though small ones add up' },
          { code: 'def short(owes):\n    left = {name: 0 for name in owes}\n    for a in owes:\n        for b in owes[a]:\n            left[a] += owes[a][b]\n            left[b] -= owes[a][b]\n    return min(left, key=lambda name: left[name])', slip: 'mixes up who pays and who is paid' },
        ],
      },
      ask: 'Everybody owes somebody. Tonight we pay. Who ends up short?',
      job: '`owes[a][b]` is how many coins `a` owes `b`. Everybody pays at once. Write `short(owes)`. It returns who loses the most: what they pay minus what they get. No two lose the same.',
      given: { owes: 'a row for everybody, sometimes empty' },
      done: 'It was the cheese again. Who eats that much cheese?',
    },
    {
      who: 'An uncle in a hat',
      task: {
        mode: 'function',
        checks: [
          { call: 'quote([["Pier", "Baths", 4], ["Baths", "Pier", 1], ["Pier", "Baths", 4]], "Pier", "Baths")', want: [4, 2] },
          { call: 'quote([["Pier", "Baths", 7], ["Pier", "Baths", 2]], "Pier", "Baths")', want: [2, 1] },
          { call: 'quote([["Baths", "Pier", 3]], "Pier", "Baths")', want: [null, 0] },
          { call: 'quote([["Well", "Kiln", 5], ["Well", "Kiln", 0]], "Well", "Kiln")', want: [0, 1] },
          { call: 'quote([["Well", "Kiln", 9], ["Well", "Pier", 1], ["Well", "Kiln", 6], ["Well", "Kiln", 6]], "Well", "Kiln")', want: [6, 2] },
          { call: 'quote([], "Well", "Kiln")', want: [null, 0] },
        ],
        answers: [
          'def quote(trips, a, b):\n    prices = []\n    for start, end, price in trips:\n        if start == a and end == b:\n            prices.append(price)\n    if not prices:\n        return [None, 0]\n    low = min(prices)\n    return [low, prices.count(low)]',
        ],
        wrong: [
          { code: 'def quote(trips, a, b):\n    prices = [price for start, end, price in trips if start == a and end == b]\n    if not prices:\n        return [None, 0]\n    return [min(prices), len(prices)]', slip: 'counts every trip there, not only the cheap ones' },
          { code: 'def quote(trips, a, b):\n    prices = [price for start, end, price in trips if a in [start, end] and b in [start, end]]\n    if not prices:\n        return [None, 0]\n    low = min(prices)\n    return [low, prices.count(low)]', slip: 'sells him trips going the other way' },
          { code: 'def quote(trips, a, b):\n    prices = [price for start, end, price in trips]\n    if not prices:\n        return [None, 0]\n    low = min(prices)\n    return [low, prices.count(low)]', slip: 'looks at every trip on sale, wherever it goes' },
        ],
      },
      ask: 'The cheapest seat, please. And is there a second one?',
      job: 'Each of the `trips` is `[from, to, price]`, one way only. `quote(trips, a, b)` returns a list of two: the lowest price straight from `a` to `b`, and how many trips cost that. If there are none, `[None, 0]`.',
      given: { trips: 'every trip on sale', a: 'where he is', b: 'where the wedding is' },
      done: 'One for me and one for the hat.',
    },
  ],
}
