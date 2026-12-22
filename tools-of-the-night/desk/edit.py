import re
p='/Users/yaseenmo/Developer/unlit/src/content/skills/base.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
def split(before_skill,lid,title,idea):
    """close the lesson before this skill and open a new one"""
    r("        { id: '"+before_skill+"', can:", "      ],\n    },\n    {\n      id: '"+lid+"', title: '"+title+"', isNew: true,\n      idea: '"+idea+"',\n      skills: [\n        { id: '"+before_skill+"', can:")
split('base.number.absolute','base-apart','How Far From the Floor','Three steps up or three steps down, it is three steps to the floor. Sometimes only the distance counts.')
split('base.fraction.decimal','base-point','The Point in the Middle','The places go on behind the point: tenths, hundredths, thousandths. So every part can be written like a normal number.')
split('base.number.scientific','base-tens','The Long Row of Zeros','Count the zeros in place of writing them. Then the width of a hair and the way to a star fit on one line.')
split('base.trig.circle','base-wheel','The Big Wheel','Walk along a wheel and watch two things: how far across you are and how high. They are called cosine and sine.')
r("id: 'base-wheel', title: 'The Big Wheel', isNew: true,\n      idea: 'Walk along a wheel and watch two things: how far across you are and how high. They are called cosine and sine.',\n      skills: [\n        { id: 'base.angle.radian'","id: 'base-rim', title: 'Along the Rim', isNew: true,\n      idea: 'You can say a turn in degrees, or by how far you walk along the rim of a wheel that reaches 1 out.',\n      skills: [\n        { id: 'base.angle.radian'")
r("idea: 'If what grew starts growing too, right away, one coin becomes 2.718. That number is called e.'","idea: 'A coin that doubles in a year becomes 2.718 when everything that grew starts growing too, right away. That number is called e.'")
r("'base.number.negative', 'base.place.value', 'base.prime.what', 'base.arith.order', 'base.number.odd', '65.range","'base.number.negative', 'base.place.value', 'base.prime.what', 'base.arith.order', 'base.number.odd', '65.range")
r("and rounds that up to whole people.","and rounds that up to whole people, so 30 on average gives exactly 33.")
r("how far it is from the chimney to the nearest corner of the bed. Write orders for somebody blindfolded who walks once round a small bed with three equal sides of 3 metres and ends up looking the way they started.","how far it is from the chimney to the corner of the bed that is furthest away. On another roof there is a bed with three equal sides of 3 metres. Write orders for somebody blindfolded who walks once round it and ends up looking the way they started.")
r("smallest first, or an empty list, and the program","smallest first, only one when the curve just touches, or an empty list, and the program")
r("title: 'The Big Wheel', lines: 30,","title: 'The Big Wheel', lines: 32,")
r("'65.list.build', '65.comp.list', '65.list.sort'","'65.list.build', '65.list.sort'")
r("(30 to 34 lines)","(32 to 34 lines)")
r("['base.arith.four', 'base.number.order'], shows: ['hand', 'say'], slips: ['Two minuses","['base.arith.four', 'base.number.order'], mixes: ['base.number.absolute'], shows: ['hand', 'say'], slips: ['Two minuses")
r("lessons: ['base-below'] }","lessons: ['base-below', 'base-apart'] }")
r("lessons: ['base-parts', 'base-cut', 'base-join'] }","lessons: ['base-parts', 'base-point', 'base-cut', 'base-join'] }")
r("lessons: ['base-squares', 'base-tiny'] }","lessons: ['base-squares', 'base-tiny', 'base-tens'] }")
r("lessons: ['base-wheel', 'base-waves'] }","lessons: ['base-rim', 'base-wheel', 'base-waves'] }")
open(p,'w').write(s)
m='/Users/yaseenmo/Developer/unlit/src/content/skills/math.ts'
t=open(m).read(); a="id: 'math.det.shape', can: 'find the area of a slanted box, a triangle between three places, or a squashed circle', needs: ['math.det.area', 'math.vector.between']"
assert t.count(a)==1; open(m,'w').write(t.replace(a,a[:-1]+", 'base.circle.area']"))
