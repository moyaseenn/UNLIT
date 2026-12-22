# People, way B (drawn like animation): what is worth keeping

By people B, Monday December 21, 2026, 6:35 PM. Mo let this way go at 6:10 PM, the people look like SVGs to him. This page is for whoever builds them next.

Best six people and twelve faces: `~/Developer/unlit-try/shots/people-b/best.png`. All sixteen poses of everybody: `~/Developer/unlit-try/people-b/.cache/p/` pn (Nura), pt (Tomasz), pm (Marisol), pb (Bo), pd (Dov), pw (Wen), each with `_1.png` and `_2.png`.
Every file named below is in `~/Developer/unlit-try/people-b/src/world/drawn/`. The copy stays as it is, compiles and runs on port 4171. Nothing is committed.

**Units.** R is half the height of a face. A hand is 1 long, wrist at 0,0, fingers to +x, thumb up. Poses are in arm lengths from the shoulder: out, up, forward. Curves are x, y pairs through which a smooth line goes.

## Bodies: usable as they are, they're really 3D

- `frame` in every cast file is a list of ellipses from neck to hem (height, forward, half width, half depth in metres), then arms and legs: cast/nura.ts:18, tomasz.ts:21, marisol.ts:38, bo.ts:32, dov.ts:23, wen.ts:40. Loft them and you have the six silhouettes.
- All six faces have the same height (0.40 to 0.42 m). The joke is how much body hangs below: Wen is 2.9 faces tall, Bo 3.4, Nura 3.5, Tomasz 4.1, Marisol 4.3, Dov 5.2.
- `manner` next to it is how they move: bend of the back, stance, speed, stride, how much they rock and bounce. Tomasz rocks 0.07 m from side to side and steps 0.20 m, Dov rocks 0.02 and steps 0.36. That alone makes two walks.

## Faces

- **One thing owns each face, the rest steps back.** Nura: eyes behind glasses, 0.31 R half width, bigger than anything else. Wen: pupils of 0.19 R low in the face. Tomasz: the moustache, so his eyes are only 0.17. Dov: the nose, and lids that cover a third of the eye. Bo: cheeks and white hair. Marisol: a mouth 0.31 R to each side.
- **Eye** (face.ts:66): a white, a lid that is a curve and cuts the pupil, a big dark pupil that never leaves the white, a thick line on the lid only, a hair-thin one below, a white dot a third of the pupil wide on the light side.
- **Shut eyes** (face.ts:72): laughing is an arch 0.62 of the eye high, asleep is a hanging curve of 0.34. That one sign is the whole mood.
- **Brows** (face.ts:94) sit 0.30 to 0.47 R above the eye, three times as thick at the nose as outside. They say more than the mouth. Up is 0.2 R, cross or sad turns them by about 20 degrees.
- **Mouth** (face.ts:105): shut it's one line with two short ticks at the corners when it smiles. Open it's dark, teeth on top (never single teeth), a tongue on 72 percent of the width, and the jaw of the face line goes down with it (head.ts:60). One corner higher than the other (0.16 of its width) makes anybody look like they're thinking.
- **Noses**: eight outlines in head.ts:43 (hooked, button, long, potato, turned up, straight, broad, bump). The pen only follows part of each one, never the bridge. Dov's, times 1.12 R: -.08 .3, .06 .2, .3 -.04, .62 -.27, .56 -.37, .24 -.33, -.06 -.3, -.16 -.12. It has to leave the outline of the face, that's the joke.
- **Tomasz's moustache** (head.ts:137), one half, times 1.28 R: 0 .07, .2 .1, .44 .02, .62 -.16, .66 -.34, .54 -.3, .42 -.24, .22 -.2, 0 -.15. It reaches both edges of the face, covers the mouth, goes up 0.05 with a smile and down 0.04 with every word.
- **Nura's glasses** (nura.ts:107): rings of 0.39 R that touch each other, the skin inside a step lighter, a slanted white stroke at the top of each, brows above the rings.
- **Wen's cat** (animals.ts:9, wen.ts:31): 0.23 m high on a soft cap pushed back by 0.16 R. It leans against the tilt of her head, sleeps with one ear up 55 percent of the time (animals.ts:39) and is then wide awake for no reason.
- **Bo's bun and spoon** (bo.ts:20): a ball of 0.66 R above the crown, the spoon 35 degrees off upright, both on one spring. **Tomasz's cap** is 0.86 of the size it should have and tipped back.
- Nobody looks straight at us. Bodies are turned 28 to 35 degrees, heads about 32, and go from there.

## Hands (hands.ts:20 to 71, ten outlines with thumb, finger lines and the point where a thing goes through)

- They're big: a hand is 55 percent of the face's height, Marisol's 66.
- **Open and spread** (31): fingers of different length and angle, thumb far away from them. The gaps are what reads from far away, not the fingers.
- **Fist round a thing** (36): the thing goes through at .34 0, the whole fist lies over it, the thumb crosses the first two fingers. Thing first, then the fist on top, or it looks glued on.
- **Pointing** (41): the finger is as long as the rest of the hand, the thumb always on top (person.ts:67), wrist bent a little against the arm.
- **Pinch** (61) for sweets, watches and chins. **Flat** (56) under a book. **Press** (66) on a chest or an ear.
- The wrist end follows the forearm, only the hand turns (hands.ts:81). At most 60 degrees between the two.

## Poses and timing (act.ts:203 to 260)

- **Nobody stands with arms down.** Everybody has a `busy`: a loop of 5 to 6 seconds that tells one joke and holds still in the middle. Bo offers a sweet, doubts, takes it back (bo.ts:42). Marisol counts on her fingers and gets lost at five (marisol.ts:48). Tomasz checks his watch, then the sea (tomasz.ts:31). Wen's sleeves are the bridge and she does the noise (wen.ts:50).
- **Weight on one leg** (act.ts:125): hips move a quarter of the stance over it, tip 0.13 rad, shoulders tip 0.10 the other way, the head evens it out. It changes sides about every 9 seconds. This did more against stiffness than anything else.
- **Pointing** (210): arm out 0.96, body leans the other way, 0.22 rad of twist, back 0.07. **Waving** (218): hand at 0.62 out and 0.74 up, 1.3 times a second, the wrist a seventh of a turn late.
- **Jumping for joy** (223), Marisol's picture: one jump every 0.65 s, 62 percent of it in the air, 0.17 m high, arms up 0.88, feet apart and toes down. Landing takes 0.075 m out of the knees and pulls the hands down a moment.
- **Fright** (257): back 0.26 rad, one foot back, the other toe up, hands spread at shoulder height, eyes 1.3 open, a round mouth. **Cold** (236): arms crossed on the upper arms, knees and neck in, a shiver of 8 mm six times a second. **Asleep** (247): the head sinks for 5.4 s and jerks up in 0.4.
- **Talking** (205): a new gesture every 0.95 s, open palm, pinch, spread hand or hand on the heart, with a nod in the middle of each. Seven mouth shapes a second (190).
- **The far arm makes the gestures**, it never crosses the face. If it's the near one, aim a third of an arm lower (136).
- **Changing poses** (75 to 81, 143): the difference goes to springs, everything starts the wrong way for a moment, and the parts arrive one after the other. Face 5 turns a second, hands 2.7, head 2.4, back 2.1, hips and shoulders 1.7, damping 0.8 for the face and 0.5 to 0.6 for the rest. So the face knows first and the hips last.
- **Hands that rest on something** ask where it is after the body has been bent (130), so a fist stays on a breathing hip.
- **Blinks** (158): every 1.4 to 5 s, 0.16 s long, one in five is double.
- **What trails** (person.ts:16): an angle on a spring. Pull per metre a second, swings a second, damping: antenna .55 2.6 .12, scarf ends .35 1.5 .2 and .42 1.25 .2 (never the same for two ends), bun .42 1.9 .14, tools .6 1.8 .12, keys .7 1.7 .12.
- **Elbows** (figure.ts:178) hang down and a little out unless a pose lifts them. A raised elbow lifts its shoulder by 17 percent (183), without that every raised arm looks screwed on.
- **One light per person** (../people.ts:67): all lamps together make one direction that follows slowly. With one light per lamp the coats looked like camouflage.

## What never worked

- Flat arms on a flat body. Stripes meet in hard cuts at the shoulder, and the body doesn't turn while the arms swing round it. That's what Mo sees, and no fix of mine touched it.
- A forearm that points at the reader: the cuff becomes a ring round the elbow (Bo and Dov dancing). In 3D that's free.
- Hands in front of a coat of the same colour (Wen talking, carrying, thinking). Hand out into the air, or on another colour.
- Two things in two hands plus a gesture (Dov thinking, Marisol thinking). One thing, and the other hand is free.
- Crossed feet seen from the front, they turn into slabs. Shoulder boards on a raised arm, they float.
- Brush noise on small things. On hands and forearms it's just stains, keep it for coats.
- Not done: hats don't shade faces, no shadow under the feet, no real black inside the body, the two players, the crowd. Never checked: sliding feet, milliseconds, the dark, black outlines at 110 dots. Triangles: 2,768 to 3,555 in the street (limit 3,000), 7,295 to 9,522 close up.
