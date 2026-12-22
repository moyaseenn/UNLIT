// What living bodies need in engine's renderer, as exact changes. Looks for every place first and changes nothing if one of them is gone.
//   node tools/people/for-engine.mjs <folder with src/>          (--loose: do what fits, say what doesn't)
import { readFileSync, writeFileSync } from 'node:fs'
const root = process.argv[2], loose = process.argv.includes('--loose'), BODY = 'src/render/paint/body.ts'
const CHANGES = [
  ['four judges out of four: the brown line between light and shade gives it away', BODY,
    'mix(mix(mix(vec3(.10, .07, .07), vec3(.40, .20, .13), cut(d1 - .02)), vec3(.56, .52, .50), s1), vec3(.98), s2 * s1)', 'mix(mix(vec3(.10, .07, .07), vec3(.56, .52, .50), s1), vec3(.98), s2 * s1)'],
  ['finish() asks for the shadow since 9:35 PM: a body has asked for it at its corners already', BODY,
    '${HELP}${FINISH}\n', '${HELP}float shadow(vec3 S) { return vShade; } // a body has asked at its corners already\n${FINISH}\n'],
  ['a lamp straight in front makes a round body flat: its light always comes a little from the side and from above, like its black', BODY,
    '.multiplyScalar(on).addScaledVector(moon, 0.2 + 0.8 * (1 - on)).normalize()\n', '.multiplyScalar(on).addScaledVector(moon, 0.2 + 0.8 * (1 - on)).normalize()\n      if (some) D.set(0, Math.max(D.y, 0.5), 0).addScaledVector(R, this.hand * Math.max(x, 0.5)).addScaledVector(U, clamp(z, -0.2, 0.55)).normalize() // a lamp straight in front would make a round body flat\n'],
  ['no islands: with less noise in it the border of a light is one calm sweep on a round body', BODY,
    'float wob = (noise(vRest.xy * .55 + vRest.z * .3) - .5) * .16 +', 'float wob = (noise(vRest.xy * .55 + vRest.z * .3) - .5) * .06 +'],
  // two places of the sheet can have more than one drawing: the face for every way the eye can be, a side with and without the shadow of its wing
  ['places with several drawings, 1', BODY, 'uniform vec4 uFace, uFaces;', 'uniform vec4 uFrom[2], uTo[2]; uniform float uPick[2];'],
  ['places with several drawings, 2', BODY, 'uDial, uEye, uGround', 'uDial, uGround'],
  ['places with several drawings, 3', BODY,
    'if (at.x > uFace.x && at.x < uFace.z && at.y > uFace.y && at.y < uFace.w) { vec2 k = uFaces.zw / (uFace.zw - uFace.xy); at = uFaces.xy + vec2(uFaces.z * uEye, 0.) + (at - uFace.xy) * k; dx *= k; dy *= k; }',
    'for (int i = 0; i < 2; i++) { vec4 f = uFrom[i]; if (uPick[i] < 0. || vPaper.x < f.x || vPaper.x > f.z || vPaper.y < f.y || vPaper.y > f.w) continue; vec2 k = uTo[i].zw / (f.zw - f.xy); at = uTo[i].xy + vec2((uTo[i].z + 4. / float(textureSize(tSheet, 0).x)) * uPick[i], 0.) + (vPaper - f.xy) * k; dx *= k; dy *= k; } // four dots lie between two drawings'],
  ['places with several drawings, 4', BODY, "  /** where the face lies on the sheet: left, top, right, bottom. And its pictures side by side: left, top, width of one, height */\n  face?: [Vector4, Vector4]",
    '  /** Up to two places of the sheet that were drawn more than once (the face for every way the eye can be, a side with and without its wing): where such a place lies (left, top, right, bottom) and where its first drawing lies, the others beside it with four dots between them (left, top, wide, high). All 0..1 */\n  again?: [Vector4, Vector4][]'],
  ['places with several drawings, 5', BODY, 'uFace: { value: o.face?.[0] ?? new Vector4(9, 9, 9, 9) }, uFaces: { value: o.face?.[1] ?? new Vector4() }, uEye: { value: 0 },',
    'uFrom: { value: [0, 1].map(i => o.again?.[i]?.[0] ?? new Vector4(9, 9, 9, 9)) }, uTo: { value: [0, 1].map(i => o.again?.[i]?.[1] ?? new Vector4()) }, uPick: { value: [0, -1] },'],
  ['places with several drawings, 6', BODY, '  /** which picture of the face it shows */\n  set eye(n: number) { this.u.uEye!.value = n }',
    '  /** which drawing of a place it shows (look.again), -1 = the one on the body itself */\n  pick(place: 0 | 1, drawing: number): void { (this.u.uPick!.value as number[])[place] = drawing }'],
]
const files = new Map(), read = f => files.get(f) ?? (files.set(f, readFileSync(`${root}/${f}`, 'utf8')), files.get(f)), gone = []; let done = 0, there = 0
for (const [why, f, a, b] of CHANGES) { const s = read(f), n = s.split(a).length - 1; if (n === 1) { files.set(f, s.replace(a, () => b)); done++ } else if (s.includes(b)) there++; else gone.push(`${f}: ${why}`) }
if (gone.length) console.log('not found:\n  ' + gone.join('\n  ')); if (gone.length && !loose) { console.log('nothing changed'); process.exit(1) }
for (const [f, s] of files) writeFileSync(`${root}/${f}`, s); console.log(`${done} changes, ${there} were there already`)
