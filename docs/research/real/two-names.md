# The other one's name: where it hangs, and when

There are two of us in one town. When do I need to read my sister's name, and when is it only in the way? (Two people who played it completely new: white boards on a stick that ended in the air, over both heads, all the time.)

## How others do it

- **Journey** (thatgamecompany): no names while you play. They took names and chat out so that nothing pulls you out of the world, and the names only come at the very end ([Game Developer](https://gamedeveloper.com/audio/gdc-2012-how-i-journey-i-was-designed-to-facilitate-friendship), [Wikipedia](https://en.wikipedia.org/wiki/Journey_(2012_video_game))). When the other one is out of the picture, a white light on that side of the screen says where they are ([Giant Bomb](https://giantbomb.com/wiki/Games/Journey_2012)).
- **Don't Starve Together** (Klei): a small sign at the edge of the picture, only while the other one is outside of it, smaller the further away they are. Their name comes when you point at it ([Klei forums](https://forums.kleientertainment.com/klei-bug-tracker/dont-starve-together/player-indicators-not-disappearing-r36868/)).
- **Left 4 Dead** (Valve): you always see the shape of your friends, also behind walls, because that's quicker to read than a map in the corner ([Game Developer](https://gamedeveloper.com/design/left-4-dead-and-communicating-in-the-heat-of-the-moment)).
- **Super Mario Bros. Wonder** (Nintendo): the others may only ever help, never get in the way ([Ask the Developer, part 4](https://www.nintendo.com/sg/interview/aqmx/04.html)).

So: from close up one knows somebody by how they look, and from far away by where they are. A name over a head all the time does neither.

## How it is with a real sign

A small board on two ropes swings like any pendulum: T = 2π√(L/g), so a rope of a metre takes 2 seconds there and back, whatever the board weighs. Wind moves it a few degrees. It hangs on something, it doesn't run after anybody, and it's painted once and says the same thing until somebody takes it down.

## So this is ours

1. **Close up nobody needs a name.** The red hood with the short cape and the blue hood with the long cloak are told apart from far away, that's what they were drawn for.
2. **When the other one comes into the picture** and stands still, a small board with their name comes down over them on two ropes, the same board as the ones with the keys. After five seconds it goes up again. Also for a moment when they begin to write ("Mia is writing"), because then they don't answer.
3. **When they stand further than 9 m away** and still are in the picture, they're small, and the board hangs there as long as they stand.
4. **When they're out of the picture** the board hangs at that side, high up over the roofs, and says "Mia →" or "← Mia". It never moves along. When they come in, it goes up first, and only then the one over them comes down.
5. While somebody runs nothing hangs over them. Never over a word, a face or another board, and when there's no room close to them it doesn't come at all. In the code, on the map and in the opening under the last lamp there's none.

How to see it: two windows (`node tests/net/two-players.mjs`), or by yourself in a film (`?film&go&at=65-names`, tests/net shows how the other one is made up).
