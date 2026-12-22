# The one list of everything we see

Mo, Dec 21: "I want it on literally everything we see ... Make one list of everything, compare each thing with the art guide before you check it off, and have one agent whose only job is finding anything that doesn't match. Just keep the code really easy to read."

**How it works.** The guide is `docs/ART.md`. A line starts as `[ ]`. Whoever makes it changes it to `[~]` and names the picture that shows it. Only the **keeper of the look** (an agent who makes nothing, and only looks for what doesn't match) turns it into `[x]`, after four looks: in gray at 160 pixels (does the right thing lead?), zoomed in (does anything float, is anything cut off or covered?), next to the guide's own pictures, lit and dark and moving, and next to pictures of the best looking games there are. If the guide changes, everything goes back to `[~]`. If you see something in the game that isn't here, add it at once.

**Three things that beat the style**, everywhere: you can see where to jump, you can read the code, it runs smoothly on a weak laptop.


## Still flat, in the order somebody meets it (December 22)

Mo, 2:43 AM: "Then find everything else in the game that's still flat like that, every button, menu and note, and fix it the same way."

**Flat** is one colour with a line around it, like a sticker on a painting. **Not flat** is four things at once: it's made of something (wood, paper, bone, brass) and painted by the brush of the town (`src/render/paint`), light falls on it from one side, it throws a shadow, and something holds it up. What can hang in the town hangs in the town, and its words are painted on it: papers on a rope (`src/world/hung.ts`), one sheet of paper (`sheet.ts`), what somebody says (`scrap.ts`), words (`writing.ts`, `spell.ts`). What has to stay on the page, because it's small and changes all the time, is made of pictures the same brush painted: a key, a board on a stick, a paper (`src/ui/small/`, made by `dev/small.ts`). `[~]` is in the game, `[x]` is when "mo" has said yes to it.

- [~] The word UNLIT, the rope, the pegs, Play, Play together, Continue. **tower**, `title.ts`, `hung.ts` · `title/loading-film.jpg`
- [~] The paper two people meet on: what you type, the cursor, Copy, Meet, Back. **tower**, `meet.ts` (mo said yes at 5:53 AM)
- [ ] "Been here before?" as a third small paper. **tower** paints, **keeper** writes (docs/later/tower.txt)
- [~] ← → space in the market, with walk and jump beside them. **tower**, `hint.ts` · `title/first-board-in-the-market.jpg`
- [~] Enter at a door ("Help Tomasz"), Enter at everything else, the big key while she climbs for the first time, "Back soon.", what the gate says. **tower**, `hint.ts` · `hush/0-asleep-seven-lanterns.jpg`
- [~] M and Map in the lower right corner. **tower**, `ferry.css` · `hush/0-asleep-seven-lanterns.jpg` (mo said yes at 5:53 AM)
- [~] The name over the other one's head, and who the lift waits for: a small board on two ropes, only while it helps. **tower**, `together.ts`, `hint.ts` (seen at the Ferry Office with a made-up second player, never yet with two real windows)
- [~] The news from the other one, and the three words in the corner while they aren't here. **tower** paints, **keeper** writes, `together.ts` (no picture kept)
- [~] The coding screen's keys in the corner, the box around a gap, the line where I type. **street** and **tower**, `keys.ts`, `stage.css` · `coding/keys-beside-the-words.jpg`
- [~] N.'s scraps: torn paper with a shadow, one fold between two lines, never on a key or a face. **tower**, `.scrap` in `stage.css`, `pin()` in `stage.ts` · `coding/note-above-the-keys.jpg`, `coding/fold-between-two-lines.png`
- [~] The cards you pick an answer from, with their red numbers. **tower**, `.ticket` (no picture kept)
- [~] The slip you write a guess on, and what it says after: two pegs hold it on the question. **tower**, `.answer`, `ask.ts` · `coding/pegged-answer.jpg`
- [~] The little boards that show how the sign could look. **tower**, `.like` (no picture kept)
- [~] The dial around a word you can turn, and the wavy line under a mistake. **street**, `.c-dial`, `.c-wrong` · `coding/dial-and-boards.jpg` (the wavy line isn't in that picture)
- [ ] The words under a lantern's name ("who is sailing tonight"): white letters in the air this morning, I haven't looked since. **street**, `wires.ts`
- [ ] The dark blue cloth the program draws on, the chains, stones and lines on it. **CS 66's two**, `picture.ts`
- [ ] Git's photographs on their rope. **tower**, `.album` (docs/later/tower.txt)
- [~] What a Great Moth has on its wings: stones to pick, the field, the eyes, the keys, and the seven lamps at the gate. **tower**, `wings.css`, `src/world/gate.ts` · `hush/1-read.jpg`, `2-runs.jpg`, `3-stone.jpg`, `3b-mended.jpg`, `4-lit.jpg`
- [~] "This browser can't draw UNLIT" and "Something broke". **tower**, `src/ui/sorry.ts` · `title/cannot-start.jpg`, `title/broke.jpg`
- [~] The first second, before there is a picture. **tower**, `index.html`, `dev/first.ts` · `title/loading-000951.jpg`, `title/loading-film.jpg`
- [ ] The old chart on the page, which only comes when the painted table can't be drawn. **tower**, `chart.css`, `ferry.css` (docs/later/tower.txt)
- [~] Smoke over every chimney. **tower**, `src/world` (mo said yes at 5:53 AM)

The pictures named behind a line are in `docs/pictures/mo/verdicts`, the ones of this list in `~/Developer/unlit-try/shots`. `[x]` comes when the helper who plays Mo has done all four looks.

## Before the game starts
- [ ] The tab's little picture and its title
- [~] The first picture while the file loads, and how long it stays · `~/Developer/unlit-try/shots/title/loading-film.jpg`
- [~] The paper that says the laptop can't show the game (`src/ui/sorry.ts`) · `~/Developer/unlit-try/shots/title/cannot-start.jpg`
- [~] The title: UNLIT in the sky, its five letters lit, unlit and flickering (`src/world/title.ts`) · `0451-new-title-wow-yes.jpg`
- [ ] Who's playing: picking a player, a new player, two players on one laptop
- [ ] The tailor: name, cloak, hat, lantern colour (`src/play/wardrobe.ts`)

## Letters
- [~] Unlit Voice, what people say, at every size · `0624-the-baby-waved-wow-yes.jpg`
- [~] Unlit Sign, signs and big words in the world · `0606-whole-tower-lit-wow-yes.jpg`
- [~] Unlit Hand, scraps, notes and slips · `0718-forgot-order-with-the-lamplighters-note-yes.jpg`
- [~] Unlit Code, the code itself, plain enough to read for hours · `0720-one-sock-program-reads-great-yes.jpg`
- [ ] The number and maths signs, matrices and vectors on paper

## Buttons and small things
- [~] The keycaps that show what to press (`src/game/hint.ts`) · `0609-ferry-office-door-yes.jpg`
- [ ] A button at rest, pointed at, pressed, switched off, and picked with the keyboard
- [ ] The mouse pointer, and the pointer over something you can use
- [ ] Every icon: sound, music, full screen, settings, map, book, bag, friend, close, back, run, stop, step, undo, copy, help, warning, saved
- [ ] Sliders, switches, tick boxes, number fields, text fields, the blinking text mark
- [ ] The scroll mark, and what a picked line of text looks like
- [ ] The line that says "saved", and the one that says something went wrong

## Menus
- [ ] Pause
- [ ] Settings: text size, movement, sound, music, quality, keys
- [~] The map: one island, all six, what's lit, what's going dim · `0126-map-two-streets-lit.jpg`
- [ ] The Mothbook: every moth, caught and not yet
- [ ] The word book: every word of code and maths you've met
- [ ] The bag and the shop: coins, wares, what you wear
- [ ] Your own programs: the lamp's code, your builds, your toys
- [ ] Letters and photographs (Git's album)
- [ ] Saves: keep a copy, bring one in, a save from the other laptop
- [ ] Every question the game asks ("Leave without saving?")

## The code screen (`src/stage/`)
- [~] The writing: colours of every kind of word, the line you're on, the text mark, picked text, brackets that belong together · `0720-one-sock-program-reads-great-yes.jpg`
- [~] The gap you type into, empty and filled · `0615-now-boarding-order-wow-yes.jpg`
- [~] A line that is wrong, and the moth that sits on it · `0536-moth-at-the-wrong-line-yes.jpg`
- [~] The board with the answer, dim, lit, wrong, solid · `0553-small-sign-same-size-spaces-are-boards-yes.jpg`
- [~] The order slip on its rope, and its clips · `0551-order-with-a-little-sign-yes.jpg`
- [~] The nights: the column of windows, waiting, right, wrong · `0641-think-of-a-name-order-yes-nights-too-dim.jpg`
- [~] The question board, and the lanterns that hold the values · `0640-sox-sleeps-on-sox-wow-yes.jpg`
- [~] The trace: how a program is played back, line by line · `0532-carry-the-flame-to-the-next-line-yes.jpg`
- [~] The dials and the pick-from-the-line openers, the toys · `0548-roller-makes-a-new-row-wow-yes.jpg`
- [~] The scraps from N. · `0718-forgot-order-with-the-lamplighters-note-yes.jpg`
- [ ] The word cloud when you ask about a word
- [ ] What the program printed, and a long printout
- [ ] An empty file, and a big program over several files
- [ ] Git: the photographs, the branches, the two painters on one wall
- [ ] Java's extra parts, tables, grids, trees, plots, matrices
- [ ] Paper and pencil for maths by hand
- [~] Speech bubbles, the owner's and Glim's · `0429-new-bubble-at-the-mouth-yes.jpg`
- [ ] All of it on a small screen (1093 x 520) and a big one (2560 x 1440)

## The world
- [ ] The sky: colours, bands, clouds, stars, at every hour, on all six islands (`src/world/sky.ts`)
- [~] The moon, and its road on the water · `0556-title-with-my-whole-tower-lit-wow-yes.jpg`
- [~] The water: calm, near the quay, with lamps in it, under a bridge · `0010-water-boats.jpg`
- [ ] Far hills, far towns, far ships
- [ ] The street: paving, steps, kerb, gutter, puddles, the wall below it
- [ ] Railings, gates, bridges, stairs, ropes, lines, nets
- [ ] Houses in the row behind
- [ ] Every building you can enter, one line each in `docs/TOWN.md` (166 today), lit and dark
- [~] The ledges and letters you climb: lit, dark, wrong, crumbling · `0653-jump-on-the-letters-then-up-here-wow-yes.jpg`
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
- [~] The lamplighter, both players, from behind, running, falling, reading, asleep · `0659-her-jump-has-weight-wow-yes.jpg`
- [~] Glim, the flame, all moods · `0331-glim-goes-home-yes.jpg`
- [ ] The owners, 166 today, close up and from afar
- [~] The people in the street, children and old people · `0240-lady-walks-heel-first.jpg`
- [ ] Florin, the donkey called Main, the pupil, the tailor, N.
- [ ] The people from the true stories
- [ ] Cats, gulls, fish, foxes, bees and every other animal
- [~] Street moths, every species, small, on the code, and in the book · `0018-small-moths.jpg`
- [ ] The Great Moths, 25 today, asleep, awake, beaten

## Things that move past
- [~] The swarm, and the letters it steals (`src/world/swarm.ts`) · `0105-swarm-gold-wings.jpg`
- [ ] Dust, sparks, splashes, smoke, steam, rain, snow, leaves, confetti
- [~] Light spreading over a building, and light being taken away · `0314-lights-go-out-yes.jpg`
- [ ] How one screen turns into the next
- [~] The other player, near and as a light far away · `0056-together-both-words.jpg`

## Moments
- [~] The night the moths come · `0105-swarm-gold-wings.jpg`
- [~] The first word · `0319-first-word-yes.jpg`
- [~] A house finished, a street finished, a Great Moth beaten, an island lit · `0606-whole-tower-lit-wow-yes.jpg`
- [~] The ferry between islands · `0134-ferry-deepwick.jpg`
- [ ] A final weeks later, and the pupil who finally gets it
- [ ] Every true story, as a scene
- [ ] The last night, and what comes after it

## Outside the game
- [ ] The project they build on their own laptop
- [ ] The page on GitHub, its picture and its text
