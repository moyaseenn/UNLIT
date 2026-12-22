# The one list of everything we see

Mo, Dec 21: "I want it on literally everything we see ... Make one list of everything, compare each thing with the art guide before you check it off, and have one agent whose only job is finding anything that doesn't match. Just keep the code really easy to read."

**How it works.** The guide is `docs/ART.md`. A line starts as `[ ]`. Whoever makes it changes it to `[~]` and names the picture that shows it. Only the **keeper of the look** (an agent who makes nothing, and only looks for what doesn't match) turns it into `[x]`, after four looks: in gray at 160 pixels (does the right thing lead?), zoomed in (does anything float, is anything cut off or covered?), next to the guide's own pictures, lit and dark and moving, and next to pictures of the best looking games there are. If the guide changes, everything goes back to `[~]`. If you see something in the game that isn't here, add it at once.

**Three things that beat the style**, everywhere: you can see where to jump, you can read the code, it runs smoothly on a weak laptop.


## Still flat, in the order somebody meets it (December 22)

Mo, 2:43 AM: "Then find everything else in the game that's still flat like that, every button, menu and note, and fix it the same way."

**Flat** is one colour with a line around it, like a sticker on a painting. **Not flat** is four things at once: it's made of something (wood, paper, bone, brass) and painted by the brush of the town (`src/render/paint`), light falls on it from one side, it throws a shadow, and something holds it up. What can hang in the town hangs in the town, and its words are painted on it: papers on a rope (`src/world/hung.ts`), one sheet of paper (`sheet.ts`), what somebody says (`scrap.ts`), words (`writing.ts`, `spell.ts`). What has to stay on the page, because it's small and changes all the time, is made of pictures the same brush painted: a key, a board on a stick, a paper (`src/ui/small/`, made by `dev/small.ts`). `[~]` is in the game, `[x]` is when "mo" has said yes to it.

- [~] The word UNLIT, the rope, the pegs, Play, Play together, Continue. **tower**, `title.ts`, `hung.ts`
- [ ] The paper two people meet on: what you type, the cursor, Copy, Meet, Back. **tower**, `meet.ts`
- [ ] "Been here before?" as a third small paper. **tower** paints, **keeper** writes
- [ ] ← → space in the market, with walk and jump beside them. **tower**, `hint.ts`
- [ ] Enter at a door ("Help Tomasz"), Enter at everything else, the big key while she climbs for the first time, "Back soon.", what the gate says. **tower**, `hint.ts`
- [ ] M and Map in the lower right corner. **tower**, `ferry.css`
- [ ] The name over the other one's head, and who the lift waits for. **tower**, `together.ts`
- [ ] The news from the other one, and the three words in the corner while they aren't here. **tower** paints, **keeper** writes, `together.ts`
- [ ] The coding screen's keys in the corner, the box around a gap, the line where I type. **street**, `stage.css`
- [ ] N.'s scraps: white with a black line, no fold, no shadow, and they come and go in one picture. **tower**, after asking street, `.scrap` in `stage.css`
- [ ] The cards you pick an answer from, with their red numbers. **street or tower**, `.ticket`
- [ ] The slip you write a guess on, and what it says after. **street or tower**, `.answer`
- [ ] The little boards that show how the sign could look. **street or tower**, `.like`
- [ ] The dial around a word you can turn, and the wavy line under a mistake. **street**, `.c-dial`, `.c-wrong`
- [ ] The words under a lantern's name ("who is sailing tonight"): white letters in the air. **street**, `wires.ts`
- [ ] The dark blue cloth the program draws on, the chains, stones and lines on it. **CS 66's two**, `picture.ts`
- [ ] Git's photographs on their rope. **street or tower**, `.album`
- [ ] What a Great Moth has on its wings: stones to pick, the field, the eyes, the keys. **tower**, `wings.css`
- [ ] "This browser can't draw UNLIT" and "Something broke": plain letters on black. **tower**, `index.html`
- [ ] The first second, before there is a picture: plain black. **tower**, `index.html`
- [ ] The old chart on the page, which only comes when the painted table can't be drawn. **tower**, `chart.css`, `ferry.css`
- [ ] Smoke over every chimney: gray stones with a black line. **tower**, `src/world`

## Before the game starts
- [ ] The tab's little picture and its title
- [ ] The first picture while the file loads, and how long it stays
- [ ] The box that says the laptop can't show the game (`index.html` #sorry)
- [ ] The title: UNLIT in the sky, its five letters lit, unlit and flickering (`src/world/title.ts`)
- [ ] Who's playing: picking a player, a new player, two players on one laptop
- [ ] The tailor: name, cloak, hat, lantern colour (`src/play/wardrobe.ts`)

## Letters
- [ ] Unlit Voice, what people say, at every size
- [ ] Unlit Sign, signs and big words in the world
- [ ] Unlit Hand, scraps, notes and slips
- [ ] Unlit Code, the code itself, plain enough to read for hours
- [ ] The number and maths signs, matrices and vectors on paper

## Buttons and small things
- [ ] The keycaps that show what to press (`src/game/hint.ts`)
- [ ] A button at rest, pointed at, pressed, switched off, and picked with the keyboard
- [ ] The mouse pointer, and the pointer over something you can use
- [ ] Every icon: sound, music, full screen, settings, map, book, bag, friend, close, back, run, stop, step, undo, copy, help, warning, saved
- [ ] Sliders, switches, tick boxes, number fields, text fields, the blinking text mark
- [ ] The scroll mark, and what a picked line of text looks like
- [ ] The line that says "saved", and the one that says something went wrong

## Menus
- [ ] Pause
- [ ] Settings: text size, movement, sound, music, quality, keys
- [ ] The map: one island, all six, what's lit, what's going dim
- [ ] The Mothbook: every moth, caught and not yet
- [ ] The word book: every word of code and maths you've met
- [ ] The bag and the shop: coins, wares, what you wear
- [ ] Your own programs: the lamp's code, your builds, your toys
- [ ] Letters and photographs (Git's album)
- [ ] Saves: keep a copy, bring one in, a save from the other laptop
- [ ] Every question the game asks ("Leave without saving?")

## The code screen (`src/stage/`)
- [ ] The writing: colours of every kind of word, the line you're on, the text mark, picked text, brackets that belong together
- [ ] The gap you type into, empty and filled
- [ ] A line that is wrong, and the moth that sits on it
- [ ] The board with the answer, dim, lit, wrong, solid
- [ ] The order slip on its rope, and its clips
- [ ] The nights: the column of windows, waiting, right, wrong
- [ ] The question board, and the lanterns that hold the values
- [ ] The trace: how a program is played back, line by line
- [ ] The dials and the pick-from-the-line openers, the toys
- [ ] The scraps from N.
- [ ] The word cloud when you ask about a word
- [ ] What the program printed, and a long printout
- [ ] An empty file, and a big program over several files
- [ ] Git: the photographs, the branches, the two painters on one wall
- [ ] Java's extra parts, tables, grids, trees, plots, matrices
- [ ] Paper and pencil for maths by hand
- [ ] Speech bubbles, the owner's and Glim's
- [ ] All of it on a small screen (1093 x 520) and a big one (2560 x 1440)

## The world
- [ ] The sky: colours, bands, clouds, stars, at every hour, on all six islands (`src/world/sky.ts`)
- [ ] The moon, and its road on the water
- [ ] The water: calm, near the quay, with lamps in it, under a bridge
- [ ] Far hills, far towns, far ships
- [ ] The street: paving, steps, kerb, gutter, puddles, the wall below it
- [ ] Railings, gates, bridges, stairs, ropes, lines, nets
- [ ] Houses in the row behind
- [ ] Every building you can enter, one line each in `docs/TOWN.md` (166 today), lit and dark
- [ ] The ledges and letters you climb: lit, dark, wrong, crumbling
- [ ] Roofs, perches, beacons and their light
- [ ] Doors and windows, open and closed, with somebody inside
- [ ] Signs, name boards, arrows, posters, painted walls
- [ ] Lamps of every kind, and the edge of their light
- [ ] Plants, trees, vines, grass, flower pots
- [ ] Clutter: crates, barrels, baskets, tools, washing, food, papers
- [ ] Vehicles: boats, lifts, trams, balloons, carts
- [ ] The pier and its five parts (`src/world/islands/pier.ts`)
- [ ] Each island as a whole: Saltwick, Deepwick, Cogwick, Foxwick, Starwick, Dawnwick

## Who lives there
- [ ] The lamplighter, both players, from behind, running, falling, reading, asleep
- [ ] Glim, the flame, all moods
- [ ] The owners, 166 today, close up and from afar
- [ ] The people in the street, children and old people
- [ ] Florin, the donkey called Main, the pupil, the tailor, N.
- [ ] The people from the true stories
- [ ] Cats, gulls, fish, foxes, bees and every other animal
- [ ] Street moths, every species, small, on the code, and in the book
- [ ] The Great Moths, 25 today, asleep, awake, beaten

## Things that move past
- [ ] The swarm, and the letters it steals (`src/world/swarm.ts`)
- [ ] Dust, sparks, splashes, smoke, steam, rain, snow, leaves, confetti
- [ ] Light spreading over a building, and light being taken away
- [ ] How one screen turns into the next
- [ ] The other player, near and as a light far away

## Moments
- [ ] The night the moths come
- [ ] The first word
- [ ] A house finished, a street finished, a Great Moth beaten, an island lit
- [ ] The ferry between islands
- [ ] A final weeks later, and the pupil who finally gets it
- [ ] Every true story, as a scene
- [ ] The last night, and what comes after it

## Outside the game
- [ ] The project they build on their own laptop
- [ ] The page on GitHub, its picture and its text
