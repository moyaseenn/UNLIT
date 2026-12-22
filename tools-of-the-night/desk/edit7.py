R='/Users/yaseenmo/Developer/unlit/src/content/town/places/'
def sub(name, pairs):
    p=R+name; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(name,s.count(a),a[:70])
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('65-csv.ts',[
 ("Add up how long the titles are, and show the total or `0`. Everything in a title counts, except the quotes that csv puts round it.","Add up the length of all titles and show it, or `0`. Everything in a title counts, but not the quotes csv puts round it."),
 ("'A sign painter'","'A film poster painter'"),
 ("'A bell ringer'","'A chess player'"),
 ("'Nia and Fox. Two ringers, six bells. We will manage.'","'Nia and Fox. Good. Two is all you need.'"),
])
sub('65-files.ts',[("Stop at the first line that says `CLOSE`, or at the end.","Stop at the first `CLOSE`, or at the end.")])
sub('65-records.ts',[("finds the first line that looks the same, so Bo is on line 1 twice","finds the first line like it, so Bo is line 1 both times")])
