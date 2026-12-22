# People, way C (modelled, then inked): where it stopped, December 21, 2026, 6:20 PM

Everything is in `~/Developer/unlit-try/people-c`, bench server on port 4172. It type-checks and runs. The six grown by hand stand, act and walk; the lamplighter and the generator for everybody else aren't started, only planned (below). Best pictures so far: `~/Developer/unlit-try/shots/people-c/progress-1-six.png`, `progress-2-scenes.png`, and `people-c/.cache/w2` (the real street, heads the right way round), `.cache/f2/out.png` (faces), `.cache/r4` (sixteen poses), `.cache/r4s/S.png` (the same as black shapes).

## How a body is built
1. **Skin** (`src/world/folk/cage.ts`): a cage of few points set by hand, rounded with Catmull and Clark's rule, sharp only where cloth ends. Street people use the cage as it is (level 0, but already put on its rounded surface), close-ups one round more (level 1). A sleeve starts at a hole in the coat's own points, so it can't come off. All of one person is one draw.
2. **Sheets** (`sheet.ts`): coat, sleeve, hat are grids of rows and columns. Any place on them can be asked for, so aprons, pockets, belts, buttons and pen strokes lie ON the cloth, follow the same bones and never sink in. `over()` lays cloth on cloth, `stroke()` lays a swelling pen line.
3. **Bones** (`rig.ts`, `../bones.ts`): 96 a person, one row of one small float texture. A point follows up to eight. Shoulders, elbows, hips and knees have helpers that take half the turn. Hands and feet are placed, the arm finds its elbow, and the elbow swings out of the coat by itself (`keep`, `sunk`, `SWINGS`): that ended the forearms floating on a chest.
4. **Clothes that move** (`rig.skirt`, `hang.ts`): skirts are nine strips on springs that feel the legs; scarf ends, plaits, strings and the cat's tail are short chains that stay outside the coat.
5. **Hands** (`parts.ts hand()`, `props.ts Grip`): palm, three fingers, thumb. A held thing has its own bone inside the fist. `guard()` in `people.ts` keeps hands and what they hold beside the face as the reader sees it.
6. **Face** (`folk/face.ts` numbers, `src/render/face.ts` drawing): painted on the head by the shader from about fifty numbers a person (eye shape, lids, brows, lips, lines, freckles, hat shade). Twenty-one moods that blend, blinking, eyes that go first. Lines and eyes get bolder when the head is small. The nose is real and grows out of the face.
7. **Poses** (`act.ts`): a pose only says where hands, feet, spine and look would like to be; springs in `people.ts` carry the body there (a bit back, too far, home). Sixteen poses, a small scene of looks for everybody, talking with the whole body.
8. **Line and light** (`src/render/shaders.ts`, everything under `#ifdef BONES`): three flat tones by which way a surface looks, cloth reliefs (quilt, knit, plaid), the hat's shade on the face, in the dark only faces, hands and held things get light. Lines are thinner between parts of one person than round them.
9. **The six** are one file each in `folk/stars/` (100 lines); `cast.ts` still picks them by build and hat, which is a stopgap. Changed outside `folk/`: `people.ts`, `bones.ts`, `palette.ts` (skinFair, skinGold, blushDeep), `birds.ts`, two lines in `world.ts`.

## Numbers
- Triangles now, close / street: Nura 11,204 / 3,424, Dov 11,742 / 3,180, Wen 13,376 / 3,944, Tomasz 12,464 / 3,476, Marisol 13,612 / 3,764, Bo 11,796 / 3,948. Limits are 14,000 / 3,000, so **the street version is still 6 to 32 percent over**. Biggest eaters: heads with hair and hats, hands (364), shoes, cats, plaits.
- Making one: street 3 to 8 ms warm, 7 to 11 ms the first time (limit 8), close 21 to 32 ms.
- Heads: about 34 px in the street. A finer head for portraits (`{...CLOSE, head: 2, hair: 2}`) costs 17,000 to 26,000 triangles.
- Up to 112 people have a row in the bone texture.

## What's weak, in my own eyes
1. **No paint and hardly any black.** Flat cream with a flat shadow; the notes measured 1 to 4 percent black where 12 to 18 is wanted. Nothing under hat, chin, armpit, hem, between the legs, no dark spot under the feet, no warm and cool side.
2. Faces: six different eyes now, but noses and jaws are still cousins, and they're nicer than they're funny. At 700 px outlines of heads and hats show corners.
3. Torsos are a bit straight. Heads, hands and feet could be bigger. Sitting has no seat and Dov's coat makes a boxy step there. Nura's `lean` hides one leg. Bo's cuff in `think` looks cut off.
4. At street size quilting, plaid and small straps turn to noise (they should fade out by pixel size, the way the face already does it).
5. When somebody turns far, the far lens of Nura's glasses goes dark brown.
6. Clothes of the crowd are as loud as the lamplighter's red. `coloursOf()` still deals out red shoes and hair.

## Next step, in this order
1. **Black and paint for one person** (Tomasz or Nura) once the style is down: blacks that are always there as painted tone on the cage points (`cage.shade`, already carried to the shader as `vTone`), the big side shadow from the lantern in steps that hold.
2. **Our two players.** Still the old doll in `src/world/figures.ts`, pole across the face. The plan: a flame on legs. Hood, short cloak and curl are one shape; mustard lining that shows when the cloak flies up; cream scarf; big boots; face mostly eyes; about 1.17 m to the hood, 1.45 with the curl.
   - The hood's outline from the side, front line / back line, in half heads from the middle of the head (z forward, y up): (.62,1.00)/(.60,-.98), (.84,1.10)/(.76,-1.04) rim, (.40,1.40)/(.30,-1.18), (-.36,1.62)/(-.70,-.90), (-.58,1.80)/(-1.12,-.30), (-.82,2.16)/(-1.36,1.05), (-1.06,2.48)/(-1.36,2.0), curl (-1.28,2.56)/(-1.46,2.35). Last four rows on a chain.
   - The cloak is a real net: 9 columns by 5 rows of points hung from the chest, gravity, air, a bit of memory for its shape, pushed out by body, arms, legs and head, each point one bone. That gives waves, billowing and a parachute when falling. It uses bones 46 to 81, the hood's curl, scarf ends, pole, lantern and flame take 82 to 95.
   - **The pole is held on the far side, leaning ahead.** Told in the reader's space (`side` from -1 to 1, not turned with the body), so it can swing over the head when they turn round. Running: grip .62 m up the pole, leaning .42, lantern about .95 m ahead at chest height. Standing: planted .27 m to the side. With somebody next to them it goes to the other side, or up until its bottom clears their head. In the dark they lower it and peer, lit from below. The lantern hangs as a pendulum from the hook's real movement and always faces the reader.
   - One run cycle is 2.3 m of street, 18 to 20 percent of it with a foot on the ground.
   - `World` has to tell it the street's turn, how far the ground is below, and the heads nearby (`Folk.headAt`).
3. **A generator for everybody else** (`townsfolk.ts`): a few body shapes a build, about eight garments, all heads, extras and things held, faces from the new numbers, stances, a scene of beats each. No red.
4. Street version under 3,000 triangles; close version made only when somebody comes near (today `World.person()` always makes the street one).
5. A mark in `OwnerLook` for the six drawn by hand instead of the guess in `cast.ts`.

## Commands (from `~/Developer/unlit-try/people-c`)
- Check: `node node_modules/typescript/bin/tsc --noEmit -p . | grep -v "^tools"` (says nothing when it's fine).
- Six in a row: `python3 .cache/mk.py .cache/p.json talk,point,cheer 100 col` (or `sil`, `dark`), then `node tools/people/c.mjs .cache/out .cache/p.json`. Faces: `.cache/heads.py`, `.cache/zoomheads.py`. A sheet of pictures: `python3 .cache/sheet.py out.png <columns> <width> a.png b.png`.
- **In the real street, which is where they get judged:** `node tools/people/sheets.mjs 4172 .cache/w3 line street dark faces hero run`.
- Where the triangles go: `node .cache/count.mjs wen street x`. Speed: `node .cache/prof.mjs p`.
