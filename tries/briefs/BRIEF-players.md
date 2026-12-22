# Our two players: the Match and the Drop

Lead's brief, Monday, December 21, 2026, 9:20 PM. **Don't start modelling before the lead says the style is down** (Mo's order, message 11). Shapes in plain black are homework and may be done before.

## Read first, and again before you say it's done
- `~/Developer/unlit/docs/ASKS.md`: message 11 (characters), 12 (the gull), 3 and 10.
- `docs/TEAM.md`, the last 40 lines. `docs/ART.md`, part 1 (who leads a screen) and part 10.
- `docs/research/characters.md`, parts 4 to 7. It's the recipe, follow it.
- `docs/research/characters-ink.md`, and what four strangers said about it: `~/Developer/unlit-try/table/blind/ink/result.md`.
- `docs/pictures/people/read-me-first.md`, Mo's own notes. Look at her house and at the painter's people beside every picture you make.

## What Mo wants, in one line
Two people we look at for a hundred hours: funny, full of life, easy to tell apart in one glance, clearly from the same hand as the teapot house, and just as good running down the real street in the dark as on a plain background. Way C (modelled, then inked). Nothing drawn like an SVG, nothing built out of doll parts, nobody else's character.

## Who does what
- **people C** builds: body, cloth, movement, ink, lantern. One maker, one hand.
- **people A** paints: skin, cloth, leather, hair, faces, the pole and the lantern. Small things are painted, never built (Mo's gull): eyes, brows, mouth, stitches, buttons, seams, freckles. The nose is a shape, because it's in the outline.
- **people B** draws the eight shapes and the poses first, then looks at everything the others make with fresh eyes and says what's stiff, dull or wrong. B builds nothing.
- **engine** has the light, the outline and the numbers for things that move.

## In this order
1. **Eight shapes filled with black at 110 dots** (the two of ours standing, running and in the air, and the six owners). Overlap under 55 percent, string under 65. What fails gets changed here. Picture to the lead.
2. **One pose, one of them (the Match), modelled and inked but gray**, from eight sides. If the gray one isn't funny, paint won't help.
3. **The run of the Match in black only**, then the Drop. Eight black frames each have to say who it is.
4. Paint. Then the faces. Then everything else on the list below.

## What the body has to be
- **One skin.** Arms grow out of shoulders, sleeves out of the cloak, neck into the hood. No ball joints, no gap when anything bends, no part that shows through another. Every seam gets looked at bent as far as it goes.
- Head, hood, cloak, scarf, trousers and boots are chunky and a bit crooked like the house: few corners, big flat bends, nothing perfectly round, left never like right.
- Up to 9,000 triangles each. 1.26 m to the crown, the point of the hood comes on top. Hands with three fingers and a thumb that really hold the pole, both fists for the Drop.
- **Feet hold on to what they stand on.** The planted boot doesn't slide by more than 1 cm, on flat stone, on a 20 degree ramp, on stairs, on a ledge that moves.
- The red is the guild's red outside, always. The player's own colour goes on lining, scarf, cuffs (light tones, L 75 and up). Colours change while the game runs.
- **The lantern** is new too: a chunky iron and glass lamp from the same workshop as the house, on a hook with a ring, on a pole of real wood. The flame inside is Glim, who has eyes. It hangs 0.95 m ahead at chest height, is never in front of a face, and swings like something heavy.

## What they have to be able to do
Standing (breath, the habit, looks at the next useful thing) · start · run · skid to a stop · turn round · jump · hang at the top · fall · glide on the cloak · land soft and hard · bounce · ride a lift · swing on a rope · slide down a line · fall through a dark ledge (one look at us) · hold the lamp up · throw a spark · sit and read or write (chin, tapping foot, scratching the head) · it worked · it didn't · talk and listen · scared by moths · leaning into wind · tired, asleep. Every change from one to the next goes through a pose, nothing snaps, nothing floats.

## How it plugs into the game
Today it's `Lamplighter` in `src/world/figures.ts`, used by `src/world/world.ts` (line 390 on): `group`, `light` (where the flame is in the world), `update(dt, t, {v, vy, air, dir, raise})`. Yours may ask for more words (`rope`, `line`, `lift`, `write`, `won`, `lost`, `wind`), write them down in one type at the top. Two players can be on the same screen on two laptops, so everything about the look (who, colours) comes in from outside. The mesh sits beside the town, your corners are worked out on the processor, engine's numbers 247 to 255 are for things that move.

## Proof, all of it looked at by you at full size, frame by frame where something moves
1. Turnaround, eight sides, lit, on `435a67`. And dark with only the lantern, on `20264a`.
2. The four sizes that matter: street 73 dots, writing screen 155, talking 280, big moment 600.
3. A film of 12 seconds: the Match and the Drop run, jump, glide and land in the real street in the dark, game camera.
4. A film of 6 seconds close up: standing, the habit, a blink, the look.
5. Next to her house and next to the painter's people, same size of picture.
6. What it costs: triangles, time on the processor, time on the graphics chip for two players and twenty people.

**Done** is when fresh agents, who made none of it, see them next to the teapot house and say the same artist made both, find them in one second in the dark street, and can tell which is which from the black shape alone. The lead runs that test. Before that, whatever you say is "ready to be looked at".
