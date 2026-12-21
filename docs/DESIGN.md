# UNLIT

A game for two siblings on two laptops. Moths ate all the code in the world, and everything that ran on code went dark. You are one of the last two lamplighters. You climb a dark city by writing the programs that light it.

The logo is five lamps, U N L I T. The first two are out. The last three glow.

## The one rule: LIGHT IS SOLID

**What is lit holds your weight. What is dark is only an outline, and you fall through it. Only programs decide what is lit.**

The running and jumping and the coding are one game, not two that share a street. Writing code makes the ground. Reading code tells you where to jump. Five rules carry everything:

1. Lit holds you, dark doesn't. The stone street always holds. Every ledge, awning, bridge, lift and roof above it is a dashed outline until a program lights it.
2. Your program's answer is a shape made of light, and the goal is the same shape hanging there dark. What you print, you stand on.
3. A moth is a program that lies. You beat it by throwing the value that catches it out.
4. Nothing runs until you commit. Reading and writing are never timed. Only running is.
5. What you can write, you can build, and send to your sibling.

## The story

The Six Wicks are six islands with one flame between them. Everything ran on code: lamps, trams, tills, clocks, even the sunrise. It worked so well for so long that nobody read it any more. On one windless night the moths came. They don't eat wool. They eat words nobody is reading. By morning there was no morning. Two lamps were left, with a small flame in each.

What it's really about: code nobody understands goes dark. The moths are what happens to things no one looks after. At the end they carry the dawn. The story is told by what stops and what starts again, and by what people say once their light is on. Three lines of story on screen in the first hour at most.

| Island | Lessons | What it is | Shape | Light | New in your hands |
|---|---|---|---|---|---|
| **Saltwick** | CS 065, Python from zero (40) | harbour town of arches, stairs, domes, markets on a steep hill, lighthouse on top | street spirals UP the outside of a hill | amber | jump, throw, ledges with a test on them (`n > 3`) that hold only while the value in your lamp passes, swinging from hooks a counted number of times |
| **Deepwick** | CS 066, data structures and algorithms, plus branching Git (39) | underground city in the wall of a vast well: lifts, vaults, roots, tunnels | street spirals DOWN the inside of a shaft | jade | carrying values and setting them down in order (stacks, queues), ropes that are links |
| **Cogwick** | CS 067, Java and objects (24) | clockwork foundry tower that casts things from moulds | tight spiral up a tower, gears turning | copper, rose | casting a helper from a mould and riding it |
| **Foxwick** | Artificial intelligence (12) | night fair of machines that play, plan and bluff | floating carousel | violet, lime | things that move by themselves by rules you read |
| **Starwick** | Linear algebra (32) | observatory of glass bridges above the clouds | rings in open sky | ice blue, silver | dashes that are vectors: pick an arrow, go exactly there |
| **Dawnwick** | Machine learning (18) | the island of the great lamp, where the sun is switched on | a mountain of lanterns | gold, then morning | a guide light that learns from the paths you show it |

Anyone may sail anywhere at any time. The game suggests, it never forbids. Each island has districts, each district ends at a gate with a Great Moth. Beating the moth lights every floor in the district, so someone who already knows it can walk straight there.

## Who is in it

- **You**, a lamplighter: small, cloaked, a long pole with a lantern at the end.
- **Your sibling**, the other lamplighter.
- **Glim**, the flame in your lamp. It is the computer, so it is completely literal, quick, brave, a bit dramatic. "I do what the line says. Not what you meant." It reacts to what happened and never praises for nothing.
- **The people of the Wicks**, one per building, each wanting one thing.
- **The moths.** Small ones in the streets, one species per kind of slip. 25 Great Moths, one body, 25 wing patterns.

## The first ten minutes

- **0:00** The first frame is up in under a second. No title, no menu, no character maker. The town is a night market, loud, crowded and full of small lamps with real dark between them, and our lantern is the brightest thing in it (`docs/ART.md`, section 1). You are already running through it. First key goes full screen. Bouncing off awnings, riding a lift, people waving. The run teaches run, jump, bounce without a word. Python loads behind it.
- **0:40** On the lift, the moths come. Letters vanish off signs, the music loses one voice at a time, windows go out in a wave down the hill. The lift goes dark under you and you fall through it to the street. That is the rule, learned by losing it.
- **1:10** Dark. Wind. Your lamp is a circle of colour in blue paper. A plank you ran over a minute ago lets you through.
- **1:30** The radio tower. Five dead bulbs. In the air: `print("     ")` with a hole in it. Type five letters, press Enter. The letters light one by one, HELLO, huge, and they are solid. You climb your own word to the first balcony. The name comes up: UNLIT, then the UN goes out.
- **2:30** The roof of the tower. Two words from Glim, and your lamp's own program opens: `speed = 6`, `jump = 9`, `glow = "amber"`. You change `jump` and go over the rooftops.
- After that: your name and colours, asked by the tailor whose lamp you light. Not before.

## A building

A building is a climb. Four lights: three **floors** (guided) and the **beacon** on the roof (the same skill, alone). At each socket you write a program, its answer stands up on the front of the building as light, and you climb the answer to the next socket. The beacon throws a line down to the next dark street and you ride it.

**The answer's shape.** Printed text is rows of letter blocks, one ledge per line. A number is a stack or a lift that goes that high. True and False are planks that hold or don't. A list is a row of posts at those heights, or steps with the words on them. Pairs are labelled posts. A grid is a wall of windows. Nothing returned is nothing to stand on. The goal hangs there dark in the same shape, so wrong answers are visibly the wrong shape against the outline. Shapes are always scaled so the climb is possible.

**The goal is a night board.** The given values (lanterns with name tags) and the dark shape flip together through night 1 and night 2: `[3, 7, 2]` with 12, then `[]` with 0. The player sees what moves and what stays. Working out what this machine does is the first bit of play, and the owner's sentence confirms it. Later nights stay shuttered until they run. Only the very first building has a sign that never changes.

**A floor is an opener you play, then Write.** Never the same opener twice running:
- **Carry.** You carry the flame through a program with the same keys you use in the street: along the line, over to the lantern it reads, down one road at an `if`, round the loop again or out of it, into a function and back with something in hand. It runs by itself between choices and stops at most three times, only where the new idea acts. Every choice is judged by the next real event of the real run. Used the first time an idea appears.
- **Leap.** A gap and three planks, each with one possible output. Jump on the one you believe. The program runs, the wrong ones go dark, a bad pick drops you on an awning to see the first place your answer and the truth part.
- **Toy.** The program is already running and its values are dials. Up and Down turn a number and the light changes at once. "Make it say 9." Doing it opens the floor.
- **Set the night.** Night 3 shows its lanterns over empty bulbs. You set what the board should say before you write anything. It proves the job is understood.

**The opener decides the help.** Got it: straight to a bare wire. Missed it: the program comes in pieces first (a hole where the new idea sits, or its lines out of order with one wrong piece), then the same job on a bare wire.

**Write.** At most 12 words before you can press something, at most 60 on a floor. Longer explanations only when asked for: touch any piece of code to ask what it is. On a one-line goal Enter runs it, otherwise Ctrl or Cmd + Enter, or pull the lamp cord. The first time a symbol is needed, a paper keycap shows where it lives. No auto-closing quotes in the first two buildings.

**Running.** Verdict first: the spark leaves at once and every night is decided within 1.5 seconds, one window shutter per night with a rising note. Slow only when it helps: the first run of a new idea, and a failure. On later tries the one that failed goes first. Any key skips. Everything can be replayed, slowly, forwards and back. It is always a real trace of the real program, down to a line folding where it hangs: `2 + 4 * 6`, then `2 + 24`, then `26`.

**When it goes wrong.** If Glim stopped, a moth sits where Glim stopped and says only what it could not do. If the program ran and said the wrong thing, a quiet moth sits on the first wrong bulb. **Pull the thread**: touch the wrong bulb and light runs back to the `print` that lit it, touch that and it runs to the lantern it read, and to the line that hung it. The player says which line, then fixes it. Night 1 passing and night 2 failing freezes both side by side: "You typed Ridge. So I say Ridge every night."

**Names are tags.** `=` is always the same two moves: the right side finds or makes a lantern, then the tag on the left is untied and tied to it. Two tags can share one lantern from the first day, a lantern with no tag goes out.

**Functions have a hatch.** From the first function on, the sign is not the target. The owner's call hangs outside, `fare(6, 3)`. The lanterns go in, get their tags in a small room of their own, and `return` is the only way out with something in hand. `print` in there still lights the sign, but Glim comes out empty-handed with a cold lantern marked None, and the owner says "I saw it. I can't spend a sign."

**Help is a ladder**, always there, never pushed, never punished. One: set another night by hand, to find out whether the job is understood. Two: the old scrap comes back beside your code and you touch the line in it that does this. Three: an answer in shuffled pieces, one of them wrong. Four: a sister problem's full answer, which you Carry, and then your own job on a bare wire. Never your own answer to copy. The beacon is lit alone.

**The scraps.** Glim never writes code, never hints and never knows what the owner wants, because it is the machine. Examples and hints are scraps the last lamplighter left pinned to the wires, in old handwriting with eaten edges, signed N. Reading them is what the story is about. At the very end you write one for whoever comes next.

**I know this one**: at any dark building go straight to the beacon. Lighting it lights the floors.

## Moths

**Street moths** wear a short program on their wings and make one claim: "I say the lowest number." Three values hang near, at different heights. Jump to one and throw it. The moth runs your value on its own lines while Glim runs the true program beside it. If they differ, the lie is out and the moth bursts into light. If they agree it drinks your value and you try another. This is what testing is, as a throw.

**Your own mistakes** let a moth out of the exact line that caused them. Species are named by slip: The Miscount (one too many or too few), The Edge (`>` where `>=` belongs), The Forgetter (starting value inside the loop), The Early Bird (returns on the first trip), The Shouter (prints instead of returning), The Twin (two names, one list), and the ones errors make. Fix the line and it goes in the Mothbook with the code that hatched it.

**Great Moths** wear programs, and the program decides which ledges go dark. Nothing moves until you ring the gate bell, so reading is never timed. One eye per idea from the district, the weakest first, three to five of them, two hits each. *Read it*: The Miscount wears `for n in range(1, 5): dark(n)` over ledges 0 to 4. Stand where it is safe and ring. *Then do it*: throw the value that makes it strike its own perch, or change its one wrong line, or write the line that pins it. Health is five flames on your own pole, never the city's lights. Beams from every building you have lit do the striking. Losing means it yawns and you ring again, with different programs. Winning opens the gate and lights the floors of the buildings whose eyes went out.

## Your own program

The lamp holds one short, real Python file that runs you. C opens the code of whatever you stand next to; with nothing there it opens yours, and the street keeps moving. Numbers clamp, nothing breaks. Every building pays out a word you can use on yourself the same night: `+` gives `jump = jump + 3`, `if` gives `if in_air: glow = "blue"`, a list gives a trail that changes colour, `for` gives five sparks, `def` gives a move of your own.

## The roof

On the quay, open from the first evening: a roof that is a level written in code. `roof = [1, 2, 4, 2]` stands up as posts of those heights, 0 is a gap, and you are standing on the first one the moment you run it. Later words add springs, moving posts, signs, dark ledges with tests. By forty posts nobody types the list by hand, so loops become something you want. You can only send a course you have finished yourself. Times and ghosts hang under it. A course can spell a word.

## Together

Say a code out loud, type it on the other laptop, and you are in the same city. Each keeps their own progress; a strip of cloth in the other's colour hangs on doors they have lit.

- **Plant a moth.** Open a program you have lit, change one line, leave it. The game checks that the original passes and yours lies. Your sibling finds a door with a moth in your colour wearing your name, and has to catch it with a value. Works live or by pasting a short code.
- **Reader and Runner.** At a Great Moth together, one laptop shows the program on its wings, the other shows the ledges. The reader says where it will strike, the runner stands there. Swap at every eye.
- **Roof courses** with each other's ghosts.
- Wave, follow, look over a shoulder at the other's code and point.

## Coming back

A session starts at dusk with a short run over roofs you lit yourself. A visitor brings a job and never says which idea it needs, so choosing the tool is part of it. Three returns per building, after about 2, 5 and 12 days, each a different job. The weathervane goes copper, silver, gold. At most three a session, longest wait first, on the way to the next dark building. A miss takes nothing away. No list, no count, no debt. Before you leave, Glim asks which machine to leave running overnight, and next time its work is standing on the quay.

## The road (order of lessons)

See src/content/path.ts. `if`, lists, loops and functions come early (buildings 4 to 9), because they are where running code becomes worth watching. Git is one door in each district, run by the same travelling photographer, about programs you wrote, not ten doors in a row.

## One shape per meaning

A lantern with a name tag is a variable and never anything else. Warm light means Glim, running code, or something lit. A try is a window shutter. A guess is a plank. A slip is a moth. The sibling's mark is cloth.

## Look

See docs/ART.md. Night, paper, silhouette, coloured glass, lantern light. A harbour of arches, stairs, domes, lattice windows, laundry lines, somewhere between Cairo, Lisbon and a shadow theatre. Never neon-cyberpunk, never a web page. The dark must still read on a cheap laptop screen in a bright room.

**Banned**: cream pages, menu bars, pill buttons, cards, panels in a grid, dashboards, badges, progress rings, emoji, a lesson beside an editor, a bird mascot, purple gradients. If something has to be a box, it is a thing from the world. Words never shown to the player: lesson, task, check, course numbers, kids, correct, exercise.

On the code screen the code is the brightest, sharpest thing, brighter than the flame, the lanterns on the rope and the moon behind it, and never smaller than 20 px on a 768-high laptop (17 for whole programs).

## Sound

All made in code. The sea and wind first, then one voice per building. A running program is heard, one note per line, so a loop sounds like a loop. Lighting a beacon is the best sound in the game.

## Hard rules

- One file, double-click, offline, on a five-year-old Windows laptop with integrated graphics, a Chromebook and a Mac. 60 frames a second on the Mac, never under 30 on the weak ones, quality adapts by itself.
- 1093×520 up to 2560×1440, nothing important clipped.
- Keyboard alone works, mouse alone works. Text size, reduced motion, volume. Nothing told by colour alone.
- Progress can't be lost and can move between laptops as a file.
- The engine's verdict is the only judge.
