# What real chimney smoke does, and how a painter paints it

Looked up December 22, 2026, 1:20 to 1:45 AM, for every chimney in the game. The film was watched picture by picture in the browser, nothing of it goes into the game. What we already knew stands in `docs/pictures/alive/real-world/water-smoke-fire.md`.

## The film
[Smoke from a chimney at Samye Ling, Scotland, a cold day in December 2009](https://commons.wikimedia.org/wiki/File:Chimney_smoke_video_dec_09.ogv), 10.6 seconds, one iron pipe about 11 cm wide on a brick chimney. The size comes from the bricks (one row is 75 mm). The page files it under time lapse, but the sum below gives the same speed, so it runs at normal speed.

1. **It's one rope, never a row of balls.** It's as thin as the pipe where it comes out, 25 cm wide half a metre up, 57 cm at 1.35 m, 79 cm at 2.1 m. Half of its width is 0.055 + 0.16 x how far it has come, all in metres.
2. **Its edge is made of round heads like a cauliflower.** They're small at the bottom and as big as the rope is wide further up. They come left and right in turns, climb with the smoke and run together. Thick and thin places follow each other every 2.5 to 3 seconds.
3. **It slows down.** 0.57 m a second in the first metre, 0.3 to 0.4 between 1.5 and 3 metres.
4. **At the top it curls over** into a wide soft head that hangs there, drifts off and gets thin. You see the branches through it, first in holes, then everywhere.
5. **No line anywhere.** The edge is clear at the bottom and soft at the top. One side is pale, the other a soft gray blue, and between two heads there's a darker crease.

## The numbers
- **Rising in still air:** speed = 5/(6a) x (9/10 a F)^(1/3) x height^(-1/3), with a = 0.12 ([Morton, Taylor and Turner's plume, a between 0.10 and 0.16](https://www.cambridge.org/core/product/801E85FC39221592D35D2C2A95BD5C0A/core-reader)). F is how hard the heat lifts. For the pipe in the film (5.5 cm, F = 0.005) that's 0.57, 0.46 and 0.40 m a second at 1, 2 and 3 metres, for a house chimney (10 cm, F = 0.025) 0.97, 0.77 and 0.68. It gets wider at a steady angle, [6 to 15 degrees to each side](https://en.wikipedia.org/wiki/Plume_(fluid_dynamics)).
- **In the wind:** the way up grows with time to the power 2/3, the way along with the wind ([Briggs, NOAA](https://repository.library.noaa.gov/view/noaa/33598/noaa_33598_DS1.pdf)): 1.6 x F^(1/3) x way^(2/3) / wind. Twice the wind, a lower and longer rope. In a lull it stands up.
- **The wind is slower down between the roofs and quicker above them**, so the rope starts steep and then lies down. With our breeze (`src/physics/wind.ts`, 1.6 m/s, quarter of it right over the roof, all of it 4 m higher) a puff is 0.8 m up and 0.4 m along after 1 second, 2 and 1.8 after 3, 2.9 and 4 after 5, 4.5 and 10 after 9.
- **Colour:** [with the light behind you smoke looks bluish, in front of a bright light yellowish brown, wet smoke white](https://www.irishtimes.com/news/several-shades-of-smoke-1.169228). So at night it's a pale blue violet on the dark sky, and the moon shines through it warm and dim.
- **Steam isn't smoke.** It's drops of water, and they're gone as soon as enough dry air is mixed in. Our sum with how much water air can hold: from a wash house (40 degrees, a night of 3 degrees, 85 percent damp) one sees it until 34 parts of air are mixed in, about 6 m. From a kettle in a warm room about 0.7 m, and the first centimetre at the spout is clear. It goes from the edge inwards, and all of a sudden.

## How painters do it
- In [Arcane](https://redsharknews.com/why-netflixs-arcane-looks-so-good-how-fortiche-ramped-up-the-animation-pipeline) people and houses are 3D, but smoke, fire and dust are painted flat and by hand over them, at 12 pictures a second. That's why it looks like the same brush.
- [How it's drawn by hand](https://flashfx.blogspot.com/2008/12/2-smoke.html): big round shapes that overlap, two or three tones, quick at first and slow later. At the end it opens from the middle, the gaps get wider, small pieces are left and go.
- Old painters did the same: [the whale oil factory of 1639](https://commons.wikimedia.org/wiki/File:Man,_Cornelis_de_-_The_Whale-oil_Factory_on_Jan_Mayen_Island_-_1639.jpg) has one broad leaning rope, a light edge towards the sun, a dark belly, soft strokes that go round, and no outline.

## What's wrong with ours tonight
Twelve single discs in a row, each one cut out hard with a black line all around, all the same tone, so they look like stones. They don't touch, nothing shines through, and the wind pushes high and low the same.

## So ours is made like this
One rope per chimney, one draw call for a house, all of it a sum of time and the town's one wind, so both screens show the same smoke.
1. A puff rides on every gust since it left the chimney, slowly over the roof, quicker above.
2. Round heads left and right, as big as the rope is wide. Small ones run together into big ones on the way up. Their edges roll outwards and down, the brush goes round with them.
3. Three painted tones: a dark belly, the middle, a pale edge towards the moon. Warm underneath, as far up as the light of the house reaches. No outline.
4. Thick at the pot, then thinner. From half of its life on it opens in holes, and the moon and the stars are seen through it.
5. When a house gets its light back, somebody lights the stove, and the first smoke climbs out of the pot.

## It's right when
- nobody can count balls, and there's no black line
- half of the width divided by the way it has come is between 0.12 and 0.2 in the first 2 metres
- height against time has a power between 0.6 and 0.73, and after 5 seconds it goes along as fast as the wind
- in a gust it lies down and in a lull it stands up, at the same moment as the washing under it
- the moon behind it stays a moon
- it costs less than 0.3 ms on this Mac, and looks the same with the weakest setting

## Where I stopped (tower, 1:45 AM, paused for the board and the flame). Nothing is built yet
- **Files:** `src/world/smoke.ts` (new, mine): `puff(age, place, t, size)` in TypeScript and once more in the shader, with `gust` and `WIND` from `src/physics/wind.ts`. `smokeMesh` in `src/world/extras.ts` goes away. The callers hand over `ink` instead of `w.sheet`: one word in `src/world/world.ts` (line 99, take it with hold.mjs) and one in `src/world/ferry.ts` (line 59).
- **Shape:** one strip per pot that always faces us, 28 cross-lines, ages `9 x k^1.6`. Way along = six steps of `1.6 x (.22 + .78 x smoothstep(0, 4.2, height)) x gust(place + way, t - age + then)`. Way up = `1.15 x ((age + .4)^(2/3) - .4^(2/3)) / (.67 + .33 x middle gust)`. Half its width = `.05 + .15 x up + .10 x along`.
- **Heads:** they hang on the second a dot left the pot, so they travel with it. One every `.9 x half width / speed` seconds, left and right in turns, and two sizes (powers of 2) fade into each other, so small ones run together into big ones.
- **Picture:** see-through like `veil.ts` (colour x cover, cover), but the cover goes into alpha too, else the sky and the moon shine through too strongly. Second output 0, so it gets no outline. Colours from `ink.ink.uSkyInk`, the moon from `ink.ink.uMoonAt`.
- **Steam:** there's no steam in the town today at all. The same strip, whiter, 3 seconds, gone from the edge inwards.
- **After that:** flags, awnings and washing on both islands, and two wishes from "mo" for the map: a second little boat with my sister's name on its flag, and the boat sails for a second before Enter changes the island.
