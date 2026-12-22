B='/Users/yaseenmo/Developer/unlit/src/content/town/'
p=B+'places/ml-linear.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("Every one of them burned longer than I said. What did I miss?","They all burned longer than I said. What did I miss?")
open(p,'w').write(s)

p=B+'places/ml-perceptron.ts'
s=open(p).read()
r(r"""code: 'score = 2 * height - speed\nglow = "gold" if score >= 0 else "blue"'""",r"""code: 'glow = "blue"\nif 2 * height - speed >= 0:\n    glow = "gold"'""")
r("The gate opens when `height` is `mark` or more. Write `nudge(mark, height, person)`. Opened for a goat: `mark` goes up 1. Shut on a person: down 1. Otherwise leave it. Return the mark.",
  "The gate opens when `height` is `mark` or more. If it opened for a goat, `mark` goes up 1. If it stayed shut on a person, down 1. Write `nudge(mark, height, person)`. Return `mark`.")
# floor 1
r("          { call: 'push([0, 0], [4, 1], -1)', want: [-4, -1] },\n","")
r("Clues times weights, added up: `0` or more says `1`, below says `-1`. If that is not `truth`, add `truth` times its clue to each weight. Return the weights.",
  "Multiply each clue by its weight and add them up. `0` or more means `1`, below means `-1`. If that is not `truth`, each weight gains `truth` times its clue. Return the weights.")
r("tell: ['Three cousins gave directions. We are lost. Who loses how much trust?'","tell: ['Three cousins gave directions. We are lost, so the verdict is -1.'")
r(r"score += w * c\nsays = 1 if score >= 0 else -1\nprint(score, says)'",r"score += w * c\nprint(score)\nif score >= 0:\n    print(\"OPEN\")\nelse:\n    print(\"SHUT\")'".replace('\\"','"'))
r(r"'says = 1 if ___ >= 0 else -1\nif says == truth:",r"'if ___ >= 0:\n    says = 1\nelse:\n    says = -1\nif says == truth:")
r("done: 'Listens for bells now. Never told it to. Clever post.'","done: 'I never said a word about bells. It worked that out.'")
# floor 1 plain if in the answers and slips
A=s.index("starter: 'def push(weights, clues, truth):\\n    ',"); Z=s.index("starter: 'def push(weights, clues, truth):\\n    score")
seg=s[A:Z]
for op in ('>=','>'):
    seg=seg.replace(r"    says = 1 if score %s 0 else -1\n"%op, r"    if score %s 0:\n        says = 1\n    else:\n        says = -1\n"%op)
s=s[:A]+seg+s[Z:]
# floor 2: both helpers on the wall
A=s.index("starter: 'def push(weights, clues, truth):\\n    score"); Z=s.index("  beacon: {")
seg=s[A:Z]
OLD=r"def push(weights, clues, truth):\n    score = sum([w * c for w, c in zip(weights, clues)])\n    says = 1 if score >= 0 else -1\n    if says == truth:\n        return weights\n    return [w + truth * c for w, c in zip(weights, clues)]\n\n"
SAYS=r"def says(weights, clues):\n    score = weights[0] * clues[0] + weights[1] * clues[1]\n    if score >= 0:\n        return 1\n    return -1\n\n"
NEW=SAYS+r"def push(weights, clues, truth):\n    if says(weights, clues) == truth:\n        return weights\n    return [w + truth * c for w, c in zip(weights, clues)]\n\n"
assert seg.count(OLD)==5
seg=seg.replace(OLD,NEW)
seg=seg.replace(r"        score = weights[0] * clues[0] + weights[1] * clues[1]\n        if score >= 0:\n            said",r"        if says(weights, clues) == 1:\n            said")
seg=seg.replace(r"        score = weights[0] * clues[0] + weights[1] * clues[1]\n        said.append(\"OPEN\" if score >= 0 else \"SHUT\")".replace('\\"','"'),r"        said.append(\"OPEN\" if says(weights, clues) == 1 else \"SHUT\")".replace('\\"','"'))
seg=seg.replace(r"\n    score = ___\n    ...\n",r"\n    if ___ == ___:\n        ...\n")
s=s[:A]+seg+s[Z:]
r("Each visitor is `[clues, truth]`. Weights start at `[0, 0]`. For each one, the gate first says `OPEN` at `0` or more, otherwise `SHUT`. Then `push` corrects it. Return what it said, in order.",
  "`weights` start at `[0, 0]`. Each visitor brings `clues` and a `truth`. First `says` answers: `1` is `OPEN`, `-1` is `SHUT`. Then `push` corrects the weights. Return the words, in order.")
r("given: { visitors: 'clues, then `1` person or `-1` goat', weights: 'how much each clue counts', clues: 'height, then bells', truth: '`1` a person, `-1` a goat' }",
  "given: { visitors: '`[clues, truth]`, where `1` is a person' }")
# beacon
A=s.index("  beacon: {"); Z=s.index("  returns: [")
seg=s[A:Z]
o=r"clues[1]\n    return 1 if score >= 0 else -1\n"
assert seg.count(o)==7,seg.count(o)
seg=seg.replace(o,r"clues[1]\n    if score >= 0:\n        return 1\n    return -1\n")
s=s[:A]+seg+s[Z:]
r("The same visitors come every night. Weights start at `[0, 0]` and are kept. Write `nights(visitors, most)`. Wrong: at once, add `truth * clue` to each weight. Return each night\\'s mistakes, until a clean night or `most` nights.",
  "`weights` start at `[0, 0]`. When `says` is wrong, each weight gains `truth` times its clue at once. Write `nights(visitors, most)`. Return how many mistakes each night had. Stop after `most` nights, or after a night with `0`.")
r("given: { visitors: '`[clues, truth]`: `1` a person, `-1` a goat', most: 'after this many nights he gives up', weights: 'how much each clue counts', clues: 'height, then bells' }",
  "given: { visitors: '`[clues, truth]`, the same ones every night', most: 'after this many nights he gives up', weights: 'kept from one night to the next', clues: 'height, then bells', truth: '`1` a person, `-1` a goat' }")
r("done: 'Three bad nights, then a quiet one. Took me longer.'","done: 'Four nights, and it knew everyone. I still ask names.'")
# returns
r("""          { call: 'teach([[["my", "rose"], 1]])', want: { my: 0, rose: 0 } },""","""          { call: 'teach([[["pay", "pay", "now"], -1], [["pay", "dear", "dear"], 1]])', want: { pay: -1, now: -1, dear: 2 } },""")
r(r"        guess = 1 if total >= 0 else -1\n        if guess != truth:\n            for word in words:\n                worth[word] += truth\n    return worth',",r"        guess = -1\n        if total >= 0:\n            guess = 1\n        if guess != truth:\n            for word in words:\n                worth[word] += truth\n    return worth',")
r("slip: 'leaves out the words of letters he got right' },","""slip: 'leaves out the words of letters he got right' },
          { code: 'def teach(letters):\\n    worth = {}\\n    for words, truth in letters:\\n        total = 0\\n        for word in words:\\n            worth[word] = worth.get(word, 0)\\n            total += worth[word]\\n        if (total >= 0) != (truth == 1):\\n            for word in set(words):\\n                worth[word] += truth\\n    return worth', slip: 'changes a word once, though the letter said it twice' },""")
r("`1` is love, `-1` a bill. Words start at `0`. Add up a letter\\'s words: `0` or more means love. If wrong, add `truth` to its words. Write `teach(letters)`. Return every word and its number.",
  "Every word starts at `0`. Add up a letter\\'s words: `0` or more means love. If wrong, add `truth` to a word\\'s number each time it appears. Write `teach(letters)`. Return `{word: number}` for every word.")
r("given: { letters: 'each is `[words, truth]`, in the order read' }","given: { letters: '`[words, truth]`: `1` is love, `-1` a bill' }")
r("He guesses a size, then measures. Too small: add 1 to his guess. Too big: take 1 off. Right: keep it. Write `trust(guess, hands)`. Return how many hands until three right in a row, or `None`.",
  "After each hand, a guess too small goes up 1, too big goes down 1. Write `trust(guess, hands)`. Return how many hands he had measured when he got three right in a row, or `None` if never.")
open(p,'w').write(s)

p=B+'moths/dawnwick-2.ts'
s=open(p).read()
s=s.replace('counts','worth')
r("I say which of your two amounts pushes hardest.","I say which of your two pushes hardest, 0 or 1.")
r(r"""'w = 0\nfor x, truth in [[3, -1], [1, 1], [2, -1]]:\n    guess = 1 if w * x >= 0 else -1\n    if guess != truth:\n        w += truth * x\n        dark(x)\n    dark(w + 8)'""",
  r"""'w = 0\nfor x, person in [[3, False], [1, True], [4, True], [2, False]]:\n    opened = w * x >= 0\n    if opened and not person:\n        w -= x\n    if person and not opened:\n        w += x\n    dark(abs(w))'""")
r(r"code: 'guess = 1 if w * x >= 0 else -1\nif guess == truth:\n    w += truth * x\nprint(w)',"+"\n        line: 2",r"code: 'guess = -1\nif w * x >= 0:\n    guess = 1\nif guess == truth:\n    w += truth * x\nprint(w)',"+"\n        line: 4")
open(p,'w').write(s)
