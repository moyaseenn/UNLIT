# A hand that holds something

Looked up December 21, 2026, for `src/world/life/hand.ts` (everybody in town wears that hand).

**What I looked at.** Hands round another hand's thumb, stacked like a tower ([Commons](https://commons.wikimedia.org/wiki/File:Djeu_astaplaedje_pougns.jpg)), a closed fist from the palm's side ([Commons](https://commons.wikimedia.org/wiki/File:Closed_fist.jpg)), a baby's fist ([Commons](https://commons.wikimedia.org/wiki/File:Baby%27s_closed_fist.jpg)). What you see: the wrist is only two thirds as wide as the hand. The knuckles stand in an arc, the middle one furthest out. The fingers lie against each other with a dark gap between them. The thumb starts as a thick ball at the wrist, comes from the other side and lies across the fingers when the thing is thin. Tips and knuckles are redder than the rest.

**The size.** A grown hand is 19.2 cm long and 8.7 wide. From the knuckle a middle finger is 55% of that, in pieces of 45, 27 and 28 parts ([hand measures](https://pmc.ncbi.nlm.nih.gov/articles/PMC3609902/table/T1)). Ours is 13.4 cm, three fingers and a thumb (docs/research/characters.md says why three), as long next to her forearm as a real one.

**How far each joint bends round a thing**, measured on real hands ([PMC6339738](https://pmc.ncbi.nlm.nih.gov/articles/PMC6339738)), middle finger, in degrees:

| Thickness | knuckle | middle joint | outer joint |
|---|---|---|---|
| 1 cm | 76 | 105 | 65 |
| 6 cm | 46 | 48 | 35 |
| 12 cm | 23 | 26 | 20 |

**The math behind it.** Every piece of a finger touches the thing with its middle. So a joint bends by `atan(l1 / 2R) + atan(l2 / 2R)`, l1 and l2 being the two pieces, R the thing's radius plus half the finger. For a real finger round 6 cm that gives 52 and 34, measured 48 and 35. Round 1 cm it gives 105, measured 105. The game works out the joints with this rule, so the same hand closes round a rope, a stick, a cup or another hand, and it never cuts into it.

**Hanging loose** nobody's fingers are straight: the first one bends least, the little one most. **Closing**, the outer joints go first and the knuckle last. **Pointing**, the other fingers close.

**Holding a stick.** The stick lies across the palm just above the knuckles, the thumb's side towards the end that is lifted. The hand turns with the stick, the wrist gives in, the arm comes from wherever the elbow is.
