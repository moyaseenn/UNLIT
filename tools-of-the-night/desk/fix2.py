R='/Users/yaseenmo/Developer/unlit/src/content/town/places/'
def go(name, subs):
    s=open(R+name).read()
    for a,b in subs:
        assert s.count(a)==1,(name,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+name,'w').write(s)
go('66-functional.ts',[
 ("`machines` is a dictionary: a name, and the function that goes with it. An order","`machines` is a dictionary with a function under each name. An order"),
 ("From `price`, use `a` and then `b`. From `price` again, `b` and then `a`. Return the smaller result.","Go two ways from `price`: `a` then `b`, and `b` then `a`. Return the smaller result."),
])
go('66-json.ts',[
 ("Under `lines` is a list, each line with its `coins`. Write `to_pay(text)`. It returns all the coins together. When `coins` is `null` or missing, add 2 for that line. A 0 stays 0.",
  "Under `lines` is a list, each line with its `coins`. Write `to_pay(text)`. It returns the total. When `coins` is `null` or missing, add 2. A 0 stays 0."),
 ("done: 'He turned the sound up. So he thinks I am deaf.'","done: 'He turned up the sound. He thinks I am deaf.'"),
 ("On paper, the last one says `null`.","On paper, behind the last one is `null`."),
 ("'a list of parcels, still only writing'","'a list of parcels, as text'"),
 ("'one parcel, still only writing'","'one parcel, as text'"),
 ("'a bill, still only writing'","'the whole bill, as text'"),
 ("'all the votes, still only writing'","'all the votes, as text'"),
 ("'the plan for the trip'","'the plan for the trip, as text'"),
])
