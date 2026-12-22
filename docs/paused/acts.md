# The new house shapes in the real street (ride, market, chase, cook, argue): where it stopped
Paused Mon Dec 21, 6:10 PM, by the lead. Nothing is written yet, this is the design that was decided. On the bench (`/dev/floor.html`) the shapes already play. What's missing is the same thing out in the street, in 3D.

## Files
New `src/world/acts.ts` with `Ride`, `Market`, later `Chase` (each: `group`, `ledges`, `update(dt)`, `dispose()`), plus small hooks in `world/world.ts`, `world/answers.ts`, `game/door.ts`, `game/game.ts`. Keep the edits in `world.ts` small, the street's camera and light change there too.

## Decided
1. Every shape except `climb` is played at street level on all three floors (`STAND[0]`, `OWNER[0]`, `PLUG[0]`). Only the beacon is on the roof. Needs one helper `spotOf(place, climb)` that `Game.at()`, `Game.doors()`, `enter()` and `World.keeper()` all use.
2. The answer of floor n hangs lowered while it is played: `dx = flat[0].x0 - flat[n].x0`, `dy = -n * H` on `group.position` and inside `Answer.world()`. When it turns solid it flies up to its own floor in about 0.9 s. The answer of floor 0 hides while floors 1 and 2 are played and comes back afterwards.
3. `Shot 'stage'` gets an optional `view {x0, x1, y0, y1, z}`. `World.held {s, y, lane} | null` means somebody else carries the player: `Body.held`, `body.put` every frame, lane forced, motions empty.
4. **Ride** (The Crane). y = value x 1.2 m: 3 is one floor, 9 the roof deck, 12 the perch, -3 the sea floor, where you stand with your lantern, so the water in front is cut open like a slice of cake. The hook hangs over the water at lane 3.4 (z about 5.9), its ropes from the crane's jib at y 16.5, view y -4.2 to 15.5. A small platform carries the value painted on it, `null` lies unlit on the quay. The goal is a dashed ghost platform whose load fills with light. The player hops on when the hook first appears and sits on it while writing. Splash and bubbles. Afterwards the hook stays as a lift.
5. **Market** (Ferry Office). Counter near x 1.2, first customer at x 0.2, the others 1.1 m apart to the left. The sign hangs one floor up, view y -0.6 to 7.6. Whoever's night is shown steps forward. Served right: walks off on the outer lane. Wrong: shakes their head and grumbles (needs `Host.guest?(i)`), the others look round. Looks come from a hash of `who` or an optional `queue.looks`. Nobody ever stands in front of our character.
6. **Chase** (The Drawbridge). A wooden bridge leaf over a canal mouth, hinge on the left. Boats come out of the dark arch towards us. A mast that is too tall hits the leaf the player stands on.
7. New people keep the `Folk` contract: `at, yaw, pace, pose, look, zone, voice, tall`.

## Useful for it
`Crumbs.throw('dust' | 'spark', pos, along, zone, n, force)`, `Lamplighter.update(dt, t, {v, vy, air, dir, raise})`, `sound.play(name, {ground, force, gain, n})`.

## Two finds in the stage that belong here (from the writer of The Crane)
- `src/stage/perform.ts`, `play()`: `mine` is taken before `show(from - 1)`, and `show()` calls `stop()`, so the first play of every carry opener ends at once. Take `mine` after it.
- A frame of one line: Enter runs the program instead of going to the next gap (`enterRuns` in `editor.ts`).
