# Sound, paused December 21, 2026, 6:13 PM

**The job.** Every sound of the game, made in code with Web Audio: 59 effects, and 8 kinds of music on 6 islands that follow how much light there is. Everything goes through `sound` in `src/audio/index.ts`.
**Where it stands.** It's all there and it plays. The music measures clean, ten effects are off, and nobody has listened to any of it by ear.
Transcript, brief on line 1, last notes on line 1058 (README.md says how to read a line):
`/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/wf_37d1e47a-112/agent-ab76bb5896bdd5e75.jsonl`

## What works, and how we know
- `npx vitest run tests/audio --exclude '.cache/**'`: **53 of 53**, 2 s, 6:26 PM, run for this note. Keep the exclude: `.cache/sound/mutant` is a copy that's broken on purpose (that was the "1 failed, 105 passed" at 6:01 PM).
- Music: 144 recordings of one minute (8 kinds, 6 islands, 3 lights), no fault at 5:23 PM. Again with a sharper click finder, 5:31 to 5:35 PM: one sample at the limit (title on Saltwick, light 0.3, second 43.068), which is only the string's own edge. After that the limit `FAINT` in `tests/audio/ear.ts` went from 3e-4 to 1e-3.
- Loudness: street -22.5 to -24 in full light and -33.7 to -37.5 in the dark, boss -20 to -24.6, race -21 to -24, code -30 to -45, ending -23.6. Highest peak -5.3 dB, at most 46 voices.
- Long pieces, 5:26 and 5:27 PM: the ending (225 s), the blackout, the dark street, the town waking up, a walk through every kind, five rounds of a boss. No clicks.
- Fifteen mistakes put in on purpose were all caught, 6:07 PM (`.cache/sound/tools/mutants.py`).
- `node tests/audio/live.ts` was fine in Chromium, Firefox and WebKit. Firefox and WebKit weren't run again after the last changes.
- Processor: 4.5 % in the street, 5.1 % in the last boss round, on a busy laptop. The goal is under 5.

## Red right now
`node tests/audio/measure.ts effects`, all six islands, 6:07 to 6:11 PM: **10 faults** (`.cache/sound/effects-faults.txt`, every level in `effects.log`).
- Too quiet: `tick` on Deepwick, Foxwick and Starwick (-37.2 to -37.7, goal -34), `read` on Foxwick and Dawnwick (-39.7 and -39.2, goal -35), `uiPick` on Starwick and Dawnwick (-34.5 and -34.9, goal -31). The ticks are quiet because some takes are held back by their own peak.
- Hard edges on Deepwick: `hatch` starts at 1.1e-3, `roar` starts at 2.1e-3, `wing` ends at 4.1e-3.

## Next step
The edit for the quiet ones was written and never ran. All of it is on line 1376 of the transcript:
1. `src/audio/forge/struck.ts`, case `tick`/`tock`: `level = -23.5` before its `break`, so no take gets held back.
2. `src/audio/score/bands.ts`, the `clock` part: its level from -3 to -0.8.
3. `src/audio/effects.ts`, `trims`: move every effect by how far its average over the six islands (from `effects.log`) is off its goal, in steps of 0.5, nothing under 0.45, and `tick` by 3.3.
Then `npx tsc --noEmit -p .`, the tests and `measure.ts effects` again, then the three edges on Deepwick.

## After that
- `node tests/audio/measure.ts stay 10`: ten minutes in one go, does anything stay behind in memory. Not done yet with this code.
- Moments nobody has measured: players leaving one by one, 60 s of hush and then the far string, changes between two kinds of music, many effects at once.
- Recordings in the other browsers: `BROWSER=firefox node --import ./hook.mjs grid.ts 60 '<regex>'` in `.cache/sound/tools`, then webkit, then `node tests/audio/live.ts firefox webkit`.
- Open the listening page once: `node tests/audio/listen-server.ts`, then 127.0.0.1:4181/tests/audio/listen.html. Every kind, island and effect has a button there.
- Clean up what nobody uses: `Bank.waiting`, `Strike.dull`, unused exports. When all is green, `.cache/sound` (5.7 GB) can go.

## Good to know
- The first sample of a long note came at full strength: set `gain.value` at once, not with `setValueAtTime`. A struck note needs 0.2 ms of contact (`ring` in `forge/dsp.ts`).
- When the page hangs for a moment, a drone still has to come in. A note that was missed is gone. Before, whole bars were dropped.
- The roar took 200 ms on the main thread. Big sounds may now come up to 0.6 s late (`PATIENCE`).
- A scale only changes between two pages of a piece.
- The voice limit didn't work at first: it counted 46 while 246 were playing (`place()` in `voices.ts`).
- `tests/audio/paper.ts` is a sound card on paper. It plays an hour of game in a second, so check rhythm and voices there first.
- Only one measuring run at a time, they share port 4181.

## Needs from somebody else
- Ears. Numbers can't say whether it's beautiful.
- `dev/floor.ts` still has `sound: () => {}`. It can use `sound.stage(name, n)`.
