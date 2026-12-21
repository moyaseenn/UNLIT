import type { Place } from '../../town'

export const place: Place = {
  id: 'ai-agent',
  name: 'The Clockwork Fox',
  kind: 'fairground stage with a brass fox',
  features: ['a round stage that sticks out over the street with no rail', 'a brass fox with a key in its back, curled up at the edge', 'paper foxes pinned all round the arch, prizes nobody has come for'],
  alive: 'the fox turns its head after everybody who walks past',
  gift: 'bounce',
  owner: { name: 'Imogen', look: { build: 'small', head: 'short', extra: 'toolbelt' }, habit: 'talks to the fox first and to you second' },
  idea: 'Make a machine that sees, acts and remembers',
  pays: { code: 'if falling and height > 6:\n    glide = True', says: 'Your lamp sees a long fall and does something about it.' },
  arrive: 'Sit, Fox. Somebody is here. Oh, hello. Fox, this is somebody.',
  lit: 'Somebody knocked, Fox. Somebody new. Go on. Bow.',
  floors: [
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'act(False, 4)', want: 'TROT' },
          { call: 'act(True, 4)', want: 'BOW' },
          { call: 'act(False, 1)', want: 'TURN' },
          { call: 'act(True, 0)', want: 'BOW' },
          { call: 'act(False, 2)', want: 'TROT' },
          { call: 'act(False, 0)', want: 'TURN' },
        ],
        starter: 'def act(near, gap):\n    ',
        answers: [
          'def act(near, gap):\n    if near:\n        return "BOW"\n    if gap <= 1:\n        return "TURN"\n    return "TROT"',
          'def act(near, gap):\n    if near:\n        return "BOW"\n    elif gap > 1:\n        return "TROT"\n    else:\n        return "TURN"',
        ],
        wrong: [
          { code: 'def act(near, gap):\n    if gap <= 1:\n        return "TURN"\n    if near:\n        return "BOW"\n    return "TROT"', slip: 'asks about the edge first, so somebody standing there gets no bow' },
          { code: 'def act(near, gap):\n    if near:\n        return "BOW"\n    if gap < 1:\n        return "TURN"\n    return "TROT"', slip: 'trots on when there is exactly 1 plank left' },
          { code: 'def act(near, gap):\n    action = "TROT"\n    if near:\n        action = "BOW"\n    if gap <= 1:\n        action = "TURN"\n    return action', slip: 'keeps asking after the bow, so the last rule wins' },
        ],
      },
      ask: 'Stop there, Fox. You see? He walks off the stage. Every night.',
      job: 'Write `act(near, gap)`. When `near` is `True`, return `BOW`, whatever the gap is. Otherwise return `TURN` when `gap` is 1 or less, and `TROT` when it is more.',
      given: { near: 'True when somebody stands close', gap: 'planks left before the edge' },
      opener: {
        kind: 'carry',
        code: 'for dark, rain in [(True, True), (False, True)]:\n    mood = "SIT"\n    if rain:\n        mood = "HIDE"\n    if dark:\n        mood = "HOOT"\n    print(mood)',
        stops: [
          { line: 4, pick: 'road' },
          { line: 7, pick: 'value', wrong: ['HIDE', 'SIT'] },
          { line: 7, visit: 2, pick: 'value', wrong: ['HOOT', 'SIT'] },
        ],
      },
      tell: ['A brass owl with two rules. First it is dark and wet.', 'It sat in the rain and hooted. The last rule had its way.'],
      scrap: {
        code: 'def crab(tide, gull):\n    if gull:\n        return "HIDE"\n    if tide < 3:\n        return "DIG"\n    return "WALK"\n\nprint(crab(1, True))\nprint(crab(1, False))',
        notes: [
          'Three things he can do. Ask yourself which one matters most and put it on top.',
          'He leaves at the first `return`. So the rules below only count when the ones above said no.',
          'if ___:\n    return "___"\nif gap <= ___:\n    return "___"\nreturn "___"',
        ],
      },
      deep: 'With `return` I take the first rule that fits, and I leave. So the order is part of the machine. With the edge on top, somebody who stands at the edge gets no bow. With the bow on top, he bows. A fox that is bowing is not walking, so he does not fall either.',
      done: 'You turned! Six years I have been catching you.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'follow(2, [5, 5, 5, 1])', want: [3, 4, 5, 4] },
          { call: 'follow(2, [5, 5, 5, 5])', want: [3, 4, 5, 5] },
          { call: 'follow(6, [1, 1, 8])', want: [5, 4, 5] },
          { call: 'follow(4, [4, 3, 9, 9])', want: [4, 3, 4, 5] },
          { call: 'follow(3, [])', want: [] },
        ],
        starter: 'def follow(fox, lamps):\n    ',
        answers: [
          'def follow(fox, lamps):\n    places = []\n    for lamp in lamps:\n        if lamp > fox:\n            fox += 1\n        elif lamp < fox:\n            fox -= 1\n        places.append(fox)\n    return places',
        ],
        wrong: [
          { code: 'def follow(fox, lamps):\n    places = []\n    for lamp in lamps:\n        if lamp > fox:\n            fox += 1\n        else:\n            fox -= 1\n        places.append(fox)\n    return places', slip: 'steps back when he is already there, so he can never stand still' },
          { code: 'def follow(fox, lamps):\n    places = []\n    for lamp in lamps:\n        places.append(fox)\n        if lamp > fox:\n            fox += 1\n        elif lamp < fox:\n            fox -= 1\n    return places', slip: 'writes the place down before the step, so it is one beat late' },
          { code: 'def follow(fox, lamps):\n    places = []\n    for lamp in lamps:\n        while fox < lamp:\n            fox += 1\n        while fox > lamp:\n            fox -= 1\n        places.append(fox)\n    return places', slip: 'runs all the way on one look' },
        ],
      },
      ask: 'Come, Fox. He should follow my lantern. He only admires it.',
      job: 'Write `follow(fox, lamps)`. On every beat the fox looks where the lantern is and takes one step towards it. If he is already there he stays. Return where he stands after each beat.',
      given: { fox: 'the place he starts from', lamps: 'where the lantern is, beat by beat' },
      opener: {
        kind: 'toy',
        code: 'heat = {{3|0..9}}\nfor look in range(4):\n    if heat < {{2|0..9}}:\n        heat += 2\n    else:\n        heat -= 1\n    print(heat)',
        goal: '7\n6\n8\n7',
        ask: 'Make the stove say 7, 6, 8, 7.',
      },
      tell: ['Too cold, I add a log. Warm enough, I let it burn down.', 'What I do changes what I see. Then I look again.'],
      scrap: {
        code: 'boat = 4\nseen = []\nfor wind in ["up", "up", "none", "down"]:\n    if wind == "up":\n        boat += 1\n    elif wind == "down":\n        boat -= 1\n    seen.append(boat)\nprint(seen)',
        notes: [
          'He looks, he steps, he looks again. He gets there, and nobody told him the way.',
          'It is ahead of him, or behind him, or he is there. Three cases, and one of them does nothing.',
          'places = []\nfor lamp in ___:\n    if lamp > ___:\n        fox ___\n    elif ___:\n        fox ___\n    places.append(___)\nreturn places',
        ],
      },
      deep: 'The fox does not know the way. He knows one rule. Lantern ahead, step forward. Lantern behind, step back. After the step the world looks a little different, so he looks again. See, do, see, do. That is all there is inside him. From the outside it looks a lot like love.',
      done: 'One look, one step. Do I really walk that crookedly?',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'follow(2, [5, None, None, None])', want: [3, 4, 5, 5] },
          { call: 'follow(2, [5, 1, None, None])', want: [3, 2, 1, 1] },
          { call: 'follow(2, [None, None, 4])', want: [2, 2, 3] },
          { call: 'follow(3, [0, None, 5, None])', want: [2, 1, 2, 3] },
          { call: 'follow(4, [])', want: [] },
        ],
        starter: 'def follow(fox, lamps):\n    ',
        answers: [
          'def follow(fox, lamps):\n    last = None\n    places = []\n    for lamp in lamps:\n        if lamp is not None:\n            last = lamp\n        if last is not None:\n            if last > fox:\n                fox += 1\n            elif last < fox:\n                fox -= 1\n        places.append(fox)\n    return places',
          'def follow(fox, lamps):\n    goal = fox\n    places = []\n    for lamp in lamps:\n        if lamp is not None:\n            goal = lamp\n        if goal > fox:\n            fox += 1\n        elif goal < fox:\n            fox -= 1\n        places.append(fox)\n    return places',
        ],
        wrong: [
          { code: 'def follow(fox, lamps):\n    places = []\n    for lamp in lamps:\n        if lamp is not None:\n            if lamp > fox:\n                fox += 1\n            elif lamp < fox:\n                fox -= 1\n        places.append(fox)\n    return places', slip: 'remembers nothing, so he sits down when the lantern is hidden' },
          { code: 'def follow(fox, lamps):\n    last = 0\n    places = []\n    for lamp in lamps:\n        if lamp is not None:\n            last = lamp\n        if last > fox:\n            fox += 1\n        elif last < fox:\n            fox -= 1\n        places.append(fox)\n    return places', slip: 'starts with a memory of place 0, where nobody ever was' },
          { code: 'def follow(fox, lamps):\n    last = fox\n    places = []\n    for lamp in lamps:\n        if lamp:\n            last = lamp\n        if last > fox:\n            fox += 1\n        elif last < fox:\n            fox -= 1\n        places.append(fox)\n    return places', slip: 'takes place 0 for no lantern at all' },
        ],
      },
      ask: 'I went behind a tent, Fox. You sat down and gave up.',
      job: 'Write `follow(fox, lamps)` again, one step a beat, every place returned. Now `None` means a tent hides the lantern. Then he steps towards where he last saw it. If he has never seen it, he stays.',
      given: { fox: 'the place he starts from', lamps: 'a place, 0 or more, or `None`' },
      opener: {
        kind: 'leap',
        code: 'last = None\nfor seen in ["goat", None, "heron", None]:\n    if seen is not None:\n        last = seen\n    print(last)',
        planks: ['goat\nNone\nheron\nNone', 'goat\ngoat\nheron\nheron', 'goat\ngoat\ngoat\ngoat'],
        right: 1,
        why: 'Nothing new came past, so the old one stays in the lantern.',
      },
      tell: ['A window. Things go past it. Sometimes nothing does.', 'I saw nothing twice and thought of two different animals.'],
      scrap: {
        code: 'kept = None\nfor smell in [None, "ham", None, "jam"]:\n    if smell is not None:\n        kept = smell\n    if kept is not None:\n        print("thinking of", kept)',
        notes: [
          'I used to walk behind tents on purpose, to teach him. He needs one more lantern in there.',
          'Change the memory only when he really sees something. Then let him walk to the memory, every beat.',
          'last = ___\nfor lamp in lamps:\n    if lamp is not None:\n        last = ___\n    if last ___ fox:\n        ___',
        ],
      },
      deep: 'Behind a tent he always sees the same thing: nothing. But once he should step left and once he should step right. What he sees now is not enough to decide. So something from before has to stay in a lantern. Careful with place 0. It is a real place, and `if lamp:` calls it nothing.',
      done: 'He came round the tent. He knew where I went.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      checks: [
        { call: 'listen(["tap", "tap", "bird", "gong", "tap"])', want: ['ASLEEP', 'UP', 'UP', 'ASLEEP', 'ASLEEP'] },
        { call: 'listen(["tap", "bird", "tap", "tap"])', want: ['ASLEEP', 'ASLEEP', 'ASLEEP', 'UP'] },
        { call: 'listen(["tap", "tap", "gong", "tap", "tap"])', want: ['ASLEEP', 'UP', 'ASLEEP', 'ASLEEP', 'UP'] },
        { call: 'listen(["tap", "gong", "tap"])', want: ['ASLEEP', 'ASLEEP', 'ASLEEP'] },
        { call: 'listen(["gong", "tap", "tap", "tap"])', want: ['ASLEEP', 'ASLEEP', 'UP', 'UP'] },
        { call: 'listen([])', want: [] },
      ],
      starter: 'def listen(sounds):\n    ',
      answers: [
        'def listen(sounds):\n    now = "ASLEEP"\n    before = ""\n    notes = []\n    for sound in sounds:\n        if sound == "gong":\n            now = "ASLEEP"\n        elif sound == "tap" and before == "tap":\n            now = "UP"\n        before = sound\n        notes.append(now)\n    return notes',
        'def listen(sounds):\n    up = False\n    taps = 0\n    notes = []\n    for sound in sounds:\n        if sound == "tap":\n            taps += 1\n        else:\n            taps = 0\n        if sound == "gong":\n            up = False\n        elif taps >= 2:\n            up = True\n        notes.append("UP" if up else "ASLEEP")\n    return notes',
      ],
      wrong: [
        { code: 'def listen(sounds):\n    up = False\n    taps = 0\n    notes = []\n    for sound in sounds:\n        if sound == "tap":\n            taps += 1\n        if taps == 2:\n            up = True\n            taps = 0\n        if sound == "gong":\n            up = False\n        notes.append("UP" if up else "ASLEEP")\n    return notes', slip: 'counts two taps even when a bird sat between them' },
        { code: 'def listen(sounds):\n    before = ""\n    notes = []\n    for sound in sounds:\n        if sound == "tap" and before == "tap":\n            notes.append("UP")\n        else:\n            notes.append("ASLEEP")\n        before = sound\n    return notes', slip: 'forgets he is up, so the next sound puts him back to sleep' },
        { code: 'def listen(sounds):\n    up = False\n    taps = 0\n    notes = []\n    for sound in sounds:\n        if sound == "tap":\n            taps += 1\n        elif sound == "gong":\n            up = False\n        else:\n            taps = 0\n        if taps >= 2 and sound == "tap":\n            up = True\n        notes.append("UP" if up else "ASLEEP")\n    return notes', slip: 'keeps the old taps after the gong, so one more wakes him' },
      ],
    },
    ask: 'He only gets up for two taps. Somebody used to knock.',
    job: 'The fox starts asleep. Two `tap` in a row wake him. A `gong` sends him back to sleep. Write `listen(sounds)`. After every sound note `UP` or `ASLEEP`, and return the notes.',
    given: { sounds: 'what he hears, in order' },
    done: 'Tap, tap. Yes, Fox. I know. It is not them.',
  },
  returns: [
    {
      who: 'A light sleeper',
      task: {
        mode: 'function',
        checks: [
          { call: 'clicks([31, 25, 19, 30])', want: 3 },
          { call: 'clicks([31, 29, 31, 29])', want: 1 },
          { call: 'clicks([20, 30, 20])', want: 2 },
          { call: 'clicks([10, 25, 28])', want: 0 },
          { call: 'clicks([])', want: 0 },
          { call: 'clicks([35, 21, 20, 25, 30, 40, 5])', want: 4 },
        ],
        starter: 'def clicks(heat):\n    ',
        answers: [
          'def clicks(heat):\n    on = False\n    count = 0\n    for h in heat:\n        if h >= 30 and not on:\n            on = True\n            count += 1\n        elif h <= 20 and on:\n            on = False\n            count += 1\n    return count',
        ],
        wrong: [
          { code: 'def clicks(heat):\n    on = False\n    count = 0\n    for h in heat:\n        new = h >= 30\n        if new != on:\n            count += 1\n        on = new\n    return count', slip: 'switches off the moment it drops below 30' },
          { code: 'def clicks(heat):\n    count = 0\n    for h in heat:\n        if h >= 30 or h <= 20:\n            count += 1\n    return count', slip: 'counts a click even when the fan was already like that' },
          { code: 'def clicks(heat):\n    on = False\n    count = 0\n    for h in heat:\n        if h > 30 and not on:\n            on = True\n            count += 1\n        elif h < 20 and on:\n            on = False\n            count += 1\n    return count', slip: 'misses exactly 30 and exactly 20' },
        ],
      },
      ask: 'Click. On. Click. Off. How many clicks are in one night?',
      job: 'The fan starts off. At 30 or more it goes on, at 20 or less it goes off, in between it stays as it was. Write `clicks(heat)`. Return how many times it changes.',
      given: { heat: 'how warm it was, hour by hour' },
      done: 'Three, which is what I counted, lying there, eyes open.',
    },
    {
      who: 'A babysitter',
      task: {
        mode: 'function',
        checks: [
          { call: 'choose([["smoke", "RUN"], ["too quiet", "LOOK"], ["crying", "SING"]], ["crying", "too quiet"])', want: 'LOOK' },
          { call: 'choose([["smoke", "RUN"], ["too quiet", "LOOK"], ["crying", "SING"]], ["crying"])', want: 'SING' },
          { call: 'choose([["smoke", "RUN"], ["too quiet", "LOOK"], ["crying", "SING"]], ["too quiet", "crying", "smoke"])', want: 'RUN' },
          { call: 'choose([["smoke", "RUN"], ["crying", "SING"]], ["knocking"])', want: 'SIT' },
          { call: 'choose([["crying", "SING"], ["smoke", "RUN"]], ["smoke", "crying"])', want: 'SING' },
          { call: 'choose([["smoke", "RUN"]], [])', want: 'SIT' },
        ],
        starter: 'def choose(rules, now):\n    ',
        answers: [
          'def choose(rules, now):\n    for trouble, answer in rules:\n        if trouble in now:\n            return answer\n    return "SIT"',
        ],
        wrong: [
          { code: 'def choose(rules, now):\n    for thing in now:\n        for trouble, answer in rules:\n            if trouble == thing:\n                return answer\n    return "SIT"', slip: 'answers what it noticed first, not what matters most' },
          { code: 'def choose(rules, now):\n    action = "SIT"\n    for trouble, answer in rules:\n        if trouble in now:\n            action = answer\n    return action', slip: 'keeps going down the list, so the least important rule wins' },
          { code: 'def choose(rules, now):\n    for trouble, answer in rules:\n        if trouble in now:\n            return answer\n        else:\n            return "SIT"', slip: 'sits down after asking only the first rule' },
        ],
      },
      ask: 'There is a list on the door. Everything happens at once.',
      job: 'Each rule is `[trouble, answer]`, the most important first. Write `choose(rules, now)`. Find the first rule whose `trouble` is in `now`, and return its `answer`. When no rule fits, return `SIT`.',
      given: { rules: 'the list on the door', now: 'everything that is going on' },
      done: 'It was too quiet. They were painting their grandmother.',
    },
    {
      who: 'A night watchman',
      task: {
        mode: 'function',
        checks: [
          { call: 'patrol(4, 8)', want: [1, 2, 3, 4, 3, 2, 1, 2] },
          { call: 'patrol(3, 8)', want: [1, 2, 3, 2, 1, 2, 3, 2] },
          { call: 'patrol(2, 5)', want: [1, 2, 1, 2, 1] },
          { call: 'patrol(6, 3)', want: [1, 2, 3] },
          { call: 'patrol(5, 0)', want: [] },
        ],
        starter: 'def patrol(doors, stops):\n    ',
        answers: [
          'def patrol(doors, stops):\n    door = 1\n    step = 1\n    out = []\n    for i in range(stops):\n        out.append(door)\n        if door == doors:\n            step = -1\n        elif door == 1:\n            step = 1\n        door += step\n    return out',
          'def patrol(doors, stops):\n    lap = list(range(1, doors + 1)) + list(range(doors - 1, 1, -1))\n    return [lap[i % len(lap)] for i in range(stops)]',
        ],
        wrong: [
          { code: 'def patrol(doors, stops):\n    return [i % doors + 1 for i in range(stops)]', slip: 'flies back to door 1 instead of walking' },
          { code: 'def patrol(doors, stops):\n    lap = list(range(1, doors + 1)) + list(range(doors, 0, -1))\n    return [lap[i % len(lap)] for i in range(stops)]', slip: 'tries the last door twice when he turns' },
          { code: 'def patrol(doors, stops):\n    door = 1\n    out = []\n    for i in range(stops):\n        out.append(door)\n        if door < doors:\n            door += 1\n        else:\n            door -= 1\n    return out', slip: 'forgets he is on the way back, so he walks up again' },
        ],
      },
      ask: 'Up the street, down the street. The same dog barks twice.',
      job: 'He starts at door 1, tries every door up to the last, turns, comes back to 1, turns again, and so on. Write `patrol(doors, stops)`. Return the first `stops` doors he tries, door 1 included.',
      given: { doors: 'how many doors, at least 2', stops: 'how many tries to write down' },
      done: 'The end doors get me half as often. They noticed.',
    },
  ],
}
