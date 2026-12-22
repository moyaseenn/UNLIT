import fs from 'fs'
const f='/Users/yaseenmo/Developer/unlit/src/content/town/places/ml-tree.ts'
let s=fs.readFileSync(f,'utf8')
const r=(a,b)=>{if(s.split(a).length!==2)throw new Error('not once: '+a);s=s.replace(a,()=>b)}
r("side: 'what `wrong` counts, one path at a time'","side: 'one path, the 1s and 0s'")
r("'I think of an animal. My sister always gets it in three.'","'She thinks of an animal. I need eleven questions. She needs three.'")
r("      task: 'ml-tree/0',\n",`      task: {
        mode: 'function',
        starter: 'def partition(rows, cut):\\n    pass',
        checks: [
          { call: 'partition([[1, 0], [5, 1], [3, 1], [2, 0]], 3)', want: [[0, 1, 0], [1]] },
          { call: 'partition([[1, 0], [5, 1], [3, 1], [2, 0]], 1)', want: [[0], [1, 1, 0]] },
          { call: 'partition([[7, 1], [6, 1]], 5)', want: [[], [1, 1]] },
          { call: 'partition([[2, 1], [2, 0]], 2)', want: [[1, 0], []] },
          { call: 'partition([], 5)', want: [[], []] },
          { call: 'partition([[5, 1], [8, 1], [1, 0], [7, 0], [9, 1], [9, 0]], 5)', want: [[1, 0], [1, 0, 1, 0]] },
        ],
        answers: [
          'def partition(rows, cut):\\n    left, right = [], []\\n    for wind, back in rows:\\n        if wind <= cut:\\n            left.append(back)\\n        else:\\n            right.append(back)\\n    return [left, right]',
          'def partition(rows, cut):\\n    left = [back for wind, back in rows if wind <= cut]\\n    right = [back for wind, back in rows if wind > cut]\\n    return [left, right]',
        ],
        wrong: [
          { code: 'def partition(rows, cut):\\n    left, right = [], []\\n    for wind, back in rows:\\n        if wind < cut:\\n            left.append(back)\\n        else:\\n            right.append(back)\\n    return [left, right]', slip: 'sends a wind of exactly the cut to the right' },
          { code: 'def partition(rows, cut):\\n    left, right = [], []\\n    for wind, back in rows:\\n        if wind <= cut:\\n            left.append(wind)\\n        else:\\n            right.append(wind)\\n    return [left, right]', slip: 'keeps the winds and forgets how it ended' },
          { code: 'def partition(rows, cut):\\n    left, right = [], []\\n    for wind, back in rows:\\n        if back == 0:\\n            left.append(back)\\n        else:\\n            right.append(back)\\n    return [left, right]', slip: 'sorts them by how it ended, which nobody knows beforehand' },
        ],
      },
`)
fs.writeFileSync(f,s)
