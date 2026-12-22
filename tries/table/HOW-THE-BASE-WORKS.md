# How the base works (art A, 6:35 PM). Numbers and habits that save you an hour

## The brush program
- A recipe is `paint(/^name$/, (S, p) => { ... })`. The FIRST recipe that matches a name wins, so a new one for an old name only counts if the old one is deleted. `marks.ts` lists the files: add your new file there.
- `S.fill(colour, dull)` first. `S.wash(colour, strength or (u,v,i) => strength)`, `S.stroke(points, width, colour, {a, soft, taper:[in,out], thin, dry, wob, seed, dull, keep})`, `S.patch(points, colour, {a, rough, soft})`, `S.crack(...)`. Everything on the paper is in world units, 220 dots per unit, `S.dot` = one dot of picture 10.
- `const m = new Marks(S, keep?)` paints in PICTURE 10 PIXELS (1600 x 1280): `m.b(points, width, colour, alpha, soft)` broad stroke, `m.l(points, width, colour)` drawn line, `m.x(points, width)` crack, `m.f(points, colour, alpha, {rough, soft})` flat shape. The place is laid onto the paper through our camera, so read a position off her picture 10 and write it down. Good for special marks. For everything else use a recipe with a seed.
- `keep: i => 0..1` is a mask per dot. `up(S)` = faces that look up, `seen(S)` = faces the camera sees, `S.front().on` = the front of a piece.
- `node house/src/sheets.ts tile bar` paints only names that start like this. `NAMES=<file> node house/shot.mjs …` writes which piece lies where.

## How the paper lies on each shape (u, v in world units)
- lathe (wall, tub, collar, knob, pots): u round, v up the profile. The SEAM lies at the angle `turn`: turn it to the back (180 more than the front) or strokes are cut in the middle. The pots still have it in front (turn 4, should be 184).
- beam / plank: u along, v = 0 on the front's upper edge, sides folded out. rod: u along, v round with 0 in front. slab / chunk: flat coordinates turned by `grain`. ring (arch): u = angle x 1.75, front v 0 to .43, outer side v < 0, inner side v > .43.
- skirt / spout / flange: u along, v round, measured at the LARGEST ring, so strokes look too thin where the shape is narrow.
- stones: u right, v up. blade of grass: u = id + .04 to .96, v 0 to 1. fronds: u along, v ±.3. small leaves: u 0 to 1, v ±.25.
- After you change a shape or its paper: `node house/src/bake.ts` (the soft light, 15 s to 2 min), otherwise black clouds appear in wrong places.
- Outline: `ink` in world units (.045 = about 5 to 6 px), `inkAt(point)` makes it thicker or thinner along one piece. Hers in picture 10: 4 / 4 / 5 / 7 / 11 px at 10 / 25 / 50 / 75 / 90 %.

## Not painted yet (plain colour only)
sign · tile* hoop* pan* bar* wheel* hood* · sideT1-3 sideB sideR1-3 · door strapL/R (sheet irons) halfL/R (ringiron) stud* plateL/R knockL/R · lath0-6 latv1-12 · potL potR potfootL/R soilL/R potG soilG · stems (sheet stem) small leaves (sheet smallleaf) leaf1-16 · grass ground flower · ringbolt1-4 tubbolt* benchbolt tread*bolt

## Sign, read off an enlargement of picture 10 (pixels)
- Light upper edges: x 262-315 y 326-332, x 352-500 y 324-333, x 540-595 y 312-325. Black lines there: (352,333)(390,338)(420,338)(450,335)(500,330) 5 px; (352,322)(440,320)(500,316) 3; (540,328)(575,324)(595,320)(601,312) 4; (540,312)(570,310)(598,310)(620,303) 4.
- Upper left board: dark (270-315, 338-358). Lines (283,354)(318,353) 2; (290,359)(320,359) 3; (263,362)(290,357) 2; light band y 362-370; (265,396)(290,391)(318,387) 2.5; (270,402)(300,394) 2; (278,406)(318,408) 3; pale strip x 272-318 y 408-413; inset line (277,433)(285,445)(297,453)(318,453) 2.5; dirty gray dabs (310-332,380-387) (315-328,432-442).
- Middle: dark patch (352-437,340-352) with a line (352,352)(390,350)(418,349), soft cloud below to y 365; (440-500,335-345) soft; lighter cloud (395-480,480-510); lines (356,450)(400,448)(470,449) 3; (356,460)(410,457)(450,455) 1.5; (356,472)(400,466)(450,460) 2.5; (366,520)(390,515)(440,512)(510,517) 2.5; (470,388)(500,381)(515,379) 2.5; (455,438)(480,434)(512,430) 3; turquoise strip x 370-530 y 518-526; dark beside rope B (500-530, 470-520).
- Upper right board: dark rounded patch (545-590, 325-350) with a lighter border x 590-598, black (600,312)(598,330)(601,345) 4; open crack (546,355)(575,354)(607,352) + (546,360)(590,361) with a pale strip between.
- Lower right board: crack (575,405)(605,398) + (568,411)(606,416), pale between; (561,429)(605,425)(627,418) 2.5; (566,442)(603,435) + (567,449)(610,445); (572,473)(620,455) + (572,478)(615,464), pale between; inset (614,462)(619,503)(624,513) and (575,508)(608,506)(618,500); lighter right face x 615-640.
- Lower left board: (281,486)(300,483)(328,479) 3; (290,480)(330,475) 2.5; pale band (282-330, 488-497); (287,506)(330,490) 3; (300,507)(330,504) 3; (284,517)(328,511) 2.5; turquoise at the foot (310-325, 528-533).
- Letters: square ends, thin dark edge 1 to 1.5 px. 茶 bar (352,376)(411,375)(412,384)(352,387); post (375,364)(384,363)(388,399)(380,399); roof left (358,393)(369,392)(366,400)(352,418); roof right (366,393)(375,395)(395,415)(422,426)(419,435)(395,425)(378,412)(364,399); stem (362,419)(372,418)(374,450)(381,486)(373,487)(366,440); bar (354,437)(406,432)(408,441)(354,443); dash (390,452)(397,450)(424,473)(419,479)(389,455). 館 roof (441,360)(451,362)(441,385)(431,402)(424,399)(435,380) and (449,362)(470,380)(467,388)(446,370); box (434,395)(468,395)(474,436)(447,439) with holes (442,402)(461,402)(463,411)(443,413) and (445,420)(464,420)(466,430)(446,432); stem (436,400)(444,400)(452,460)(446,463); foot (436,467)(470,458)(472,465)(441,477); leg (455,446)(462,444)(484,471)(480,476)(464,460); right part roof (470,374)(513,371)(514,380)(479,381)(479,395)(472,395), dot (491,358)(500,358)(501,372)(493,373), stem (480,395)(488,395)(499,480)(492,481), bars (480,395)-(515,393), (487,418)-(516,417), (490,438)-(520,436), (495,466)-(515,462), each 9 high, dirtied gray towards the rope.
- Rope: two strands of 13 to 14 px, thin slanted black lines every 14 px rising to the right, a dark line between the strands. Knots are fat bundles of loops: (318-352, 397-443) and (510-550, 440-485).

## Roof, read off enlargements of picture 10
- Discs: 16 thin dark spokes from hub to rim, dark hub ring (7 px) with a small pale middle, thin dark rim line, light outer line. Centres (226,296) (332,271) (526,247) (767,250) (980,267) (1098,301).
- Eave bars: upper face with short upright streaks hanging from its top edge, a thin black line where it turns under (bar 1: (372,285)(420,280)(500,270); bar 3: (800,272)(860,275)(940,282)), underneath darker with slanted strokes, a pale cracked left end.
- Tiles: flat bright zone, hard-edged orange-brown worn zones at the upper end and along one side, pale streaks along the right edge, jagged black teeth (8 px) at the lower end with a thin tan line.
- Side roof: right part dark (border (218,590) to (160,630)), left bright, tan worn patches, torn black teeth at each tile's end with a thin light red line.

## Metal, read off enlargements of picture 10
- Neck, dark band beside the right contour, centre (1246,360)(1271,380)(1283,400)(1290,420)(1296,440)(1299,460), 8 to 10 px; a pale line on each side of it. Mouth rim: dark band 7 px (1237,238)(1252,262)(1292,280) with a thin pale line outside.
- Flange at y 600: gray x 938-958, light 958-964, thin black 964, pale 966-971, thin orange 972, black 973-979, body from 979. At y 560 the black is 971-977, at y 680 it is 988-996.
- Knob's dish: hot white spot only at x 668-714, y 137-157, the rest calm and dark, a dark band from y 157 down.
