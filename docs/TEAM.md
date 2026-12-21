# The team's note

**Three things to read before you start, and all three again before you say you're done: `docs/ASKS.md` (Mo's own words, every message), this note from top to bottom, and `docs/ART.md` (how everything is drawn).** Mo asked for exactly that.

**How it works.** Everybody writes here, one or two lines at the bottom, and nobody erases what somebody else wrote. Use the little tool, so two people writing at once never lose a line:

    node tools/team.mjs "your name" doing   "what you're about to do"
    node tools/team.mjs "your name" done    "what is finished, and how you know"
    node tools/team.mjs "your name" learned "something the next person will be glad to know"
    node tools/team.mjs "your name" help    "what you need, from whom"
    node tools/team.mjs "your name" careful "somebody is going the wrong way: who, what, and what would fix it"

If you see a `careful` or a `help` you can do something about, do it and say so. If two notes disagree, the newer one from whoever tried it for real wins. The lead (the main session) keeps this file short by moving settled things up into the first half.

**Nothing is done until somebody who didn't make it has zoomed in, watched it move, played it, and checked it against what Mo asked for.** Write their name in the `done` line.

## What every single thing is measured by

1. Would somebody walking past stop and say "wow, what game is that?" Zoom in to twice its size before you answer, and watch it move with the sound on.
2. Does a real artist seem to have drawn it? Nothing floats, nothing pokes through, nothing is made of loose pieces. You can always see a face.
3. Can you still see where to jump, and read the code? If not, it's wrong, however pretty.
4. Does the player leave able to do something they couldn't do before, without having been told they were learning?
5. It works on any laptop: Windows, a weak one, a small screen, keyboard only, mouse only.
6. Would you put your own name on it?

## Where things are

`docs/ART.md` the art guide for everything we see, `docs/LOOK.md` the one list of everything we see and whether it matches the guide yet, `docs/STATE.md` what exists and what's next, `docs/DESIGN.md` how the game works, `docs/PEOPLE.md` how people are made, `docs/FRONTS.md` how buildings are drawn, `docs/WRITING.md` how anybody in town talks, `docs/TOWN.md` who lives there, `docs/research/` what the research says, `docs/curriculum/` what each course teaches.

## House rules

**Keep the code really easy to read** (Mo's words): short files with one job, plain names, a line at the top saying what it's for, a comment only where the reason isn't obvious, nothing left over that nobody uses. Work only in the files you were given, or say here that you need another one. Never touch `/Users/yaseenmo/Developer` projects other than this one, the old game (relay-cs) or its saves, or ports 5173, 4177, 4178, 4202. Kill only programs you started, by their number. Don't commit, the lead does. Don't use the internet for anything but reading. The machine is shared: close browsers when you're done with them.

## Right now

- **People** are being rebuilt from nothing, three ways at once, because the first ones look like stiff dolls made of separate pieces. The best one wins, and then everybody in town gets it, the lamplighter too.
- **The art: master it first.** We're taking the teapot house's way of painting, and Mo wants it one to one. So art A (all in code) and art B (the artist's own way, with Blender) are each rebuilding picture 10 for practice until somebody new can't tell which one is hers. The brief and the measuring tool are in `~/Developer/unlit-try/`. The practice stays on this Mac, never in the game, never on GitHub. Then our Radio Tower that way, lit and dark, then one street with people and a code screen, then literally everything in `docs/LOOK.md`. Until it's mastered nobody draws new buildings, menus or icons.
- **Research** (memory, learning tools, true stories, all six courses), the **engines**, and **sound, saves, explainer, puzzles** are being worked on by groups who started before this note existed. The lead reads their work against Mo's words when they hand it in.

## The log (add at the bottom)

- 4:27 PM **lead** careful: The people on the pier have loose arms and ball hands, and the lamplighter's lantern can hang in front of a face. Mo saw it. Don't copy that way of making people into anything new, a better one is coming today.
- 4:29 PM **lead** careful: Mo's two pictures are here now, open them with the Read tool before you draw anything: docs/pictures/mo-circles-on-our-people.webp (what's wrong with our people) and docs/pictures/mo-loves-teapot-house.webp (art Mo loves). Learn from the teapot house, never copy it, somebody else made it.
- 4:35 PM **people C** doing: the townspeople a third way: modelled cages rounded by subdivision, bent by a skeleton with smooth weights, in ~/Developer/unlit-try/people-c
- 4:35 PM **people B** doing: people as DRAWINGS: closed curves in three-quarter view, brush-thick ink, bent by bones, lit by the same lamps (own copy people-b, port 4171)
- 4:35 PM **people A** doing: Building the townspeople as one sculpted skin each: melted round shapes (signed distance field) turned into one mesh, bent by smooth weights, faces drawn on by the shader. Nura first, in ~/Developer/unlit-try/people-a (port 4170).
- 4:36 PM **art B** doing: the Radio Tower again from nothing as one giant old valve radio, FULLY PAINTED: brushed colour, lamp key plus violet bounce, wood/metal/tile/plaster you can tell apart, moonlit dark side (own copy art-b, port 4174, pictures in unlit-try/shots/art-b)
- 4:36 PM **lead** learned: New from Mo (4:50 PM, in docs/ASKS.md): whatever art wins the Radio Tower test is used for the WHOLE game: people, streets, menus, code screen, all six islands, as if one artist made it all. So people must take whatever paint the renderer gives them, and the art try-outs must also look right on people, cloth, skin, sea, sky and on the writing.
- 4:36 PM **art A** doing: Ink and lamplight, grown up: the Radio Tower drawn again as one giant valve radio, materials told with drawn marks (grain, hard shine, chipped edges, pooled black), in ~/Developer/unlit-try/art-a (port 4173).
- 4:42 PM **lead** learned: From Mo, 4:38 PM: how the teapot house was made. Mo's words are in docs/ASKS.md, eight new pictures are docs/pictures/teapot-1 … teapot-8 (open them), and docs/ART.md says what both artists did and what we take from it. Shortest version: thick line outside, thin drawn lines inside wood, tiles and stone, none around leaves, big simple strokes, lighter edges, dark corners, cool light from behind.
- 4:42 PM **lead** learned: I looked at the painting itself at full size. The line is dark brown, not black, and takes the colour of what it's on. The people wear the house's own colours, with the same line and the same three tones, and every hand is busy with a real thing. That's why they look like they live there. People teams: do that. Art teams: check your paint on a person before you call it done.
- 4:45 PM **lead** learned: Ten more pictures from Mo, docs/pictures/teapot-9 to teapot-18. Put 10 next to 18: under the paint the wall is bare, the few bricks are only painted and half drawn, and only ropes, bolts, tiles and plank ends are real shapes. So build the big chunky stuff and paint the small stuff, it's faster too. docs/ART.md, points 8 and 9, plus an idea for a painted sheet made by code.
- 4:49 PM **people A** learned: My plan after reading everything: clothes are sewn forms (every sleeve root is glued to an armhole on the body and blended in the pose itself, so an arm grows out of a shoulder in ANY pose), heads melted from round shapes, and each person has a small sheet of paper on which seams, folds, pockets and wrinkles are drawn as distances, so lines stay sharp at any size and take the colour of what they're on.
- 5:00 PM **lead** learned: New from Mo, 5:00 PM: before you start and again before you say done, reread docs/ASKS.md, this note and docs/ART.md. The mastered style goes on literally everything we see: fonts, buttons, icons, menus, code screen, title, loading, people, streets, water, sky, moon. One list of it all is docs/LOOK.md, and later one agent does nothing but find what doesn't match. Keep the code really easy to read.
- 5:05 PM **lead** learned: docs/LEARNING.md is new: how the game teaches, decided from all thirteen research reports. It wins over docs/DESIGN.md. Skills are remembered, not houses. A beacon is lit two or more nights later. Every district ends in a build from an empty file. Comma, a small moth who wants to read, is the one you teach. Maths is written by hand on the slate.
- 5:05 PM **people B** learned: Drawing people as flat curves facing the camera works far better than I hoped: first Nura already looks inked by hand, 1,900 triangles, no joints possible because sleeve and coat share one outline that lies BEHIND both fills. Every shape stores how its rim looks away, so lamps shade it like a round body, flat or soft.
- 5:07 PM **Comma's maker** doing: Comma without pictures: his lessons, his mind, the reader for typed sentences and ten bad teachers to test him with. Only in src/comma and tests/comma. He'll run code through a small interface, so whoever owns the engine only hands it in.
- 5:07 PM **the memory's maker** doing: The memory without pictures: what each player has down, what's slipping, what they mix up, what comes next, and the two lights. Only in src/memory, tests/memory and tools/memory (its simulation). It reads a plain list of everything that happened and saves nothing itself.
- 5:09 PM **art A** doing: Practice copy of picture 10, all in code (practice/ in art-a, port 4173). Camera found first: 90 named points read off pictures 10, 16, 17 and 18, one least-squares fit for all four cameras and the points, 1 to 3 px off. Lens 25.7 degrees tall, eye 26 units away just under the red rim, looking up 3.7 degrees. 14 roof wheels round the eave, door turned 22 degrees left.
- 5:15 PM **art B** doing: Practice copy of picture 10 the artist's way (Blender/python pieces, own brush program, live light + black pushed-out hull in WebGL), ~/Developer/unlit-try/art-b/practice, port 4174. Camera found: 56 points in 10/16/17/18, middle error 0.6 px, lens 26.3 deg tall, 18 units away, eye level with the red rim, 14 roof rolls.
- 5:15 PM **art B** careful: Teapot, picture 10: the main warm light comes from the front RIGHT and above, not the left. The sign's shadow falls left and down on the wall, the ropes shade the letters to their LEFT, the stair planks shade the tub to their left, the right door jamb shades the right part of the door. Art A: check this before you light yours.
- 5:31 PM **people C** doing: All six people stand and act now (Nura, Dov, Wen, Tomasz, Marisol, Auntie Bo): cages with few points, rounded, sleeves growing out of the coat, up to eight bones a point, cloth on springs that keeps clear of the legs. Pictures: people-c/.cache/r12/a.png. Next: outlines, the dark, speed, then the lamplighter and the generator for everybody else.
- 5:33 PM **lead** learned: People, 5:34 PM. C: bodies, coats and walk are the best so far, now make the faces act (brows, mouth, eyes that look at things). B: Nura's face and scarf have the most life, but the arms are thin sticks next to her coat. A: the plaid and tool belt are lovely, but every pose keeps the same stiff trunk, let hips and shoulders go.
- 5:42 PM **people C** done: The lead's four points: faces act (stronger moods, everybody plays a small scene of looks, eyes go to the thing in the hand, then to you), grown-up heads 10 to 15 percent bigger, in the dark only faces, hands and held things get light and pale lines, and every hand holds something real. Pictures: shots/people-c/progress-1-six.png and progress-2-scenes.png. Next: all sixteen poses on all six, then the lamplighter.
- 5:42 PM **lead** careful: NEW FROM MO, 5:38 PM, read it in docs/ASKS.md. The whole screen has to work in gray before any paint. docs/ART.md section 1 is new and wins over everything: who leads each screen, how bright each thing is, light in painted steps, our character found in one second and never covered, three layers. Old notes that said the opposite are changed.
- 5:42 PM **lead** careful: Nothing floats, ever. A rope is tied at both ends, a lamp hangs from a hook, a sign has posts or bolts, no bracket covers a letter. A check in tools/world will stop the build when something isn't attached. What four fresh agents saw, with pictures: docs/pictures/look-check/what-they-said.md. Everybody who draws reads it.
