# The sea at night

Looked up December 21, 2026, 10:10 to 10:45 PM. The wave numbers stand on docs/pictures/alive/real-world/water-smoke-fire.md, this page adds the light.

## What the real thing does

- A wave's speed comes only from its length: c = 1.25 times the root of the length in deep water. 1 m long: 1.3 m/s. 10 m: 3.9 m/s. 50 m: 8.8 m/s ([dispersion](https://en.wikipedia.org/wiki/Dispersion_(water_waves))).
- Water is a mirror that ripples. Looked at flat it shows the low sky, looked at from above it's nearly black.
- The moon's road is made of thousands of little mirrors that happen to lean the right way. A wave that leans by 1 degree moves the reflection by 2 ([glitter patterns, Shaw](https://www.montana.edu/jshaw/documents/Glitter_patterns_OPN1999.pdf)).
- The road is far longer than wide: its width is mostly the moon's own width, its length is about four times the steepest lean of the waves ([NOAA](https://psl.noaa.gov/outreach/education/science/glitter), [Astronomy](https://www.astronomy.com/observing/the-long-track-of-the-moon/)). It always points at whoever looks.
- On a quiet night the water leans by about 6 degrees at most places (wind 1.6 m/s).
- Lamps do the same thing: a streak under every lamp, straight down towards you.

## Ours

Nine waves, 0.8 to 47 m long, all within 31 degrees of the one wind, each at its real speed (not slowed down). For every dot of water the shader asks how far it would have to lean to throw the moon, or a lamp, into our eye, and how near it is to that. So the road opens and closes by itself when the waves pass, nothing in it is drawn by hand. `src/render/paint/sea.ts`.

Left out: boats that rock, splashes, rings around posts.
