# UNLIT

A game for two siblings on two laptops. One night, moths ate all the code in the world, and everything that ran on code went dark. You are one of the last two lamplighters. You bring a city back to life, building by building, by writing the programs that run it.

The logo is five lamps, U N L I T. The first two are out. The last three glow.

## What makes it this game and not another

1. **Code is light.** Typed code hangs in the night air as glowing letters. Running it sends a living spark along your lines and into a building. What you write changes the city, and the city stays changed.
2. **The goal is a sign with dead bulbs.** Every building has a sign over the door. The text your program has to produce is already there, spelled in unlit bulbs. Get it right and the letters light. Nobody has to read a specification to know what to do.
3. **You see the machine think.** Glim, the last flame, lives in your lamp and is the thing that runs your code. It runs along your lines in the real order they execute, carries values, hangs them in named lanterns, loops back, takes one road at an `if`, dives into a function and comes back holding the answer. It is driven by a real trace of the real program, never by a drawing of what should happen.
4. **Mistakes are creatures.** An error lets a moth out of the exact line that caused it. Every kind of mistake is its own species. You catch it by fixing the line, and it goes in your Mothbook with the code that hatched it. Collecting them is fun, so being wrong is fun.
5. **It moves.** Between buildings you run, jump, climb and swing your lamp through a real place, a hill town wrapped around an island. It is a game you would play for a minute even with no lesson in it.
6. **Colour comes back.** Dark places are blue paper and silhouettes. Light brings back colour, music, people and motion. Lighting the first window and lighting the last one should both feel huge.

## The story

The Six Wicks are six islands with one flame between them. Everything there ran on code: lamps, trams, tills, clocks, even the sunrise. It worked so well, for so long, that nobody read it any more. On one windless night the moths came. They don't eat wool. They eat words nobody is reading. By morning there was no morning.

Two lamps were left burning, with a small flame in each, and two kids who knew how to hold them.

What the story is really about: code nobody understands goes dark. The moths are not evil. They are what happens to things no one looks after. At the end they carry the dawn.

### The islands (each is a track of lessons)

| Island | Lessons | What it is | Shape | Light |
|---|---|---|---|---|
| **Saltwick** | CS 065, Python from zero, then Git (45) | a harbour town of arches, stairs, domes and markets on a steep hill, a lighthouse on top | street spirals UP the outside of a hill | amber |
| **Deepwick** | CS 066, data structures and algorithms (34) | an underground city in the wall of a vast well: lifts, vaults, roots, tunnels | street spirals DOWN the inside of a shaft | jade |
| **Cogwick** | CS 067, Java and objects (24) | a clockwork foundry tower that casts things from moulds | tight spiral up a tower, gears turning behind | copper and rose |
| **Foxwick** | Artificial intelligence (12) | a night fair of machines that play, plan and bluff | a fairground on a floating carousel | violet and lime |
| **Starwick** | Linear algebra (32) | an observatory of glass bridges above the clouds | rings of bridges in open sky | ice blue and silver |
| **Dawnwick** | Machine learning (18) | the island of the great lamp, where the sun is switched on | a mountain of lanterns, up to the sun itself | gold, then morning |

Each island has districts. Each district ends at a gate where a **Great Moth** sits. Beat it and the gate opens. Finish an island and its lighthouse turns on, and its beam finds the next island in the dark.

Anyone may sail anywhere at any time. The game suggests, it never forbids. Somebody who already knows a district can walk straight to its gate and fight the moth: winning lights the whole district at once.

### Who is in it

- **You**, a lamplighter: small, cloaked, a long pole with a lantern on the end. Choose a colour, headwear (hood, headscarf, curls, cap, braid, short hair) and a name.
- **Your sibling**, the other lamplighter.
- **Glim**, the flame in your lamp. It is the computer, so it is completely literal, quick, brave and a bit dramatic. "I do what the line says. Not what you meant. We'll get used to each other." It never talks down, never says "great job" on its own; it reacts to what actually happened.
- **The people of the Wicks**, one for each building. Each wants one thing, says it in a sentence, and has a life of their own once their light is on.
- **The moths**, small ones in the streets, one species for each kind of mistake, and 25 Great Moths.

### How it sounds when it talks

Short. Concrete. Warm and a little dry. A speech bubble is one or two sentences, 24 words at most. A person who has never coded understands every word, and any new word is shown before it is said. No exclamation marks from Glim. No teacher voice, no praise words with nothing behind them, no jokes that make somebody feel slow.

## Playing it

### The street (roaming)

A side-on view of a real 3D place. The street is wrapped around the island, so running right carries you around the hill and up it; lower roofs pass in front, higher terraces and the sky stand behind. Arrow keys or A and D to run, Space or Up to jump, Down to drop or crouch, E or Enter to use a door, X or a click to swing the lamp, M to pull back and see the whole island, Esc to pause.

- Coyote time, buffered jumps, variable jump height, a forgiving camera. Awnings bounce. Ladders, lifts, laundry lines, roofs and balconies make high roads and shortcuts.
- **Embers** hang along the high roads. Moths drift in dark stretches; a lamp swing turns one into light.
- **Street moths** hold a scrap of eaten code: a ten-second puzzle on something already learned. Winning lights a street lamp.
- A faint thread of light in the street stones leads to the next building, so nobody is ever lost.
- What you light works. The lift you programmed lifts you. The tram runs. The ferry sails. The radio adds a voice to the music. The cinema shows your last run.

### A building (the heart)

Walk up, press E. The lamp touches the socket by the door, the camera settles in front of the building, the noise of the street falls away, and your code hangs in the dark beside it. The world never disappears behind a page.

A building has four lights to win: three **floors** (guided steps) and the **beacon** on the roof (the same skill, alone). Days later a moth comes back to it, and solving it again from memory turns the weathervane **gold**.

A guided step is played in beats, never read as a page:

1. **Ask.** The owner says what they need. The sign shows its dead bulbs.
2. **Show.** Glim writes a small example in the air and runs it. You step it with the arrow key and see every line do its work, one short note at a time. Touch any piece of the example to ask what it is.
3. **Guess.** A slightly different program. What will it say? Pick one of three lanterns, then watch it really run.
4. **Write.** Your turn. The values you are given hang above your code as lit lanterns with name tags. Type, press Ctrl or Cmd + Enter, and watch.

On a run, Glim plays the first try slowly enough to follow, then the rest faster and faster, each with new values, and each lights one lamp on the building with a rising note. If one goes wrong the run stops there and shows it: these were the values, this is what your program said, this is what the sign needed. The player can replay any run, slowly, forwards and back.

The **beacon** has only Ask and Write.

Help is a ladder, always there, never pushed: point at the line, say the idea in plain words, show the shape of the answer with holes in it, show a full answer and then ask for a fresh version of the task. Getting help is never punished. The beacon must be lit alone, with a fresh task if an answer was shown.

**I know this one.** At any dark building you may go straight to the beacon. Lighting it lights the floors too.

### Ways to play with code (so it isn't always a blank page)

- **Step** a program and see it work.
- **Guess** what it says.
- **Mend** it: moths ate holes in it, type what is missing.
- **Order** it: the lines blew off the wire, put them back.
- **Hunt**: one line is wrong, find it and fix it.
- **Write** it.

All of them are judged by really running the code, so any right answer counts.

### Great Moths (the fights)

A moth the size of a house sits on the gate, wings of patterned paper with glowing eyes on them, one eye per round. Each round is one of the six ways to play, mixed from the whole district. Get it right and every building you have lit throws a beam at the moth, and an eye goes out. Get it wrong and a wingbeat blows out one of your lights. Lights left are your health, so restoring more buildings makes you stronger. Losing means the moth yawns and you may try again at once. Each Great Moth has a trick that is about its subject: The Hush eats quotation marks, The Miscount starts counting at one, The Neverending never leaves the loop, The Twin changes two names when you touch one.

There is never a clock on writing code, except in races, which are asked for.

### Together

Say a code out loud, type it on the other laptop, and you are in the same city. You see each other run, wave, and hang lanterns. Each keeps their own progress, and a small lantern in the other's colour hangs on doors they have lit.

- **Race**: each gets a fresh problem from their own level, so a beginner can beat a CS major fairly. Every check lights a lamp on your half of a rope across the harbour.
- **Moth hunt**: fight a Great Moth together, taking turns and then striking at the same moment.
- **Look over a shoulder**: stand by the other's building and watch their code appear as they type, point at things, or be handed the lamp.
- **The Big Sign**: see what the other one drew.

### The Big Sign (free play)

On the roof of the cinema is a sign of bulbs you can program freely, with a handful of commands: light a bulb, write a word, wait, play a note. It keeps your show and runs it for the whole town. There are little programs to start from and change. This is the place to mess around.

### What you get

- The city itself, which is the progress bar. From out at sea you can see how far the light has climbed.
- Music: every building adds its own voice to the island's song.
- Embers, spent at the tailor, the lamp-maker and the pet stall: cloaks, lanterns, trails, a cat. Nothing random, nothing that costs real money, nothing that punishes a day off.
- The Mothbook. Records for each building: fewest lines, least work, compared with your sibling.

## Look

(See docs/ART.md once the look is chosen.) Night, lantern light, paper and silhouette, coloured glass. A harbour city of arches, stairs, domes, lattice windows and laundry lines, somewhere between Cairo, Lisbon and a shadow theatre. Never neon-cyberpunk, never a web page.

**Banned**: cream pages, menu bars, pill buttons, cards, panels in a grid, dashboards, badges, progress rings, emoji, a lesson beside an editor, a bird mascot, purple gradients, stock fantasy, any screen that would look normal in a web app. If something has to be a box, it is a thing from the world: a paper sign, a lantern, a scrap with eaten edges.

Text on screen is part of the picture: big, few words, set in the game's own type. Code is the brightest, sharpest thing on screen, never smaller than 20 px at a 768-high laptop, with strong contrast.

## Sound

Everything is made in code (Web Audio). A quiet sea and wind at the start. Plucked strings, hand drums, reeds and bells join as the city wakes. A running program is heard: each line has its note, so a loop sounds like a loop. Typing clicks softly in key. Errors flutter. Lighting a building is the best sound in the game.

## Hard rules

- Runs from one file, by double-click, offline, on a five-year-old Windows laptop with integrated graphics, a Chromebook and a Mac. 60 frames a second on the Mac, never under 30 on the weak ones, with quality that adapts by itself.
- Works at 1093×520 up to 2560×1440. Nothing important is clipped.
- Everything works with the keyboard alone and with the mouse alone. Text size, reduced motion and volume settings are easy to find. Nothing is told by colour alone.
- Progress can't be lost: saved at every step, with older copies kept, and it can be moved between laptops as a file.
- The engine's verdict is the only judge. The game never says right when it is wrong or wrong when it is right.
