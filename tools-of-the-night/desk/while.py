p='/Users/yaseenmo/Developer/unlit/src/content/town/places/65-while.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80])
    s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i)
    s=s[:i]+new+s[j:]
r("arrive: 'Hm hm hmm, hm hm hmm, hm. What.'","arrive: 'Hm hm hmm, hm hm. What? You want water too?'")
# floor 0
r("ask: 'Hm hm hmm. Fill it. Not one stroke more.'","ask: 'Fill it. Stop too early and the top roofs stay dry.'")
r("done: 'Hm hm hmm hm. Thirteen. Good.'","done: 'Hm hm hmm, hm. Thirteen. There.'")
# floor 1
cut("        checks: [\n          { call: 'strokes(3, 20)'","        answers: ['def strokes","""        checks: [
          { call: 'strokes(4, 20)', want: 6 },
          { call: 'strokes(20, 20)', want: 0 },
          { call: 'strokes(0, 9)', want: 3 },
          { call: 'strokes(5, 6)', want: 1 },
          { call: 'strokes(15, 9)', want: 0 },
        ],
""")
r("level = level + 4","level = level + 3",4)
r("'Finish `strokes(level, full)`. One stroke adds 4 to `level`. It returns how many strokes it takes until `level` is `full` or more. A full tank takes 0.'",
  "'Finish `strokes(level, full)`. One stroke still adds 3 to `level`. It returns how many strokes it takes until `level` is `full` or more. A full tank takes 0.'")
r("'Two cakes a day, and three cakes. Mind the last day.'","'Three cakes. Two go every day. Watch the last day.'")
# floor 2
cut("        checks: [\n          { setup: 'level = 10\\nfull = 22\\nwell = 38'","        answers: ['while level < full and","""        checks: [
          { setup: 'level = 10\\nfull = 21\\nwell = 38', want: '22\\n26' },
          { setup: 'level = 10\\nfull = 21\\nwell = 8', want: '16\\n2' },
          { setup: 'level = 0\\nfull = 30\\nwell = 9', want: '9\\n0' },
          { setup: 'level = 30\\nfull = 30\\nwell = 50', want: '30\\n50' },
          { setup: 'level = 8\\nfull = 20\\nwell = 1', want: '8\\n1' },
        ],
""")
r("well >= 5:","well >= 3:",3); r("well > 5:","well > 3:")
r("level = level + 5","level = level + 3",4); r("well = well - 5","well = well - 3",3)
r("'leaves the last 5 in the well, though they were allowed'","'leaves the last 3 in the well, though it could have them'")
r("'One stroke takes 5 out of `well` and adds 5 to `level`. Pump while `level` is below `full` and `well` still has 5 or more. Show `level`, then `well`, on two lines.'",
  "'One stroke takes 3 out of `well` and adds 3 to `level`. Pump while `level` is below `full` and `well` still has 3 or more. Show `level`, then `well`, on two lines.'")
r("stair = {{0|0..9}}","stair = {{0|0..4}}")
r("'Two reasons to stop now. I need only one.'","'This loop has two reasons to stop. One is enough.'")
r("I do not know which one, and this time nobody needs to.","I do not know which one, so if you want to know, you have to ask again.")
# beacon
cut("      checks: [\n        { call: 'hours(40, 5)'","  returns: [","""      checks: [
        { call: 'nap(40, 5, 8)', want: 3 },
        { call: 'nap(40, 5, 2)', want: 2 },
        { call: 'nap(6, 6, 8)', want: 0 },
        { call: 'nap(19, 4, 8)', want: 2 },
        { call: 'nap(16, 1, 4)', want: 4 },
        { call: 'nap(9, 0, 7)', want: 4 },
        { call: 'nap(50, 10, 0)', want: 0 },
      ],
      answers: ['def nap(level, low, night):\\n    count = 0\\n    while level > low and count < night:\\n        level = level // 2\\n        count = count + 1\\n    return count'],
      wrong: [
        { code: 'def nap(level, low, night):\\n    count = 0\\n    while level > low:\\n        level = level // 2\\n        count = count + 1\\n    return count', slip: 'forgets that the night ends, and lets her sleep on' },
        { code: 'def nap(level, low, night):\\n    count = 0\\n    while level >= low and count < night:\\n        level = level // 2\\n        count = count + 1\\n    return count', slip: 'waits another hour when the water is already at `low`' },
        { code: 'def nap(level, low, night):\\n    count = 0\\n    while level > low and count <= night:\\n        level = level // 2\\n        count = count + 1\\n    return count', slip: 'lets her sleep one hour past the end of the night' },
        { code: 'def nap(level, low, night):\\n    count = 0\\n    while level > low and count < night:\\n        level = level / 2\\n        count = count + 1\\n    return count', slip: 'halves without rounding down, so it takes longer' },
      ],
    },
    ask: 'The taps are open. How long can I sleep before I pump?',
    job: 'Write `nap(level, low, night)`. Every hour, halve `level` and round down. Halla sleeps until `level` is `low` or less, or until `night` hours have gone by. It returns how many hours she sleeps.',
    given: { level: 'water in the tank now', low: 'the water level that wakes her', night: 'the most hours she can sleep' },
    done: 'Three hours. I have not sat down since the moths.',
  },
""")
# returns
r("'Each day he climbs `up`. Each night he slides back `down`, unless he has already reached `depth` and is out. Finish `climb_out(depth, up, down)`. It returns the day he gets out.'",
  "'Each day he climbs `up`. If that gets him to the top, he is out. If not, he slides back `down` at night. Finish `climb_out(depth, up, down)`. It returns the day he gets out.'")
r("{ depth: 'how deep the well is', up: 'metres climbed by day', down: 'metres lost by night' }","{ depth: 'how deep the well is', up: 'metres climbed by day, more than `down`', down: 'metres lost by night' }")
r("      task: '65-while/b5',","""      task: {
        mode: 'function',
        starter: 'def last_piece(squares):\\n    pass',
        checks: [
          { call: 'last_piece(12)', want: 3 },
          { call: 'last_piece(7)', want: 7 },
          { call: 'last_piece(64)', want: 1 },
          { call: 'last_piece(40)', want: 5 },
          { call: 'last_piece(18)', want: 9 },
        ],
        answers: ['def last_piece(squares):\\n    while squares % 2 == 0:\\n        squares = squares // 2\\n    return squares'],
        wrong: [
          { code: 'def last_piece(squares):\\n    if squares % 2 == 0:\\n        squares = squares // 2\\n    return squares', slip: 'breaks the bar once and stops, though it still comes out even' },
          { code: 'def last_piece(squares):\\n    while squares > 1:\\n        squares = squares // 2\\n    return squares', slip: 'keeps breaking when the halves are not equal' },
          { code: 'def last_piece(squares):\\n    squares = squares // 2\\n    while squares % 2 == 0:\\n        squares = squares // 2\\n    return squares', slip: 'breaks first and asks afterwards, so an odd bar loses a square' },
        ],
      },""")
r("'Break a bar of `squares` into two equal halves and keep one. Do it again while the halves come out equal. Finish `last_piece(squares)`. It returns how many squares you end up with.'",
  "'Break the bar into two equal halves and keep one. Go on until it cannot be broken evenly. Finish `last_piece(squares)`. It returns how many squares are in the piece you keep.'")
r("{ squares: 'squares in the bar' }","{ squares: 'squares in the whole bar' }")
cut("      who: 'A new runner',","    },\n  ],\n}","""      who: 'A pumpkin grower',
      task: {
        mode: 'function',
        starter: 'def pick(size, door):\\n    pass',
        checks: [
          { call: 'pick(3, 20)', want: 12 },
          { call: 'pick(4, 16)', want: 16 },
          { call: 'pick(5, 5)', want: 5 },
          { call: 'pick(7, 13)', want: 7 },
          { call: 'pick(1, 100)', want: 64 },
          { call: 'pick(10, 39)', want: 20 },
        ],
        answers: [
          'def pick(size, door):\\n    while size * 2 <= door:\\n        size = size * 2\\n    return size',
          'def pick(size, door):\\n    while size <= door:\\n        size = size * 2\\n    return size // 2',
        ],
        wrong: [
          { code: 'def pick(size, door):\\n    while size <= door:\\n        size = size * 2\\n    return size', slip: 'picks it one night too late, and it is stuck in there' },
          { code: 'def pick(size, door):\\n    while size * 2 < door:\\n        size = size * 2\\n    return size', slip: 'picks too early when it would have fitted exactly' },
          { code: 'def pick(size, door):\\n    nights = 0\\n    while size * 2 <= door:\\n        size = size * 2\\n        nights = nights + 1\\n    return nights', slip: 'hands back the nights, not the size' },
        ],
      },
      ask: 'It doubles every night. Last year I had to eat it indoors.',
      job: 'Every night the pumpkin doubles its `size`. Finish `pick(size, door)`. It returns the biggest size that still fits through the `door`. The same size as the `door` fits. Tonight it fits.',
      given: { size: 'how wide it is tonight', door: 'how wide the door is' },
      done: 'It is out. The door frame came with it, slightly.',
""")
open(p,'w').write(s)
