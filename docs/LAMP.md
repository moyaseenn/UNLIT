# The lamp's own program

Your lamp holds one short Python file, and it runs you. It is read from top to bottom ten times a second, and every reading starts from the plain values, so `jump = jump + 3` means three more than usual, not three more every time.

## What you can set
| Name | Plain | What it does |
|---|---|---|
| `speed` | 6 | how fast you run, 2 to 16 |
| `jump` | 9 | how high you jump, 2 to 18 |
| `glow` | "amber" | colour of your lamp: amber, rose, blue, jade, violet, lime, gold, ice, white, red |
| `trail` | "" | text (letters drift behind you) or a list (each step leaves the next one) |
| `glide` | False | hold the jump and float down |
| `bounce` | 0 | how much you bounce when you land, 0 to 1 |
| `size` | 1 | how big you are, 0.6 to 1.8 |
| `cloak` | your colour | the same colour words |
| `hum` | [] | a list of whole numbers, 1 to 15. Each step plays the next note |
| `ghosts` | 0 | how many echoes of you follow behind, 0 to 6 |
| `hat` | "" | a word: cone, crown, fez, pot, star, moon, boat, bell |

## What you can ask
`in_air`, `moving`, `falling` (True or False), `height` (metres above the street), `steps` (counted since you set out), `time` (seconds), `lit` (how many buildings you have lit), `near` (the name of the building you stand at, or "").

## What you can call
`spark(n)` throws n sparks. `say("text")` writes in the air. `note(n)` plays a note, 1 to 15. `flash()`.

## Functions with a meaning
`def jumped():`, `def landed():`, `def stepped():` run at that moment.

Numbers clamp. A mistake leaves you as you were, and a small moth sits on the line.
