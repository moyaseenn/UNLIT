import json
D='/Users/yaseenmo/Developer/unlit/src/content/town/places/'
class F:
    def __init__(s,n): s.p=D+n; s.t=open(s.p).read()
    def r(s,a,b):
        assert s.t.count(a)==1,(s.p,s.t.count(a),a[:90]); s.t=s.t.replace(a,b)
    def span(s,a,z,b):
        assert s.t.count(a)==1,(s.t.count(a),a); i=s.t.index(a); j=s.t.index(z,i); s.t=s.t[:i]+b+s.t[j:]
    def save(s): open(s.p,'w').write(s.t)
def q(x):
    return "'"+x.replace('\\','\\\\').replace("'","\\'").replace('\n','\\n')+"'"
def job(ind,starter,checks,answers,wrong):
    I=' '*ind
    o=[I+"task: {",I+"  mode: 'function',",I+"  starter: "+q(starter)+",",I+"  checks: ["]
    for c,w in checks: o.append(I+"    { call: "+q(c)+", want: "+w+" },")
    o+= [I+"  ],",I+"  answers: ["]+[I+"    "+q(a)+"," for a in answers]+[I+"  ],",I+"  wrong: ["]
    for c,s in wrong: o.append(I+"    { code: "+q(c)+", slip: "+q(s)+" },")
    o+=[I+"  ],",I+"},"]
    return '\n'.join(o)+'\n'

# ------------------------------------------------ eigenspace
f=F('math-eigenspace.ts')
f.r("""          { call: 'quiet([[4, 1], [2, 6]], 1)', want: [[3, 1], [2, 5]] },
          { call: 'quiet([[1, 2, 3], [4, 5, 6], [7, 8, 9]], 1)', want: [[0, 2, 3], [4, 4, 6], [7, 8, 8]] },
""","""          { call: 'quiet([[1, 2, 3], [4, 5, 6], [7, 8, 9]], 1)', want: [[0, 2, 3], [4, 4, 6], [7, 8, 8]] },
          { call: 'quiet([[4, 1], [2, 6]], 1)', want: [[3, 1], [2, 5]] },
""")
f.r("job: '`glass` is a square table. It turns a push into a shake. Write `quiet(glass, note)`. It returns the same table with `note` taken off every number on the slant from top left to bottom right.'",
"job: '`glass` is a square table of numbers. Write `quiet(glass, note)`. Take `note` off every number on the slant from top left to bottom right. Leave the rest alone. Return the table.'")
f.r("given: { glass: 'how the plate answers a push', note: 'the hum to take away' }","given: { glass: 'how the glass answers a push', note: 'the note to take out' }")
f.r("The first row says how far across the plate shakes: so much for a push across, so much for a push up. A hum of 3 is three times your own push. So across loses 3 across, and up loses 3 up. That is place 0 in row 0 and place 1 in row 1. Nothing else.",
"The first row says how far across the glass shakes: so much for a push across, so much for a push up. A note of 3 is your own push, three times over. So across loses 3 across, and up loses 3 up. That is place 0 in row 0 and place 1 in row 1. Nothing else.")
f.r("job: 'Write `ways(glass, note)`. A push hums when it comes back along its own line, `note` times as long. Return 0 if none hums, 1 if one line does, 2 if every push does.'",
"job: 'Once `note` is taken out of `glass`, a push that hums gives `[0, 0]`. Write `ways(glass, note)`. Return 0 if no push hums, 1 if one line of them does, 2 if they all do.'")
f.r("note: 'the hum he listens for' }","note: 'the note, backwards when below 0' }")
f.r("why: 'One number is left, so one push still makes a noise.'","why: 'One number is left, and only a push up can reach it.'")
f.r("tell: ['The hum is already out. I push across, then up.', 'Across went silent, so across was nothing but hum. Up was not.']",
"tell: ['The note is already out. I push across, then up.', 'Across gave nothing, so across was hum and nothing else. Up was not.']")
f.r("Take the note off the slant. A push that was nothing but hum now gives nothing. If the table is all zeros, that is every push. If it still has an area, no push goes silent. In between it is squashed flat, and exactly one line disappears. Pushing with nothing is always silent. I do not count that.",
"A push that hums comes back on its own line, longer or shorter. Take the note out, and nothing of it is left. If the table is all zeros, that is every push. If it still has an area, no push goes silent. In between it is squashed flat, and one line disappears. Pushing with nothing is always silent. That does not count.")
f.r("""          { call: 'chalk([[3, 2], [0, 1]], 3)', want: [1, 0] },
          { call: 'chalk([[2, 0], [3, 4]], 2)', want: [1, -1.5] },
""","""          { call: 'chalk([[2, 0], [3, 4]], 2)', want: [1, -1.5] },
          { call: 'chalk([[3, 2], [0, 1]], 3)', want: [1, 0] },
""")
f.r("job: 'One line hums at `note`. Write `chalk(glass, note)`. It returns that push as `[across, up]`, with the first number that is not 0 made into 1. So `[1, up]`, or `[0, 1]` when it goes straight up.'",
"job: 'One line of pushes hums at `note`. Write `chalk(glass, note)`. Return the push on that line with 1 for across, `[1, up]`. If the line goes straight up, return `[0, 1]`.'")
f.r("note: 'how many times longer it comes back' }","note: 'the note that line hums' }")
f.r("tell: ['The hum is already out. Turn the push until nothing is left.', 'Both rows went silent together. One of them was enough.']",
"tell: ['The note is already out. Turn the push until nothing is left.', 'Both rows went silent together. Twice that push is as silent.']")
f.r("A longer push along the same line hums as well, so the 1 is only a neat way to write it down. If only across counts, across must be 0.",
"A longer push along the same line hums as well, so the 1 is only a neat way to write it down. If the row has no use for up, across must be 0.")
# beacon
i=f.t.index("  beacon: {"); j=f.t.index("  returns: [")
b="""  beacon: {
"""+job(4,'def second(glass, note):\n    pass',[
 ('second([[3, 1], [1, 3]], 4)','[1, -1]'),
 ('second([[3, 1], [1, 3]], 2)','[1, 1]'),
 ('second([[2, 0], [0, 5]], 2)','[0, 1]'),
 ('second([[1, 0], [4, 3]], 3)','[1, -2]'),
 ('second([[2, 1], [0, 2]], 2)','[]'),
 ('second([[0, 1], [1, 0]], 1)','[1, -1]'),
],[
 'def second(glass, note):\n    a, b = glass[0]\n    c, d = glass[1]\n    other = a + d - note\n    if other == note:\n        return []\n    r, s = a - other, b\n    if r == 0 and s == 0:\n        r, s = c, d - other\n    if s != 0:\n        return [1, -r / s]\n    return [0, 1]',
 'def second(glass, note):\n    a, b = glass[0]\n    c, d = glass[1]\n    if a + d == 2 * note:\n        return []\n    x, y = a - note, c\n    if x == 0 and y == 0:\n        x, y = b, d - note\n    if x == 0:\n        return [0, 1]\n    return [1, y / x]',
],[
 ('def second(glass, note):\n    r, s = glass[0][0] - note, glass[0][1]\n    if r == 0 and s == 0:\n        r, s = glass[1][0], glass[1][1] - note\n    if s != 0:\n        return [1, -r / s]\n    return [0, 1]','chalks the note that was already heard'),
 ('def second(glass, note):\n    other = glass[0][0] + glass[1][1] - note\n    if other == note:\n        return []\n    r, s = glass[0][0] - other, glass[0][1]\n    if s != 0:\n        return [1, -r / s]\n    return [0, 1]','asks the first row, even when it has nothing to say'),
 ('def second(glass, note):\n    other = glass[0][0] + glass[1][1] - note\n    r, s = glass[0][0] - other, glass[0][1]\n    if r == 0 and s == 0:\n        r, s = glass[1][0], glass[1][1] - other\n    if s != 0:\n        return [1, -r / s]\n    return [0, 1]','hears the same note twice and calls it a second one'),
])+"""    ask: 'My grandson\\'s kitchen glass. He swears it sings twice. I heard one.',
    job: 'The two notes of a glass add up to top left plus bottom right. Write `second(glass, note)`. Return the push for the other note, `[1, up]` or `[0, 1]`. If both notes are the same, return `[]`.',
    given: { glass: 'two rows of two whole numbers', note: 'the note he heard' },
    done: 'It does sing twice. He will be unbearable.',
  },
"""
f.t=f.t[:i]+b+f.t[j:]
f.r("ask: 'It grows overnight. It must not taste different. Is that much?'","ask: 'It grows overnight. It must not taste different. Is that so strange?'")
f.r("Return the mixes that become exactly `times` as much of the same mix. Leave out empty ones.","Return the mixes that come out `times` as big, with the same share of flour and water. Leave out empty ones.")
# gong
f.t=f.t.replace('def tune(first, c, push)','def tune(top, c, push)').replace('first[0] * x + first[1] * y','top[0] * x + top[1] * y').replace('return first[0]','return top[0]')
f.r("job: 'A gong is `[first, [c, d]]`. Struck with `push`, it must answer along the same line, only longer, shorter or backwards. Write `tune(first, c, push)`. Return the `d` that makes it so.'",
"job: 'The gong is a table with the rows `top` and `[c, d]`. It must send `push` back along its own line, longer, shorter or backwards. Write `tune(top, c, push)`. Return the `d` that does it.'")
f.r("given: { first: 'the top row, two numbers', c: 'the number below it on the left', push: '`[x, y]`, neither of them 0' }",
"given: { top: 'the top row, two numbers', c: \"the bottom row's left number\", push: '`[across, up]`, neither of them 0' }")
# bridge
i=f.t.index("      who: 'A bridge builder',"); j=f.t.index("    },\n  ],\n}\n",i)
f.t=f.t[:i]+"      who: 'A bridge builder',\n"+job(6,'def dance(p, a, q, b, wind):\n    pass',[
 ('dance([1, 0], 2, [1, 1], 5, [3, 3])','5'),
 ('dance([1, 0], 3, [1, 1], 3, [4, 1])','3'),
 ('dance([1, 0], 2, [1, 1], 5, [2, 1])','null'),
 ('dance([1, 2], 4, [1, 0], 1, [-2, -4])','4'),
 ('dance([0, 1], 0, [1, 0], 2, [0, 6])','0'),
 ('dance([2, 1], 1, [1, -1], 2, [3, 0])','null'),
],[
 'def dance(p, a, q, b, wind):\n    if a == b:\n        return a\n    if p[0] * wind[1] == p[1] * wind[0]:\n        return a\n    if q[0] * wind[1] == q[1] * wind[0]:\n        return b\n    return None',
 'def dance(p, a, q, b, wind):\n    x, y = wind\n    t = p[0] * q[1] - q[0] * p[1]\n    m = (q[1] * x - q[0] * y) / t\n    n = (p[0] * y - p[1] * x) / t\n    if a == b or n == 0:\n        return a\n    if m == 0:\n        return b\n    return None',
],[
 ('def dance(p, a, q, b, wind):\n    if p[0] * wind[1] == p[1] * wind[0]:\n        return a\n    if q[0] * wind[1] == q[1] * wind[0]:\n        return b\n    return None','forgets that two winds with one number carry everything between them'),
 ('def dance(p, a, q, b, wind):\n    if a == b:\n        return a\n    if wind == p:\n        return a\n    if wind == q:\n        return b\n    return None','knows the two winds he tried, but not a stronger one'),
 ('def dance(p, a, q, b, wind):\n    if p[0] * wind[1] == p[1] * wind[0]:\n        return a\n    if q[0] * wind[1] == q[1] * wind[0]:\n        return b\n    return (a + b) / 2','splits the difference, though the bridge has swung off to one side'),
])+"""      ask: 'I have measured two winds. The one tonight is neither.',
      job: 'Push `p`, and the bridge swings `a` times `p`. Push `q`, it swings `b` times `q`. Write `dance(p, a, q, b, wind)`. Return how many times `wind` it swings, or `None` if it leaves that line.',
      given: { p: 'a push, `[across, up]`', a: 'how many times `p` it swings', q: 'a push on another line', b: 'how many times `q` it swings', wind: 'perhaps a bit of `p` and `q`' },
      done: 'Then she closes tonight. Somebody tell the brass band.',
"""+f.t[j:]
f.save()

# ------------------------------------------------ diagonal
f=F('math-diagonal.ts')
i=f.t.index("      task: {"); j=f.t.index("      ask: 'Red does its thing",i)
f.t=f.t[:i]+job(6,'def panes(glass, light, n):\n    pass',[
 ('panes([[1, 0], [0, 0.5]], [8, 8], 3)','[8, 1]'),
 ('panes([[0.5, 0, 0], [0, 0, 0], [0, 0, 1]], [4, 6, 9], 2)','[1, 0, 9]'),
 ('panes([[1, 0], [0, 0.5]], [8, 8], 0)','[8, 8]'),
 ('panes([[0.5, 0], [0, 0.25]], [0, 64], 3)','[0, 1]'),
 ('panes([[0.25]], [32], 1)','[8]'),
],[
 'def panes(glass, light, n):\n    out = []\n    for i in range(len(light)):\n        out.append(light[i] * glass[i][i] ** n)\n    return out',
 'def panes(glass, light, n):\n    for pane in range(n):\n        light = [sum([a * b for a, b in zip(row, light)]) for row in glass]\n    return light',
],[
 ('def panes(glass, light, n):\n    return [light[i] * glass[i][i] * n for i in range(len(light))]','multiplies by how many panes, so more glass makes it brighter'),
 ('def panes(glass, light, n):\n    return [light[i] * glass[i][i] for i in range(len(light))]','walks through one pane and stops'),
 ('def panes(glass, light, n):\n    return [light[i] - light[i] * (1 - glass[i][i]) * n for i in range(len(light))]','takes the same amount off at every pane, until less than nothing is left'),
])+f.t[j:]
f.r("job: '`light` has one number for each color. One pane keeps a share of each, listed in `keeps` in the same order. Write `panes(keeps, light, n)`. Return what is left of every color after `n` panes.'",
"job: '`glass` is a square table for one pane. Every number off the slant is 0. Write `panes(glass, light, n)`. Return the light after it went through `n` of those panes.'")
f.r("given: { keeps: 'the share one pane lets through', light: 'how bright each color starts', n: 'panes in a row, 0 or more' }",
"given: { glass: 'numbers from top left to bottom right', light: 'how bright each color starts', n: 'panes in a row, 0 or more' }")
f.r("code: 'coins = 64\\nfor weeks in [0, 1, 3]:\\n    print(coins * 0.5 ** weeks)'","code: 'bills = [[3, 0], [0, 5]]\\nfor i in range(2):\\n    print(bills[i][i])\\nfor weeks in [0, 1, 3]:\\n    print(64 * 0.5 ** weeks)'")
f.r("'The same pane again is the same number again. Two stars do that as often as you say.', 'return [___ for k, c in zip(___, ___)]'",
"'One number in each row that is not 0. The same pane again is the same number again. Two stars.', 'out = []\\nfor i in range(len(light)):\\n    out.append(___ * glass[___][___] ** ___)\\nreturn out'")
f.r("Red is only ever multiplied by the red number, and blue by the blue number. Three panes are the same number three times, and a thousand panes are no harder. Written as a table, those numbers stand on the slant and every other place holds 0. That is called a diagonal table.",
"Look along one row of the glass. One number, and zeros. So red is only ever multiplied by the red number, and blue by the blue number. Three panes are the same number three times, and a thousand panes are no harder. A table with zeros everywhere off the slant is called diagonal.")
f.r("At every door the middle of the two stays, and how far each is from it halves.","At every door the middle of the two stays, and each side ends up half as far from it.")
f.r("'Three and nine are six, and three to either side.'","'The middle is six, and each of them stands three away from it.'")
f.r("code: 'flat, slant = [1, 0], [1, 1]\\nlight = [5, 3]\\nq = light[1]\\np = light[0] - q\\nprint(p, q)\\nprint([p * f + q * s for f, s in zip(flat, slant)])',\n        planks: ['5 3\\n[8, 3]', '5 3\\n[5, 3]', '2 3\\n[5, 3]'],",
"code: 'sides = [[1, 2], [0, 1]]\\nundo = [[1, -2], [0, 1]]\\nlight = [7, 3]\\nparts = [a * light[0] + b * light[1] for a, b in undo]\\nprint(parts)\\nprint([a * parts[0] + b * parts[1] for a, b in sides])',\n        planks: ['[7, 3]\\n[13, 3]', '[1, 3]\\n[1, 3]', '[1, 3]\\n[7, 3]'],")
f.r("why: 'Two flat ones and three slanted ones make 5 across, 3 up.'","why: 'One of the first column and three of the second make the light again.'")
f.r("tell: ['Five across, three up. How much flat and how much slant is that?'","tell: ['The undo glass splits the light along the columns of `sides`. Then I join it.'")
f.r("job: 'The two columns of `sides` are good directions. Write `through(sides, keeps, light, n)`. Split `light` along them. Multiply each part by its own number `n` times. Join them. If the columns share one line, return `None`.'",
"job: 'Write `through(sides, keeps, light, n)`. Split `light` along the two columns of `sides`. Every door multiplies each part by its number in `keeps`. Return the light, joined again, after `n` doors. If the columns share one line, `None`.'")
f.r("given: { sides: 'a table, one good direction per column', keeps: 'one number per good direction'","given: { sides: 'a table, one direction per column', keeps: 'one number per column'")
f.r("reads the good directions along the rows, and they stand in columns","reads the directions along the rows, and they stand in columns")
f.r("Three moves. First ask how much of each side is in the light. Then let each part shrink by its own number. Then lay the two parts end to end again. The sides have to point along two different lines. If they share one line, most lights cannot be built from them at all.",
"Light along one of these columns stays on its line, whatever the door does. That is why they are worth splitting for. So ask how much of each is in the light, let each part shrink by its own number, and lay them end to end again. If both columns share one line, most lights cannot be built from them at all.")
# beacon
if "want: true },\n        { call: 'real([[0.75, 0.25], [0.25, 0.75]], [[1, 1], [1, -1]], [0.5, 1])'" in f.t:
    i=f.t.index("        { call: 'real([[0.75, 0.25]"); j=f.t.index("      ],",i)
    f.t=f.t[:i]+"""        { call: 'real([[0.5, 0.25], [0, 0.25]], [[1, 1], [0, -1]], [0.5, 0.25])', want: true },
        { call: 'real([[0.5, 0.25], [0, 0.25]], [[1, 1], [0, -1]], [0.25, 0.5])', want: false },
        { call: 'real([[0.5, 0], [0, 0.5]], [[1, 2], [2, 4]], [0.5, 0.5])', want: false },
        { call: 'real([[0.75, 0.25], [0.25, 0.75]], [[1, 1], [1, -1]], [1, 0.5])', want: true },
        { call: 'real([[0.5, 0.25], [0, 0.25]], [[1, 0], [1, -1]], [0.5, 0.25])', want: false },
        { call: 'real([[0.5, 1], [0, 0.5]], [[1, 0], [0, 1]], [0.5, 0.5])', want: false },
"""+f.t[j:]
f.r("slip: 'accepts the same direction sold twice' },","slip: 'accepts one direction sold twice, once longer' },\n        { code: "+q('def real(hall, sides, keeps):\n    if sides[0] == sides[1]:\n        return False\n    for side, k in zip(zip(*sides), keeps):\n        out = [r[0] * side[0] + r[1] * side[1] for r in hall]\n        if out != [k * s for s in side]:\n            return False\n    return True')+", slip: 'compares the rows, though the same line can be written many ways' },")
f.r("job: '`hall` is the table for one door. Write `real(hall, sides, keeps)`. Return `True` if `hall` multiplies each column of `sides` by its own number in `keeps`, and the columns are not on one line. Otherwise `False`.'",
"job: 'Write `real(hall, sides, keeps)`. Return `True` if `hall` multiplies each column of `sides` by its number in `keeps`, and the two columns lie on different lines, so any light can be split. Otherwise `False`.'")
# returns
i=f.t.index("      who: 'A river rower',"); j=f.t.index("    },\n    {\n      who: 'A nervous gardener'")
f.t=f.t[:i]+"      who: 'A river rower',\n"+job(6,'def stuck(down, up):\n    pass',[
 ('stuck(9, 5)','3.5'),('stuck(6, 6)','null'),('stuck(6, 2)','2'),('stuck(4, 0)','1'),('stuck(3, -1)','0.5'),
],[
 'def stuck(down, up):\n    arms = (down + up) / 2\n    river = (down - up) / 2\n    if river == 0:\n        return None\n    return arms / river',
 'def stuck(down, up):\n    if down == up:\n        return None\n    return (down + up) / (down - up)',
],[
 ('def stuck(down, up):\n    if down == up:\n        return None\n    return (down + up) / 2 / (down - up)','counts the river twice, once for each way'),
 ('def stuck(down, up):\n    if down == up:\n        return None\n    return down / (down - up) * 2','takes her speed downhill for what her arms can do'),
 ('def stuck(down, up):\n    return (down + up) / (down - up)','divides by a river that is not there'),
])+"""      ask: 'Nine with the river, five against it. And the river is rising.',
      job: 'The river adds its speed on the way `down` and takes it off on the way `up`. Write `stuck(down, up)`. Return how many times that speed would stop her going up. With no river, `None`.',
      given: { down: 'her speed with the river', up: 'against it, below 0 means carried back' },
      done: 'Then today I row down and walk home.',
"""+f.t[j:]
f.r("job: 'Write `weeks(rose, ivy)`. Each is a pair: leaves now, and what that is multiplied by every week. Return the first week when the ivy has more leaves than the rose, 0 if it does today.'",
"job: 'Each plant is `[leaves, times]`. Every week its leaves are multiplied by its `times`. Write `weeks(rose, ivy)`. Return the first week when the ivy has more leaves than the rose, 0 if it has more today.'")
f.r("given: { rose: '`[leaves, times a week]`', ivy: 'the same, always with bigger times' }","given: { rose: 'the rose today', ivy: 'the ivy, always the faster grower' }")
f.r("takes her speed downhill for what her arms can do","takes her speed with the river for what her arms can do")
i=f.t.index("      who: 'A painting restorer',"); j=f.t.index("    },\n  ],\n}\n",i)
f.t=f.t[:i]+"      who: 'A painting restorer',\n"+job(6,'def fresh(photo, now):\n    pass',[
 ('fresh([8, 4], [8, 2])','[8, 8]'),('fresh([8, 2], [4, 1])','[16, 4]'),('fresh([2, 8, 3], [1, 2, 3])','[4, 32, 3]'),('fresh([6], [4])','[9]'),('fresh([1, 1], [0.5, 0.25])','[2, 4]'),
],[
 'def fresh(photo, now):\n    out = []\n    for p, n in zip(photo, now):\n        share = n / p\n        out.append(p / share)\n    return out',
 'def fresh(photo, now):\n    return [p * p / n for p, n in zip(photo, now)]',
],[
 ('def fresh(photo, now):\n    return [p + p - n for p, n in zip(photo, now)]','adds back what was lost since the photo, but there was more to lose'),
 ('def fresh(photo, now):\n    return [n * n / p for p, n in zip(photo, now)]','hangs it in the sun again, for as long as before'),
 ('def fresh(photo, now):\n    share = now[0] / photo[0]\n    return [p / share for p in photo]','lets every color fade the way the first one did'),
])+"""      ask: 'One old photograph. And even there it had begun to fade.',
      job: 'In the sun every color keeps the same share each year, but its own share. `photo` was taken halfway between new and today. Write `fresh(photo, now)`. Return how strong each color was when new.',
      given: { photo: 'how strong each color was then, never 0', now: 'how strong each is today, never 0' },
      done: 'A blue coat. We always said it was fog.',
"""+f.t[j:]
f.save()

# ------------------------------------------------ markov
f=F('math-markov.ts')
f.r("job: 'The wheel is a table. Columns are tonight, rows are tomorrow, clear first, then cloud. `clear` and `cloud` are the chances that the weather stays the same. Write `paint(clear, cloud)`. Return the whole table.'",
"job: 'The wheel is a table. Columns are tonight, rows are tomorrow, clear before cloud. Every column adds up to 1. Write `paint(clear, cloud)`. Return the whole table.'")
f.r("goal: '8.0',\n        ask: 'Twelve towns. Make 8 of them clear tomorrow.'","goal: '7.0',\n        ask: 'Twelve towns. Make 7 of them clear tomorrow.'")
f.r("'Six stay and two come over. Eight. I add the two roads.'","'Three stay clear. Four clear up. Both kinds count, so I add them.'")
f.r("job: '`sky` says how likely each weather is tonight. In","job: '`sky` lists the chances for tonight, for two weathers or more. In")
f.r("nroads = [a * b for a, b in zip(row, tonight)]\\nprint(roads)\\nprint(sum(roads))","nways = [a * b for a, b in zip(row, tonight)]\\nprint(ways)\\nprint(sum(ways))")
f.r("Take each road: how likely you stand at its start, times how likely it leads there. Add the roads up.","Take each way there: how likely you start from it, times how likely it leads to clear. Add them up.")
f.r("done: 'Two to one for dry socks. The cat says more.'","done: 'Dry socks, more likely than not. The cat shrugs.'")
f.r("""          { call: 'mostly(0.375, 0.125)', want: [0.25, 0.75] },
""","""          { call: 'mostly(0.0001, 0.0003)', want: [0.75, 0.25] },
""")
f.r("          { code: 'def mostly(leave, back):\\n    return [1 - leave, leave]'","          { code: "+q('def mostly(leave, back):\n    if leave == 0 and back == 0:\n        return []\n    clear = 0.5\n    for night in range(1000):\n        clear = clear * (1 - leave) + (1 - clear) * back\n    return [clear, 1 - clear]')+", slip: 'waits a thousand nights, and slow weather is not there yet' },\n          { code: 'def mostly(leave, back):\\n    return [1 - leave, leave]'")
f.r("job: '`leave` is the chance that cloud follows clear. `back` is the chance that clear follows cloud. Write `mostly(leave, back)`. Return `[clear, cloud]`, the chances one more night does not change. If both are 0, return `[]`.'",
"job: 'Write `mostly(leave, back)`. Return `[clear, cloud]`, the two chances that are the same again after one more night. Together they are 1. If `leave` and `back` are both 0, nothing ever moves, so return `[]`.'")
f.r("given: { leave: 'from clear to cloud, 0 to 1', back: 'from cloud to clear, 0 to 1' }","given: { leave: 'chance that cloud follows clear', back: 'chance that clear follows cloud' }")
i=f.t.index("        kind: 'leap',"); j=f.t.index("      },\n",i)
f.t=f.t[:i]+"""        kind: 'leap',
        code: 'rug, stove = 30, 10\\nfor night in range(50):\\n    go = rug // 10\\n    come = 3 * stove // 10\\n    rug = rug - go + come\\n    stove = stove + go - come\\nprint(rug, stove)',
        planks: ['20 20', '30 10', '0 40'],
        right: 1,
        why: 'Three leave the rug and three come back, every single night.',
"""+f.t[j:]
f.r("tell: ['Once it starts cloudy, once it starts clear. Then fifty nights each.', 'Both arrived at the same place, and there they stay.']",
"tell: ['Forty cats, fifty nights. Every night some leave the rug and some come back.', 'Nobody sat still, and the rug still has thirty.']")
f.r("code: 'rug, stove = 30, 10\\nprint(rug * 0.1, \"leave the rug\")\\nprint(stove * 0.3, \"come back to it\")\\nprint(rug / (rug + stove))'",
"code: 'for rug in [20, 30, 36]:\\n    stove = 40 - rug\\n    go = rug / 10\\n    come = 3 * stove / 10\\n    print(rug, go, come)'")
f.r("Settled does not mean it stands still. Forty cats, thirty on the rug and ten at the stove. One in ten leaves the rug: three. Three in ten leave the stove: three. They pass each other in the hall and the rug still has thirty. That is a steady state. Thirty to ten, the way 0.3 is to 0.1.",
"One in ten leaves the rug, three in ten leave the stove. Put all forty on the rug, or none, and after some nights it is thirty and ten all the same. Then three go, three come, and they pass each other in the hall. That is a steady state. Thirty to ten, the way 0.3 is to 0.1.")
i=f.t.index("  beacon: {"); j=f.t.index("  returns: [")
W='[[0.75, 0.5], [0.25, 0.5]]'; S='[[1, 0.0625], [0, 0.9375]]'
step='sky = [sum([a * b for a, b in zip(row, sky)]) for row in wheel]'
f.t=f.t[:i]+"  beacon: {\n"+job(4,'def sail(wheel, sky, hope):\n    pass',[
 (f'sail({W}, [0, 1], 0.4)','2'),
 (f'sail({W}, [0, 1], 0.375)','1'),
 (f'sail({W}, [0, 1], 0.6)','null'),
 (f'sail({W}, [1, 0], 0.7)','0'),
 (f'sail({S}, [0, 1], 0.85)','30'),
 (f'sail({S}, [0, 1], 0.86)','null'),
],[
 f'def sail(wheel, sky, hope):\n    for night in range(31):\n        if sky[0] * wheel[0][0] >= hope:\n            return night\n        {step}\n    return None',
],[
 (f'def sail(wheel, sky, hope):\n    for night in range(31):\n        if sky[0] >= hope:\n            return night\n        {step}\n    return None','gets her out on a clear night and forgets the second one'),
 (f'def sail(wheel, sky, hope):\n    for night in range(31):\n        if sky[0] * sky[0] >= hope:\n            return night\n        {step}\n    return None','uses the same chance twice, though clear likes to stay clear'),
 (f'def sail(wheel, sky, hope):\n    for night in range(31):\n        if sky[0] * wheel[0][0] > hope:\n            return night\n        {step}\n    return None','wants more than she hoped for, when exactly that would do'),
 (f'def sail(wheel, sky, hope):\n    for night in range(100):\n        if sky[0] * wheel[0][0] >= hope:\n            return night\n        {step}\n    return None','goes on looking when her food has run out'),
])+"""    ask: 'My sister needs two clear nights to get home. Starting when?',
    job: 'Write `sail(wheel, sky, hope)`. Return the first night when the chance of two clear nights in a row, that one and the next, is at least `hope`. Tonight is 0. If none by night 30, `None`.',
    given: { wheel: 'columns are tonight, rows are tomorrow', sky: 'chances for tonight, clear first', hope: 'the chance she wants, 0 to 1' },
    done: 'Two nights. Write it on my hand. Big letters.',
  },
"""+f.t[j:]
f.r("""{ call: 'after(["go", "up", "go", "in", "go", "in"], "go")', want: 'in' },""","""{ call: 'after(["go", "up", "go", "in", "go", "in", "go", "up"], "go")', want: 'up' },""")
f.r("slip: 'gives a tie to the later word' },","slip: 'gives a tie to the later word' },\n          { code: "+q('def after(said, word):\n    counts = {}\n    best = None\n    for a, b in zip(said, said[1:]):\n        if a == word:\n            counts[b] = counts.get(b, 0) + 1\n            if best is None or counts[b] > counts[best]:\n                best = b\n    return best')+", slip: 'gives a tie to the word that got to two first' },")
f.r("On a tie, the one that did so first. If nothing ever did, return `None`.","On a tie, the word that came after it earliest. If nothing ever did, return `None`.")
i=f.t.index("      who: 'A ferry inspector',"); j=f.t.index("    },\n    {\n      who: 'An open-air singer'")
f.t=f.t[:i]+"      who: 'A ferry inspector',\n"+job(6,'def worst(table, people):\n    pass',[
 ('worst([[0.5, 0.25], [0.5, 0.5]], [40, 40])','1'),
 ('worst([[0.5, 0.25], [0.375, 0.25]], [160, 20])','0'),
 ('worst([[0.5, 0.25], [0.5, 0.75]], [30, 50])','null'),
 ('worst([[0.5, 0.25], [0.25, 0.5]], [40, 40])','0'),
 ('worst([[0.5, 0, 0], [0.25, 0.75, 0], [0.25, 0, 1]], [100, 8, 50])','1'),
 ('worst([[1, 0.5], [0, 0]], [30, 0])','null'),
],[
 'def worst(table, people):\n    found = None\n    most = 0\n    for p in range(len(people)):\n        share = sum([row[p] for row in table])\n        lost = people[p] * (1 - share)\n        if lost > most:\n            most = lost\n            found = p\n    return found',
 'def worst(table, people):\n    lost = [n * (1 - sum(col)) for n, col in zip(people, zip(*table))]\n    if max(lost) == 0:\n        return None\n    return lost.index(max(lost))',
],[
 ('def worst(table, people):\n    lost = [1 - sum(col) for col in zip(*table)]\n    if max(lost) == 0:\n        return None\n    return lost.index(max(lost))','finds the biggest share, and forgets how many people that is'),
 ('def worst(table, people):\n    lost = [n * (1 - sum(row)) for n, row in zip(people, table)]\n    if max(lost) <= 0:\n        return None\n    return lost.index(max(lost))','counts who arrives at a pier, not who set out from it'),
 ('def worst(table, people):\n    lost = [n * (1 - sum(col)) for n, col in zip(people, zip(*table))]\n    return lost.index(max(lost))','blames pier 0 on a day when everybody arrived'),
])+"""      ask: 'People get on, and I cannot find where they get off.',
      job: 'Column `p` of `table` says which share of the people at pier `p` goes to each pier. Write `worst(table, people)`. Return the pier that loses most people on the way, the first on a tie. If nobody, `None`.',
      given: { table: 'columns: from which pier. Rows: to which', people: 'how many at each pier, from 0' },
      done: 'We found them. They were asleep in the back row.',
"""+f.t[j:]
f.r("""          { call: 'luck([[0.75, 0.5], [0.25, 0.5]], [0, 1, 0])', want: 0.125 },
""","""          { call: 'luck([[0.75, 0.5], [0.25, 0.5]], [1, 1, 0])', want: 0.25 },
""")
f.r("Write `luck(wheel, nights)`. `nights` starts with tonight, already known. Return the chance that all the others come exactly so.","`nights` starts with tonight, already known. Write `luck(wheel, nights)`. Return the chance that the rest come exactly as listed.")
f.save()
f=F('../moths/starwick-3.ts')
f.r("I say True when every tonight adds up to 1.","I say True when every column adds up to 1.")
f.save()
