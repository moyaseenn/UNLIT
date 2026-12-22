// Writes the body's two shaders as the game makes them (with and without a sheet) so that gl/check can compile them: node --import ./hook.mjs shader.mjs <copy>
import { writeFileSync } from 'node:fs'
const root = process.argv[2], T = await import(`${root}/node_modules/three/build/three.module.js`), B = await import(`${root}/src/render/paint/body.ts`), Body = B.Body ?? Object.values(B).find(v => typeof v === 'function' && /^class/.test(String(v)) && /this\.material/.test(String(v)))
const ink = { shared: {}, follow: m => m, forget() {} }, g = new T.BufferGeometry()
for (const [name, o] of [['sheet', { sheet: {}, soft: true, floor: 1 / 3 }], ['strips', { floor: 1 / 3 }], ['two', { sheet: {}, soft: true }]]) {
  const b = new Body(ink, g, { bones: 2, number: 247, ...o }), m = b.material, D = Object.entries(m.defines).map(([k, v]) => `#define ${k} ${v}`).join('\n')
  for (const [k, s] of [['vert', m.vertexShader], ['frag', m.fragmentShader]]) writeFileSync(`gl/${name}.${k}`, `#version 410 core\n${D}\n${s.replace(/#version[^\n]*\n/, '')}`)
}
console.log('written')
