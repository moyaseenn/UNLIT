// LIGHT THAT FALLS OUT OF A DOOR, as a fourth kind of veil (src/render/paint/veil.ts of the engine). Until the engine has it, this puts it into the page of my own pictures only, nothing on disk is changed.
// The list is BEAMS in src/paint.ts: c = the middle of the lit ground, a = half its width at the far end, b = half its length, away from the door. It is narrow at the door and wide out there, and only there when its zone is lit.
export const FRAG = `if (vH.x > 3.5) { // light out of a door: one clear brushed edge, a paler half near the door, gone at the far end. vH.z: how wide it is at the door
    float t = vP.y * .5 + .5, r = abs(vP.x) / mix(vH.z, 1., t) + noise(vM * vec2(.9, .35)) * .12 + noise(vM * vec2(3.1, 1.3)) * .05, far = t + noise(vec2(vM.x * .5, 1.7)) * .30 + noise(vM * vec2(2.3, .5)) * .10;
    float A = (1. - edge(.94, r)) * (.26 * (1. - edge(.94, far)) + .24 * (1. - edge(.60, far))) * vH.y * vH.w; if (A < .004) discard; o0 = vec4(vec3(1., .74, .38) * A, A * .30); return;
  }
  `
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('the engine has changed, not found: ' + a.slice(0, 60)); return s.replace(a, b) }
export async function beams(page, zone = 'p.zone') {
  await page.route(/\/veil\.ts(\?|$)/, async r => { const a = await r.fetch(); let s = await a.text(); if (!s.includes('vH.x > 3.5')) s = swap(s, 'if (vH.x > 2.5) {', FRAG + 'if (vH.x > 2.5) {'); await r.fulfill({ response: a, body: s }) })
  await page.route(/\/paint-tower\.ts(\?|$)/, async r => { const a = await r.fetch(); let s = await a.text(); if (!s.includes('BEAMS')) s = swap(s, 'veils: m.veils', `veils: [...m.veils, ...(theirs.BEAMS ?? []).map(b => ({ how: 4, c: b.c, a: b.a, b: b.b, k: b.k ?? 1, zone: ${zone}, seed: b.narrow ?? .45 }))]`); await r.fulfill({ response: a, body: s }) })
}
