# What a computer really is: 35 true things to play, and how to build them

Written December 21, 2026. Numbers in square brackets are the sources at the bottom. **Strong** means official documents or several studies agree. **Medium** means one good study, or a solid source with a real limit. **Weak** means my own judgement, a tiny sample or a second-hand source. "Ran here" means I ran it today on the game's own Python (Pyodide 314.0.8, which is Python 3.14.2). Timings were taken while the laptop was very busy, so trust the ratio and not the milliseconds. The web search budget ran out after six searches, so most sources were opened directly by address and a few wanted ones are listed as not opened.

## What UNLIT should do

- **K1 · The player bets with their body before the machine shows the truth.** They stand on the plank they believe, then it runs. Never a scene that just plays. · Students who only watched a physics demonstration understood no more than students who never saw it, and the ones who predicted first understood most [42]. · **medium**
- **K2 · Somebody in the town says the wrong idea out loud, and the machine knocks it down in the same minute.** Use the "Wrong" line of each item below as that person's line. · Text that names a wrong idea and answers it: g = 0.41 [0.30, 0.51], 44 comparisons, 3,869 people [43]. · **strong** for text, **medium** for play
- **K3 · No true story without a job it helps with in the next five minutes.** If the fact changes nothing the player writes or climbs next, cut it. · Interesting but unneeded extras cost learning: g = -0.16 over 50 studies, worst for understanding [44], same direction in [45]. · **strong** on direction, small effect
- **K4 · Hands first, then one to six typed lines, then the name.** The word "byte" or "address" comes after the thing has been held. None of these moments counts as proof of a skill, only the later empty file does. · Follows M10 in memory.md and F2 in fun.md. · **medium**
- **K5 · Spread them: about one in every five houses, one to four minutes each, about 90 minutes in the whole game.** Never a "how computers work" street in one go. · 35 moments over about 166 houses. The number is mine. · **weak**
- **K6 · Every moment carries one of three honest marks.** *Real*: it runs on this laptop now. *Slowed*: real numbers, stretched so you can walk them. *Acted*: a small model. Glim says which in four words: "This one is acted." · The game's Python can't start threads or processes or open sockets (ran here, [57]), so races, disks and packets have to be models. Say so. · **strong**
- **K7 · Teach the machine as a thing to learn, not as background.** Give it skill ids, returns and slips like any other skill. · A review of the field calls the "what does the computer do when it runs this" picture a main difficulty of first courses and says to make it an explicit goal [40]. Two of the three groups of wrong ideas reported from student interviews were about memory [39]. · **medium**
- **K8 · Keep tags, never boxes, and test `a = b` hard.** Put `a = 10`, `b = 20`, `a = b` in front of the player on three different evenings, in new clothes. · 496 beginners: only 16% (box) and 26.6% (label) got `a` right. Labels won here, p = .004, boxes won by 8 to 10 points on three questions with a single value [38]. · **medium**
- **K9 · A lantern goes out when nothing holds it, not when it has no tag.** A list, a dictionary or a running call can hold it too. Small whole numbers never go out. · CPython counts holders and frees at zero [7][23]. Some objects are made never to be freed [24]. -5 to 256 are shared in our engine, 257 is not (ran here). · **strong**
- **K10 · Cogwick needs a second picture.** A Java `int` sits in the slot itself. A Java object is a lantern the slot has a string to. Show both on the first evening there. · Java's `int` is a 32-bit value from -2147483648 to 2147483647 [13]. Different languages may need different pictures of the machine [40]. · **strong** on the fact, **medium** on teaching it
- **K11 · Never print a size, an address or a count of holders as "the" answer.** In the game `sys.getsizeof(1)` is 16 and an empty list is 28. On a normal laptop they are 28 and 56 (ran both). `sys.getrefcount([])` says 1 here, older books say 2, and Python's own page says not to trust it [26]. Compare two things instead: "which is bigger", "same or not". · **strong**
- **K12 · Show 0.1 with a loop, never with `sum()`.** `sum([0.1]*10)` gives exactly `1.0` in our engine. A loop adding 0.1 ten times gives `0.9999999999999999` (ran here). A house written from an old book would be wrong. · **strong**
- **K13 · Never show the "nearby memory is faster" effect in Python.** Rows against columns was only 1.3 to 1.4 times faster in Python and 8 times in a packed number array in the same browser engine (ran here, 36 million numbers). Use the packed array and let Glim walk it. · **medium** (one busy laptop), so measure it live
- **K14 · Speed is counted in steps first and seconds second.** Two laptops will never agree on seconds. · A bare Python loop took about 100 ns a turn, the same loop in JavaScript about 2 ns (ran here). · **medium**
- **K15 · Draw the flags, moons and faces ourselves and run the real characters underneath.** · Windows may show two letters where a Mac shows a flag [54], and one of our two laptops is not a Mac. · **strong**
- **K16 · The big numbers get a body.** One tick of a 4.8 GHz chip becomes one second, and the player walks the wait. Never a number alone on a sign. · Own first cupboard 4 ticks, main memory 131.4 ns [31], which is 4 seconds against 10.5 minutes. · **strong** on the numbers
- **K17 · Use the two laptops for the four things that really need two people:** the secret shouted across the square (33), the lamp your sister flips (20), the letter in pieces (30), the real line between you (31). · True, nothing faked. · **weak** on learning, no study of this exact thing
- **K18 · Date every number that ages, and keep them in one file.** Data centres, characters, page weight, chips. Say "in 2024" out loud. · The US estimate for 2030 moved to 649 TWh, with a range of 521 to 843, in the June 2026 update [8]. · **strong**
- **K19 · No real deaths as a toy.** The clock that drifts (10) is about a tram. If N. mentions the real case (28 soldiers, 1991), it's one plain scrap for whoever asks. The falling counter (12) uses the airliner rule, where nobody was hurt. · Sources [11][12]. · **my call**
- **K20 · Don't say what isn't known.** "A cosmic ray flipped the vote" is a guess, the flipped bit is not [51]. The 1947 moth was not the first use of the word "bug" [53]. "People first used two because it's the only way" is false [47]. · **strong**
- **K21 · Build these ten first:** 1, 2, 4, 5, 10, 13, 14, 16, 21, 33. They need only what the stage can already do, they cover both players' first weeks, and each has a surprise you can see from across the room. · **my call**

## Where the evidence argues against the current design

1. **"Names are tags": "a lantern with no tag goes out."** Close, but false in ways the player will meet. `[3, 7][0]` has no tag and stays lit because the list holds it. `5` never goes out. Two lanterns holding each other stay lit with nobody able to reach them (ran here). Say "a lantern nobody holds goes out", give lists visible strings to what they hold, and draw small whole numbers as stone street lamps that were there before you. Items 17 to 19.
2. **"One shape per meaning: a lantern with a name tag is a variable and never anything else."** Right for Python, wrong for Java's `int`, and the player starts Java on Cogwick next. Add a second shape there, a drawer with the number inside it (K10). Otherwise `==` on two texts and "I changed the copy and nothing happened" can't be explained.
3. **"The road (order of lessons)" has no house about the machine.** Searching `src/content/town` for binary, bits, memory and floating point finds only `float()` and binary search. The client asked by name for "what memory really is". Add five new houses (bits, letters, floats, memory, inside the lamp) and hang the other moments on houses that exist. Placement is given with each item.
4. **"It is always a real trace of the real program."** True for the line and the fold, and worth keeping. But it lets the player believe that Python's line is the machine's step. Once, on Cogwick at the latest, open the lamp one level further down (21 and 24) with the real instruction list.
5. **"Banned: emoji."** Keep them off the interface. Let them into strings, because the best surprise about text is a family that is seven characters long. Draw them ourselves (K15).
6. **Words never shown: "Python", "Java" (WRITING.md).** Somebody who finishes this game has to be able to say to another person what Python is and how their text gets run. Allow the real names from the first machine moment on, after the thing has been held (K4). Same for bit, byte, memory, address, processor, file, server.
7. **"Glim is the computer."** Fine for the first evening. By the end of Saltwick split it: the flame is the processor (does one small thing at a time), the lanterns are memory, the town's stone is the disk. If one flame is everything, "why does it forget?" has no answer.
8. **"Progress can't be lost and can move between laptops as a file."** Use this better than any lesson about files. The save is text. On the evening files are met, the player opens a copy of their own save, finds their own name in it, and changes the colour of their lamp by typing (28).
9. **"Street moths: a moth is a program that lies."** One time, and only once, let the program be right and the lamp be wrong (20). Then teach the seal that catches it. If flipped lamps come back at random, beginners will start blaming the machine for their own slips, so never again after that.
10. **"Together: say a code out loud, type it on the other laptop, and you are in the same city."** The code in `src/net` already does something true and wonderful: strangers pass a few locked notes, then the two laptops talk directly. Nobody is told. Make that a moment (31) instead of hiding it.
11. **"Running: verdict within 1.5 seconds", always.** Good, but it hides that programs can be slow. The one place to break it on purpose is the search race (25), where waiting is the lesson.

## Findings

How to read an item. **Home** is the house it hangs on ("new" means it needs one). **Id** is the skill for the map. The mark is from K6. **Wrong** is what most people think. When a study found it there's a source, otherwise it's my judgement from teaching practice and you should check it on the two players. **True** is the fact. **Play** is the moment.

### Bits, letters, pictures, sound

**1. Two lamps, not ten.** Home: new, *Letters in Lamps*, right after 65-types. Id `65.bits.two`. Acted, 2 min.
Wrong: computers use 0 and 1 because that's all electricity can do.
True: a wire can carry any level. Two are used because they can be told apart after damage. In common chips anything under 30% of the supply counts as off and anything over 70% as on, and the part between means nothing [48]. A three-level computer was really built in Moscow in 1958, about 50 of them [47].
Play: pass a light down a row of 12 lamplighters to a ferry in the dark. Each copies what they saw, with a shaky hand. The player picks how many brightness steps the town will use: ten (more news per lamp) or two. They bet ten. It arrives as nonsense and the ferry's plank isn't there. Turn the dial down until the message lives. In my small simulation with a shaky hand of ±0.3, ten steps arrive right 11% of the time (that's guessing), three 46%, two 100%. The surprise: having less to say makes it perfect, however long the row, as long as each copy is closer to right than wrong.

**2. Eight lamps make any number up to 255.** Home: same new house. Id `65.bits.count`. Real, 3 min.
Wrong: 10001 is ten thousand and one, always.
True: each lamp is worth twice the one beside it: 128 64 32 16 8 4 2 1. Eight on is 255. `bin(17)` is `0b10001`, `int("10001", 2)` is 17 (ran here).
Play: eight platforms, each twice as high a lift as the last. Light some and the lift rises by the sum. The door is at 77. Then the question that surprises: how many lamps would you need to give every person on a street of 1,000 their own number? The hand goes to a huge crate of lamps. Ten. Another ten and it's a million. Then they write `total = total + worth` themselves with a loop, which is the skill of the street.

**3. One row of lamps, four meanings.** Home: 65-types. Id `65.types.same.bits`. Real, 2 min.
Wrong: inside the machine a letter is stored as a letter.
True: 77 as a number, `M` as a character, a certain grey in a picture and a level in a sound are the same eight lamps `01001101`. What they mean is decided by the program that reads them.
Play: the row stays still. The player drags four different readers in front of it: the counter, the sign, the window, the horn. The same lamps lift them 77 steps, say M, turn the window grey, sound a click. Surprise: nothing in the lamps changed. This is why types exist, and it lands just before `"4" + 4` stops Glim.

**4. One lamp between M and m.** Home: 65-text. Id `65.text.order`. Real, 2 min.
Wrong: the alphabet in a computer goes a, A, b, B, or the machine knows that M and m are related.
True: `ord("M")` is 77, `ord("m")` is 109, 32 apart, exactly one lamp. So `sorted(["apple", "Zoo"])` gives `['Zoo', 'apple']` and `sorted(["10", "9", "2"])` gives `['10', '2', '9']` (ran here).
Play: the sign says `MOTH`. Flick one lamp in each letter and it whispers `moth`. Then the harbour's list of boats is in the wrong order: boat 10 leaves before boat 2 and climbs away without you. Fix it with `int` or `.lower()`. A bug they will really have, met as a missed boat.

**5. One picture, seven characters.** Home: 65-text. Id `65.text.len`. Real, 2 min.
Wrong: `len` counts what I see.
True: the family of four is 7 characters and 25 bytes: four people and three invisible joiners. A thumb with a skin colour is 2 (ran here). Unicode 18.0 (September 2026) has 172,808 characters [1] and 3,972 emoji [2].
Play: `len` builds a bridge with one plank per character. Bet the length for one family picture. Most stand on 1. Seven planks appear and the bridge reaches the far roof. Now cut it with `[:1]` and only the father is left. Turn two flag letters round with `[::-1]`: Australia's flag, AU, becomes Ukraine's, UA (ran here).

**6. Two names that look the same.** Home: 65-booleans or 66-hashing. Id `65.text.same`. Real, 2 min.
Wrong: if two words look the same on screen they are equal.
True: `é` can be one character or an `e` plus an accent. `"café" == "café"` is False when they were typed the two ways, with lengths 4 and 5 (ran here).
Play: a guest's name is on the list, letter for letter, and the plank won't hold. The player lays both names on the lamp table and counts. One is longer. Write the check that turns both into one form. True for many real people whose names get refused by forms.

**7. The letter from abroad that came out garbled.** Home: 65-files. Id `65.files.encoding`. Real, 2 min.
Wrong: "cafÃ©" means the file is broken.
True: the bytes are fine, the reader used the wrong table. `"café".encode("utf-8").decode("latin-1")` gives `cafÃ©` (ran here). UTF-8 uses one to four bytes and leaves the old English letters as they were [3]. Ken Thompson worked it out on a placemat in a New Jersey diner in September 1992 [37].
Play: a letter arrives from another island, unreadable. Two lenses hang at the desk. With the wrong lens a second reader makes it worse, and worse again. With the right one it's perfect, and nothing was ever lost. Then `open(name, encoding="utf-8")`.

**8. There is no yellow in your screen.** Home: 65-grids. Id `65.grid.pixels`. Real, 3 min.
Wrong: a yellow lemon on the screen is made of yellow light.
True: each dot has a red, a green and a blue light with usually 256 steps each, 16,777,216 mixes. A 1920×1080 picture is 6,220,800 bytes before packing.
Play: a window has three dials and has to match the lemon seller's awning. No yellow dial. Everybody tries red and blue first. Red and green up, blue down, and the window turns yellow. Then `[r, 0, b]` for a whole wall of windows, written as a loop. Outside the game: hold a phone's camera very close to the laptop and look.

**9. A list you can hear.** Home: 65-lists or 65-sequences. Id `65.lists.sound`. Real, 3 min.
Wrong: a sound file holds notes, or sound is a wave and so can't be a list.
True: a CD keeps 44,100 numbers a second for each ear, chosen because it has to be more than twice the highest tone people hear, about 20,000 [46]. At 2 bytes each and two ears that's 10.6 million bytes a minute.
Play: the player's own list of numbers goes to the horn on the roof and it sounds. `list[::2]` throws away every other number: they bet "quieter" or "crackly", and it comes out half as long and an octave higher. `[::-1]` runs the bell backwards. Two sounds together are just `a[i] + b[i]`. Slicing becomes something you can hear.

### Numbers that go wrong

**10. The lift that stops one hair short.** Home: new, *The Tide Clock*, after 65-arithmetic. Id `65.float.equal`. Real, 3 min.
Wrong: 0.1 + 0.2 is 0.3, computers are exact, or the opposite, that the machine calculates badly.
True: 0.1 can't be written in halves, quarters and eighths, just as 1/3 can't be written in tenths. What is kept is 0.1000000000000000055511151231257827021181583404541015625 [5]. `0.1 + 0.2 == 0.3` is False. 0.5 is exact.
Play: a door opens when `height == 0.3`. Three pushes of 0.1 and you stand level with it, and it stays shut. Pull the magnifier and there's a gap thinner than any thread. The fix is a door that asks "near enough?" with `math.isclose`. Then the tram clock: add 0.1 for every tenth of a second for an hour and it says 3599.9999999978213, count whole ticks and divide at the end and it says 3600.0 (ran here). Same idea, real case: a 24-bit clock that cut 1/10 short was 0.3433 seconds out after 100 hours, 687 metres for what it was tracking [11] (see K19).

**11. The number so big that adding one does nothing.** Home: 65-arithmetic. Id `65.float.big`. Real, 1 min.
Wrong: adding something always makes a number bigger.
True: a float keeps 53 bits of digits [5]. `1e16 + 1 - 1e16` is `0.0` (ran here). Python's whole numbers have no such limit: `2**1000` has 302 exact digits.
Play: a scale with a mountain on one side. Put a feather on it and the number doesn't move. Put on a thousand feathers, one at a time in a loop: still nothing. Put them in a bag first, then on the scale, and it moves. Order matters in adding. Comes back in Dawnwick when tiny steps vanish.

**12. The counter that falls off the world.** Home: 67-arrays or the first Java house. Id `67.int.overflow`. Real, 2 min.
Wrong: a number that gets too big stops the program with an error.
True: in Java `2147483647 + 1` is `-2147483648`, and the language says it gives no sign at all [13]. A counter inside the power units of an airliner overflowed after 248 days switched on, so in 2015 the US made it law to switch them off at least every 120 days [12]. 2^31 hundredths of a second is 248.55 days (my arithmetic, it fits the 248). Clocks that count seconds since 1970 in the same 32 lamps run out on January 19, 2038 at 03:14:07.
Play: ride a lift that counts up in Java. At 2147483647 the player is at the very top of the tower. Bet: stops, breaks, or goes on. One more and you're at the bottom of the well. The mend is one word, `long`. (From the language's own rules. Not yet run in our Java engine, so run it first.)

### Memory

**13. The lamplighter's round.** Home: new, *The Lamp Hall*, start of Deepwick or end of Saltwick. Id `66.memory.fades`. Slowed, 2 min.
Wrong: memory is like a notebook, what's written stays.
True: each bit in main memory is a tiny charge that leaks. Everything must be read and written again within 64 thousandths of a second, on the newest kind 32 [50]. With 8,192 rows that's one row about every 8 millionths of a second [50].
Play: a hall of lanterns that slowly dim. Run and touch each one before it goes out, and carry a message at the same time. The player holds four, five, then loses. Then Glim takes the round over and the hall simply stands there, bright. Surprise: it was never still. A lamplighter is what memory is. This is the one place where the game's own trade is the real thing, so let N.'s scrap say it.

**14. The night the power went.** Home: 65-files. Id `65.files.keeps`. Real and acted, 3 min.
Wrong: if the program ran, my work is saved. Or: "memory" and "storage" are the same.
True: names live in memory and go when the program ends. A file stays. And `f.write()` may not have reached the file yet: before closing, the size was 0 bytes, after closing 2 (ran here), and Python's own guide warns about it [27]. The fading isn't instant: chips lost their contents 2.5 to 35 seconds after the power went, and at -50 °C under 1% was gone after 10 minutes [10].
Play: a storm. The lanterns start going out one by one and you have half a minute. Whatever you write on the stone stays. Someone in the crowd says "I wrote it down already", and their stone is blank, because nobody closed the book. Fix it with `with open(...)`. Then breathe on a lantern with frost and see it last. Surprise: cold memory remembers.

**15. Every lantern has a street number.** Home: 66-indices. Id `66.memory.address`. Acted, 3 min.
Wrong: the machine looks through the list until it finds number 5,000. Or: counting starts at 0 to annoy people.
True: a list keeps its places side by side, so place `i` is start + i × size, one sum however long the list is. That's why the first is 0: it's how far to walk. In CPython `id(x)` is the address [7].
Play: a street with 10,000 doors. "Deliver to place 5,000." The player starts to run and Glim is already there, with one multiplication. Then deliver to the fifth lantern in a chain of links and you have to walk. Bet which is quicker for putting a new one in front. The chain wins. Both houses exist, this is their reason.

**16. Two tags, one lantern.** Home: 65-lists, again in 66-linked. Id `65.names.alias`. Real, 2 min.
Wrong: `b = a` makes a copy, or keeps `a` and `b` equal from now on.
True: only a tag is tied. `y = x`, `y.append(10)`, and `x` has it too [6]. With numbers it looks like a copy because `y = y + 1` ties the tag to a new lantern.
Play: you and your sister's name each hang on a row of posts. Take one post out of yours. Walk round the corner: hers has a hole. Bet before you look. Then `list(a)` and do it again. Second try with `row = [0]*3` and `[row]*3`: light one window and a whole column of windows comes on, `[[0, 9, 0], [0, 9, 0], [0, 9, 0]]` (ran here).

**17. What really goes through the hatch.** Home: 65-params. Id `65.functions.pass`. Real, 2 min.
Wrong: the function gets a copy, or the function gets the caller's name.
True: it gets the same lantern with a new tag of its own. If the function changes the lantern, the caller sees it. If it ties its own tag to something else, the caller sees nothing [6]. With `polish` appending to a list and `swap` giving its tag a new list, `mine` ends as `['old', 'clean']` (ran here).
Play: hand your lantern through the hatch twice. In one room somebody paints it, in the other somebody puts it down and picks up a new one. Bet which one comes back changed. Afterwards the question "what is a parameter" has a picture.

**18. Who still holds this one?** Home: 66-classes or 66-links. Id `66.memory.count`. Real, 2 min.
Wrong: `del x` destroys the thing.
True: it unties a tag. The thing goes when the number of holders reaches zero [7][23]. `a`, then `b = a`, then `a = None`: still lit. `b = None`: out (ran here with a class that prints when it goes).
Play: a lantern on strings over a gap with you standing on it. The strings are tags, a list, a call that's still running. Cut one, stay up. Bet which cut drops you.

**19. The ring that never goes out.** Home: 66-links or 66-graphs. Id `66.memory.cycle`. Real, 2 min.
Wrong: what nobody can reach is gone.
True: two things that hold each other each keep a count of one. Counting never frees them, so Python also walks through looking for such rings [23]. Dropped both names, nothing. `gc.collect()`, both out (ran here).
Play: deep in the well there's a lit ring with no way to it. Nobody can use it and it burns oil all night, so the next street stays dark. Send the sweeper: start from everything somebody can reach and mark it. What stays unmarked goes out. The player writes the marking, which is the graph walk (BFS or DFS) they just learned.

**20. The lamp that flipped itself.** Home: 65-grids for the seal, once on a returning night. Id `65.grid.parity`. Acted, 4 min, better with two laptops.
Wrong: if the code is right the answer is right.
True: in Schaerbeek, Belgium, in May 2003, a party got 4,096 votes too many, exactly one lamp's worth, and it was only noticed because the count was impossible. A particle from space is one explanation, not proved [51]. In Google's machines more than 8% of memory modules had errors in a year [33] (many of those were worn parts, not space).
Play: the vote board reads 4,096 more than the number of people in town. The program is right, every line. Let the player look for the moth and not find one. Then the cure: add a seal at the end of each row and column so the lit lamps are always even. Your sister flips one lamp while you look away. You go straight to it: row 1, column 2 (ran here). She can't beat it. Then she flips two.

### The processor, and how code gets there

**21. Be the flame.** Home: new, *Inside the Lamp*, end of Saltwick. Id `65.machine.step`. Slowed, 3 min.
Wrong: the computer reads my line, understands it and does it in one go.
True: `total = total + n` is fetch total, fetch n, add, put back. Python's own list of its steps says exactly that: `LOAD_NAME`, `LOAD_NAME`, `BINARY_OP`, `STORE_NAME` (ran here, [25]). Later versions may name them differently, so never ask to learn them by heart.
Play: you're inside the lamp with two hands and a tape of orders that only says take, take, add, put. You can't carry three things. Do one turn of the loop yourself, then five. Then hand the tape back and the flame does 5,000. Surprise: every step is stupid. Nothing in there knows what a total is. The first chip of this kind (1971) had 2,250 switches, a laptop chip of 2024 has 28 billion [49].

**22. Two flames, one counter.** Home: 66-parallel. Id `66.race.lost`. Acted, 3 min.
Wrong: two workers are twice as fast and otherwise the same.
True: if both read before either writes, one count is lost. Two walkers each adding 1 left 1 when their steps alternated and 2 when they went one after the other (ran here, written with generators).
Play: you and your sister (or your echo) each carry one lamp into the same shop and update the same number on the wall, using the four steps of item 21. Two lamps go in, the wall says 1. Bet it before. Then find the smallest rule that saves it: take the chalk, and nobody else writes until you put it back.

**23. How far light gets in one tick.** Home: 67-trace or Starwick's rates. Id `66.cost.tick`. Slowed, 2 min.
Wrong: electricity is instant, so distance doesn't matter in a computer.
True: light goes exactly 299,792,458 metres a second [56], so 30 cm in a billionth of a second and 6 to 10 cm in one tick of a chip at 4.8 to 3 GHz. Grace Hopper handed out wires just under a foot long so people could hold a billionth of a second [53].
Play: light is solid here, so walk on it. The bell strikes once a tick and a beam grows from the flame, and at the next strike it has only got to the edge of the desk. Put the memory shelf where you like, then wait for the beam to go there and back. Surprise: the biggest thing slowing a fast machine down is the room. Outside the game: hold your hands 6 cm apart.

**24. What Glim really gets.** Home: 67-program, short version in *Inside the Lamp*. Id `67.machine.classfile`. Real, 3 min.
Wrong: the processor understands Python, or Java.
True: Python turns your text into its own small steps and a program walks through them. Java turns it into a class file first, and the first four bytes of every class file on earth are CA FE BA BE [14]. On a normal laptop a Java machine then turns the busiest parts into the processor's own language while running [59]. In this game it's different: `javac` really runs in the page, and its class file is then turned into WebAssembly before it starts. Say so.
Play: the player's own Java from ten minutes ago is on a strip of metal. Read the first four bytes with the letters A to F. Say it aloud. Then change one byte and the foundry refuses the whole thing. And a race: the same loop, walked step by step and poured into metal first. Bet how much faster. About 100 against 2 billionths of a second a turn here, 50 times (Python against JavaScript, K14).

**25. The near cupboard and the far cellar.** Home: 66-cost. Id `66.cost.memory`. Slowed, 4 min.
Wrong: the processor is the slow part, so buy a faster one.
True: on one 2024 laptop chip the nearest cupboard answers in 4 ticks and main memory takes 131.4 ns [31]. If a tick were a second: 4 seconds, 10.5 minutes, 21 hours for a fast disk (16 µs, an older figure [32]), and 23 years for a message from California to the Netherlands and back (150 ms [32]). My arithmetic at 4.8 GHz. A fetch brings the neighbours too, usually 64 bytes [55].
Play: you are the flame and you need sugar. It's in your hand, on the shelf, or down in the cellar with a very long stair. After one trip you understand why you'd bring the whole box. Then two orders for the same 36 squares of floor, row by row and column by column. Bet which gets home first. Same work, and the second one has you on the stairs all night. Finish with the measured race on their own laptop.

**26. The door that already knows.** Home: 66-hashing or 66-sets. Id `66.cost.search`. Real, 2 min.
Wrong: finding one thing among a million must take long.
True: looking for the last of 200,000 numbers took about 48 thousandths of a second in a list and 2 millionths in a set (ran here on a busy laptop, so roughly 20,000 times).
Play: 200,000 keys. In the list, Glim really walks past them and you hear it, one tick each. You wait, and that's the point. In the set it does one sum on the key and stands in front of the door. Bet the time for two million. The list takes ten times as long, the set the same.

### The town that runs it all: operating system, files, the screen

**27. The bell that takes the flame back.** Home: 66-queues or 66-priority. Id `66.queue.turns`. Acted, 3 min.
Wrong: the laptop really does all my open programs at the same moment. Or: a program that never ends freezes the computer because it's "too much work".
True: a clock inside rings every few milliseconds, the running program is stopped wherever it is, and the system picks who goes next. Switching costs less than a millionth of a second on modern machines [28]. (With several cores a few really do run at once.)
Play: one flame and five houses that all want light. The player writes who's next with a queue. All five look steadily lit. Then a moth moves in, `while True:`, and never gives the flame back. Four houses go dark. Fix it without touching the moth's program: hang up a bell. Surprise: nobody has to be polite, the bell does it.

**28. The name on the jar.** Home: 65-files, second evening. Id `65.files.bytes`. Real, 3 min.
Wrong: changing `.png` to `.txt` turns a picture into text, and a file is a kind of thing.
True: a file is a row of bytes with a name outside. Programs look at the name or at the first bytes. Every PNG starts with 89 50 4E 47 0D 0A 1A 0A, chosen so that damage on the way shows [30].
Play: five jars with swapped labels. Read the first bytes with `open(name, "rb").read(8)` and find the real picture. Then the best jar: a copy of the player's own save. It opens as text, their name is in it, they change the colour of the lamp with their keyboard, load it, and it's changed. Work on a copy, always.

**29. Deleted, and still there.** Home: 65-maps or 66-chains. Id `66.files.delete`. Acted, 3 min.
Wrong: emptying the bin wipes the file.
True: usually the entry in the table is taken away and the place is marked free. The US guide on really clearing a disk (new version, September 2025) is about making what's left unreachable, because deleting isn't enough [29]. Newer drives and encrypted phones make recovery harder, so say "often", not "always".
Play: the player builds the disk: a list of 8 places and a dictionary of which file is where. `del where["note"]`. The town says the note is gone. Walk down the shelf and read it: MEET, AT, NINE (ran here). Use it to solve a small mystery, then write the function that really clears it.

**30. The letter in pieces.** Home: 66-network. Id `66.net.packets`. Acted, 4 min, best on two laptops.
Wrong: a message travels as one thing along one line, like water in a pipe.
True: it's cut up, each piece travels by itself with a number and an address, the network doesn't promise to deliver any of them [15], and the two ends sort them, notice what's missing and ask again [16]. The first message between two far computers was meant to be LOGIN. It got as far as "LO" and one machine crashed, October 29, 1969, at 22:30 [36].
Play: your sentence leaves in four baskets over the roofs. They arrive ` IS THE LATEBOAT` (ran here). One went into the harbour. The player writes the sender (`(i, piece)`), then the receiver (`sorted`, then "which number is missing?"). The radio tower where they typed HELLO on the first evening is where it happens, and the last two letters of HELLO light first.

**31. The real line between you.** Home: the first evening both laptops join. Id `base.net.path`. Real, 2 min.
Wrong: the internet is Wi-Fi, or it's in the satellites. A review of 27 studies with 2,214 children found both, plus one big central computer [41].
True: signals between continents go through cables on the sea floor, more than 600 of them, over 1.5 million km, most as thick as a garden hose. For the US satellites carry 0.37% of international capacity. About 200 breaks a year, two thirds from fishing and anchors (2026) [17].
Play: the map of the real way: this laptop, the box in the room, out. In our game strangers pass a few locked notes and then step back. Show that, with the measured time for there and back in thousandths of a second. Bet: would it be quicker if you sat in the same room? Then a big ship drops its anchor on the cable in the harbour picture, and the letters go round the long way by themselves. The player's own shortest path code does it.

**32. One page is 77 errands.** Home: 66-json, and again before the first real web page they publish. Id `66.web.page`. Acted, then real, 3 min.
Wrong: a web page is a thing that gets sent to me, like a photo.
True: your browser asks for a text, reads in it that it needs more, asks again, and draws it all itself. In 2025 the middle page made 77 requests on a desktop computer and weighed 2,412 KB, with 23 script files and 14 images [18].
Play: you're the runner between a tavern (the browser) and the stores (servers). Fetch the menu. It says "see picture 1, letters 2, music 3". Run again. Bet how many trips one page takes. Then cut the trips. At the end the player writes a real `hello.html` from six lines, opens it, and sees their own page. It's the start of the project they put on GitHub.

**33. The secret shouted across the square.** Home: Starwick (powers and remainders) with a Saltwick version in 65-arithmetic. Id `base.secret.shared`. Real, 4 min, two laptops.
Wrong: to have a secret with somebody you must meet first. Or: the lock on the web address means the site is honest. It only means nobody on the way can read along and you got the name you asked for.
True: both agree out loud on 23 and 5. One keeps 6 secret and shouts 5^6 mod 23 = 8. The other keeps 15 and shouts 19. Both now get 2 (ran here), and a listener has only 23, 5, 8 and 19. With numbers hundreds of digits long no known normal computer can go back. In late October 2025 over half of people's traffic through Cloudflare already used a new kind that should survive quantum computers too [19], standardised in August 2024 [20].
Play: a moth sits between you and writes down everything you shout. Both of you type `pow(heard, mine, 23)`. The same bridge appears on both laptops, and nowhere for the moth. Then be the moth: with 23 you can try all of them in a loop. So make the number bigger until the loop doesn't finish. Surprise: the lock is just a sum that's slow backwards.

**34. The dice that remember.** Home: 65-random, again in Foxwick. Id `65.random.seed`. Real, 3 min.
Wrong: the computer thinks of a random number.
True: Python's `random` is a fixed very long row of numbers, 2^19937 - 1 before it repeats, and the start decides everything. Python's own page says never to use it for secrets [22]. In 1995 two people at Berkeley showed that Netscape's browser made its secret keys from the time and two program numbers. For somebody on the same machine, trying every possibility took about 25 seconds [21]. One company still films a wall of lava lamps as extra randomness [60].
Play: the fox's dice machine is started with the minute on the big clock. You see four rolls: 3, 2, 4, 6. Write a loop over the 60 minutes: only 7 fits, so the next three are 1, 1, 5 (ran here). Call them out before they fall. The fox stares. Then he swaps to `secrets`, and your trick is dead. Good twist: `random.seed(7)` is also what makes a bug repeat, so it's the thing you want when you fix one.

**35. The hall where something breaks every day.** Home: the last street of Deepwick, or Dawnwick before training a model. Id `base.cloud.size`. Slowed, 4 min.
Wrong: the cloud is somewhere in the air, and big companies use machines that don't break.
True: it's somebody else's computers in a hall, and they break all the time. One company with 344,196 drives in its 2025 table lost 1.36% [34], about 13 a day (my arithmetic). World: about 415 TWh in 2024, 1.5% of all electricity. One typical AI hall uses as much as 100,000 homes, the biggest being built 20 times that [9]. US: 192 TWh in 2024, 4.7%, with 649 (521 to 843) expected in 2030 [8]. One middle-length question to Google's AI: 0.24 Wh by its own count (2025) [35], a 1,000 watt kettle for 0.9 seconds.
Play: you're on the night shift with a trolley. A red light, a dead drive, somebody's wedding photos. Bet: gone? Nothing is gone, there are three copies, and by the time you've put the new one in, the copies are three again. The player writes the rule that keeps three. (Three copies is the simple version of what real halls do, so mark it acted.) Then the machine is told to answer one question, and the kettle at the end of the hall clicks on for under a second. Then a whole country asks.

### Three that nearly made it
Packing (the word `moth ` 200 times fits in 21 bytes and 1,000 random bytes need 1,011, ran here) belongs in math-compress. **From key to letter**: 30 ms on a 1983 Apple IIe and 100 to 200 on many 2017 machines, measured with a camera [4], and up to 0.1 s feels instant [62]. It's a fine evening outside the game: film your own key at 240 pictures a second and count, each picture is 4.2 ms. It isn't an item because the game itself can't see the first part, the keyboard. **The real moth**, taped in a Harvard logbook in 1947 with the note "First actual case of bug being found" [53], belongs in the Mothbook as its very last page.

### How sure is the "wrong idea" part
Studied: tags and copies (about 8 of 10 wrong about `a` after `a = b` [38]), memory pictures in general [39][40], Wi-Fi and satellites [41]. Everything else under "Wrong" is what teachers commonly report and I found no count for it. So the bet in each moment does double duty: save what each player bets. If somebody bets right with a reason, skip the talking next time.

### Facts to keep out
- "Computers use 0 and 1 because that's all electricity can do", "a cosmic ray changed the election", "bug comes from the moth" (see K20).
- Any claim that Python "is slow" without what it was compared to.
- "Deleted files can always be recovered."
- The dollar price or size of any one new data centre. It ages in months.
- Numbers for a processor's secret parts that no official page gives.

## Sources

1. Unicode 18.0.0, https://www.unicode.org/versions/Unicode18.0.0/, 2026, T1, opened (the total of 172,808 was checked against a second page)
2. Emoji Counts v18.0, https://www.unicode.org/emoji/charts/emoji-counts.html, 2026, T1, opened
3. Unicode FAQ: UTF-8, UTF-16, UTF-32 and BOM, https://www.unicode.org/faq/utf_bom.html, current, T1, opened
4. Dan Luu, Computer latency 1977 to 2017, https://danluu.com/input-lag/, 2017, T5, opened
5. Python tutorial, Floating-point arithmetic, https://docs.python.org/3/tutorial/floatingpoint.html, 2026, T1, opened
6. Python Programming FAQ, https://docs.python.org/3/faq/programming.html, 2026, T1, opened
7. Python data model, https://docs.python.org/3/reference/datamodel.html, 2026, T1, opened
8. Lawrence Berkeley National Laboratory, US Data Center Energy Usage Report: 2025 Update, https://escholarship.org/content/qt33m6w3x0/qt33m6w3x0.pdf, June 2026, T1, opened (pages 1 to 16)
9. IEA, Energy and AI, executive summary, https://www.iea.org/reports/energy-and-ai/executive-summary, 2025, T1, opened
10. Halderman and others, Lest We Remember: Cold Boot Attacks on Encryption Keys, https://www.usenix.org/legacy/event/sec08/tech/full_papers/halderman/halderman_html/index.html, 2008, T2, opened
11. US GAO, Patriot Missile Software Problem, IMTEC-92-26, https://www.gao.gov/assets/imtec-92-26.pdf, 1992, T1, opened
12. FAA airworthiness directive 2015-10066, Boeing 787, https://www.govinfo.gov/content/pkg/FR-2015-05-01/html/2015-10066.htm, 2015, T3, opened
13. Java Language Specification 25, chapter 4, https://docs.oracle.com/javase/specs/jls/se25/html/jls-4.html, 2025, T1, opened
14. Java Virtual Machine Specification 25, chapter 4, https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-4.html, 2025, T1, opened
15. RFC 791, Internet Protocol, https://www.rfc-editor.org/rfc/rfc791.html, 1981, T1, opened
16. RFC 9293, Transmission Control Protocol, https://www.rfc-editor.org/rfc/rfc9293.html, 2022, T1, opened
17. TeleGeography, Submarine cable FAQs, https://www2.telegeography.com/submarine-cable-faqs-frequently-asked-questions, 2026, T4, opened
18. HTTP Archive, Web Almanac 2025, Page weight, https://almanac.httparchive.org/en/2025/page-weight, 2026, T4, opened (its chart totals 73, its text says 77)
19. Cloudflare, State of the post-quantum internet, https://blog.cloudflare.com/pq-2025/, October 2025, T4, opened
20. NIST FIPS 203, https://csrc.nist.gov/pubs/fips/203/final, 2024, T1, opened
21. Goldberg and Wagner, Randomness and the Netscape Browser, https://people.eecs.berkeley.edu/~daw/papers/ddj-netscape.html, 1996, T5, opened
22. Python `random`, https://docs.python.org/3/library/random.html, 2026, T1, opened
23. CPython 3.14, Garbage collector design, https://github.com/python/cpython/blob/3.14/InternalDocs/garbage_collector.md, 2025, T1, opened
24. PEP 683, Immortal objects, https://peps.python.org/pep-0683/, 2022, T1, opened
25. Python `dis`, https://docs.python.org/3/library/dis.html, 2026, T1, opened
26. Python `sys`, https://docs.python.org/3/library/sys.html, 2026, T1, opened
27. Python tutorial, Input and output, https://docs.python.org/3/tutorial/inputoutput.html, 2026, T1, opened
28. Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Limited direct execution, https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf, textbook, T5, opened
29. NIST SP 800-88 Rev. 2, Guidelines for Media Sanitization, https://csrc.nist.gov/pubs/sp/800/88/r2/final, September 2025, T1, opened (summary page only)
30. PNG specification, third edition, https://www.w3.org/TR/png-3/, June 2025, T1, opened
31. Chips and Cheese, Lion Cove: Intel's P-Core Roars, https://chipsandcheese.com/p/lion-cove-intels-p-core-roars, 2024, T5, opened
32. Colin Scott, Latency numbers every programmer should know, https://colin-scott.github.io/personal_website/research/interactive_latency.html, values for 2020, T5, opened
33. Schroeder, Pinheiro, Weber, DRAM Errors in the Wild, https://research.google/pubs/dram-errors-in-the-wild-a-large-scale-field-study/, 2009, T2, opened (abstract)
34. Backblaze Drive Stats for 2025, https://www.backblaze.com/blog/backblaze-drive-stats-for-2025/, 2026, T4, opened
35. Google, Measuring the environmental impact of delivering AI at Google scale, https://arxiv.org/abs/2508.15734, 2025, T4, opened (abstract, the company's own count)
36. Kleinrock, The first words on the internet, https://www.lk.cs.ucla.edu/internet_first_words.html, no date, T1, opened
37. Rob Pike, UTF-8 history, https://www.cl.cam.ac.uk/~mgk25/ucs/utf-8-history.txt, 2003, T5, opened
38. Hermans and others, Thinking out of the Box: metaphors for variables, https://repository.tudelft.nl/file/File_073e4394-69fb-4d1f-8c96-9bd023fa79ba, 2018, T2, opened
39. Kaczmarczyk and others, Identifying student misconceptions of programming, https://doi.org/10.1145/1734263.1734299, 2010, T2, opened (abstract, through OpenAlex)
40. Sorva, Notional machines and introductory programming education, https://doi.org/10.1145/2483710.2483713, 2013, T2, opened (abstract, through OpenAlex)
41. Brom and others, "The internet is in the satellites!", https://doi.org/10.1007/s10639-023-11775-9, 2023, T2, opened (abstract, through OpenAlex)
42. Crouch and others, Classroom demonstrations: learning tools or entertainment?, https://doi.org/10.1119/1.1707018, 2004, T2, opened (abstract, through Crossref)
43. Schroeder and Kucera, Refutation text facilitates learning, https://pmc.ncbi.nlm.nih.gov/articles/PMC8784251/, 2022, T2, opened
44. Wu and others, Seductive details, cognitive load, and academic achievements, https://doi.org/10.3102/ip.26.2273554, 2026, T2 (conference paper), opened (abstract, through OpenAlex)
45. Sundararajan and Adesope, Keep it coherent, https://doi.org/10.1007/s10648-020-09522-4, 2020, T2, opened (abstract only, it gives no effect size)
46. Wikipedia, 44,100 Hz, https://en.wikipedia.org/wiki/44,100_Hz, T5, opened
47. Wikipedia, Setun, https://en.wikipedia.org/wiki/Setun, T5, opened
48. Wikipedia, Logic level, https://en.wikipedia.org/wiki/Logic_level, T5, opened
49. Wikipedia, Transistor count, https://en.wikipedia.org/wiki/Transistor_count, T5, opened
50. Wikipedia, Memory refresh, https://en.wikipedia.org/wiki/Memory_refresh, and DDR5 SDRAM, https://en.wikipedia.org/wiki/DDR5_SDRAM, both citing JEDEC, T5, opened
51. Wikipedia, Electronic voting in Belgium, https://en.wikipedia.org/wiki/Electronic_voting_in_Belgium, T5, opened (the official report was not opened)
52. Wikipedia, Ariane flight V88, https://en.wikipedia.org/wiki/Ariane_flight_V88, T5, opened (spare story for item 12: a 64-bit number squeezed into 16 bits, June 4, 1996, no crew)
53. Wikipedia, Grace Hopper, https://en.wikipedia.org/wiki/Grace_Hopper, and Software bug, https://en.wikipedia.org/wiki/Software_bug, T5, opened
54. Wikipedia, Regional indicator symbol, https://en.wikipedia.org/wiki/Regional_indicator_symbol, T5, opened
55. Wikipedia, CPU cache, https://en.wikipedia.org/wiki/CPU_cache, T5, opened
56. NIST, speed of light in vacuum, https://physics.nist.gov/cgi-bin/cuu/Value?c, 2022 values, T1, opened
57. Pyodide, WebAssembly constraints, https://pyodide.org/en/stable/usage/wasm-constraints.html, current, T1, opened
58. Own runs on Pyodide 314.0.8 in Node and Python 3.13.9 on this Mac, December 21, 2026 (marked "ran here")
59. Oracle, HotSpot performance enhancements, Java 25, https://docs.oracle.com/en/java/javase/25/vm/java-hotspot-virtual-machine-performance-enhancements.html, 2025, T1, opened
60. Cloudflare, Randomness 101: LavaRand in production, https://blog.cloudflare.com/randomness-101-lavarand-in-production/, 2017, T4, opened
61. Smithsonian, Log book with computer bug, https://americanhistory.si.edu/collections/nmah_334663, T1, not opened (blocked). Check the exact day here before writing one.
62. Nielsen Norman Group, Response times: the 3 important limits, https://www.nngroup.com/articles/response-times-3-important-limits/, T5, opened
63. CS Unplugged, Binary numbers and the parity trick, https://www.csunplugged.org/en/topics/binary-numbers/, T5, not opened (site down). Items 2 and 20 are close cousins of it.
64. CS Field Guide, Data representation, https://www.csfieldguide.org.nz/en/chapters/data-representation/, T5, not opened (site down)
