# Your job: try a new way of drawing on one real spot

UNLIT is a game that teaches two siblings to code. A town went dark, every program you write lights a floor, and light is solid: what is lit holds you, what is dark is only an outline you fall through. Mo, who it's for, sent a picture of a teapot house and wrote: "This looks so good to me. The whole building is one fun idea, everything is chunky and a little crooked, the wood looks like wood, the metal shines, the paint is chipped, and there are little ropes, nails and plants everywhere you look. What do you think of it? You decide. Use all of it, some of it or none of it, and if you've got something even better, do that. Just don't copy the building itself, because somebody else made it. Try it on one spot in our game, put it next to what we have now, and go with whichever one looks better, as long as we can still see where to jump and read the code."

You're one of two people doing that try, each in a different way. The spot is the Radio Tower (`65-strings`), the first building anybody ever lights, and the piece of street in front of it. If yours wins, all 170 buildings, the streets and the insides of the game are drawn your way.

## Read first, in this order

1. `docs/ASKS.md`: Mo's own words, the whole file.
2. `docs/TEAM.md`: the team's note. Write a `doing` line now (`node tools/team.mjs "your name" doing "..."`), read the note again before you say you're done, and add what you learned.
3. Pictures, open them with the Read tool and really look, for minutes, not seconds: `/Users/yaseenmo/Developer/unlit/.cache/mo-loves-teapot-house.png`, then our spot as it is now in `/Users/yaseenmo/Developer/unlit-try/shots/art-now/` (`street.png whole.png door.png dark.png half.png code.png film.png`). Write down for yourself what makes the teapot house so good, one thing per line, and what of it we don't have.
4. `docs/FRONTS.md` (how buildings are drawn now, and the contract of ledges and answers that has to hold), `src/content/town/places/65-strings.ts` (what this place is, its three `features`, what's `alive`, its owner Nura).
5. Code: `src/world/fronts/65-strings.ts`, `blocks.ts`, `kit.ts`, `pen.ts`, `palette.ts`, `street.ts`, `lot.ts`, then `src/render/shaders.ts` and `ink.ts`.

## What the lead sees in the two pictures

The teapot house wins on five things. It's one object you know from a kitchen table, so you get the joke at a glance and never forget it. Everything has thickness: a door frame like a fat ring, tiles like sausages, planks like logs. Nothing is straight. You can tell every material with your eyes closed: grain runs along the wood and splits at the ends, metal has a hard white shine and brown rust, paint is worn off along the edges and shows what's underneath. And the black isn't one line round everything, it's fat outside, thin inside, and pools in the gaps.

Ours wins on one, and could win on two. The light is our idea and nobody else's, but it doesn't look like light yet: the lit town is all one brightness and every lamp is a flat orange disc (Mo and four fresh agents, December 21). Section 1 of `docs/ART.md` says how it has to be, and it wins over this brief. And calm: big quiet walls, so letters you have to climb and code you have to read stand out.

What we lack is the first five. Our buildings are boxes with things on them, and wood, metal and plaster are the same flat paper.

## The spot

Draw the Radio Tower again from nothing as **one enormous everyday thing**: an old valve radio as big as a house is the obvious one, because it's a radio tower. Think of fat walnut with round shoulders, speaker cloth, a glowing dial with a needle that moves, knobs like cartwheels, a carrying handle you can walk on, valves glowing in the open back, an aerial for a mast, a plaited cord with a giant plug lying in the street. If you have a better idea for this place, take it. It has to be got at a glance in the street view, from its black shape alone, and it has to make people grin. Then its piece of street: ground, kerb, lamp post, bollards, wall, steps, whatever grows or lies around, in the same hand.

What the game needs from it stays exactly as `docs/FRONTS.md` says: ledges, deck and perch where they are, calm behind the answers, the lamp on top, the door at x 3.45, what's allowed to stick out how far. `node tools/fronts/look.mjs 65-strings report` checks it (set `BENCH=http://127.0.0.1:<port>`). Ledges must be what you see first when you look for a way up. Dark and lit must both be beautiful: the player meets it dark.

## It has to work a hundred and seventy times

Whatever you invent has to come for free or cheaply for everybody who draws a building after you. The renderer can do a lot by itself on every surface (worn edges where two faces meet, darkness gathering in inner corners, grain along boards, a hard shine on metal and glazed tiles, a line that swells). The rest belongs in the kit as short words anybody can use: a plank with split ends, a beam, a rope and a lashing, a nail, a bolt, a patch, fat roof tiles, a chipped frame, a pot with something growing in it. Limits: 16,000 triangles for a building, 120 draw calls and about 200,000 triangles in a street view, and the picture passes may not cost more than about a third more than now on the best setting, with cheaper versions for the lower settings (`LEVELS` in `ink.ts`), because the second laptop may be weak.

## Where you work

Your own copy of the project, named in your instructions. Its server is already running on your port and shows what you save after about a second. Don't stop it, don't start others. Change whatever you need inside your copy, the renderer too. The main project in `~/Developer/unlit` is only for reading. No commits, no installs, no internet. The people in the pictures are being made again by somebody else, leave them alone. The computer is shared by many, so close browsers.

    node tools/look/spot.mjs <port> .cache/spot                 the seven pictures you'll be judged by
    node tools/look/spot.mjs <port> .cache/spot street door     only some
    BENCH=http://127.0.0.1:<port> node tools/fronts/look.mjs 65-strings            all states of the building, and the contract
    node .cache/play.mjs 'http://127.0.0.1:<port>/dev/world.html?at=h0&lit=all&q=5' .cache/x 1440 810 'wait 500; shot a; down ArrowRight; film run,10,120; up ArrowRight'

Crop and enlarge with Python (PIL is there). A picture you haven't zoomed into twice is a picture you haven't looked at. Work in rounds: make, photograph, zoom, write down the three weakest things, fix them, again. The big shapes first, in the dark whole picture, before any detail. Expect twenty rounds or more. Put your picture next to the teapot house and next to the best looking games you know, and stop when yours could hang there.

## When you're done

Make the complete set with `node tools/look/spot.mjs <port> /Users/yaseenmo/Developer/unlit-try/shots/<your folder>`, look at every picture, write into the team note what you learned. Then answer with: what your way is (ten lines at most), what you took from the teapot house, what you left out and why, which files you changed or added, which new words the kit has, what it costs (triangles, draw calls, milliseconds a frame compared with now, how you measured), what's still weak, and what somebody drawing the next building needs to know. Be honest about the weak parts, they'll be looked for.
