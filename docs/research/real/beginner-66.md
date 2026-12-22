# Deepwick, played by somebody who has only done Saltwick (Dec 22, 2026)

I'm 15. Before this game I never coded. I've done Saltwick's 40 houses, and I only use what they showed me (my list: `~/Developer/unlit-try/shots/beginner66/knows.md`). I play `dist/UNLIT.html?full` in Chromium, 1366 x 768, with real key presses, my own save, every house from the door to the lamp on the roof, and the last program of each house alone on an empty page. When a text can be read in two ways, I take the wrong one. Pictures: `~/Developer/unlit-try/shots/beginner66/`. Worst things first in every house. The numbers go from 1 to 5: understood / fun / where to look / what to do next.

**So far: 2 of 40 houses, 8 of 160 lights lit, 2 floors stuck (both on a lift that doesn't go up). Paused at 3:30 because the Mac was full. I go on with 66-sets.**

| | House | Light 1 | Light 2 | Light 3 | Last light | Last program alone | Numbers |
|---|---|---|---|---|---|---|---|
| 1 | 66-indices, The Bucket Chain | OK | OK | OK | OK | yes | 4 / 4 / 3 / 4 |
| 2 | 66-cost, The Toll Stairs | program OK, **STUCK on the lift** | program OK, **STUCK on the lift** | OK | OK | yes | 4 / 4 / 2 / 2 |

## The most important things so far

1. **Lifts don't go up.** When my answer is one number (or True), it hangs there as a lift. I stand on it, the owner stands on it, the big `space` sign is there, and it stays on the ground. Both lifts of house 2, every time, and also **the lift of The Crane, Saltwick's third house**. Only closing the game and opening it again helped. Details under house 2. (build of 03:08)
2. **At the last light of house 2 the board hangs in front of the paper.** The last line of the job is crossed out by the board's iron corner, and my own first line is half behind the paper (`02/t2.jpg`, `02/u1a.jpg`). It's the one screen where nobody helps me, so I need every word of the job.
3. **After a mistake the lantern hangs in front of the job.** I can't read what I was asked while I repair my program (`01/p4.jpg`, `02/j2a.jpg`).
4. **The only sentence about `enumerate` lies under the answer cards** (`01/i3.jpg`), and it's a brand-new word.
5. "What helps?" didn't fit my mistake four times in these two houses. The first sentence and "Why?" are nearly always great.

## Leaving Saltwick, the ferry, arriving

1. After Saltwick's last house I walk on and the street just stops, like cut off with a knife. The last house hangs over the sea with its bottom in the air. Nobody says "you did it", and nobody says that Deepwick is next. The ferry is at the other end of the town, 750 metres back (`00/a4-right.jpg`).
2. The map is beautiful. "You are here, 40 of 40 lit", and `→` shows a red dashed way to Deepwick. It says "Python, the deep end", which sounds scary. I only knew it was the next one because the other islands aren't Python (`00/b1-map.jpg`, `00/b2-map.jpg`).
3. Arriving: no welcome, no big name like SALTWICK had. There's just "Ferry" and `Enter Sail` again right away. I still got it: it's dark, somebody is frozen, the first house is right there (`00/c5-arrive.jpg`).
4. There's a thin straight light line on the horizon, in both towns (`00/a4-right.jpg`, `02/k3.jpg`).

Smiled: sailing over at night.

## 1. 66-indices, The Bucket Chain (steps, enumerate, turning a list)

I thought it was about: people who pass buckets. Yes.

Lost:
- Light 2: the cards 1 and 2 lie on top of "enumerate hands me two things each time round." I read "enumerate" on the board and had no idea (`01/i3.jpg`). And nobody asks me anything, there are just three cards. I took 3 because I count from one. It ran, showed 0 1 2, and nobody said why mine was wrong.
- Light 1: "What goes on the sign?" I typed `tick tick`, which is right, and it got crossed out, because the sign says `["tick", "tick"]` (`01/b7.jpg`). I thought I hadn't understood the steps.
- Light 1: "The first number is where I start. The last is how far I step." is a really good sentence, and it's gone when the question comes (`01/b3.jpg`).
- Two gaps in one line: ↑ and ↓ do nothing, so I typed `shift` into the wrong gap and got `shift12` (`01/e2.jpg`). Shift+Tab goes back, I only found that in the next house, by accident. Nobody says so.
- Light 3: `vane[:cut]`. There's nothing in front of the colon. Saltwick never did that. N.'s scrap explains it on its fourth page only (`01/q4.jpg`).
- The weathervane dials: when W comes first the answer is gone at once. I never saw it (`01/n4.jpg`).
- The arrow of the name tag covers the number it points at, so 0 looks like an A (`01/d2.jpg`, `01/i5.jpg`). And when I step by two, nothing in the picture hops. I'd like to see which ones get taken (`01/g-sheet.jpg`).
- N.'s scrap is too narrow: `week = ["Mon", "Tue", "Wed", "` is cut off (`01/f7.jpg`), `enumerate(line` too (`01/k7.jpg`). While print runs, its value is cut as well: `print( ["tick", "tick )` (`01/b9.jpg`).
- A list with one thing in it, `[4]`, hangs there as a plain 4 (`01/j3.jpg`).
- "Enter makes a new line here" on a page with gaps. It doesn't, it jumps to the next gap (`01/b11.jpg`).

Tried wrong, and what it said:
- `line[0::2]` for every night: "Line 2 says 0. It says 0 every night, whatever I am given." Very good.
- `shift12`: "Nothing has that name. There is a shift." Very good.
- `line[shift::1]`: "Your program takes everybody from there on, so nobody gets to rest." Great. What helps? "Write down the first and the last one you need, and count them with a finger." I need a step, not a first and a last one (`01/f6.jpg`).
- `return line.index(name)`: "gave 0. That is a number, and a list was needed." OK, but Why? talks about brackets and quotes. That index stops at the first Bo would have helped me (`01/k2.jpg`).
- `found.append(who)`: "Your program writes down who it was and not where." Great.
- `return` inside the loop: "so return ended it in the very first round." Great.
- `line[bells:] + line[:bells]` with 5 bells for 3 people: "Your program cuts past the end when there are more bells than people." Great. What helps? "The row keeps the order in which things went in, until something sorts it." That's about something else (`01/p-sheet.jpg`).
- `bells % len(line)` with nobody there: "Your program shares the bells among nobody when the line is empty." I laughed, and I got it at once (`01/p5.jpg`).
- `line.append(line.pop(0))` as often as there are bells: "Line 3 takes something out, and nothing is left in there.", and then exactly the `if bag:` I needed. My way was allowed. I liked that a lot.
- Last light, `if not who in calls`: "It comes out as if your program hears one Bo and thinks that was both of them." The best sentence of the house.
- Last light, `who != calls[i]` past the end: "Line 3 asks for place 4. The list has 4 things, so its last place is 3." Very good.

Smiled: "Zero, Two, Four, pull. One, Three, blow on your hands." "Two red coats, two hooks. Same thing, different place." "It is Cy. Asleep on his feet, and still holding." And watching `found` fill up.

Understood 4, fun 4, where to look 3, what next 4.

## 2. 66-cost, The Toll Stairs (counting the work)

I thought it was about: paying on stairs. It's about how much work my program does. I got that at "Looking is work too. I count every look."

Lost:
- **STUCK, twice.** Light 1: the 4 is a lift. I hop on, the sign says `space`, I press it, I hold it, I wait. 17 seconds, off and on again, nothing (`02/f8.jpg`, `02/f9.jpg`). Light 2, the 6: the same (`02/l0.jpg`). When I closed the game and opened it again, both lifts carried me up (`02/g1.jpg`, `02/l1.jpg`). Then it's really fun.
- Same thing in Saltwick's third house with a fresh book: The Crane, my 7, 15 seconds, nothing (`02/x7.jpg`, `02/x8.jpg`).
- The last light: the board is so high up that it crosses out the last line of the job, "all the coins that go back, one per knock", and the paper covers half of my line 1 (`02/t2.jpg`, `02/u1a.jpg`).
- Half of the 4 is under the ground. I saw a purple hook and didn't know it was a number (`02/e7.jpg`).
- Light 3: the answer to "Find a rope that takes seven cuts" is on a board that's as small as my thumbnail. It's what I have to look at (`02/n1.jpg`). The letters on the big board are small there too.
- Light 3: "It returns two numbers in a list: one knock for each door, then the sister's way." I read: a list with a one for each door. The two signs 1000 and 10 saved me.
- Light 2, the three cards: again nobody asks a question. I took 3 (twice the rows, twice the cups), the right card flew away, and nobody said "you thought twice, didn't you". The sentence after it is good.
- "Twenty-eight? I said twelve." The house says 6. I don't know where 28 comes from (`02/k2.jpg`).
- The frame of the lower lift stands right in front of the upper lift. It looks like a pile of wood (`02/l0.jpg`).
- On the roof Perpetua and I stand inside each other (`02/t2.jpg`, `02/w1.jpg`), and on the 9 I stand with both feet in the air (`02/s0.jpg`).
- Light 3, Night 1 has 9 doors, and 9 // 2 is 4, and the sister's way is 4 too. So my nonsense `[doors, doors // 2]` was right on the first night (`02/q2a.jpg`).

Tried wrong, and what it said:
- `if door = name`: "One = saves a value, and I cannot save inside a question." and then the example with `==`. Very good.
- `door == nameme`: "Nothing has that name. There is a name." Good.
- `return` in place of `break`: "Line 6 gave back None. 4 was needed.", "with nothing there it hands over None." Good, but there's no "What helps?".
- `total += n`: "Line 4 uses n, and tonight that is 4. This night needs another one there." Good.
- No `total = 0`: "Tonight no line in this function gave it a value before that." Good.
- `n * (n - 1)`: "One step is missing after that." and "Your program charges as if the queue never got any shorter." Great, now I knew it was twice too much.
- `[doors, knocks]` after the loop: "doors goes 4, 2, 1, 0 tonight. 9 was needed." and "your program halves the number it still needs". Great. What helps? should say: keep it under a second name first. It says "Go round by round on paper".
- `while doors > 1`: "Line 4 asks 1 > 1. That is a no, so I stopped." and "never knocks on the last door left". Perfect, all three sentences.
- Last light, one too few from the bottom: "It comes out as if your program lets the bottom door be reached without a knock." Perfect.
- Last light, without the `if`: "Line 6 uses top once. For tonight that is one time too few." That sent me the wrong way, I'd have written `top + top`. Why? is right: "Your program takes coins back for every night the top was shorter." (`02/u2a.jpg`)

Smiled: "Dee was not even at home. He still owes four." "Twice the rope is one more cut. One." "All of it is in an envelope. It says sorry." And at the end she says thank you: "Light on every stair. Tonight you may waste a few." Then the next one calls: "Over here. Bring light. Thanks." I'd have gone on.

Understood 4, fun 4 (5 with working lifts), where to look 2, what next 2.
