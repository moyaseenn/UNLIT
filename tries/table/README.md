# One practice house, all hands (Dec 21, 2026, 6:35 PM)

Mo, word for word: "First, get the art style down. I want all your agents on the art right now." · "so now follow it in her order from start to finish" · "It already looks almost finished like that, so if ours looks flat, fix the paint first." · "Put yours next to hers from a few angles, and keep going until agents who've never seen either one can't tell which one's hers."

Two practice houses were built. Art A's is the base now, because its shapes, ropes, wall, metal and steps are already closest and one change is on screen in five seconds. Art B's brush is softer and its door is closer, so both of those move over. From now on there is ONE house and everybody finishes one part of it. Practice only: it never goes into the game or into git. What we keep is how it's done.

## Read first (20 minutes, in this order)
1. `~/Developer/unlit/docs/pictures/people/read-me-first.md` (Mo's notes, her steps in her order)
2. `~/Developer/unlit/docs/pictures/teapot-live/README.md`, then open every picture for your part, lit AND paint, plus teapot-9, -10, -11, -6, -7 next to it
3. message 11 in `docs/ASKS.md`, the last 20 lines of `docs/TEAM.md`

## Working together
- Your copy is `<your worktree>/house`. Start and refresh it with `node ~/Developer/unlit-try/table/sync.mjs pull` (run inside your worktree).
- `node house/src/sheets.ts [names]` paints (all 212 sheets in 3 s), `node house/shot.mjs <out.png> "mode=0"` takes the picture (1 s). Modes: 0 finished, 1 gray, 6 paint only, 3 soft light. `cam=10` is picture 10, `cam=16`, `17`, `18` the others.
- Whenever something is better: `node ~/Developer/unlit-try/table/sync.mjs push "what is better"`. It pulls, merges, type-checks and shares. Push small and often, at least every 20 minutes, never a broken state. `… sync.mjs log` shows what the others did.
- Two people in one file is fine if they touch different lines, but the file's owner decides. Need something in somebody else's part? Say so in `docs/TEAM.md` (`node tools/team.mjs "who" help "what"`), or do it yourself if it's three lines.
- One look = one picture. Don't start test runs, workflows or other agents. Look at your own picture every single time you changed something, next to hers, at the same size, zoomed in 2 to 3 times.

## Who has what
| who | files | job |
|---|---|---|
| art A | paint, brush, recipes, all, sheets, build, shape, cam, green, red, stone | the base and the brushes, turquoise, red, wall, tub, cream stones, steps, rocks; puts it together |
| art B | new `door.ts`, new `roof.ts`, new `bristle.ts` | door with iron, lattice and boards behind it; all roof tiles, discs, eave bars, side roof, seen from the front and from above; its bristle brush as a tool for everybody |
| people A | wood, new `sign.ts` | the sign with its writing, ropes and knots, posts, rails, step planks, side beams, leaning boards, bench planks |
| attached | house, front, garden, new `views.ts`, new `tools/` | every bare shape against hers from front, left and right; the cameras of her live pictures; the side-by-side tool; what is still missing (planks on the tub's deck, right and left side) |
| street | gl, light, bake, trace, metal | the three lights, shadows, soft light, shine, the outline, the last push of contrast and colour; all metal, because its paint and its shine are one thing |
| garden | new `plants.ts`, `pots.ts` | stems, leaves with veins, grass, flowers, pots, ground with its ragged edge, moss at the steps' feet |

## Her order, our order
1. **Bare shape** (attached): right from three angles, chunky, a little crooked.
2. **Paint only** (everybody): our `mode=6` next to her `-paint` pictures. This is where it is won. The colours are the corrected (sRGB) ones at the end of the teapot-live README, NOT the ones that look right in the lit picture. Compare and measure only with the converted pictures in `docs/pictures/teapot-live/srgb/`. Per piece: base colour, two or three soft big tones that follow the form, dark in the corners, worn orange or pale strip along the edges, long visible strokes, then the thin black lines last. Soft-edged brush lines, never vector-sharp.
3. **Lit** (street, once the paint colours are in): lights and the last push are fitted so that her paint colours turn into her lit colours, on every material at once and from three angles.
4. The ruler (`~/Developer/unlit-try/ruler/beside.py`), then a fresh pair of eyes, then blind judges.

Nobody says "done" about their part before a 3x close-up of it, next to hers from the same angle, stands up lit AND paint only. Say straight what still gives it away.
