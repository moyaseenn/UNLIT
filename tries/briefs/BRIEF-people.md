# Your job: the people of UNLIT, made again from nothing

UNLIT is a game that teaches two siblings to code. Mo, who it's for, looked at our townspeople and said they look like stiff dolls made out of separate pieces. Mo wants every single one to look like a real artist drew them. You're one of three people trying this, each in a different way. The best one goes into the game and becomes the way all 170 townspeople, the crowds and the hero are made. Take this as the job that shows what you can do.

## Read first, in this order

1. `docs/ASKS.md`: Mo's own words, the whole file. The last message is about exactly this.
2. `docs/TEAM.md`: the team's note. Write a `doing` line now (`node tools/team.mjs "your name" doing "..."`), read the note again before you say you're done, and add what you learned.
3. `docs/PEOPLE.md`: what a drawn person is here, how they move, the six we test with, the speed limits. This is your brief for the result.
4. Pictures, open them with the Read tool and really look: `/Users/yaseenmo/Developer/unlit/.cache/mo-circles-on-our-people.png` (Mo's circles), `/Users/yaseenmo/Developer/unlit/.cache/mo-loves-teapot-house.png` (art Mo loves: chunky, crooked, alive. Never copy it, somebody else made it), and today's people in `/Users/yaseenmo/Developer/unlit-try/shots/people-now/` (`line.png`, `faces.png`, `walk2.png`, `run.png`, `street.png`).
5. Code: `src/world/people.ts`, `bones.ts`, `figures.ts` (the lamplighter), `world.ts` (search `person(`, `keeper`, `passer`, `crowd`, `kid`), `pen.ts` (how shapes are made), `palette.ts` (colours), `src/render/shaders.ts` and `ink.ts` (how it's drawn).

## Where you work

Your own copy of the project, named in your instructions. Its server is already running on your port and shows what you save after about a second. Don't stop it, don't start others. Change whatever you need inside your copy, the renderer too. The main project in `~/Developer/unlit` is only for reading. No commits, no installs, no internet. The computer is shared by many, so close browsers.

Look at your work all the time. These make the same pictures every time:

    node tools/people/sheets.mjs <port> .cache/p              everything: line line2 dark street faces walk walk2 wave talk cheer hero herodark run
    node tools/people/sheets.mjs <port> .cache/p faces walk   only some
    node .cache/play.mjs 'http://127.0.0.1:<port>/dev/world.html?at=h0&lit=all&q=5&cast=65-strings:talk,65-names:wave' .cache/p/x 1440 810 'wait 500; shot a; film b,8,120'

Crop and enlarge with Python (PIL is there) and look at single faces, shoulders, hands. A picture you haven't zoomed into twice is a picture you haven't looked at.

## How the drawing works, in short

Everything is a triangle mesh with a material number, an id, a zone (which light it belongs to), a pattern and flags (`Sink` in `pen.ts`). Pass one draws flat colour in steps (night: three inks, light: shade, colour, glow, decided by lamps with a hard edge) plus normal, id and depth. Pass two, the pen, draws a line wherever the id changes, the normal turns sharply or the depth jumps, thicker when something passes in front of something far behind it. So: two shapes with the same id and a smooth normal across them get **no line** between them (that's how an arm grows out of a shoulder), and a hem, a collar or a lapel gets one if it has its own id. A line at 110 pixels tall is 2 to 3 pixels wide, so a nose with its own id looks like a ball stuck on a face. Materials with `cls: 3` are never outlined, for things that are drawn rather than built (eyes, brows, blush, folds). People are posed through a small texture of bone matrices (`bones.ts`), one draw call each. You may change all of this.

## What good means here

- Somebody who doesn't know how it's done says "who drew these?"
- The six are recognised by outline alone, black on white, at 110 pixels.
- Shoulders, elbows, wrists, knees, necks: no gap, no ball, no hose, no seam, nothing poking through, in all sixteen poses and in between them.
- Faces you'd like to talk to, at 34 pixels and at 300. They blink, look at you, mean it.
- Hands hold.
- Cloth, scarf ends, braids, coat tails and the lamplighter's cloak move a moment later than the body.
- In the dark they're still people: a violet shape, a bone edge, eyes.
- The lantern stays off every face.
- Twenty strangers out of the same code don't look like one family.
- The speed limits in `docs/PEOPLE.md` hold.

Work in rounds: make, photograph, zoom, write down the three weakest things, fix them, photograph again. The first five rounds decide the design, so be ruthless there: change proportions, throw shapes away. Don't stop at "better than before". Before is a low bar. Compare with the best drawn characters you know from games and animation films, and stop when yours could stand next to them. Expect twenty rounds or more.

Start with one person (Nura), front to finish, until she's wonderful in three poses. Then Dov and Wen, because they're as different from her as it gets. Then the rest, the lamplighter, all poses, the crowd.

## When you're done

Make the complete set of pictures with `node tools/people/sheets.mjs <port> /Users/yaseenmo/Developer/unlit-try/shots/<your folder>`, look at every one of them, and write into the team note what you learned. Then answer with: how your people are made (ten lines at most), which files you changed or added, triangles and milliseconds for one person in the street and close up, what you know is still weak, and what the other two ways might do better. Be honest about the weak parts, they'll be looked for.
