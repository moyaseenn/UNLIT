(async () => {
  const { Easel, underLamp } = await import('/tools/paint/life/easel.ts'), { paintFace, herFace } = await import('/tools/paint/life/face.ts'), { faceRoom } = await import('/src/world/life/face.ts')
  const c = Object.fromEntries(Object.entries({ skin: '#f3ba8c', skinPale: '#fcd2a4', skinRed: '#e2866a', skinDeep: '#c4775c', hair: '#4b2f34', hairPale: '#74463c', white: '#fff4de', mouth: '#7a2230', tongue: '#e0705f', tooth: '#fff2da' }).map(([k, v]) => [k, underLamp(v)])), out = []
  for (const fine of [1, 0.8, 0.625, 0.625, 0.625]) { const r = faceRoom(fine), t = performance.now(), e = new Easel(...r.size); paintFace(e, [0, 0], c.skin, herFace(c), { middle: 1.072, fine }); const m = performance.now(); e.texture(); out.push(`${fine}: room ${r.size} paint ${(m - t).toFixed(1)} ms, texture ${(performance.now() - m).toFixed(1)} ms`) }
  return out.join('\n')
})()
