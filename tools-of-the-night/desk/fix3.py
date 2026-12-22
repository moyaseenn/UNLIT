R={
'places/66-dfs.ts':[
("Do the steps from 0 up, each once, but first whatever a step needs, in the order listed. Return the order they get done. Steps that need each other in a circle: `[]`.",
 "Do steps 0, 1, 2 and so on, each once. Before a step, do what it needs, in the order listed. Return the order done. Steps needing each other in a circle: `[]`."),
],
'places/66-dijkstra.ts':[
("I pin a new note and leave the old one. Sorry, desk.","My desk is all notes. Half are out of date. Which first?"),
("who: 'A head doctor'","who: 'A tired doctor'"),
("Seven. For years I have been doing it in nine.","I have gone the wrong way since I was twelve."),
("I should have shown somebody this.","I wish I had told somebody that."),
],
'places/66-parallel.ts':[
("Five and five. She counted. I counted first.","She counted. I counted first. I counted right."),
("Six minutes wasted. Cooling. Wasted. It is called cooling.","Wasted minutes. Cooling. Wasted. It is called cooling."),
("Two ovens. And a roll left over, for you. Half.","Four stay cold. Saves coal. The cat is not happy."),
("The rolls go cold waiting for the loaves. They rest. Cold.","Rolls wait for loaves and go cold. They rest. They go cold."),
("for each load, the minutes per tray","each load\\'s minutes per tray, maybe none"),
("'[5, 8, 7]'","'[11, 5, 4]'"),
],
'moths/deepwick-6.ts':[
("code: 'line = deque([0])\\nwhile line:","code: 'from collections import deque\\nline = deque([0])\\nwhile line:"),
("        line: 3,\n        right: '    cave = line.popleft()'","        line: 4,\n        right: '    cave = line.popleft()'"),
]}
for f,rs in R.items():
    s=open(f).read()
    for a,b in rs:
        if s.count(a)!=1: print(f,s.count(a),a[:60])
        s=s.replace(a,b)
    open(f,'w').write(s)
