import fs from 'fs'
const f='/Users/yaseenmo/Developer/unlit/src/content/town/places/ml-cluster.ts'
let s=fs.readFileSync(f,'utf8')
const r=(a,b)=>{if(s.split(a).length!==2)throw new Error('not once: '+a);s=s.replace(a,()=>b)}
r('Two for Pancho, one for Nube. I did not even yawn.','Two for Pancho, one for Nube. I hardly yawned.')
r(/job: 'Finish `relocate.*',/.exec(s)[0],"job: 'Finish `relocate(points, centers)`. First every sheep picks its nearest dog, the earlier on a draw. Only then each dog moves to the average place of its sheep. Return the new places. Without sheep, a dog stays.',")
r('First everybody chooses, while the dogs lie still. Then the dogs move, while the sheep stand still.','First the sheep choose, while the dogs lie still. Then the dogs move.')
r('I let a dog move too early once. The next sheep measured to where he was going, not where he lay.','I let a dog go too early once. The next sheep measured to a dog who had already left.')
r(/job: 'Each plan is a list.*',/.exec(s)[0],"job: 'Write `enough(points, plans, far)`. Find the first plan where every sheep is at most `far` from its nearest dog. Return how many dogs that plan has. If no plan will do, return `None`.',")
r("plans: 'the places he has in mind'","plans: 'lists of dog places, fewest dogs first'")
r(/job: 'A place is `\[x.*',/.exec(s)[0],"job: 'A walk is the steps across plus the steps up or down. Everybody takes the shortest, the earlier pot on a draw. Write `queues(people, pots)`. Return how many people come to each pot.',")
r("people: 'where each person lives', pots: 'where each pot stands'","people: 'where each one lives, across and up', pots: 'where each pot stands, across and up'")
r(/job: 'Everybody lives on one.*',/.exec(s)[0],"job: 'All the homes are on one road. Write `host(homes)`. If everybody walked to one home, how far is that, all walks added up? Return the name where it is least, the first on a draw.',")
s=s.replaceAll("    return [sum(f) / len(f) if f else c for c, f in zip(centers, flocks)]","    new = []\\n    for dog, flock in zip(centers, flocks):\\n        if flock:\\n            dog = sum(flock) / len(flock)\\n        new.append(dog)\\n    return new")
r("call: 'settle([1, 2, 3, 8, 9, 10], [1, 2])'","call: 'settle([1, 2, 3, 8, 9, 10], [10, 12])'")
r("{ call: 'jars([2, 3, 20, 4, 5])', want: [[2, 3, 4, 5], [20]] },","{ call: 'jars([2, 3, 20, 4, 5])', want: [[2, 3, 4, 5], [20]] },\n          { call: 'jars([1, 12, 30, 13, 1, 1])', want: [[1, 1, 1, 12, 13], [30]] },")
fs.writeFileSync(f,s)
