(async () => {
  const { Mesher } = await import('/src/core/mesher.ts'); const { buildTown } = await import('/src/world/town.ts'); const { Kit } = await import('/src/world/kit.ts')
  const acc = {}, kitAcc = {}; let depth = 0
  for (const f of ['sheetAt', 'card', 'lathe', 'disc', 'crumple', 'tube', 'drape', 'leaf', 'ball', 'drum']) { const o = Mesher.prototype[f]; Mesher.prototype[f] = function (...a) { const b = this.faces, d = depth++; const r = o.apply(this, a); depth--; if (!d) { const c = this.faces; const q = acc[f] ??= [0, 0, 0]; q[0]++; q[1] += c[0] - b[0]; q[2] += c[1] - b[1] } return r } }
  let kd = 0
  for (const f of Object.getOwnPropertyNames(Kit.prototype)) { if (f === 'constructor' || typeof Kit.prototype[f] !== 'function') continue; const o = Kit.prototype[f]; Kit.prototype[f] = function (...a) { const b = this.m.faces, d = kd++; const r = o.apply(this, a); kd--; if (!d) { const c = this.m.faces; const q = kitAcc[f] ??= [0, 0, 0]; q[0]++; q[1] += c[0] - b[0]; q[2] += c[1] - b[1] } return r } }
  buildTown()
  const s = (o) => Object.entries(o).sort((a, b) => b[1][1] + b[1][2] - a[1][1] - a[1][2]).map(([k, v]) => k + ' n=' + v[0] + ' coarse=' + v[1] + ' trim=' + v[2]).join('\n')
  return s(acc) + '\n---- kit\n' + s(kitAcc)
})()
