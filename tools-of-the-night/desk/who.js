(async () => {
  const { places } = await import('/src/content/town/all.ts'), { islands } = await import('/src/world/islands/index.ts'), P = await import('/src/world/people.ts')
  const out = []
  for (const id of ['saltwick', 'deepwick']) {
    const isl = islands[id](); out.push('## ' + id)
    isl.lots.forEach((q, i) => {
      if (q.kind === 'house') { const o = places.get(q.id)?.owner; const l = o?.look; const c = l ? P.coloursOf(l, 11 + i * 3) : {}; out.push(`${i} ${q.id} OWNER ${o?.name}: ${l?.build} ${l?.head} ${l?.extra ?? ''} | ${c.skin} hair ${c.hair} top ${c.top} low ${c.low} trim ${c.trim}`) }
      else if (q.kind === 'set') { const set = isl.sets?.[q.id]; for (const e of set?.people ?? []) { const c = { ...P.coloursOf(e.look, e.seed), ...e.colours }; out.push(`${i} ${q.id} street s${e.seed} at ${e.at.join(',')}: ${e.look.build} ${e.look.head} ${e.look.extra ?? ''} holds ${e.holds ?? '-'} pose ${e.pose}${e.dark ? '/' + e.dark : ''} ${e.stroll ? 'strolls ' + e.stroll : ''} | ${c.skin} hair ${c.hair} top ${c.top} low ${c.low} trim ${c.trim}`) } if (!(set?.people ?? []).length) out.push(`${i} ${q.id} set, nobody`) }
      else out.push(`${i} ${q.id ?? ''} ${q.kind}`)
    })
  }
  return out.join('\n')
})()
