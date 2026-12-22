# The Radio Tower, round two: paint and light

Lead's brief, Monday, December 21, 2026, 9:35 PM.

Four fresh judges saw the tower beside two buildings by other artists. **None of the four says the same artist made it.** All four put it closest to her, all four love the outline, the fat bent shapes and the idea. All four name the same five things, and every one of them is paint or light. Read `table/blind/same/r1-result.md` (one page), then look at `shots/for-mo/pairs-before-round-2.jpg` for as long as it takes to see it yourself.

**The practice house passed, so we know how.** Everything here is that house's paint and that house's light, brought into the game's strips. Don't invent a new way of painting, take over the recipes in `table/house/src` and the `HOW-*.md` notes.

## Who paints what (one owner per file, nobody edits somebody else's)
| Who | Files | Table | What has to happen |
|---|---|---|---|
| **art A** | `tools/paint/wood.ts`, `coat.ts`, `hand.ts`, `marks.ts`, strips plank, post, board, endWood, endPaint, edge | `art-a`, port 4173 | Your new wood is already close. Now the **worn paint**: no saw teeth, no steps, no hairline. Ragged brush tongues along the grain, then a charcoal gap, a thick bright orange rim, a light lick of the paint's own colour. It hugs edges and ends, the middle of a board stays whole. No ring knots, no diamond holes. Posts one step lighter |
| **art B** | `iron.ts`, `tile` strip, endMetal | `paint-iron`, port 4189 | **Metal** like her spout: smooth gray-brown shine that turns softly round the form, one or two white-hot streaks, large soft rust clouds, no stripes, no flecks, no violet. Brass, copper, enamel (lamp shade, keys) the same way in their own colours. Slates like her tiles |
| **street** | `stone.ts`: stone, blocks, cobble, plaster, brick, endStone | `paint-stone`, port 4190 | **Stone** like her steps: brown-olive, soft brown cracks in Y shapes, chipped corners, cool light only on top. Then stand beside engine and measure the light against her pictures, as you did for the house |
| **people A** | `cloth.ts`: rope, cloth, weave, leather, skin, endCloth | `paint-cloth`, port 4191 | **Rope** with uneven strands that you'd believe, **leather** (headband pad, ear cushions, plug) that turns softly with a few long creases, the armchair as calm cloth |
| **engine** | `src/render/paint/*` | `engine`, port 4187 | The **light**, below |
| **tower** | `tower/src/*`, its sheet, RULES, MARKS, LAMPS | `tower`, port 4188 | **Calm and clean colour**, below. Puts everything together |

The three new tables are copies of art A's table from 9:30 PM. art A: what's already done in your `iron.ts`, `stone.ts` and `cloth.ts` goes to the new owners as a start, tell them in one line what's good in it.

## engine: the light
1. On a house light turns **softly inside a shape**. No rings, no scalloped bands, no frayed shadow border on a wall. One plain shadow per thing, slightly soft, sharper close to what throws it (street's rule 3).
2. **Shade in a lit house is a warm dark of the same colour**: brown, charcoal, deep teal. No navy, violet, plum or aubergine in it. The night's violet belongs to the sky, the sea and what no lamp reaches.
3. The one hard, brushed border that stays is where the light **ends** and nothing holds you any more. Mo wants to see where to stand.
4. **Lines**: the heavy one on outer shapes and big overlaps only. Inside, thin charcoal or brown strokes that taper and break off. A key, a hinge, a cat's leg isn't fenced in.
5. **At night** no straight violet strips along every edge. Moonlight lies in few, broad, uneven brush marks on what faces the moon, and stops in the middle of things.
6. Proof that it's the light and not the paint: put one board and one pipe of the practice house, with its own finished paint, under your light and next to the same thing in `table/house`. When you can't tell them apart, the light is right.

## tower: calm and clean
Shrink your picture to 160 dots. Hers reads as four clean areas: red, turquoise, cream, steel. Ours reads as brown and navy crumbs.
1. The front's boards get **one clear, bright blue-green**, two close tones of it at most, nearly empty: a few broken lines, worn only at the bottom edge and at two or three board ends. Navy goes.
2. Take out what fills: drips, tally marks, rust under bolts (keep it in two places), holes, the second and third blue, one of the two plates nobody reads. Every third thing you put on the front can go. What stays gets room round it.
3. Keep: dial, sunrise, keys, armchair, valves, bulb, headphones, plug, cat, door with the room behind it, the light on the stones, garden's plants (they're lovely).

## How we work this hour
- Look at `~/Developer/unlit-try/ruler/pairs.sh <port> <out.jpg>` after every change: six details, hers left, ours right, same size. Zoom in. If you see at once which one is hers, go on.
- **One proof first**: before you paint all your strips, bring one to the end and put it beside her. If the four masks can't hold what the recipe does (a second colour in the shade, the orange rim), say so in the team note at once and engine opens another layer. Better a bigger sheet than a poorer paint.
- Hand over by copying your own file into `engine/tools/paint/`, then `node tools/paint/run.ts <strip>` and `node tools/paint/pack.ts 80` there, and a line in the team note. Hand over early, strip by strip.
- When your strips are in and look right on the tower, tell the lead in three sentences and stop. No extra rounds for tiny things.
