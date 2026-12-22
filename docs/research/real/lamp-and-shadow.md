# A lamp at night, and the shadow it throws

Looked up December 21, 2026, 10 PM, by street, before `src/render/paint/passers.ts` and the light of the lit street. The math and most links are in `docs/pictures/alive/real-world/shadows.md`, here is only what we built on.

1. A lamp's shadow starts at the feet with no gap, points straight away from the lamp and is `s = h · x / (L - h)` long: under our 2.4 m lamps somebody 1.2 m tall throws one as long as they stand away from it.
2. It swings with `v · z / (x² + z²)`. Running past our own lamp posts that's most of a half turn in under a second. Nobody has to animate it, it comes out of where the lamp hangs.
3. Its edge is sharp at the feet and gets softer with the way: `lamp's width · (behind the body) / (lamp to body)` ([PCSS, NVIDIA](https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf)). Our glass is 17 cm wide.
4. How dark it is: that lamp's share of all the light there. Two lamps half fill each other's shadows. Its color is the paint without that lamp, never black.
5. Who carries the lantern in front has the shadow behind them. INSIDE did the same with its torch, as flat patches that turn round the feet ([Playdead](https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html)).
6. Simple shadows for people cost Unreal about 0.3 ms for the first and 0.05 ms for each more ([Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/capsule-shadows-overview-in-unreal-engine)). Ours are the real outline, at most 12 small pictures, 0.1 ms on the lowest setting.
7. Light from a small lamp falls off with the square of the way. A photo of an alley with one street lamp shows what that does: the wall is bright in one patch by the lamp, the ground is dark a few metres on, and the far end is nearly black.
8. A bulb needs 0.12 to 0.25 s to get bright ([Broadcom](https://docs.broadcom.com/doc/5989-2903EN)). It glows first, so the start is slow and the end is quick.

**Where we leave the real numbers on purpose:** shadows are more than twice as dark as they'd really be, or nobody would see them between two lamps. The dark spot under the feet is wider than real. Weak light counts for less than it should (`glow()` in `light.ts`), so there are pools with real dark between them. Our lantern is a good deal brighter than an oil lantern next to street lamps, because it has to lead.
