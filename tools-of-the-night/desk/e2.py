D='/Users/yaseenmo/Developer/unlit/src/content/town/places/'
def ed(f,ps):
    s=open(D+f).read()
    for a,b in ps:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(D+f,'w').write(s)
ed('ml-final.ts',[("'It fits on a napkin. The long one props my door.'","'A napkin will do. The long one props my door.'"),
 ("pick_rule([9, 3, 8], 0)', want: 2","pick_rule([9, 6, 3, 7], 0)', want: 3")])
ed('ml-sequence.ts',[("'My hooks still glow from his last night. What did he say?'","'My hooks still glow from that night. What was said?'"),
 ("'So he did say good night. I can sleep. Sleep.'","'So it was only good night. Then I can sleep. Sleep.'")])
ed('ml-attention.ts',[(r"""{ code: 'def asks(points, enough):\n    n = 1\n    while True:\n        weights = [2 ** (n * p) for p in points]\n        if max(weights) >= enough * 10:\n            return n\n        n += 1', slip: 'looks at the weight alone and forgets to share it out' }""",
 r"""{ code: 'def asks(points, enough):\n    for n in range(1, 4):\n        weights = [2 ** (n * p) for p in points]\n        if max(weights) / sum(weights) >= enough:\n            return n\n    return n', slip: 'gives up after three asks, and one of them needs more' }""")])
