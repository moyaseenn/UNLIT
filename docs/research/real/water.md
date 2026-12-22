# Water in a harbour

Looked up December 21, 2026, 11:08 PM to midnight. How the light lies on it is on sea-at-night.md. In the code: src/physics/sea.ts (the waves), src/physics/boat.ts (a boat on a rope), src/world/boats.ts (our boats), src/render/paint/sea.ts (the picture).

## Films, watched picture by picture

| Film | What it shows |
|---|---|
| [St. Paul's Bay, Malta](https://commons.wikimedia.org/wiki/File:Malta_-_St._Paul%27s_Bay_-_Dawret_il-Gzejjer_-_Harbour%2BKeppel_01_(1)_ies.webm) (Frank Vincentz, CC BY-SA 3.0, 62 s) | small boats and buoys in front of a stone pier, small waves |
| [Tazacorte, La Palma](https://commons.wikimedia.org/wiki/File:La_Palma_-_Tazacorte_-_Tarajal_-_Puerto_v01_ies.webm) (Frank Vincentz, CC BY-SA 3.0, 74 s) | a boat at a pontoon, its hull in the mirror, the wet quay wall behind it |
| [Gothenburg in the evening](https://commons.wikimedia.org/wiki/File:Evening_drone_footage_of_Gothenburg_harbour.webm) (CC0, 59 s) | the lamps of a town on the water |
| [Wave tank, waves in front of a wall](https://commons.wikimedia.org/wiki/File:Wellenwanne_(Clapotis).webm) (Rhetos, CC BY-SA 4.0, 166 s) | how waves come back from a wall |

The films and photos stay out of the game and out of git, only what we learned from them is in it.

Photos of the boats: [luzzu in Marsaxlokk](https://commons.wikimedia.org/wiki/Category:Luzzu), nine of them.

## What I measured

- **The strokes on the water** (Malta, 1080p, 15 pictures a second): 12 pixels long, 4 thick, and very short lives. After 0.07 s a stroke is 77 percent itself, after 0.13 s 55, after 0.20 s 40, after 0.27 s 32. So the water never slides past like a pattern, it flickers in place while the waves run through it.
- **Near a hull** (Tazacorte): 18 pixels long, 2 thick. The picture of the hull is torn into lens-shaped holes with clean edges. It looks painted already.
- **An upright edge in the mirror** (Tazacorte at 20, 21 and 22 s, the white bow next to dark water): it is never a line. The white ends in dashes with pointed tips, dark ones reach in from the other side, and towards us the dashes get longer and fewer. The end of the white wanders by 17 to 19 dots within the first 50 rows under the bow, by 28 to 31 from there to row 170, by 44 at the lower edge. Roughly a fifth of the way down from the waterline.
- **Boats of 4 to 5 m**: up and down every 1.9 to 3.0 s, 4 to 5 cm, neighbours never together. On their rope they wander 0.7 to 1.7 m in 40 s. All of them look the same way, into the wind.
- **Buoys**: up and down every 1.3 to 1.5 s, 5 to 10 cm, and they lean with every wave.
- **At a wall** (wave tank): the crests stop running. They stand still in lines along the wall, and only their height changes. That's the wave that comes in and the one that comes back, added together. At the stone it's twice as high.
- **The wall**: darker and greener where it's always wet, a ragged edge as high as the waves reach, dry stone over it. Hardly any foam on a calm day, a thin pale line and now and then a torn piece.

## The math

- Speed: w² = g k tanh(k depth), so a wave four times as long is twice as fast. 1.3 m/s for 1 m, 3.4 m/s for 7.6 m.
- The wave that comes back at a place is the one that would be behind the wall, at the mirrored place. So ours is one sum, asked twice: at the place and at its mirror image.
- A lean across our look pushes the mirror picture aside by 2 x (sine of the angle we look down at the water) x (the lean) x (how far it is from there to the wall). So the edge is quiet at the wall and torn in front of us. Our own waves run almost all straight at the quay and pushed it by a metre at most, a line as if cut with a knife. Real ripples come back from every wall and every boat, so in the shader they stand askew, this way in one place and that way in the next.
- A lamp and its road on the water stand in the same upright strip of the picture, wherever we look from. So a road is there exactly as long as its lamp burns and that strip is in the picture ([every lamp of Bergen with its own road](https://commons.wikimedia.org/wiki/File:Bergen_harbour_at_night_-_panoramio.jpg), CC BY 3.0).
- A boat rolls in its own time (2.1 to 3.4 s, longer the bigger it is), whatever the waves do: `v += dt * (-w0 w0 (roll - slope) - 2 * 0.21 w0 v)`.
- A wave shorter than the boat cancels itself out under the hull. We take the height at six places and the middle of them, and that happens by itself.
- A rope pulls only when it's tight. The wind pushes, the rope stops the boat, a gust later it hangs again.

## The boats

Painted fishing boats like the Maltese luzzu: pointed at both ends, a high green post at the bow, bands that follow the rim, a yellow moustache with an eye that looks out for the fishermen, an old sail over the stern, a thick rope from the post straight down into the water. One of them fishes at night and has a lamp at the stern, because the fish come to the light.

## Ours next to it

| | the film | ours |
|---|---|---|
| a stroke | 12 long, 4 thick | 10 to 12 long, 4 thick |
| after 0.07 / 0.13 / 0.20 s it's still | 77 / 55 / 40 percent | 72 / 50 / 32 percent |
| an upright edge wanders, from the wall towards us | 17, 28, 31, 44 dots | 7, 18, 35, 41 dots (it was 5, 9, 9, 13, a line as if cut with a knife) |
| boats up and down | 2 to 3 s | 2 to 3.5 s |
| how high | 5 cm | 10 to 25 cm |

**On purpose bigger than real:** the waves are about three times as high as on that calm day in Malta, or nobody would see them in the title. They're still small: 25 cm in the open, up to 50 at the wall.

**Left out:** splashes when a wave slaps into a corner, water that runs back down the wall, the ropes don't drip.
