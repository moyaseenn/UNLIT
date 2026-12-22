p='/Users/yaseenmo/Developer/unlit/src/content/town/places/65-params.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80])
    s=s.replace(a,b)
def cut(a,b,new):
    """replace from a (kept out) up to b (kept)"""
    global s
    i=s.index(a); j=s.index(b,i)
    s=s[:i]+new+s[j:]
# floor 0
r("When the call leaves `each` out, it is 3.","When the call leaves `each` out, use 3.")
r("'If the call says nothing, I use the one written up there.'","'When the call leaves `up` out, I use the 1 from the first line.'")
r("'The usual goes in the first line, after an `=`, next to its name.'","'The usual goes in the first line, after an `=`. Names that have one stand last in the row.'")
# floor 1
r("""          { setup: 'def blend(sugar, ice):\\n    return str(ice) + " ice, " + str(sugar) + " sugar"\\ncold = 0\\nsweet = 3', want: '0 ice, 3 sugar' },
          { setup: 'def blend(ice, sugar):\\n    return str(ice) + " ice, " + str(sugar) + " sugar"\\ncold = 2\\nsweet = 0', want: '2 ice, 0 sugar' },
""","""          { setup: 'def blend(sugar, ice):\\n    return "SUGAR " + str(sugar) + ", ICE " + str(ice)\\ncold = 0\\nsweet = 3', want: 'SUGAR 3, ICE 0' },
          { setup: 'def blend(ice, sugar):\\n    return "ICE " + str(ice) + ", SUGAR " + str(sugar)\\ncold = 2\\nsweet = 0', want: 'ICE 2, SUGAR 0' },
""")
r("""          { code: 'blend(ice=cold, sugar=sweet)', slip""","""          { code: 'print(str(cold) + " ice, " + str(sweet) + " sugar")', slip: 'writes the glass by hand and never asks the blender' },
          { code: 'blend(ice=cold, sugar=sweet)', slip""")
r("'`blend` takes `ice` and `sugar` and gives back the glass. On the new blender they come in the other order. Show the glass for `cold` ice and `sweet` sugar. Use one line for both blenders.'",
  "'`blend` makes a glass from `ice` and `sugar`. The new one takes them in the other order. Call `blend` with `cold` as `ice` and `sweet` as `sugar`, and show what comes back.'")
r("""print(badge(team="Owls", name="Ana"))',""","""print(badge(team="Owls", name="Ana"))\\nprint(badge("Bo", team="Owls"))',""")
r("""'In a plain call I fill the hooks from left to right, and I never ask if that makes sense. When you write `ice=cold`, I look for the hook called ice and hang it there, wherever it is. The left side is the function\\'s name for it. The right side is yours.'""",
  """'A plain call fills the hooks from left to right, and I never ask if that makes sense. For `ice=cold` I look for the hook called ice and hang your `cold` there. Left of the `=` is the blender\\'s name, right of it is yours. You can mix the two ways. Then the plain ones go first.'""")
# floor 2
cut("""    {
      task: {
        mode: 'stdout',
        starter: 'def drop(jar""","""      opener: {
        kind: 'leap',""","""    {
      task: {
        mode: 'function',
        starter: 'def drop(jar, coin=1):\\n    jar = jar + coin\\n\\ndef evening(jar, tips):\\n    drop(jar)\\n    for coin in tips:\\n        drop(jar, coin)\\n    return jar',
        checks: [
          { call: 'evening(12, [5, 2])', want: 20 },
          { call: 'evening(0, [])', want: 1 },
          { call: 'drop(3, 4)', want: 7 },
          { call: 'evening(30, [1, 1, 1])', want: 34 },
          { call: 'drop(9)', want: 10 },
          { call: 'evening(7, [10])', want: 18 },
        ],
        answers: ['def drop(jar, coin=1):\\n    return jar + coin\\n\\ndef evening(jar, tips):\\n    jar = drop(jar)\\n    for coin in tips:\\n        jar = drop(jar, coin)\\n    return jar'],
        wrong: [
          { code: 'def drop(jar, coin=1):\\n    return jar + coin\\n\\ndef evening(jar, tips):\\n    drop(jar)\\n    for coin in tips:\\n        drop(jar, coin)\\n    return jar', slip: 'hands back the new jar, and nobody takes it' },
          { code: 'def drop(jar, coin=1):\\n    jar = jar + coin\\n\\ndef evening(jar, tips):\\n    jar = drop(jar)\\n    for coin in tips:\\n        jar = drop(jar, coin)\\n    return jar', slip: 'waits for the new jar, but `drop` still hands back nothing' },
          { code: 'def drop(jar, coin=1):\\n    return jar + coin\\n\\ndef evening(jar, tips):\\n    jar = drop(jar)\\n    for coin in tips:\\n        drop(jar, coin)\\n    return jar', slip: 'keeps the first coin and loses all the tips' },
        ],
      },
      ask: 'Nobody tips an empty jar. The first coin is always mine.',
      job: 'Mend both. `drop(jar, coin)` returns the fuller jar. It drops 1 when `coin` is left out. `evening(jar, tips)` drops that 1 first, then every coin in `tips`. It returns the full jar.',
      given: { jar: 'coins in it already', coin: 'the coin going in, usually 1', tips: 'coins dropped in tonight' },
""")
r("'Names inside go out when I leave. Only `return` comes with me.'","'What I name inside is gone when I leave. Only `return` brings something out.'")
r("'def drop(jar, coin=1):\\n    return ___\\n\\njar = drop(___)\\nfor coin in tips:\\n    ___ = drop(___, ___)\\nprint(jar)'","'def drop(jar, coin=1):\\n    return ___\\n\\ndef evening(jar, tips):\\n    jar = drop(___)\\n    for coin in tips:\\n        ___ = drop(___, ___)\\n    return jar'")
r("'Two things are missing. One inside the function, one outside it.'","'Two things are missing. One inside `drop`, one wherever somebody calls it.'")
r("When the call is over the room goes dark. The only thing that leaves is what `return` carries, and it needs a name waiting outside, or it goes out too.","When the call is over the room is gone. Only what `return` carries gets out, and a name has to be waiting for it. If nobody ties one on, it is lost too.")
# beacon
r("""        { call: 'order("Lamplighter", "ginger", 0)', want""","""        { call: 'order("Lamplighter", "ginger", ice=0)', want""")
r("ask: 'I want one night off. The bar has to know by itself.'","ask: 'One night off. The bar has to know what everybody usually drinks.'")
r("When `ice` is 0, the end says `no ice`.","When `ice` is 0, it ends with `no ice`.")
r("done: 'Ginger, no ice. I still start one every night.'","done: 'Ginger, no ice. I had already started a mango.'")
# returns
cut("""      task: '65-params/b8',""","""      done: 'Paid. I should""","""      task: {
        mode: 'function',
        starter: 'def bill(nights, soups):\\n    pass',
        checks: [
          { setup: 'def stay(nights, guests=2, meals=0):\\n    return nights * guests * 5 + meals * 3', call: 'bill(4, 1)', want: 43 },
          { setup: 'def stay(nights, guests=2, meals=0):\\n    return nights * guests * 5 + meals * 3', call: 'bill(1)', want: 16 },
          { setup: 'def stay(nights, guests=2, meals=0):\\n    return nights * guests * 6 + meals * 2', call: 'bill(3, 0)', want: 36 },
          { setup: 'def stay(nights, guests=2, meals=0):\\n    return nights * guests * 6 + meals * 2', call: 'bill(soups=5, nights=2)', want: 34 },
          { setup: 'def stay(nights, guests=2, meals=0):\\n    return nights * guests * 4 + meals', call: 'bill(6)', want: 50 },
        ],
        answers: ['def bill(nights, soups=2):\\n    return stay(nights, meals=soups)', 'def bill(nights, soups=2):\\n    return stay(nights=nights, meals=soups)'],
        wrong: [
          { code: 'def bill(nights, soups=2):\\n    return stay(nights, soups)', slip: 'puts the soups where the guests belong' },
          { code: 'def bill(nights, soups):\\n    return stay(nights, meals=soups)', slip: 'has no usual number of soups, so a short call stops me' },
          { code: 'def bill(nights, soups=2):\\n    return nights * 10 + soups * 3', slip: 'works the price out itself, and is wrong when prices change' },
        ],
      },
      ask: 'Two to a room. Always two. How many soups, they tell me.',
      job: '`stay(nights, guests, meals)` returns a price and already knows the usual `guests`. Write `bill(nights, soups)`. It returns the price from `stay`, with `soups` as `meals`. Leave `guests` out. When `soups` is left out, use 2.',
      given: { nights: 'how many nights', soups: 'bowls of soup, usually 2' },
""")
r("ask: 'I say how many kites. The rest nobody ever tells me.'","ask: 'One kite, one box. Except the dragon. The dragon takes four.'")
r("'`boxes` returns `kits` times `per`, plus `spare`. A call gives `kits` first, then maybe `per`, usually 1. `spare` is usually 0. The first line has them in the wrong order. Mend it.'",
  "'`boxes` returns `kits` times `per`, plus `spare`. Only its first line is wrong. The order should be `kits`, `per`, `spare`. When a call leaves out `per`, use 1. When it leaves out `spare`, use 0.'")
r("{ kits: 'kite kits to pack', per: 'boxes for one kit', spare: 'extra boxes' }","{ kits: 'kites to pack', per: 'boxes for one kite', spare: 'extra boxes' }")
cut("""      task: '65-params/b6',""","""    },
  ],
}""","""      task: {
        mode: 'stdout',
        checks: [
          { setup: 'def cue(name, wait=3):\\n    return name + " in " + str(wait)\\ncast = ["Ana", "Rui", "Signe"]\\nlate = "Rui"', want: 'Ana in 3\\nRui in 0\\nSigne in 3' },
          { setup: 'def cue(name, wait=3):\\n    return name + " in " + str(wait)\\ncast = ["Rui", "Ana"]\\nlate = "Signe"', want: 'Rui in 3\\nAna in 3' },
          { setup: 'def cue(name, wait=5):\\n    return name + " in " + str(wait)\\ncast = ["Bo", "Ana", "Bo", "Lin"]\\nlate = "Bo"', want: 'Bo in 0\\nAna in 5\\nBo in 0\\nLin in 5' },
          { setup: 'def cue(name, wait=2):\\n    return "Psst, " + name + ", " + str(wait)\\ncast = ["Lin", "Signe"]\\nlate = "Signe"', want: 'Psst, Lin, 2\\nPsst, Signe, 0' },
        ],
        answers: [
          'for name in cast:\\n    if name == late:\\n        print(cue(name, 0))\\n    else:\\n        print(cue(name))',
          'for name in cast:\\n    if name == late:\\n        print(cue(name, wait=0))\\n    else:\\n        print(cue(name))',
        ],
        wrong: [
          { code: 'for name in cast:\\n    if name == late:\\n        print(cue(name, 0))\\n    else:\\n        print(cue(name, 3))', slip: 'says 3 for the others, though `cue` knows better on other nights' },
          { code: 'for name in cast:\\n    print(cue(name))', slip: 'lets the late one wait like everybody else' },
          { code: 'for name in cast:\\n    if name == late:\\n        cue(name, 0)\\n    else:\\n        cue(name)', slip: 'makes every whisper and never shows one' },
        ],
      },
      ask: 'One of them is always late on. The others need no help.',
      job: '`cue(name, wait)` returns a whisper, and already knows the usual `wait`. Show the cue for every name in `cast`, in order. For `late`, the `wait` is 0. For the others, leave `wait` out.',
      given: { cast: 'names, in the order they go on', late: 'the one who is always late' },
      done: 'On time. He asked me if something was wrong.',
""")
open(p,'w').write(s)

p='/Users/yaseenmo/Developer/unlit/src/content/town/moths/saltwick-3.ts'
s=open(p).read()
cut("""        code: 'def tip(jar""","""      },
    },
    {
      lesson: '65-while'""","""        code: 'def split(coins, pockets=2):\\n    return coins // pockets\\n\\nprint(split(3, 12))',
        line: 4,
        right: 'print(split(12, pockets=3))',
        should: 'Split 12 coins over 3 pockets, and show what one pocket gets.',
""")
open(p,'w').write(s)
