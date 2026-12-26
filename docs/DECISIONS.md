# What was decided, and why

One line each, newest first. Mo can turn over any of them. Longer reasons stand in the file named at the end.

| When | Decision | Why |
|---|---|---|
| Dec 24, 8:50 PM | Two who play together each light **their own houses**. A gate still opens for both | Mo, 31: "Keep them dark". With a shut gate the one who is behind couldn't come along |
| Dec 22, 6:30 AM | How finely it draws follows from what the graphics card says it needs, and every shader is built while the title is up (`src/render/pace.ts`, `src/render/warm.ts`) | Until now it went by the clock, so a busy Mac or a house going up made the picture coarser, and every change stopped the game for seconds. `docs/research/real/smooth-to-play.md` |
| Dec 22, 4:40 AM | One camera with one rule for everything (`src/world/follow.ts`): 2 m ahead, it turns after 1.6 m the other way, stands still over a jump, knows where she'll land, never loses her | Until now it set off with a jolt at every turn (29,000 m/s³, now 400) and lost her in a fall from a roof. Celeste, Super Mario World, Journey and ABZÛ in `docs/research/real/camera.md` |
| Dec 22, 3:50 AM | She jumps 2.6 m in 0.67 s (it was 2.3 m in 0.72 s), a tap gets her 1.7 m up, and she moves in the first picture after a key | The old jump was as slow for her body as people say of a floaty one, and somebody new taps. Every way up asks for the same half as before. `docs/research/real/smooth-to-play.md` |
| Dec 21, 9:50 PM | **Mo's message 13 sets the order**: research page before anything is made, real physics, the new look and the coding part go into the real game at the same time, coding wins when they fight | Mo's words, `docs/ASKS.md` 13. The rounds of eight judges in the old plan turn into one fresh look |
| Dec 21, 9:50 PM | **The physics is our own small solver** (points, fixed distances, springs) for scarf, cloak, lantern, touched ropes; everything far away is a formula of place, time and one wind; walking stays our own body code | `docs/pictures/alive/real-world/how-to-build-it.md`: a ready-made engine adds 1,650 KB for things we don't have, and looks can never break a level this way |
| Dec 21, 9:50 PM | **What you print has weight.** The letters hang on two ropes, a longer line sags more, and they dip and swing when you land on them | Mo: "When I change a number in my code, something real should move because of it". In the first house there are no numbers yet, but the length of a line already is one |
| Dec 21, 9:10 PM | Black on bodies is **drawn once per kind of part and turned away from the lamp**, on top of calm computed black | Four of four fresh judges put it first, in the same order (sure 60 to 68). `docs/research/characters-ink.md` |
| Dec 21, 8:55 PM | Small things on a body or a house (eyes, stitches, nail heads, letters) are **painted on, never built from little pieces with their own outline** | Mo stopped the film at the gull: its eye was three loose pieces |
| Dec 21, 8:49 PM | We paint the whole game the way the practice house was painted | Two of eight fresh judges found Krahn's house next to ours, six took ours for hers. `docs/ART.md` |
| Dec 21, 8:20 PM | "Same artist?" gets tested with two buildings by other artists beside ours | Without strangers in the line-up a yes would mean nothing |
| Dec 21, 7:50 PM | Our two players keep the guild's **red** on cloak and hood for everybody. The colour a player tells the tailor goes on lining, scarf, cuffs and the strip on the door | Found in one second, on every street. `docs/research/characters.md` |
| Dec 21, 7:30 PM | **Every building is one big everyday object that does what its lesson does** | It's the idea that makes the teapot house so good, and it teaches. `docs/OBJECTS.md` |
| Dec 21, 6:15 PM | Characters are modelled, then inked (way C). The ones drawn like animation are let go | Mo, message 11 |
| Dec 21, 5:20 PM | The teapot style is right for this game: chunky, a bit crooked, materials you can tell apart, big things built and small things painted | It reads at 58 dots a metre, and painted detail costs no triangles |
| Dec 21, 5:10 PM | Lamplight that shows where to stand keeps a **hard, brushed edge** | You have to see where to jump. Mo asked to keep that edge |
| Dec 21, 5:00 PM | What gets remembered are **skills, not houses**, and a beacon is lit two or more nights later | Thirteen research reports. `docs/LEARNING.md` |
| Dec 21, 5:00 PM | No language model writes, hints or judges in the game | It would have to be right every time, and it isn't. `docs/LEARNING.md` |
| Dec 21, 4:30 PM | Builds: the owner has **wishes, never an exact text** to match | An exact text is a test, a wish is a job |
| Dec 21, 2:30 PM | One HTML file that opens with a double click, offline, on any laptop | The other laptop isn't a Mac, and nobody should have to install anything |
| Dec 21, 2:10 PM | The game is **UNLIT**: light is solid, code turns it on | The only look off the table is Relay's, and the idea has to teach by itself. `docs/DESIGN.md` |
