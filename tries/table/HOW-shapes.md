# Shapes: what makes hers hers, in numbers
(attached, Monday December 21, 2026, 9:00 PM. My part for docs/ART.md, section "shapes", art A collects it. Only these kinds of numbers are for our buildings, never her house.)

Everything is in units of the house: its wall is 5.9 across, its door about 2 wide. For another building take the percent.
**M** = solved from two to four of her pictures. **E** = by eye: what our copy uses, it looked right beside hers.

## 0. Count first, from every side
**Before the first piece: how many of each are there, and where do they stand?** Go round the building once, on every picture or on the plan, and write it down: rows of tiles, posts, slats, steps, stones. I didn't. I measured the front well, filled in the rest by eye, and only counted when the house was finished:

| | hers (M) | ours |
|---|---|---|
| posts under the big roof | 10 (nine measured, the tenth is only an edge beside the sign in picture 14) | 12, and only three of them stand where hers do |
| rows of tiles on the big roof | 15 | 14, so at the back our wheels sit between hers |

Ours still has both mistakes. In picture 9 you see three of our posts where she has two, and no paint can fix that. Everything else hangs on such a ring too (beams, boards, pillows, shadows), so moving it at the end means painting all of it again.

**How to find the angles.** It took about ten minutes for both rings, from pictures 9 to 15. All of them have a known camera in `views.ts`: `pic(p)` says where a point lands in the picture, `sight(x, y)` gives the line of sight through a dot.
1. Lay a ruler over each picture (a line every 20 dots) and write down the middle of every part, for flat ones both edges.
2. Parts on a ring: solve one of them, then you know the height and the distance from the middle for all of them. Slide a point round that ring and keep the angle where it lands closest to your dot. Under 3 dots is good. More means the height or the distance is wrong, or you see the part from its edge.
3. The same part has to give the same angle from two pictures. Her wheels did: 158.0 and 158.1 from pictures 13 and 12, then 181.1, 180.8 and 181.3 from 13, 12 and 15, then minus 11.3 and minus 11.1 from 9 and 14.
4. A round part seen from the side fools you: the middle you see lies 2 to 5 degrees too far towards you. Take one picture from each side and go halfway.
5. A flat part (a post, a board): an edge is a line in two pictures. Each line makes a plane with its camera, and where the two planes cut is the real edge. Two edges give you the width, the lean and where the front looks. Her posts are .46 to .52 wide, lean out 16 to 23 degrees, and one is turned 6 degrees to the front.
6. Sort the angles and look at the gaps. They add up to 360, and she keeps them alike but never equal: 33 to 39 degrees between posts (one is only solved to about 5), 19 to 28 between rows. A gap twice as big means you forgot one, or it's hidden. Hers had one like that behind the sign.

```ts
const R = Math.PI / 180
/** 2. the angle of a part on a ring (distance r, height h) that you see at (x, y) in picture v, and how many dots it is off */
const ring = (v: string, x: number, y: number, r: number, h: number) => { const c = views[v]; let b = [1e9, 0]
  for (let a = -180; a < 180; a += .1) { const q: V3 = [r * Math.sin(a * R), h, r * Math.cos(a * R)]; if (q[0] * c.eye[0] + q[2] * c.eye[2] < 0) continue // the far side
    const p = c.pic(q), off = Math.hypot(p[0] - x, p[1] - y); if (off < b[0]) b = [off, a] } return { angle: b[1], off: b[0] } }
/** 5. an edge seen as a-b in picture v and as c-d in picture w: gives its point at any height y */
const edge = (v: string, a: V2, b: V2, w: string, c: V2, d: V2) => { const A = views[v], B = views[w], n = norm(cross(A.sight(...a), A.sight(...b))), m = norm(cross(B.sight(...c), B.sight(...d)))
  const l = norm(cross(n, m)), da = dot(n, A.eye), db = dot(m, B.eye), k = dot(n, m), p = add(mul(n, (da - db * k) / (1 - k * k)), mul(m, (db - da * k) / (1 - k * k))); return (y: number) => add(p, mul(l, (y - p[1]) / l[1])) }
```
For our own buildings the list comes from the plan. Write it before the first piece, and at the end count again from the front, both sides, the back and above.

## 1. The rule
**One clear mistake for each piece, and a small wander on top.** The clear one is a belly, a lean or a taper that you see from far away (3 to 15 percent, 2 to 17 degrees). The wander is ten times smaller and only seen up close. Hers never has a straight box, and never one that's crooked everywhere.

## 2. Bulge
| what | how much | |
|---|---|---|
| tub | its sides lean out 15.7 degrees (radius 2.68 at the foot, 3.2 under the rim). Laid against that straight slope it bulges .09 in the middle, .045 at the foot and 0 at the rim. Laid against a line from foot to rim that's .067, 3.4 percent of its height | M |
| wall | the other way round: nearly straight (3.02 at the foot, 2.93 for most of its height), and then narrowing by 8 percent in the top fifth | M |
| arch | its outer radius wanders between 1.94 and 2.17. It's widest a little under the middle, and more to the right than to the left | M |

A belly is about 3 percent. At 10 percent it's a cartoon barrel, at 0 it's a bucket from a shop.

## 3. Tilt
- **Nothing on the same wall is parallel** (M): door 21.7 degrees, sign 23.5, arch 25.8. Two to four degrees apart is enough.
- The sign leans forward 16.7 degrees (M). It's the one big lean of the whole front.
- Stair boards (M): each one turns 0 to 28 degrees from the one before, rolls 2 to 7 degrees sideways and falls outwards by 0 to 5. No two steps are equally high: .41, .38, .35, .25, .31, .59.
- Rails (M): from post to post the slope jumps between 6 and 22 degrees. They're straight poles, the whole railing is what looks crooked.
- Posts and beams (M): almost upright and almost level, 0 to 2 degrees off. Their ends stick out past the post, and never twice the same: .25 to 1.2.
- Slats round the tub (M): 25 to 50 degrees apart, one of seven leans 4 degrees, the others 0 to 2.

## 4. Taper
- Boards (M): one end is 0 to 16 percent wider than the other. One of thirteen is really off, by 43 (.56 to .8).
- Poles (E): the last .12 at each end gets thinner, down to 58 percent, then a flat cut. Post tips are cut on all sides and end off centre.
- The iron strut (M): .26 thick at the top, .24 above its middle, .37 at the foot, and bent sideways by .05 over 2.3. So: thin waist, heavy foot, slight bow.
- The spout (M): seen from the side 2.08 at the wall, .99 where its neck begins, .52 at the narrowest place right under the mouth, .74 at the mouth. So it gets thinner by half, and then nearly half wider again at the very end.
- The band of the arch (M): .41 to .6 wide on its front.

## 5. Rounding
- Stair boards are clay (E, checked in pictures 9, 10 and 14): .145 thick, the upper edge rounded .05 down (a third of the thickness) and .075 in, .12 in at the sawn ends. Corners cut by .06 to .11, dents up to .034. A long edge wanders by .022 every .45 and by .009 every .2.
- Lattice (E): each bar .07 to .1 wide and .42 deep, so it runs right into the boards behind it, which stand .32 further back. Only a third of its front is flat. That's why deep boards look like thin rods, with a black line right beside the round front.
- Big beams, posts, lintel (E): one cut of .02 to .035 along the edge, no more.
- Stones (E): corners cut by .2, edges by .1. They're loaves.
- Round things show their sides (E): rods and bolts have 7 or 8, a tile's wheel 16, the wall 28.

## 6. How far things stand out
Slats .05 to .06, the rim .07 past the slats, bolts .05 to .06 (radius .08 to .13), the sign .3 thick, the arch .3 deep at the top and 1.04 at its widest (M, bolts E). **Thin things sit nearly flat, one or two things stand out a lot.** Slats that stood out .14 made wide black strips beside them.

## 7. The black line round a piece (E)
These are the numbers in the code, `gl.ts` draws all of them 1.1 times as wide.
Posts, sign, arch and spout .055 to .085. Boards, beams and stones .04 to .055. Slats .035. Lattice .022 across and .045 upright. Bolts, wheels and iron on the door 0 to .03. So: thick round big things, thin on things that lie on others.

## 8. Every end goes somewhere
A bar runs into the arch, a peg runs into its strut, a lid lies on its spout. In the judges' check at 8:13 PM it was exactly this that gave ours away: bars that stopped short of the arch, a peg in front of its strut, a lid that touched at one corner. Trick (M, pictures 9 and 10): behind its front edge an opening gets .2 wider, so bars disappear behind that edge from both sides. The wall's own hole has to end behind that edge too, ours still stuck into the window as a plain strip. Where two bars cross, one lies clearly in front (by .05 or so), and the back one's line stops there.

## 9. How to get such numbers
1. Two pictures with known cameras give a point in space. Three points on a plate give its plane. Trust it when the rest is under 3 dots.
2. Measure the coloured part, never the black line. The line adds half of its width on each side.
3. Compare the outline row by row with a ruler over both pictures. "Looks a bit flat" was a belly of .09.
4. Flat pictures first (her official ones). The web viewer blurs small marks.

## 10. Already built, use it
`parts.ts`: `clay` (dents and a wandering outline), `plank` with `round`. `build.ts`: `slab` with `round` and `dents`, `rod`, `beam` with `bow`. `stairs.ts`: `stake` (a post cut to a tip) and `sawn` (pole ends). `side.ts`: `log`.
A frame for `slab` has to be right-handed (ex x ey = n). If it isn't, the painter mistakes the top for the bottom and paints it black, which is what happened to the deck.
