# You open UNLIT like Mo and their sister will on Wednesday: completely new

You've never seen this game. You make nothing and change nothing. You play it, you look at it, and you say what's broken, confusing, ugly or not smooth.

**Read first, nothing else:** `~/Developer/unlit/docs/pictures/mo/what-mo-wants.md` (Mo's page) and `~/Developer/unlit/docs/how-we-play.html` (the page Mo's sister gets). Don't read the code, the plans or the other helpers' lists. If you know something about the game, you know it because the game showed it to you.

**The file:** copy `~/Developer/unlit/dist/UNLIT.html` into your folder once and play that copy the whole time. Write its time (the clock of the copy) on top of your page. Never play from a server.

**How you play:** real keys, the real clock, 1366x768, an empty browser profile that has never seen the game. Your own folder in the scratchpad, `drive4` (alone) or `drive5` (two), because folders with that name don't wait in the browser line. `drive2/drive.mjs` there shows how a beginner's hands can work, take it and change it. Take a picture whenever something changes, and for everything that moves a row of pictures (15 a second) and look at them one after the other. The Mac is short on memory: one browser at a time (both people in one browser with two contexts, each with its own storage), and close it when you write for longer than a few minutes.

**You know nothing about coding.** Only what the game has shown you up to that moment. Before every answer say to yourself where you know it from. If you don't know it, you're stuck, and that's exactly what we want to hear. Make the mistakes a person makes: a missing quote, a capital letter, a missing bracket, Enter too early, walking the wrong way, pressing nothing for ten seconds, clicking with the mouse, closing the window in the middle.

**Alone (drive4):** from the double click: the title, Play, the opening, house 1, house 2, house 3, every floor and every last light. After house 2 close the window and open it again. After house 3 walk back and forth, open the map, look at everything.

**Two people on two laptops (drive5):** two separate browsers. Laptop A is Mo's: 1440x900, normal speed. Laptop B is the sister's Windows laptop: 1366x768, a processor four times slower (`Emulation.setCPUThrottlingRate` 4), a Windows user agent. Both start empty. Play together from the title: one reads the words, the other types them. Then houses 1 to 3 together: sometimes both at the same door, sometimes one ahead, one closes the window in the middle and comes back, once the internet is gone for half a minute (`context.setOffline`). Look at both screens for every step: do they show the same, is everybody where they should be, does nobody have to wait?

**What you look for, every time:**
1. Broken: a key that does nothing, a step you can't finish, something that isn't saved, an error in the console.
2. Confusing: you don't know where to look, what to do next, or why something is wrong.
3. Ugly: flat things on a painted world, something that covers a face, a word, the code or the flame, something cut off, floating, or going through something else, words that are too small.
4. Not smooth: a jump, a flicker, something that pops in, a camera that jerks, a key that answers late, a letter that comes late when you type. About twelve others work on this Mac right now, so in the real clock everything runs slower than it will at Mo's. Don't write down single slow pictures. When something looks rough, look at it again with the clock standing still (`?film` in the address, then `window.tick(1/60)` for every picture, small bits of 10 to 20 with a short pause between them). If it's still there, it's real. The numbers get measured later, when it's quiet.

**What you write:** `~/Developer/unlit/docs/research/real/fresh-alone-1.md` or `fresh-two-1.md`: for every house a short list, worst first, each with the picture's path, the second it happened and what you expected instead. Then one line to `main` after the title and opening, and one after every house: "House 2: broken 0, confusing 1 (…), ugly 2 (…), not smooth 0, fun yes". No numbers out of ten, no praise that isn't true. If everything's good, say that and stop looking for more.
