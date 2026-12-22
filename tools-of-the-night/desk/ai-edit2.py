p='/Users/yaseenmo/Developer/unlit/src/content/skills/ai.ts'
t=open(p).read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a)
    t=t.replace(a,b)
r("One has five moths, the other two lamps. Moths step one square, lamps slide in a straight line and catch what they land on, and after every turn a thrown wind (still, still, north, east) pushes one moth that hasn't hidden. Moths win by getting three across, lamps by leaving fewer than three.",
  "One has six moths in the back row, the other a single lamp. A moth steps one square. The lamp slides any way in a straight line and catches the moth it lands on, but never one with another moth right beside it. After every turn a thrown wind (still, still, onward, east) pushes one moth. Moths win when three are across, the lamp when three no longer can be.")
r("lessons: ['ai-hidden'], why: 'Only in the book. The Thing","lessons: ['ai-hidden'], why: 'Only in the book. The Thing")
r("asking how a creature could learn the best thing to do when the reward comes much later.","asking how animals might learn what is best from nothing but their own days.")
open(p,'w').write(t)
