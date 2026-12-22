D='/Users/yaseenmo/Developer/unlit/src/content/town/places/'
def ed(f,ps):
    s=open(D+f).read()
    for a,b in ps:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(D+f,'w').write(s)
ed('ml-final.ts',[("new: 'nights that are not in it'","new: 'nights that came later'")])
ed('ml-sequence.ts',[("'So it was only good night. Then I can sleep. Sleep.'","'It was only good night. Then I can sleep. Sleep.'")])
