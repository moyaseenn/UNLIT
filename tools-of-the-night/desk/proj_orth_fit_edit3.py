B='/Users/yaseenmo/Developer/unlit/src/content/town/places/'
def go(name, pairs):
    s=open(B+name).read()
    for a,b in pairs:
        assert s.count(a)==1,(name,s.count(a),a[:90])
        s=s.replace(a,b)
    open(B+name,'w').write(s)
go('math-projection.ts',[("ask: 'Make the top number as small as it goes.'","ask: 'Walk until the reach is as short as it goes.'")])
go('math-orthogonal.ts',[
("ground = [1, 0]\\nladder = [2, 7]\\nk = sum([g * l for g, l in zip(ground, ladder)])\\nprint(k)\\nprint([l - k * g for g, l in zip(ground, ladder)])",
 "ground = [1, 0]\\npole = [2, 7]\\nk = sum([g * p for g, p in zip(ground, pole)])\\nprint(k)\\nprint([p - k * g for g, p in zip(ground, pole)])"),
("The second pair leans on each other, so I counted some of it twice.","The second two lean on each other, so I counted some of it twice."),
])
go('math-fit.ts',[
("loads = [2, 3]\\nminutes = [9, 11]\\nguess = 4\\nmisses = [m - guess * l for l, m in zip(loads, minutes)]","crates = [2, 3]\\nminutes = [9, 11]\\nguess = 4\\nmisses = [m - guess * c for c, m in zip(crates, minutes)]"),
("loads = [1, 3]\\nminutes = [5, 5]\\ntop = sum([l * m for l, m in zip(loads, minutes)])\\nbottom = sum([l * l for l in loads])","crates = [1, 3]\\nminutes = [5, 5]\\ntop = sum([c * m for c, m in zip(crates, minutes)])\\nbottom = sum([c * c for c in crates])"),
("forgive each other, and I never did.","forgive each other, which I never could."),
("No two are equally far.","One is always the furthest."),
("ready([1, 2, 3], [7, 5, 3], 9)","ready([1, 2, 3], [7, 5, 3], 11)"),
])
