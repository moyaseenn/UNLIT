p='/Users/yaseenmo/Developer/unlit/src/content/skills/ai.ts'
t=open(p).read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a)
    t=t.replace(a,b)
r("            { id: 'ai.search.loop',","            { id: 'ai.search.line', can: 'keep a line where you can take from the front or from the back (a deque), and say who comes out next', needs: ['65.lib.import', '65.list.out'], slips: ['The one who came in last always comes out first.', 'Taking from the front of a long list costs nothing.'], shows: ['write', 'read'] },\n            { id: 'ai.search.loop',")
r("needs: ['ai.bfs.path', '66.queue.deque', '66.graph.neighbours']","needs: ['ai.bfs.path', 'ai.search.line', '65.deep.group']")
r("needs: ['ai.search.loop', '66.stack.push']","needs: ['ai.search.loop']")
r("            { id: 'ai.ucs.trace',","            { id: 'ai.ucs.line', can: 'keep a line that always hands out the smallest one next (a heap), and put pairs of price and place in it', needs: ['ai.search.line', '65.tuple.many', '65.sort.pick'], mixes: ['ai.search.line'], slips: ['The whole line lies there sorted. (Only the first one is sure to be the smallest.)', 'If I put the place first and the price second, it still goes by price.'], shows: ['write', 'read'] },\n            { id: 'ai.ucs.trace',")
r("'ai.search.back', '66.heap.use'","'ai.search.back', 'ai.ucs.line'")
r("needs: ['ai.csp.write', '66.graph.neighbours']","needs: ['ai.csp.write', '65.deep.group']")
r("needs: ['ai.arc.check', '66.queue.deque']","needs: ['ai.arc.check', 'ai.search.line']")
r("needs: ['ai.bayes.words', '66.graph.neighbours']","needs: ['ai.bayes.words', '65.deep.group']")
r("prerequisites; '65.*' and '66.*' belong to Saltwick and Deepwick.","prerequisites. Outside Foxwick they are all in Saltwick ('65.*') or school\n * maths ('base.*'), so nobody has to go down Deepwick first.")
open(p,'w').write(t)
