import sys
def sub(f, pairs):
    s=open(f).read()
    for a,b,*n in pairs:
        n=n[0] if n else 1
        assert s.count(a)==n,(f,a,s.count(a))
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('places/math-matvec.ts',[
("Hear that? No? I will play it louder. With my elbows.","Hear that? No? Then louder. I have elbows."),
("one row per pipe, one number per key","a row per pipe, across the keys",3),
("So that is what my organ hums when I am asleep.","So that is what it hums when I sleep."),
("That one. Poor thing. I will sew it a new wire.","That one. Poor thing. Hand me the pliers."),
("a row per town, a price per fruit","one row of fruit prices per town"),
("a row per kind, a number per part","one row of parts per kind"),
])
sub('places/math-multiply.ts',[
("Further out than I thought. I have been waving at nothing.","So far out? I have been waving at nothing."),
("One glass. So now I have a hand free. For tea.","And now I have a hand free for tea."),
("a row per box, a number per cake","one row of cakes per box"),
("a row per cake, a number per ingredient","one row of ingredients per cake"),
("speed = speed + 1\\nspeed = speed * 2","speed = speed + 2\\nspeed = speed * 2"),
("You did this for the organ. One glass is one set of wires. Here you do it twice.","One glass is one set of organ wires. Same sum. Here the light goes through two."),
("A glass needs rows as long as the one before has rows. If one does not fit, return `[]`.","Each needs as many numbers in a row as the glass before has rows. If not, return `[]`."),
])
sub('places/math-octave.ts',[
("So it is a mask. All these years I polished around it.","A mask. And for years I have polished around it."),
("Meant. Of course it was. The old lamplighter never forgot dots.","Meant. The old lamplighter forgot birthdays, comma, never dots."),
("The whole second row. The whole of it. I stand corrected, comma.","Two of everybody. The whole row. How generous, full stop."),
("Two roads. One you built downstairs. The other you built for the woman with the lenses.","Two roads. One is from downstairs. The other is how the lenses next door are stacked."),
])
sub('moths/starwick-1.ts',[("I say if your arrow makes a square corner with mine.","I say if our two arrows make a square corner.")])
