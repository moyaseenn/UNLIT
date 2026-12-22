# What a program does in the town

Written December 22, 2026, 12:15 AM. Mo: "When I change a number in my code, something real should move because of it. Let me guess what'll happen first, and then show me."

So every house on Saltwick has one deed. The program is right, the sign goes up, and then something in the town does what it says, for 3 to 9 seconds, where you can see it. The number that you wrote is its length, its weight, its height, its speed or how many there are. Nothing is faked: change the number and the deed changes. The code is in src/world/deeds/, one file for each house.

**The order in a house:** the answer stands on the sign, the camera goes to the thing, the thing does it, the camera comes back, and only then the owner says their line. Enter skips it after one second.

**How it moves** comes from one small kit (src/world/deeds/kit.ts): a fall is `9.81 t²/2`, a thing on a rope swings once in `2 pi sqrt(L/g)`, a load leans a bridge by its weight, a wheel stops because something brakes it.

## The Quay

| House | What moves | The number that moves it | Behind it |
|---|---|---|---|
| Radio Tower (strings) | a ship out on the sea turns away from the rocks | the two lines, `ROCKS` and `GO WEST`, in this order | how a ship of 18 m turns, below |
| Ferry Office (names) | the name on the bow and the name on the stern flip over at the same time | one value in `boat`, shown twice | split flaps: every letter falls in 0.12 s |
| The Crane (variables) | the hook goes down to the crate and up with it, water runs out | `hook`, in metres, 0 is the water, -3 the ground | rope length, and the swing of the load that gets slower the longer the rope is |
| The Sweet Boat (first) | sweets pour into the bags, the jar gets emptier | `(guests + spare) * 3` sweets, one falls for each | they fall and pile up, the boat rocks a little for each |
| Customs House (booleans) | the bar goes up, or it stays | `True` or `False`, and `height` under the arch | a bar with a weight at its short end |
| The Drawbridge (conditions) | a cart rolls on, the bridge bends, or the bridge goes up in time | `weight` against `limit`, `tide` in centimetres at the post | a beam bends by its load, a counterweight lifts the leaves |

## Lamp Street

| House | What moves | The number that moves it | Behind it |
|---|---|---|---|
| The Laundry (sequences) | the wheel pulls the line until your peg hangs in front, the wind takes some from the end | `peg`, and `lost` | the line goes one peg spacing for each number, cloth flies as light as cloth |
| The Bell Tower (loops) | each bell rings as often as its number, windows light with each strike | `rings`, one number a bell | a big bell swings slower than a small one |
| The Fare Machine (functions) | a ticket comes out of the hatch, and it's as long as the price | `km * rate`, 4 cm a coin | the strip bends down by its own weight |
| Lost Property (types) | umbrellas open one by one on their hooks | `2 + 3 + tonight`, not `"23"` | a spring opens them |
| The Tile Works (arithmetic) | tiles land in rows on the roof, the donkey stands up straight | `(side + extra) ** 2`, and `(left + right) / 2` on each side | the donkey leans by the difference of the two loads |
| Florin's Cart (history) | the words on the wall are painted over, the photo brings them back | which click came last | the same picture, held next to the wall |

## The Market

| House | What moves | The number that moves it | Behind it |
|---|---|---|---|
| The Egg House (packing) | the wheel of twelve nests turns and stops | `(start + steps) % 12`, 30 degrees a nest | a heavy wheel runs out, it doesn't stop at once |
| The Weights Shop (conversion) | the big scales tip and settle | `int(iron) + int(brass)` on the needle, left against right on the beam | a balance swings around its rest |
| Telephone Exchange (input) | the red thread in the thermometer climbs | now minus yesterday, one line a degree | it climbs fast first, then slower and slower |
| The Print Shop (output) | a poster slides out, and the gaps between the words are what you put there | `sep`, `end`, and `wide` signs in a row | paper bends over the edge of the press |
| The Juice Bar (params) | ice drops into the glass and the juice climbs | `ice`, `sugar`, `cups` | each cube pushes up as much juice as it weighs |
| The Water Tower (while) | the pump handle goes, and the water in the glass pipe climbs | 3 for each stroke, until `full` | the well sinks by as much as the tank rises |
| The Fish Auction (loopctl) | the hand on the price clock drops, step by step, then the hammer falls | `price - drop` until `most` | a hand with weight, it bounces when it stops |
| Florin's Empty Album (git) | the big cover opens, the name is on its back | the name of the first branch | a heavy cover falls the last bit by itself |

## Ribbon Row

| House | What moves | The number that moves it | Behind it |
|---|---|---|---|
| The Tailor (text) | the scissors cut the tape, two letters fall on the left, one on the right | `[2:-1]` | ribbon falls slower than a stone |
| The Sign Painter (format) | the hands of the sunrise clock turn to the time you wrote | `minutes // 60` and `minutes % 60` | the big hand goes round once an hour |
| The Bead Stringer (lists) | beads slide on, the necklace hangs lower and lower | the running total of the beads | a chain hangs in its own curve |
| The Picture House (listmethods) | the heads in the light beam change seats, short to tall | the list of heights | a shadow is as big as the thing is near the lamp |
| The Shoe Shop (tuples) | the ladder rolls sideways and somebody climbs | `across` and `up` | wheels run out |
| Hotel Bougainvillea (maps) | the window of the right room lights up | `book[name]` | |
| Florin's Magnifier (git) | the great glass swings to the line that changed and stops over it | the line in the diff | a pendulum with a brake |

## Tile Steps

| House | What moves | The number that moves it | Behind it |
|---|---|---|---|
| The Bath House (grids) | somebody walks down the column, white tile by white tile, and stops | the number `walk` gives back | |
| The Library (library) | books move into a square case, one place stays free | `math.isqrt(books) + 1` | a row of books leans until the last one holds it |
| The Toy Shop (random) | the tin frog hops along the sill and off the end | every number the wheel draws, 10 cm each | each hop is a throw: twice as far is twice as long |
| The Post Office (records) | letters slide into their holes | how many each name gets | paper flies and flutters |
| The Bookbinder (files) | one lamp for each line, red where the line says `RED` | the count of `RED` lines | |
| The Spice House (csv) | bags swing onto the boat, and it lies deeper for each | twice the number in each row | a boat sinks in until it has pushed away its load |
| Florin's Little Stage (git) | the curtain opens, and only what you chose stands there | the files after `git add` | |

## The Lighthouse

| House | What moves | The number that moves it | Behind it |
|---|---|---|---|
| Lifeboat Station (errors) | lifeboats slide down the ramp into the sea, one for each full boat | `people // seats` | down a ramp of 15 degrees, then a wave when it hits |
| The Gatehouse (prompts) | the gate of the lane that you let through goes up, a cart drives in | the number from 1 to 6 | a chain and a counterweight |
| The Clock Mender (workshop) | the harbour clock strikes, as often as you returned | 12 at midnight | the hammer falls, the bell swings |
| The Puppet Theatre (objects) | flowers fly from Bibi to Zoltan, each keeps their own heap | `n` in `give(other, n)` | thrown, so they fly in a curve |
| The Greenhouse (objects2) | drops fall, and the bud opens when it has had enough | `need` drops | it opens wider with every drop past the middle |
| Florin's Shutter (git) | click, a white flash, and one more photo hangs on the line | one for each `git commit` | the line sags a little deeper |

## The ship

**What a real one does.** A ship turns in a circle of 3 to 4 times its own length, and it can lose up to half its speed doing it. First it leans in, because the rudder pushes low down, then it leans out and stays that way. It doesn't turn around its middle but around a point a quarter to a third behind the bow, so the stern swings far out ([turning circle](https://maritimepage.com/turning-circle-of-ship-parts-and-characteristics/), [tactical diameter](https://en.wikipedia.org/wiki/Tactical_diameter)). It answers late: `T r' + r = K rudder`, the steersman's formula ([where it's used](https://arxiv.org/pdf/2611.30600)). Before it turns to its right it gives one short blast on the horn. That's the law of the sea ([rule 34](https://www.cultofsea.com/colregs/part-d-sound-and-light-signals-rules-32-37/rule-34-manoeuvring-and-warning-signals/)).

**What you see at night.** Red on its left side, green on its right, white over them. Red and green at the same time means it's coming straight at you. When only red is left, it has turned.

**Ours.** A small coaster, 18 m, 10 knots, coming at the town with the rocks in between. `ROCKS` comes on, then `GO WEST`. One short blast. The rudder goes over, it leans, the stern swings out, the green light goes out, and it runs west past the rocks. Its wake stays on the water for half a minute and shows the bend. It keeps lying out there afterwards, for as long as the house is lit. After the last light all ships on the horizon light up, one after the other.
