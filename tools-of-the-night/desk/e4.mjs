import fs from 'fs'
const f='/Users/yaseenmo/Developer/unlit/src/content/town/places/ml-cluster.ts'
let s=fs.readFileSync(f,'utf8')
const wall='def relocate(points, centers):\n    flocks = [[] for c in centers]\n    for sheep in points:\n        gaps = [abs(sheep - c) for c in centers]\n        flocks[gaps.index(min(gaps))].append(sheep)\n    return [sum(f) / len(f) if f else c for c, f in zip(centers, flocks)]\n\n'
const sort='    flocks = [[] for c in centers]\n    for sheep in points:\n        gaps = [abs(sheep - c) for c in centers]\n        flocks[gaps.index(min(gaps))].append(sheep)\n    return flocks'
const loop='def settle(points, centers):\n    while True:\n        new = relocate(points, centers)\n        if new == centers:\n            break\n        centers = new\n'
const q=x=>"'"+x.replace(/\n/g,'\\n')+"'"
const W=[
 [wall+'def settle(points, centers):\n    centers = relocate(points, centers)\n'+sort,'moves the dogs once and goes to bed'],
 [wall+'def settle(points, centers):\n'+sort,'sorts the sheep before a single dog has moved'],
 [wall+'def settle(points, centers):\n    new = relocate(points, centers)\n    while new != centers:\n        centers = new\n        new = relocate(points, centers)\n    return centers','gives back where the dogs lie, and nobody sees the flocks'],
]
const nl='\n          '
s=s.replace("return flocks',\n        ],\n        wrong: [],",()=>"return flocks',"+nl+q(wall+loop+sort)+",\n        ],\n        wrong: ["+W.map(([c,l])=>nl+`{ code: ${q(c)}, slip: '${l}' },`).join('')+"\n        ],")
fs.writeFileSync(f,s)
