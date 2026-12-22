# What Mo and four fresh agents saw

Monday December 21, 2026, about 5:20 PM. Four agents who hadn't seen the game before looked at ten pictures of it next to the teapot house: somebody who plays a lot of games, an art director, a light and world artist, and a character artist. A fifth agent compared what they said with the notes, and a sixth checked the facts in this file. The pictures show today's art. Only `game-10` is new, a first try from people B.

## Mo found this one: things that hang from nothing
Look at `mo-arrow-lights-tied-to-nothing.png` (Mo's own arrow) and `zoom-lights.png`. Mo's words: "what is this holding on to? can't have mistakes like this ever."

- The string of lights left of the Saltwick sign is tied to the striped pole on its right end. Its left end stops in the air over the water. `src/world/islands/pier.ts` line 64: `k.garland([-5.2, 6.9, -0.2], [-8.4, 6.2, -0.2], 0.5, 5)`, and there's nothing at (-8.4, 6.2).
- The two lamps under the sign hang from nothing, about a meter below its bottom edge. Same file, line 62.
- There's more of it on the same street, and this isn't the full list. `zoom-more-floating.png` shows the first three up close.
  - The eight paper lanterns over the market hang 0.42 below their rope with nothing in between (`pier.ts` line 89).
  - The washing line on the roof with the birds isn't tied to anything on either end. Its right end stops just short of the lookout wall (line 118).
  - The "Up" sign sits a little above the hut roof with no legs (line 165).
  - The two lamps on the front of the Nets mended house have no bracket (line 109), and every stall lamp starts below its awning with nothing in between (line 40).
  - The Saltwick sign itself stops about 0.1 short of the pole on each side.
  - The player also noticed loose dark stubs under the orange platform of the Radio Tower and an arch that ends in the air (both are under "Small broken-looking bits" in `full-answers.md`).
- Why it can happen: in `src/world/kit.ts`, `rope`, `garland`, `pennants` and `laundry` draw a line between two typed-in points, and `lantern`, `paper` and `board` go wherever they're told. Nothing looks whether anything is there. `docs/TEAM.md` line 20 already says "Nothing floats", but a sentence can't catch it. The closest check today is `tools/fronts/contract.ts`, and it never looks at whether something is attached.
- One way to make sure it never comes back: for both ends of every line, the top of every hanging lamp and every sign, look for something real close by (a post, a wall, a hook, another rope). Keep that distance small, because the flags to the right of the sign miss their pole by only about 0.4. Fail the build with the file and the spot when there's nothing. Some wires and posts are drawn straight with `p.tube` (for example `src/world/fronts/65-strings.ts`), so a check on the helpers alone would miss those. Fix today's mistakes first and then turn it on, so it doesn't block everybody else. How you do it is up to you.

## The short version of what the four said
All four want something fixed before anybody repaints. Three of them (player, art director, light artist) say outright that thick lines and rich brushwork on every surface would make the lit screens louder.

1. **The lit town is all one brightness.** All four bring it up. It's the top problem for the art director and the light artist, and tied for the top with the player. Walls, ground, awnings, signs and people are equally loud, so nothing leads, our character gets lost and it stops feeling like night. The dark street with one pool of lantern light (`game-5`) got the most praise: two called it the best picture, the light artist called it the best-looking thing here, and the character artist called it the strongest idea on screen.
2. **The light doesn't look like light (4 of 4).** Almost every lamp is the same hard, flat orange circle. They want a nearly white middle, two or three painted steps out into the night, warm edges on faces and walls close by, our lantern stronger than every street lamp, and still one crisp edge where you can stand.
3. **Our character gets lost (4 of 4).** Townspeople and crates stand in front of them, the wall behind is just as busy, and they're small on screen.
4. **The people look like dolls (4 of 4, and the character artist's worst problem)** and **the buildings are plain boxes (4 of 4).** Your notes already cover both, so keep going. All four liked people B's new grandmother better than the old people.
5. **Front, middle and back are one layer (3 of 4).** The houses in back have the same strong color, dark lines and bright windows as the things you can stand on.
6. **The big moths look like flat paper (4 of 4).** The art guide doesn't say anything about moths.
7. **Small mistakes (4 of 4).** Brackets cover letters in "Radio Tower" and "Nets mended". A few of them also saw half bricks, loose cables, and a figure showing through the H of NORTH.

**What they loved, so keep it.** All four: the night colors, the bitten moon, the sky and sea, the striped awnings (so make them quieter, don't take them out), the dark street, and the outline of the Radio Tower. Three of four: the lettering on the signs and the little flame.

## A quick way to check a screen
Shrink a real screenshot to 160 pixels wide, blur it a little and turn it gray. Ignore the moon and look at the lower half, where the street is. The spot around our character should stand out right away. `dark-street-vs-lit-street.png` shows it for the opening at 28 seconds and at 1 second, and the street at 1 second has roughly three to four times as much bright area. It's a quick look and not a number to chase.

## Ways this could go wrong
- The street gets so dark that it already looks like the moths were there. The lit town has to stay clearly different, because losing the light is the story.
- The lantern beats the code on the code screen. `docs/DESIGN.md` line 128 says the code is the brightest, sharpest thing there, and that stays true.
- Dark between lamps makes a safe ledge look like one you'd fall through.
- "Real light" turns into a soft, realistic glow. It means painted steps that fit the drawing.
- One frame gets fixed, and our character is lost again two seconds later. Check the whole run.
- The moon gets dimmed so the lantern can win. Leave the moon alone.
- Stand-in buildings get polished now and thrown away later. They get these rules when they're really drawn.

## Notes that say the opposite today
- `docs/FRONTS.md` line 43 asks for 6 to 9 lamps on every building, spread over all floors, and flat color with one hard-edged shade. Line 79 says "Shade eating half of it means lamps are missing."
- `/Users/yaseenmo/Developer/unlit-try/BRIEF-art.md` line 19 counts the light as something the game already wins on, and `docs/ART.md` line 35 says the warm light and the blue shadow side are already there.
- `docs/DESIGN.md` line 46 wants the first town "fully lit, loud and crowded". It can still be lit and crowded, it just needs one thing that leads.
- `docs/LOOK.md` line 5 compares each thing with the art guide only. Your own research already describes a good check next to real games (`docs/research/games.md`, G21 on line 27 and A20 on line 130), but it isn't a step in `LOOK.md` or `TEAM.md` yet.

## Every problem, and what the notes already say

### The lit town is all one brightness. Walls, ground, awnings, signs and people are equally loud, so nothing leads, the lantern has no dark to glow against, and it stops feeling like night. All of them point to the dark street (game-5) as the fix.
- Named by: player, art director, light and world artist, character artist. Highest impact anybody gave it: 10 of 10.
- Would new paint alone fix it? No. The player, art director and light artist all say no. The player, art director and light artist also warn that richer paint first would make the lit screens louder.
- Not in the notes. No line tells anyone to darken or quieten the lit street. Some lines push the other way. FRONTS.md:79 says "Shade eating half of it means lamps are missing." DESIGN.md:46 wants the opening town "fully lit, loud and crowded". BRIEF-art.md:19 counts light as something we already win on: "half the picture is colour and half is night". ART.md:35 says "We already have the warm key (lamps) and the blue shadow side (night)." I searched all twelve files for brightest, darkest, contrast, squint, black and white, grey, and quiet or calm areas. The only related hits are DESIGN.md:128, that code is the brightest thing on screen, and the calm-wall rules for single buildings.

### The light doesn't look like light. Every lamp has the same hard flat orange disc with loose sticks (a fried egg or sun sticker), wall patches look like spilled or peeling paint, door light is a paper mat, and the lantern doesn't light the hero's own face or look special.
- Named by: light and world artist, player, art director, character artist. Highest impact anybody gave it: 10 of 10.
- Would new paint alone fix it? No to partly. The player and light artist say no, the art director and character artist say partly.
- Not in the notes. No line says the glow looks bad or how it should look. BRIEF-art.md:19 lists the light as a strength: "lamps make pools with a ragged edge". FRONTS.md:43 asks for "flat colour with one hard-edged shade colour", halo as a setting, and a door "spill". ART.md:34 puts "Hard-edged lamplight that shows where you can stand" first. LOOK.md:80 "Lamps of every kind, and the edge of their light" only gets matched to a guide that has nothing on a hot core, stepped falloff, light on nearby faces, or a hero lantern stronger than street lamps. ART.md:28 and 35 only cover warm light, blue shadow and the missing moon light. The 10 is the light artist's, for a problem that also covers brightness. The others gave 7 or 8.

### You can't find the hero at real play size. They're about a tenth of the screen height, townspeople and crates stand in front of them and the lantern, the wall behind is just as busy, and their shape is too fussy to pop.
- Named by: character artist, player, art director, light and world artist. Highest impact anybody gave it: 9 of 10.
- Would new paint alone fix it? No. It needs staging (who may stand in front), size on screen, and a bolder shape.
- Partly in the notes. The hero's design and redraw are covered. PEOPLE.md:36 says "a flame on legs. Pointed red hood, short cloak that flares". PEOPLE.md:44 covers the lantern and says the face shows under the hood. TEAM.md:36 says the new people go to "the lamplighter too". Nothing says the crowd can't cover the hero, that they must be findable at a glance, that they should be bigger on screen, or that red is kept mostly for them. I searched hero, lamplighter, crowd, in front of, and behind. PEOPLE.md:44 only protects faces from the lantern.

### Buildings are plain boxes and tubes with thin details stuck on. They have flat windows, thin roof edges, bricks like stickers, big blank walls and few memorable outlines.
- Named by: player, art director, light and world artist, character artist. Highest impact anybody gave it: 9 of 10.
- Would new paint alone fix it? Partly. All four say partly, because the shapes have to be rebuilt before painting.
- Already in the notes. BRIEF-art.md:21 says "Our buildings are boxes with things on them". FRONTS.md:9 says "You know what it is from its black shape alone. Not a box with a sign." FRONTS.md:12 says "Crooked by hand." ART.md:18 says "Build the big chunky stuff, paint the small stuff." ASKS.md:45 has the owner's praise for "chunky and a little crooked". STATE.md:26 says only the Radio Tower is really drawn and "everything else is a stand-in", so much of game-1 was going to be replaced anyway. One tension: the notes want calm, mostly empty walls (FRONTS.md:10), while the critics call the current ones blank.

### People look like jointed wooden dolls. They have tube arms, seams at the elbow, peg necks, ball hands and the same dot face on everyone.
- Named by: player, art director, light and world artist, character artist. Highest impact anybody gave it: 9 of 10.
- Would new paint alone fix it? No to partly. The light and character artists say no, the player and art director say partly.
- Already in the notes. PEOPLE.md:18 says "One body, not a set of parts... No balls at joints, no seams where nobody sewed one". PEOPLE.md:14 says "One big shape each." PEOPLE.md:20 covers faces. ASKS.md:43 says "the people look like stiff dolls made out of separate pieces". TEAM.md:36 says people are being rebuilt three ways at once. BRIEF-people.md:32 tests outlines "black on white, at 110 pixels".

### Front, middle and back are squashed into one layer. The houses behind have the same strong colour, dark lines, bricks and bright windows as the things you can touch and stand on.
- Named by: light and world artist, art director, player. Highest impact anybody gave it: 8 of 10.
- Would new paint alone fix it? Partly, says the light artist. The player and art director raise it inside problems they mark no.
- Not in the notes. LOOK.md:74 "Houses in the row behind" and LOOK.md:71 "Far hills, far towns, far ships" are only items to match to the art guide. The guide says nothing about making far things simpler, bluer or thinner-lined. I searched foreground, background, haze, far, distance, layer, and behind.

### Nobody in the street is doing anything together. People stand upright, evenly spaced and facing the camera, not haggling, leaning, or looking at the lantern as it passes.
- Named by: character artist, player, art director, light and world artist. Highest impact anybody gave it: 7 of 10.
- Would new paint alone fix it? No.
- Partly in the notes. Single poses are covered. PEOPLE.md:40 says "Weight sits on one leg" and lists 16 poses. TEAM.md:51 says "every hand is busy with a real thing... People teams: do that." ART.md:27 says "Everybody is caught in the middle of something". Nothing covers how people are grouped and placed in a street: small groups with a story, gaps, reacting to the hero, or not overlapping each other's props. I searched crowd, group, street, and passer.

### The moths are flat grey paper cutouts with straight corners, no markings, fur or feelers. The swarm is an even purple scatter with no shape or direction, so the big scary moment is clutter.
- Named by: art director, player, character artist, light and world artist. Highest impact anybody gave it: 7 of 10.
- Would new paint alone fix it? No to partly. The player says no, the other three say partly.
- Not in the notes. LOOK.md:95, 96 and 99 ("Street moths, every species", "The Great Moths", "The swarm, and the letters it steals") are only unchecked list items, and ART.md never mentions moths. DESIGN.md:42 says "25 Great Moths, one body, 25 wing patterns" and TOWN.md gives each Great Moth a wing pattern in words, but not the swarm. I searched moth, wing, fur, feeler, and swarm. No line says today's moths look unfinished, and none says how a moth's body, wing edge or swarm shape should look.

### Small broken-looking bits: brackets over the letters in Radio Tower and Nets mended, loose cable stubs and posts, half bricks, floating lamps, glow with no lamp, and stairs that are a sloping sheet with sticks.
- Named by: player, art director, light and world artist, character artist. Highest impact anybody gave it: 6 of 10.
- Would new paint alone fix it? No, say three of four. The character artist says partly. New paint would sit on top of the mistakes and make them stand out.
- Partly in the notes. The general rule is there. TEAM.md:20 says "Nothing floats, nothing pokes through, nothing is made of loose pieces", and TEAM.md:15 needs someone who didn't make it to zoom in. FRONTS.md:38 says a name can go "anywhere it can be read from the street". Nobody has written down these actual mistakes, no line says brackets must stay clear of letters, and no one is told to walk each whole street looking for overlaps and cut-off parts. The "never come back" list at PEOPLE.md:52-56 is only about people.

### The ground looks like blotchy camouflage or sand. Thin paving fans fade in and out and are cut by straight seams, and it's a wide empty band in most pictures.
- Named by: light and world artist, player, art director, character artist. Highest impact anybody gave it: 6 of 10.
- Would new paint alone fix it? Mostly yes. The light artist says yes, the player says partly.
- Partly in the notes. ART.md:29 says "The ground is brushed too, in wide strokes of almost the same colour." BRIEF-art.md:25 asks for "its piece of street: ground, kerb, lamp post, bollards, wall, steps... in the same hand". LOOK.md:72 lists "The street: paving, steps, kerb, gutter, puddles, the wall below it". So it'll be redone, but no line says the paving is broken or seamed, or asks for big chunky stones and a clear front edge to run on.

### The code screen and dark view are tangled. Dashed moonlit lines run along every roof like selection boxes, a figure shows through the H of NORTH, and words are cut off or covered by the lantern.
- Named by: art director, player. Highest impact anybody gave it: 6 of 10.
- Would new paint alone fix it? No to partly. The art director says partly, the player says no.
- Partly in the notes. FRONTS.md:32 says "what is behind them has to be calm... No windows, no lettering, no busy pattern right behind an answer." ART.md:34 drops any stroke that makes code harder to read. LOOK.md:47-65 lists every code-screen part. But the dashes are on purpose (FRONTS.md:31, "the dashed line that stands for them in the dark"; DESIGN.md:13), and nothing keeps them to things you can light, keeps people out from behind the letters, or requires whole words in frame.

### The new grandmother is much better but looks pasted in. She has no shadow under her feet, her lines are cleaner than the wall and floor, the hood casts no shade on her face, and there's a gap where wall lines stop short of her.
- Named by: character artist, player, art director, light and world artist. Highest impact anybody gave it: 6 of 10.
- Would new paint alone fix it? Partly.
- Partly in the notes. Same style for people and buildings is clearly ordered. ART.md:38 says "People and buildings share colours, line and brush, always." TEAM.md:51 says "check your paint on a person before you call it done." ASKS.md:59 says "look like the same artist made them". Missing are a dark shadow under each foot, a hat or hood shading the face, and lines running right up behind a person. I searched shadow and contact. BRIEF-practice.md:21 and 68 mention shadows only for the practice house.

## How some studios do it
A research agent opened these pages. Read them yourself before you rely on them. Where it says "my suggestion", that's the agent talking, not the studio.

- Rank the whole screen by importance and spend contrast in that order. The background blends together softly, walkable paths separate clearly from it, ladders and platforms sit in the middle, and enemies, shots and spells get the strongest brightness, saturation and contrast. Things you meet often keep the same visual build in every level. Check: Source: he frames this as keeping the action legible, and describes no formal screen review. My suggestion, not from the source: take a real mid-play screenshot, shrink it and turn it gray, then see whether danger, player and path pop out in that order. (Gwenael Masse, artist at Motion Twin (Dead Cells, not on your list but a side-view game), in his own write-up, https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Get the background working in grayscale first, then color it with a gradient map, so one palette change recolors the whole level together. Interiors lean on complementary color pairs, outdoor levels on neighboring hues. Outdoor depth comes from parallax layers, particles that thicken the air, and clouds in front. Check: Source: they compared a level with its neighbor, found the two looked too alike, and swapped the palette to fix it. To copy it, put screenshots of all areas side by side and recolor any two that could be confused. (Gwenael Masse, artist at Motion Twin (Dead Cells), https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Steer the eye across the full scene with leading lines and contrast toward the place that matters, but stop before it looks like an obvious signpost. Areas are designed to be distinct, and in the second half of the game each compass direction has its own palette and mood. Check: Source: the stated goal is a scene that feels like one piece yet reads quickly, but no formal test is described. My suggestion: show someone a still for two seconds and ask where they would go and which area it is. (Daniel van Leeuwen, lead artist, and Jeremy Gritton, art director (Ori and the Will of the Wisps), https://www.thegamer.com/ori-and-the-will-of-the-wisps-art-interview/)
- Light the scene as a group, not object by object. They extended their tools so artists could paint light and shadow across a whole cluster of assets at once. Automatic lighting made from the painted art looked cheap and plasticky to them, so they hand painted it. Their scale was about 30,000 light maps for roughly 7,000 assets, so a small team should copy the group lighting idea, not the volume. Check: Source: they judged automated results by eye against hand-painted ones and rejected the plastic look. My suggestion: check that light comes from one believable direction across every neighboring object in a screenshot. (Daniel van Leeuwen, lead artist (Ori and the Will of the Wisps), https://www.thegamer.com/ori-and-the-will-of-the-wisps-artists-hand-painted-30000-light-maps/)
- Treat each view like a theater set. A near-black foreground frames it, light is painted into the ground, rocks and plants, and pieces are then arranged so that light feels natural together. Live lights and hidden shadow planes add moving shadows, which ties the characters to the painted world. Lana's clothes were changed so she stands out from the backgrounds. Check: Source: they used a proof-of-concept demo to find the 2D and 3D balance, watched how audiences reacted to the style, and dropped a direction after harsh publisher feedback. To copy it, finish one screen fully, get outside reactions, and change the character's colors if they get lost. (Adam Stjarnljus, creative director at Wishfully (Planet of Lana), https://gamedeveloper.com/business/exploring-the-art-and-animation-behind-hand-painted-odyssey-i-planet-of-lana-i-)
- Give every screen its own arrangement, built and polished inside the engine. Artists rearranged shared art tiles so each screen looked distinct, then added modular lighting and animation as a polish layer. Artists and engineers traded requests back and forth until shipping. Check: Source: artists previewed and animated art directly in the editor, and loaded several scenes together to check how the art held up across transitions. To copy it, judge in the running game and walk from one area to the next, not only from single stills. (Gennadiy Korol, Moon Studios (Ori and the Blind Forest), https://mcvuk.com/?p=72604)
- Keep the drawing simple and let layering and soft light carry the mood. Ari Gibson says a keep-it-simple rule kept the art consistent, and he added pieces to an area until it felt full. A separate Unity case study (https://unity.com/case-study/hollow-knight, also opened) says they stacked flat art in layers in 3D space and used soft see-through shapes for light instead of a complex lighting system. Check: Source: the only test given is his eye, stopping when the area feels full. The layer and light details are Unity's description, not a direct artist quote. My suggestion: compare a new area with your best finished one and simplify anything drawn in a different level of detail. (Ari Gibson, co-director and artist at Team Cherry (Hollow Knight), with technique details from Unity's case study, https://www.gameinformer.com/2018/10/16/the-making-of-hollow-knight)

Every full answer is in `full-answers.md`, next to this file.
