# What people put into the gaps of houses 1 to 10, and why it isn't that, in the house's own story.
import re,json
F={
'65-strings':[
 (['"HELLO"'],'has quotes inside the quotes, and one pair is there already'),
 (['print("HELLO")'],'has a whole line between the quotes, and only your word goes there'),
],
'65-names':[
 (['passenger',''],'puts the name on both lines, so nobody hears that they are boarding'),
 (['','"NOW BOARDING"'],'says NOW BOARDING twice and never who'),
 (['passenger','"NOW BOARDING"'],'has the two lines the wrong way round'),
 (['"Now boarding"',''],'has small letters, and the sign wants big ones'),
 (['','"Ida and Ada"'],'types one name, so everybody is called Ida and Ada'),
 (['','Otto'],'looks for a lantern called Otto, and his name hangs in `passenger`'),
],
'65-variables':[
 (['','- 2'],'starts 2 below the water, and the sea floor is 3 below it'),
 (['','* 3'],'makes the pile 3 times as high, and it only starts lower'),
 (['','- 0'],'starts the pile at the water, and it stands on the sea floor'),
 (['* 3',''],'makes every crate 3 high, and they are only 2'),
 (['- 2',''],'takes 2 away, and every crate makes the pile higher'),
 (['** 2',''],'multiplies the crates by themselves. One star is enough'),
 (['* 2 - 3',''],'goes down to the sea floor twice'),
 (['2',''],'puts two things side by side and never says what to do'),
 (['','3'],'puts `pile` and 3 side by side and never says what to do'),
],
'65-first':[
 (['spare','',''],'makes only the spare bags, and the guests get none'),
 (['guests * spare','',''],'multiplies the two, and they only have to be counted together'),
 (['guests - spare','',''],'takes the spare bags away, and they come on top'),
 (['guests, spare','',''],'puts two numbers side by side and never adds them'),
 (['7','',''],"types tonight's 7, so every party gets 7 bags"),
 (['',' + bags',''],'glues a number to a word, and only a comma can do that'),
 (['',', "bags"',''],'shows the word twice and never the number'),
 (['',', guests',''],'shows the guests, and the spare bags are missing'),
 (['','','"sweets", bags'],'shows the bags again, and there are 3 sweets in each'),
 (['','','bags * 3'],'shows the number and forgets the word `sweets`'),
 (['','','"sweets" bags * 3'],'leaves the comma out, and I cannot read two things in one breath'),
 (['','','"sweets", 3'],'shows the sweets of one bag, not of all the bags'),
 (['','','"sweets", bags + 3'],'adds 3 once, however many bags there are'),
 (['','','"sweets", "bags * 3"'],'has quotes round `bags * 3`, so nobody works it out'),
 (['','','"sweets", guests * 3'],'counts for the guests only, and the spare bags stay empty'),
 (['','','sweets, bags * 3'],'leaves the quotes off, so I look for a lantern called sweets'),
],
'65-booleans':[
 (['<',''],'says no to exactly 20, and exactly 20 is allowed'),
 (['','>'],'says no to somebody who is exactly 10'),
 (['>=',''],'likes the heavy bags and stops the light ones'),
 (['','<='],'asks for 10 or less, and the rule is 10 or more'),
 (['>',''],'only likes bags that are too heavy'),
 (['','<'],'asks who is younger than 10'),
 (['==',''],'only likes a bag of exactly 20'),
 (['','=='],'only likes somebody who is exactly 10'),
 (['=<',''],'has the `=` in front, and I only know it at the end'),
 (['','=>'],'has the `=` in front, and I only know it at the end'),
 (['\u2264',''],'has the sign from school. Mine are two, first `<` and then `=`'),
 (['','\u2265'],'has the sign from school. Mine are two, first `>` and then `=`'),
 (['=',''],'has only a `=`, and that one never asks anything'),
 (['','='],'has only a `=`, and that one never asks anything'),
],
'65-conditions':[
 (['mast < 4','',''],'lifts it for the low boats and lets the tall ship wait'),
 (['mast <= 4','',''],'lifts it for everybody who fits under it anyway'),
 (['mast == 4','',''],'only lifts it for a ship that is exactly 4 high'),
 (['mast','',''],'never asks how high, so it goes up for everybody'),
 (['4','',''],'never asks about the ship, so it goes up for everybody'),
 (['mast = 4','',''],'has only a `=`, and that one never asks anything'),
 (['','"DOWN"',''],'says DOWN both times, and the tall ship waits for ever'),
 (['','','"UP"'],'says UP both times, so nobody ever walks over it'),
 (['','UP',''],'leaves the quotes off, so I look for a lantern called UP'),
 (['','','DOWN'],'leaves the quotes off, so I look for a lantern called DOWN'),
 (['','"up"','"down"'],'has small letters, and the sign wants big ones'),
],
'65-sequences':[
 (['','','peg'],'looks at the same peg twice'),
 (['','peg - 1',''],'counts the first peg as 1, and it is number 0'),
 (['','2',''],"types tonight's number, so it looks at the same peg every night"),
 (['','','1'],"types tonight's number, so it looks at the same peg every night"),
 (['','"peg"',''],'has quotes on `peg`, and a word is no number'),
 (['peg','shirts',''],'has the row and the number the wrong way round'),
 (['','','- 1'],'counts from the end, so it takes the last shirt of all'),
 (['','','shirts - 1'],'takes 1 away from the whole row, not from the number'),
],
'65-loops':[
 (['bell','',''],'looks for the bells in `bell`, and nothing hangs there yet'),
 (['"bells"','',''],'has quotes round it, so it rings the letters of the word'),
 (['2','',''],'goes through a number, and there are no bells in a number'),
 (['','"DING"',''],'types one sound, so every bell sounds the same'),
 (['','','"QUIET"'],'has the word there and never shows it'),
 (['','','QUIET'],'leaves the quotes off, so I look for a lantern called QUIET'),
 (['','','print(QUIET)'],'leaves the quotes off, so I look for a lantern called QUIET'),
 (['','','print("quiet")'],'has small letters, and the sign wants big ones'),
],
'65-functions':[
 (['print',''],'wants to show the price, and it has to hand it back'),
 (['','rate'],'hands back the price of one kilometer'),
 (['','km'],'hands back how far it is, not what it costs'),
 (['','18'],"hands back tonight's price, so every trip costs 18"),
 (['','"km * rate"'],'has quotes round `km * rate`, so nobody works it out'),
 (['','fare'],'hands back the whole machine, not a price'),
 (['fare =',''],'hangs the price up inside and then leaves with empty hands'),
],
'65-types':[
 (['"found"',''],'has quotes on the name, so it says found every night'),
 (['7',''],"types tonight's 7, and tomorrow somebody hands in something else"),
 (['','found'],'shows it twice and never asks what it is'),
 (['','type'],'never says whose type it wants, so `type` talks about itself'),
 (['','"type(found)"'],'has quotes round the question, so nobody asks it'),
 (['','type found'],'leaves the parentheses off, so `type` never gets the thing'),
],
}
q=lambda s: "'"+s.replace('\\','\\\\').replace("'","\\'")+"'" if "'" not in s else ('"'+s+'"' if '"' not in s else "'"+s.replace("'","\\'")+"'")
for id,fs in F.items():
    if id=='65-strings': continue   # in there by hand, its task is one line
    p=f'src/content/town/places/{id}.ts'; s=open(p).read()
    for g,t in fs:
        assert len(t.replace('`','').split())<=14,(id,t,len(t.split()))
    s=re.sub(r"\n        fills: \[\n(?:          .*\n)*        \],",'',s,count=1)   # what this script wrote before
    i=s.index('floors: ['); k=s.index('frame:',i)
    m=re.compile(r"\n( +)wrong: \[").search(s,k)
    nxt=re.search(r"\n    \},\n",s[i:]).start()+i      # the end of the first floor
    body='fills: [\n'+''.join(f"          [[{', '.join(q(x) for x in g)}], {q(t)}],\n" for g,t in fs)+'        ],'
    if m and m.start()<nxt:
        e=s.index('\n'+m.group(1)+'],',m.start()) if s[m.end()]=='\n' else s.index('],',m.start())-1
        e=s.index('],',e)+2
        s=s[:e]+'\n        '+body+s[e:]
    else:
        e=s.index('\n',s.index('answers:',k)); s=s[:e]+'\n        '+body+s[e:]
    open(p,'w').write(s)
print({k:len(v) for k,v in F.items()})
