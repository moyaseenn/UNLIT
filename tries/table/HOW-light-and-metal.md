# How the light and the metal work
(street, Monday December 21, 2026, 8:55 PM. My part for docs/ART.md, art A collects it. Only the way of working is meant for the game, never her house or her marks.)

Measured on her official pictures 9, 10, 11 and 14, 1600 wide. One **dot** = one pixel there. One **unit** = the length of one of her stair boards. All numbers are in linear light unless they are written like 1f1e14.

## 1. The whole light in one line
`finished = paint x (lamp x angle x shadow + soft light + what the neighbours throw) + shine + cool light from behind`

Nothing comes after that. No contrast, no colour grading, no light steps. **What looks strong is the paint.** So if something looks flat, fix the paint first, never the light. In our house the paint alone, with no light, already has to look nearly finished (`mode=6`).

| light | where | colour | what for |
|---|---|---|---|
| the lamp | 21 degrees right of the eye, 34 up | 2.03 1.83 1.40, warm | makes the shape readable and throws the shadows |
| soft light | everywhere | .12 .083 .065 | the shade is brown, never gray and never blue |
| soft light from the left | the side the lamp doesn't reach | .23 .085 .06 on top of it | keeps the dark side alive, reddish |
| cool light from behind | 4 to 9 degrees right, low | .80 .86 1.30, pale lilac | only on tops we look along, see 4 |

The shade is about an eighth of the lit side. That's a lot of contrast, and it only works because the paint in the shade still has all its marks.

## 2. Shadows: sharp when near, soft when far
A lamp has a size. So a shadow is sharp right behind a thing and gets softer the further it falls. Hers: 3.5 dots wide after .7 of a unit, 11 dots after 2.7.
**Blur radius = .04 x the distance between the thing and its shadow**, at least .014 of a unit. First look how far away the thing is (16 looks), then blur by that much (32 looks). A shadow with the same edge everywhere looks like a computer's.
The black copies that make the outline throw shadows too, but only with their far sides. Otherwise everything stands in its own dark.
When light shines through a gap that nobody should see (two stones on top of each other), make the black copy wider for the shadow only (`wideShadow`). Don't move the stones.

## 3. Two kinds of black
- **The outline** is 0 to 4 of 255, everywhere, always. No lamp, no rim, no cool light, not even right next to a lamp. 4 to 5 dots wide close up, 3 from above.
- **Black paint inside a thing** (claws, cracks, gaps, bands) is 10 to 35 of 255 even right in the light, a little warm. It takes the lamp like all other paint and mirrors about half as much as wood does (.02), that's all. Ours was 23 to 41 until 8:49 PM.

## 4. The cool light from behind
We see it only where we look *along* a thing that faces up: `(1 - how much it faces us)^5`. Never on something that faces us, never on something that faces down.
Strength by material: window bars 1.3, smooth lacquer on top of the arch 1.1, stone steps .9, logs .4, stair boards .3, tiles .12, grass, leaves and earth 0.
It does three jobs with one number: step tops turn lilac, logs get a thin bright upper edge, and the shape comes off the dark behind it. In the game that's the moon.

## 5. Neighbours throw their colour
A small thing next to a big coloured one takes its colour on the side that looks at it. That's what makes things stand *in* a place instead of on top of it. Five of them are enough for a whole house (`bounce.ts`):
the red roof up into the metal knob, the red rim up into the pots on it (.85 .13 .10, the strongest), the rusty mouth of the spout up into its lid, the side roof into the wall's left edge, a warm breath under the eave.
Write it by hand per thing: from below, from the left, or all round. Nobody has to calculate it.

## 6. How much things shine
| material | how smooth | throws back |
|---|---|---|
| spout, lid | .88 | like metal, see 7 |
| knob, collar, belly | .80 | like metal |
| lacquer, plaster, stone ledge | .77 | .038 |
| bolts | .76 | .038 |
| red rim | .71 | .038 |
| tiles | .59 | .035 |
| boards, sign | .57 to .64 | .032 to .038 |
| posts, rails, stairs | .36 to .45 | .038 |
| iron on the door | .28 | .027 |
| door wood | .20 | .023 |
| logs, rope | .06 | .018 |
| grass, earth, stone steps | 0 | 0 to .016 |

Black lines and rust don't shine at all, that's written into the paint. One exception: thick black on lacquer shines like the lacquer.
**Every painted dark line is also cut into the surface a little** (.01 of a unit on lacquer, .04 on boards, .11 on logs), so the lamp draws a hair of light under each line by itself. Too deep and it turns into knitting.

## 7. Metal
Metal is **painted**, not calculated. The computer only adds the white streak.
1. One ramp from nearly black to pale lilac gray: 322c2b, 4d4342, 6f6264, 8a7876, a69999, c6b1b2. No blue.
2. Two or three big patches along the pipe: dark on the side away from the lamp, dusk in between, pale on the other. The patches follow the pipe and are never rings round it.
3. **Their borders are smoke**: soft over 3 to 10 dots, eaten at by small bites, never a clean blend and never a hard edge. That border is what says "painted by hand".
4. Rust seeps in from the joints, never from the middle: brown fog first (85665a), then rust (8a5431), then deep orange right at the seam (884a00). It comes in lobes with a pale fringe round them.
5. A pale worn line on every rim, 1 to 2 dots, with a black one right beside it.
6. The darker the paint, the more it mirrors. That's why the long white streak only shows on the dark patches. Paint the dark patch where you want the streak.
7. What it mirrors is simple: nothing below the horizon, a pale gray sky, one warm glow low on the right, three small cool windows. It stands still in the world while we walk round. A mirror looking down sees the red roof, that makes the two red streaks under the knob.

How to write a patch down so that it goes all the way round: tell its two borders as small tables, "at this place along the pipe, this far round" (`curve([...])`), and let noise move them.

## 8. For the game: ten lines for many lamps
For engine. What I'd do first stands first. A *look* reads one dot of a picture, that's the expensive part. A *sum* is one small calculation. Both are per dot on the screen. What you have today I read in your code, I didn't try any of it in your renderer.

| | rule | what it does to the picture | what it costs |
|---|---|---|---|
| 1 | **A shadow keeps only a fifth to a tenth of the light** (hers: a sixth of the red, a tenth of green and blue), so it's red brown inside a lamp's reach, never gray. | Things step out in front of each other. The marks in the dark stay visible, because it's the same paint. | Nothing, only numbers. Your `key` leaves .30 .27 .36, and close to a lamp up to .6 |
| 2 | **One lamp per place throws the shadow**, all the others only brighten. | One clear direction, like in hers. | Nothing. Your one shadow picture does it |
| 3 | **Sharp when near, soft when far**: blur = .04 x the way from the thing to its shadow, but never under a dot or two. | A shadow looks like a real lamp made it. | 4 looks at the plain depth and about 10 sums, then your 5 looks with that width. The depth has to be there a second time as a normal picture (`gl.ts`, `uFirst`). Leave it out on weak computers |
| 4 | **Cool light from behind on what faces up**, where we look along it: `(1 - N.V)^5 x smoothstep(0, .3, N.y)`, lilac .80 .86 1.30. One strength per strip: lacquer 1.1, stone .9, logs .4, boards .3, tiles .1, green things, earth and black lines 0. | Steps and ledges turn lilac on top, logs get a thin bright upper edge, everything comes off the dark behind it. | About 15 sums, once, however many lamps there are. You have it, only the strength per strip is new |
| 5 | **The outline gets no light**, not even right beside a lamp. | The drawing holds together. | Nothing. Yours is 2 of 255, that's right |
| 6 | **Black lines in the paint hardly get any**: 10 to 35 of 255 beside a lamp. | Lines look like ink and not like brown wood. | Nothing. In `(alb + .006)` a third of that is enough |
| 7 | **A coloured thing colours its neighbour.** Beside something red a wall turns red brown, softly, within a hand's width. About five spots per house, set by hand. From .03 on a wall to .85 where two things nearly touch. | Things stand in one place together instead of being pasted on. | Nothing in the big program. One more kind of patch in `veil.ts` that adds instead of darkening, about 25 sums on the few dots under it |
| 8 | **Shine goes by material**: metal and lacquer narrow and bright, painted wood half as narrow, iron weak and wide. Bare logs, rope, stone, earth and grass none, rust and ink never. | One white streak says metal, all the rest stays calm. | About 6 sums and 11 for each lamp in reach. You have both |
| 9 | **Dark lines are cut in a little**, in this ratio: lacquer and flat things 1, boards 4, bare logs 11. | A hair of light under every line, by itself. Too deep looks knitted. | 2 looks and about 35 sums, only close up. You have it |
| 10 | **Nothing on top.** No contrast, no colour filter, no haze. If it looks flat, fix the paint. | The paint stays the star. | It saves something |

What stays yours: the three brushed rings round a lamp and the clean line on a ledge. She has neither, but in our game they show where you can stand, and that comes first.

How sure this is: with the state from 7:30 PM four of four judges found her house, with the one from 8:37 PM two of eight. In between came lines 3, 4, 5 and 7, half a dot of softness and a lot of better paint from everybody. All of it together did it, and I can't say how much each line did alone. The last step of line 6 came after that test. It's measured on her pictures, but no judge has seen it.

## 9. How to check your own light
- Never compare one dot with one dot, the strokes don't match anyway. Take a whole region (the wall in the light, the wall in the shade) and compare its dark, middle and light tone: the 30, 60 and 85 percent mark. Within 10 of 255 I couldn't see a difference any more.
- Look at the light alone (`mode=3`), the paint alone (`mode=6`) and the shadow alone (`mode=9`) before you touch a number. Several of my "light mistakes" were a missing shape or paint.
- Measure the edges too: how many dots a shadow needs, how many dots an outline stays black.
- All edges in her pictures are about .43 of a dot softer than ours, probably because they were made smaller once. For the practice we do that too (`soften.ts`). The game stays crisp.
- The web viewer lies about three things: it smears small marks, it puts a gray rim on every outline, and its shadows are all equally soft. Use it for the paint only.
