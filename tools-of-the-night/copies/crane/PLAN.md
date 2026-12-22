# The Crane, first floor: the harbor picture (deep-two, Dec 22)
State: main merged at d176afe (street's piece is in it). Nothing of the picture written yet.
Files to add: src/world/harbor.ts (the picture: build + move), src/physics/hoist.ts (hook on a rope, water as springs), small lines elsewhere.
## What it is
Units: 1 number = U metres of the sign. World numbers from -3 (sea floor) to 11 (top), a little more above for the beam.
- wooden gantry hung from the sign's lower beam on short chains (child of Sign.hung): left post = tide board, beam on top with a block (wheel), right post with a winch drum.
- back wall: quay stone in courses of one unit, dark and green below 0. Water surface at 0: springs row, pale line on top, darker below. Sea floor at -3: sand and stones.
- crates = the night's true `crates`, each 2 high, standing on the floor. Water covers what's below 0 (in front of crates, see-through).
- `pile` gets its number: brass ring on a measuring staff beside the pile climbs to it, counted from the sea floor, crates knock (a light runs up them one by one).
- `hook` gets its number: hook sinks or rises to it. Lowest point = its number.
- night change: lantern first, then crates (lifted out / let down in a sling, splash), then hook goes up out of the way.
- wrong numbers above 11: the hook goes up against the beam.
## Way in
Host.hooks?(now, goal) is called by scene.ts (ride) with numbers per name: crates, pile, hook. Nobody implements it in door.ts.
stage.taken() has to know the picture's place. plan.ts/needOf must leave room (>= 14.5 units * 15 px at 1366x768). No words may hang there: the small game's slip is in the same corner.
Nights: crates 5,1,7,0,3 -> pile 10,2,14,0,6 -> hook 7,-1,11,-3,3
## Finish
tsc, film right (* 2 | - 3) and wrong (+ 2 | - 3) at 12 pictures a second, 3 sizes, whole.mjs, shaders.mjs, commit explicit paths, git merge main, ready.mjs crane "…", look at the real game, one line to mo (afd369984a893aa0b), one in TEAM.md as deep-two, close server 4186, SubagentHandback.
## Decided 10:50
- Third night 7 -> 4 crates (hooks 7, -1, 5, -3, 3), so the picture only needs -3.4 .. 8.6 (12 units) and gets 20% bigger. Check words/tests that say 7.
- plan.ts: need.view = {wide, high} in units; Plan.view: Rect (right under the sign, right half of the corner); `under` ends left of it, so the small game's slip and Glim's words hang beside it. Code letters 4.9u instead of 5.6u for this floor.
- The picture is also there in the small game (hook = 4 * 2 -> 8, hook = 1 - 3 -> -2 in the water), slip on the left.
- game/sign.ts hangs it: child of w.sign.hung (new World Harbor each time the sign is built anew), host.hooks -> harbor.
- photos of the cut: scratchpad/photos/cut.jpg (made by cutlook.sh, background job of mine)
## Design in detail (10:55), sign's own metres (DOTS 62 px each)
- Code letters 4.8u on this floor (like every 3-4 line program). Picture = from the sign's lower beam down to keys.y0 - 6 px. Range -3.5 .. 10.7 (small game's 8 + hook block 2.1 + wheel 0.6) = 14.2 units: 18.7 px a unit at 1366x768, 12.5 at 1093x520, 26 at 1920x1080. Width about 16.4 units, right edge = sign's right edge.
- The frame hangs right on the sign's own lower beam (two iron straps), like a toy theatre: LEFT post = tide board (pale, numbers -3..9 left and right in turns, font 1.15 units, tick at each, 0 special = water line). RIGHT post = second scale counted from the SEA FLOOR (0..12), a brass collar with a tag `pile` slides on it. So 10 on the right is level with 7 on the left: that IS the "- 3".
- Hook = block like the real yellow ones ("10 t" painted on it): the word `hook` painted on the block, wheel, iron hook under it, two ropes up BEHIND the sign (fixed length, no stretching). Its lowest point = its number. It hangs in front of the pile.
- Crates: true number `crates`; come and go on a thin rope from behind the sign (whole stack of the difference), splash. Order at a new night: lantern, crates, hook.
- Water: see-through front plane with springs, pale line; tide board and right post stand in front of it (dry, readable).
- Depths would shift heights on the screen (perspective): every layer group gets scale s=(D-z)/D and position c*(1-s), c,D = camera in the sign's local space. So all layers match the tide board exactly.
- Fence posts in the foreground could stand in front: look first, then hide them while it hangs (see World.easel / uGone).
- 11:00 research page written: docs/research/real/harbor-cut.md (commit with the piece).
- Shapes: loaf(FACE, [[x,y]..], z0, z1, round), wood(path,w,d,normal,{seed,n,edge,crooked,chip}), rod(path,r,n), cord, lathe([[r,y]..],n), bolt(c,n,r), moved(S,f) from fronts/tower/{forms,build,kit}. prop(w, group, seed, RULES, put => put(name, of, shape)). Rules like ['#a8622f planks',{wear,lines,ink}]. Letters: spell(w.ink, Letter[]) + writingPaint(w.ink) mesh (like writing.ts), renderOrder 5.
- Sign: `hung` is private -> add a public group `below` in it at y = -h2 - rim (lower edge of the frame); behind = z < -0.3 is hidden by the board.
## Layout in units (11:15). x 0..17 from the left outer edge, y: 0 = water. src/physics/hoist.ts is DONE (Hoist, Surface; test: node .cache/hoist.mts; hits about -0.06)
LOW -3.75 (under the lower beam), FLOOR -3, TOP 10.7 (= lower edge of the sign's frame). U = view.high / 14.45.
tide board x 0..2.9 pale '#f2dfb4 slate' dark letters em 1.2, columns at .3..1.74 / 1.2..2.64, tick on the other side, 0 blue. right post x 14.4..17 '#8a5a30 planks' pale letters 0..12 from the floor.
pile: crates 4.4 wide, 2 high, middle x 8.3. hook block 3.0 x 1.25 with word `hook` (em 1.05), iron hook .95 under it, ropes go up BEHIND the sign. Rest place 8.1. collar on the right post with arm x 14.4..10.7 at y=-3+pile, tag `pile` (3.4 x 1.35) stands on the arm; clamp at y 9.1.
Depths (m): front 0.1, water -0.1, hook -0.2..-0.5, crates -0.6..-1.1, wall -1.2; each layer corrected with s=(D-z)/D.
Way in: Face.view {x,wide,high} in dots -> Sign makes `harbor` (new Harbor(w, view, was?.harbor)) in `hung`; wood drawn by the helper: parts 'cut','crate','hook','collar' in signwood's wooden() -> soon(). door.ts host.see(names, quick) -> w.sign?.harbor?.show(). scene.ts: spec.view -> see(names) with hung + names as numbers, returns a promise; perform.ts 'set' effect awaits it (skip = flame.speed > 1 -> goes on). floor.ts pass(): crates come with the lanterns (s.lanterns / bring).
Water shader: new material harborPaint(ink), created in ink.early() next to writingPaint, output o1 = vec4(0), same blending as writing.ts.
town.ts Step.view?: 'harbor'; spec.ts passes it on; needOf -> need.view; plan.ts -> Plan.view Rect, code 4.8u; under.x1 = view.x0 - 2u; stage.taken() adds plan.view.
- 11:30 WRITTEN: src/physics/hoist.ts, src/world/harborwood.ts (shapes, worker-ready; needs Face.view?: View in signwood.ts, Part |= Cut, DRAWS += CUTS, RULES += HARBOR). NEXT: src/world/harbor.ts (moves + letters + water), water shader, then the plugs.
- 11:45 WRITTEN: src/render/paint/harbor-water.ts (in ink.early), sling shape, signwood.ts plugged (Part|=Cut, Face.view). NEXT: src/world/harbor.ts, then sign.ts/game/sign.ts/door.ts/town.ts/spec.ts/scene.ts/perform.ts/floor.ts/plan.ts/needOf/stage.ts/65-variables.ts. crane.mjs needs film.start() right after ready and until() by ticks (Mac load 448, door never opened by the clock).
- 12:00 WRITTEN: src/world/harbor.ts (class Harbor: show(worth, quick) -> promise, put(), step(dt, cameraPosition), lamps, dispose). NOTE: layers crates+hook get position.z = DEEP (their shapes start at z 0), cut's shapes carry their own z; the cut (wall+posts) is ONE piece in layer 'wall' -> split it into 'cut' (wall, sand, pebbles, weed) and 'posts' (front) because the two need different corrections.
- 11:05 all plugs in (Ride.cut in town.ts, scene.see/seen, perform waits, plan.view, game/sign.ts Face.view) except door.ts host.see. tsc -> .cache/tsc.log
- 11:10 door plugged, first run a- in line (.cache/crane.log, pictures .cache/shots/crane/a-1366x768-*.jpg: ask0 said0 ask1 said1 write filled sheet1..)
- 11:15 tool now walks right to the lamp first (game.at()). Run a- again in line.
- 11:35 .cache/ras.sh name crates pile hook [px] draws the shapes WITHOUT a browser -> .cache/ras/name.png (delete tests/world/zz-raster.* before the commit)
- 11:35 nights that go by: scene.passing + seen(together). small game now 3 * 2 (6) and 1 - 3 (-2). src/world/zz-play.mts plays every movement in plain node (delete before the commit). tests/world/harbor.test.ts green (9). Waiting for browser run a-.
- 11:35 FIRST LOOK: it works and looks like the game (a-1366x768-ask0/write.jpg). Fixed after it: letters z, two-digit numbers in, wall bluer/darker, hook bigger+paler, 2 boards a crate, weeds, pale water line. zoom: .cache/zoom.sh in out x y w h k
- 11:52 SECOND LOOK (b- wrong, c- right, 1366x768) seen. To fix: (1) sling's rope and hook's ropes stick out above the sign -> cut vertices above WHEEL+1; (2) harbor's own lamp drops out when 3 lanterns hang (few lamps on a weak rung) -> must always be in; (3) ticks read like minus (-12) -> small wedges at the inner edge instead; (4) brass frame+tag yellow like the hook block; (5) yellow chalk line from the hook's tip to its number when it stops, instead of the glow nobody sees; (6) REST 8.0; (7) right clasp more to the left; (8) black holes in the wall away. Swing now from WHEEL = TOP+1.2 (done). Sign waits for harbor.drawn (done), old wood lent on resize (done). tests/world/harbor.test.ts 10 green.
- 12:00 fixes of the second look are in. In line: .cache/crane3.log (d- wrong, e- right, 3 sizes), .cache/shaders.log. No lamp of its own any more.
- 11:55 USAGE 95: only finish this piece. Committed 0f0d872 + merge b4e5ddc. Left: look at d-/e-, small fixes, test, tsc, rm zz-*, commit, merge main, ready.mjs crane, note to mo + TEAM, close 4186.
- 12:02 looks fine at all 3 sizes after merge 154b0bc, 150 tests ok, tsc ok. In line: .cache/whole.log (all three floors). Then: ready.mjs crane, real game, notes, close 4186, end.
- 12:17 IN main and seen in dist/UNLIT.html. Done, paused.
