# A busy laptop is no endless loop

December 22, 2026. Two players pressed Enter on four plain lines, `print(SAILS ON)` was one of them, and Glim said "The program was still going after 2 million lines". The second press gave the right answer. The laptop was full, and our clock counted what it did for others.

**How the real ones do it.** Judges of programs measure two times. The main limit is the time the program had the processor for itself, "time in which the OS assigns the processor to different tasks is not counted". The clock on the wall is only a second limit, much higher, for programs that sleep (the manual of `isolate`, which the Olympiad in Informatics uses: https://www.ucw.cz/isolate/isolate.1.html).

**What a browser can do.** It has no clock for the processor, only the one on the wall (`performance.now()`). And one worker can't say that it's still there while a single step of it runs. So:

- `python/limits.py` and `java/machine.ts` look at the clock about every 10 ms. A gap longer than 20 ms is the laptop, and only 20 ms of it count (5 ms in the story, which looks after every small step). 4 seconds of its own, or 2 million lines (Java 10), end a program. By the wall it's 16 seconds.
- Twice a second a running program gives a sign of life. So silence means one single step that never comes back (`10 ** 10 ** 10`), or no time at all.
- After 4.5 s of silence a second worker tells the same check line by line. When it comes back, the program runs once more and nobody hears of it. When it hangs too, for 8 s, we know the line and say the true time.
- While a program is only read, it can't be endless. Silence there is always the laptop (`Busy`).
- The page counts its own silence in steps of 250 ms, so a laptop that was asleep finds its program as it left it.
- Glim's numbers are the ones the engine counted (`endedIn` in `explain/say.ts`). `Busy`, `Engine` and `Stopped` are never a try, and no moth sits down for them.

Proved in `tests/python/busy.test.ts`, with workers that go silent and a clock that jumps.
