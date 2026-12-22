import re
P='/Users/yaseenmo/Developer/unlit/src/content/skills/math.ts'
t=open(P).read()
def rep(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:80]); t=t.replace(a,b)
def edit(i,end,lines=None,job=None,toy=None,add='',prs=()):
    global t
    s=t.index(f"id: '{i}', title:"); e=t.index(end,s); n=t[s:e]
    if lines: n=re.sub(r"lines: \d+",f"lines: {lines}",n)
    if job: n=re.sub(r"job: '[^']*'",lambda m:"job: '"+job+"'",n)
    if toy: n=re.sub(r"toy: '[^']*'",lambda m:"toy: '"+toy+"'",n)
    for a,b in prs:
        assert n.count(a)==1,(i,a); n=n.replace(a,b)
    if add: n=re.sub(r"(uses: \[[^\]]*)\]",lambda m:m[1]+''.join(', '+(u if u.startswith('salt.') else f"'{u}'") for u in add.split())+"]",n)
    t=t[:s]+n+t[e:]
B="      },\n"; F="    },\n"
edit('kite-post',B,45); edit('slip-reader',B,65); edit('button-box',B,80)
edit('crystal',B,90,'An empty file. A crystal is a few lines of text: corners with three numbers each, and edges between them. Build the turning matrices for the three directions, multiply them into one, turn every corner, press it flat onto the page, slide it to the middle and draw the edges on a grid of characters, one picture after the other. Every picture must come from one single matrix, and beside each one stands the shadow on the ground, which is another flat map of the same turned corners. The program checks for itself that no edge got longer or shorter by turning.',add='math.dot.length')
edit('crooked-picture',B,100,'An empty file. Somebody photographed a wall crooked, slid and slanted. You get the photo as a grid of tiles, and three places in it whose true position is known. Set up the unknown matrix with the row of ones, find it, undo it, and draw the straight picture tile by tile by asking for each tile where it came from. Refuse with a reason when the three places are on one line, and say how many times bigger the crooked one was. Then a second photo of the same wall, crooked in another way and showing more of the right side: lay both onto one straight wall, and say with one matrix where a spot in the first photo sits in the second.',
 'A frame in the yard that straightens anything and glues photos into one long wall. Your sister bends a drawing and gives you three corners, you get it back, then you swap.',add='math.coords.back')
edit('catapult',B,110); edit('pond',B,120); edit('tide-clock',B,135)
edit('moth-album',B,155,'An empty file. Thirty moths in a text file, each half a wing of 10 by 8 numbers, the other half is its mirror. Take the average wing away, find the strongest patterns with your own power method, one after the other, and store every moth in as few numbers as you can defend. Draw the average, the patterns and any moth from its few numbers. Name the nearest moth to a new wing, or say that it is none of them. Slide slowly from one moth to another through the few numbers, and cross two moths into a child. A small menu turns the pages, the new moths are saved with the old ones, and at the end stands how much was saved and what was lost.',add='65.save.json 65.ask.menu')
edit('math-final-foundry',F,140,prs=[("Then the orders: they ask for glasses, one table says what powders a glass takes in the old recipes, another what grains are in a powder, so the two have to be chained first. For each order print one way to mix its grains from the store,","Then the orders. They ask for glasses, one table says which old powders a glass takes, a second what grains were in those, so the two have to be chained first. A third says what is in the powders on the shelf today. For each order print one way to mix its grains from today’s shelf,")])
edit('math-final-ferry',F,180,prs=[("The captain’s notebook ends with four rules about matrices, among them","The captain’s notebook is written the way maths books write, with T: R² → R⁴ and sets in curly brackets, and ends with four rules about matrices, among them"),("Say of each whether","Say each in plain words, and whether")],add='math.sign.book math.sign.map')
edit('math-final-survey',F,210)
edit('math-final-rumour',F,180,prs=[("for up to ten people","for up to eight people"),("Play the story two hundred times from each start","Play the story a hundred times from each start")])
edit('math-final-bell',F,160); edit('math-final-theatre',F,250); edit('math-final-curtain',F,165)
edit('math-final-lamps',F,150,prs=[("find both slopes with the chain rule by walking back through the steps, and take one step downhill.","write the whole price as one Σ, find both slopes with the chain rule by walking back through the steps, and take one step downhill."),
 ("read a year of nights (wind, damp, age of the wick, out or not). Bring the columns to the same scale.","read three hundred notes from a stormy autumn (wind, damp, age of the wick, out or not, about one lamp in eight went out). Bring the columns to the same scale, and say which two of the three clues tell nearly the same story."),
 ("Keep a part of the year back","Keep a part of the notes back")],add='math.sign.sum math.data.angle')
open(P,'w').write(t)
