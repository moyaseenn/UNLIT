// who has which face: beards, scarves with the new hair, grown-up round cheeks. node --import ./hook.mjs who.mjs <copy>
const root = process.argv[2], { featuresOf, OWN } = await import(`${root}/src/world/life/town/looks.ts`), { PAINTED } = await import(`${root}/src/world/life/town/painted.ts`)
const all = PAINTED.map(p => { const look = { build: p[1], head: p[2], extra: p[3] || undefined, skin: p[5] }; return [p[0], { ...featuresOf(look, p[4]), ...(OWN[p[0]] ?? {}) }, p[1]] })
console.log('beards:', all.filter(a => a[1].beard).map(a => `${a[0]} ${a[1].beard}`).join(', '))
console.log('scarves:', all.filter(a => a[1].top === 'headscarf').map(a => a[0]).join(' '))
console.log('cheeks:', all.filter(a => a[1].cheek > 0.7 && a[1].old > 0.3).map(a => a[0]).join(' '))
