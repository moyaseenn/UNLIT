# The people of the Six Wicks

What Mo said (December 21, `docs/ASKS.md`): the people look like stiff dolls made out of separate pieces. Every single one has to look like a real artist drew them. Arms grow out of shoulders, clothes move with the body, hands really hold things, and you can always see a face, even while they're moving. If the way we make people can't get there, throw it out and find a better way.

## Where they're seen

- **In the street** a grown-up is about 110 pixels tall on a 1440 by 810 screen, the head about 34. That's where they're seen most. Everything that matters has to read there: who it is, what they're doing, how they feel.
- **While they talk to you** the camera comes in: about 280 pixels tall.
- **In the few big moments** (the town goes dark, somebody finally understands) up to 600. Nothing may fall apart there.
- They're painted by the same hand as everything else. **How that hand paints is being decided right now** on the Radio Tower (flat steps of colour with ink, or modelled paint, or something between), and whatever wins is used for the whole game: people, streets, menus, the code screen, all six islands. So don't build one way of colouring into the people. Give every part a material, a smooth form with good normals, and let the renderer paint it. Whatever the shader draws on a face or a coat has to look right with flat steps and with soft ones. Today's renderer, until that's decided: three steps of colour, drawn contours, a pool of light with a hard edge, and in the dark violet shapes with a bone-white edge towards the moon.

## What a drawn person is

**One big shape each.** Nura is a comma, bent by age. Tomasz is an egg with a cap. Marisol is a barrel with rolled sleeves. Auntie Bo is a bean. Inspector Dov is a reed in a long coat. Wen is a bell with a head on it. Squint, and you still know who it is. Then one or two small things that tell their job. Nothing else.

**Bigger heads and hands than life.** Grown-ups are about 1.75 to 2.05 metres tall and three and a bit heads high, children about 1.25 metres and under three heads. Hands and feet a size too large. Hardly any neck.

**One body, not a set of parts.** The shoulder is where the line of the back runs on into the sleeve. Elbows and knees bend, cloth bunches there. No balls at joints, no seams where nobody sewed one, nothing that floats, nothing that pokes through anything else. The pen only draws a line where an artist would: around the outside, where one thing passes in front of another, at a hem, a cuff, a collar, and two or three folds where cloth is pulled.

**A face that acts.** Turned to the reader by three quarters or less, always, also while walking away. Eyes with lids that can narrow, widen, close and look at things. Brows that carry most of the feeling. A nose with a character of its own. A mouth with at least: closed, smile, big smile, small o, wide open, talking a, talking e, unsure, sad. Cheeks. Old faces have lines, but kind ones. No face is ever covered by a lamp, a hand, a hat brim, hair, a post or a sign.

**Hands that hold.** A thumb, and fingers you can see at 280 pixels. A hand that holds something closes around it, and the thing goes through the hand and moves with it: a cane reaches the ground, a tray stays level, a bow crosses the strings.

**Cloth and hair that follow.** A skirt or a long coat goes with the legs, swings past them and settles. Scarf ends, braids, aprons and beards come a moment late.

**Everybody different.** 170 owners and the crowd come from a few words each (`OwnerLook` in `src/content/town.ts`: a build, a head, an extra) and a number. Two people with the same words still don't look like twins: nose, brows, skin, clothes, pattern, how they stand.

## The six we always test with, and the kid

- **Nura** (`65-strings`, old, headscarf, glasses): a comma. She bends over whatever interests her, one hand on her back. A small lined face deep in a big soft scarf, round glasses that make her eyes enormous, a long quilted coat almost to the ground.
- **Tomasz** (`65-names`, round, cap, moustache): an egg in a uniform. Buttons under tension, tiny feet turned out, a cap one size too small, a moustache wider than his face that moves when he talks.
- **Marisol** (`65-variables`, broad, short hair, toolbelt): a barrel on short legs. Rolled sleeves, forearms like loaves, hands that could hold a door, tools that swing on the belt.
- **Auntie Bo** (`65-first`, small, bun, apron): a bean. All curve, no corners, a bun nearly as big as her head with a wooden spoon through it, an apron with a full pocket.
- **Inspector Dov** (`65-booleans`, tall, hat, book): an exclamation mark. A very long coat, a very small head, a very flat hat, fingers like rulers. He folds in the middle to look at things.
- **Wen** (`65-conditions`, child, cap, cat): a bell with boots. A coat meant to be grown into, sleeves over the hands, a cap pushed back so the whole face shows, and a cat that does what cats do.
- **The kid with the lamp**: a flame on legs. Pointed red hood, short cloak that flares, scarf, big boots, a face that's mostly eyes.

## How they move

They prepare, do it, go a little too far, and settle. Weight sits on one leg. They breathe with the shoulders, not the whole body. Nobody loops: small things happen at odd times. All of this in the poses the game already uses: idle, talk, point, wave, cheer, work, asleep, sit, walk, cold, think, dance, startle, carry, lean, beckon. A walk has contact, down, passing and up, and the feet don't slide.

## The lamplighter

The one we look at all evening: red hood and short cloak, a pole taller than they are with a lantern on it, and Glim inside, the little flame with two eyes. They run at 6.5 metres a second, jump 2.35 metres, climb, ride lines, and swing the pole up when something is about to be lit. The cloak and the lantern trail, swing and settle. The face shows under the hood from every side they can turn to. **The lantern never hangs in front of anybody's face**, theirs or a neighbour's: when somebody's near, it goes higher or to the other side, the way you'd hold it yourself.

## What the code has to keep

`src/world/people.ts` exports `class Folk` with `mesh` (or a group with that name), `at`, `yaw`, `zone`, `pose`, `look` (a point in the world or null), `voice` 0 to 1, `pace` metres a second, `tall`, `update(dt)`, `jump(k)`, `dispose()`, and is built with `(bones, material, look, seed, colours?, holds?)`. `World.person()` in `src/world/world.ts` makes them. If you need it to be built differently, change `World.person()` too, and keep what the callers see. The lamplighter is `Lamplighter` in `src/world/figures.ts` with `update(dt, t, {v, vy, air, dir, raise})`, `group`, and the lantern's light at `LIGHT` in its `hang` group.

**Speed**, because the other laptop may be weak: in the street at most 3,000 triangles and two draws each, 25 in view at once. A finer version for close-ups may have 14,000. Making one may take 8 milliseconds in the street version, on this machine with nothing else running.

## The three spots Mo circled, so they never come back

1. A lantern over somebody's face, like a helmet.
2. A forearm floating on a chest, with a stump at the other shoulder.
3. A sleeve cutting through a shawl.
