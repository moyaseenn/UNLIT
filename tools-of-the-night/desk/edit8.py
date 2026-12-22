p='/Users/yaseenmo/Developer/unlit/src/content/town/places/65-csv.ts'; s=open(p).read()
for a,b in [("Totals of `0` too.","Keep totals of `0`."),
 ("`bags.csv` has headings, blank rows, and rows of a name and a number. For each number above 0, write a row to `ship.csv`: the name, then twice the number.","`bags.csv` starts with headings, then rows of a name and a number, some blank. For each number above 0, write a row to `ship.csv`: name, then twice the number."),
 ("Tell them to make longer films.","Somebody tell them to use longer names.")]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(p,'w').write(s)
