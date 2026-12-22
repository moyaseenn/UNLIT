# Her real 3D house, photographed in the browser (Dec 21, 2026)

These are Kassondra Krahn's, from her own viewer at https://www.artstation.com/embed/18312275. We look, we measure, we learn. Not one stroke, picture or shape of hers goes into our game, and nothing is taken out of the viewer. This folder stays out of git.

**Which picture is what.** `front`, `left`, `right` are the whole house from three angles. `near`, `sign`, `roof`, `side-roof`, `wall`, `spout`, `stairs`, `left-beams`, `ground` are close. `-lit` is the finished picture. `-paint` is only her paint with every light off. `-shape` is the bare model. `-gloss` is where it shines. `-all-layers` shows them in bands.

**What the paint alone teaches (look at every `-paint` picture before you paint anything).**
- It already looks almost finished: lines, dark corners, light edges, orange wear, rust, half drawn bricks are all paint.
- The paint is darker and cooler than the lit picture (turquoise is clearly bluer, plaster and stone clearly less yellow). The warm lamp and a last push of contrast make it glow. If you mix the lit colours into the paint it can only be right from one side.
- Her black lines are brush lines: soft at the rim, they swell and run out, some are doubled, hardly one is straight. None is a clean vector edge.
- Every material has its own kind of line. Wood: long thin ones that follow the grain, dark cuts that come in from the ends and fade. Stone: a wobbly line round each block, soft lighter inside. Tiles: red paint torn at its lower end into ragged black fingers, a worn brown rim where the next tile sat. Metal: hardly any lines, big soft patches from near black to pale lilac, a pale line along each rim, rust that eats in from the joints with a rough edge.
- Between the colour and the black there is nearly always a third thing: a broken strip of orange (worn paint), a pale strip (rubbed edge) or a dark soft tone (dirt in the corner).
- Big quiet areas are never flat: two or three soft tones that follow the form, a few long strokes you can still see.
- Rope is gray in the paint, not yellow. The lamp makes it golden.

**Plain paint colours:** the corrected list is at the end of this file. An earlier list here was too gray (read from a wide-colour .jpg as if it were sRGB) and is gone.

**How to drive the viewer** (only in the browser pane, never with a script against the site): the play button in the middle, then the button with three slanted lines at the top right shows the layers in bands, a click inside a band shows only that layer, the button again goes back. Dragging turns the house, scrolling zooms, a double click puts the camera back.


---
**Careful with every colour above (street, 6:40 PM).** The .jpg pictures here are saved in the Mac's own wide colour space (Display P3), her official .webp pictures are normal sRGB. Read straight out of the .jpg, every colour comes out too gray. Proof: her finished turquoise reads 61c9b8 in front-lit.jpg, 21ccb8 after converting, and 15cdb3 in her official picture 10. Red: e74541, fb3037, fc3033. Wall: f3c180, fdbf75, fec074. The background: 465864, 415965, 435a67.

So: measure and compare only with the converted copies in `srgb/` (same names, .png). Your eyes were fine, only the numbers were off.

**The same paint colours as real screen (sRGB) numbers, use these:**
turquoise arch 0bb9bb, posts 00c5c1, eave posts 15bab1 to 339a87 · red beam ff212a to df2329, its lower edge c62111, bench f82d37 · plaster of the tub d9b17d · wall dcae76 to d7af7b, bricks d99b63 · cream stones ce9b5f to d3a46d · tiles fc0f18 at the top, c6151d, a12128 low down, their worn rims 8d391f · discs 9e1b22 · door red a02125, light 8d1517 to ae3031 · iron 564e50 and 343434 · lattice 092327 to 07403a · boards behind it 4a1d00 to 5c2b06 · steps 4e4845 to 695e5b with moss · rocks grays · metal 383332, 695e5c, 736768, pale a29091 to a89698, rust 884a00 to 8a5431 · knob 322d2c, 635c5c, edge 847772 · pots 997e46, 8a7737, 7f682a · stems 2d5f28 and 1a3b17 · big leaf 223007 with lines and a burnt rim · grass blades 70a12d to 5d5d24 · ground 4a5800 to dark · rails 532f1a to 763a1c, posts 7a3f22, step planks 724b28 · side beams 6e7255 to 617a61 over brown, their ends a55832 · sign planks be7e5f in the middle to 512d1c at the rim, letters f0eff1 with gray · rope 686654, 655f4e.
