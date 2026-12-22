# Where UNLIT is (the lead, Tuesday, December 22, 2026, 4:35 AM)

`docs/ASKS.md` has Mo's 25 messages word for word (25 is the newest and wins, then 23, 22, 21, 20, 18, 17), `docs/pictures/mo/what-mo-wants.md` answers for Mo (section 00 on top = the newest words and the five rules), `docs/NEXT.md` is the one plan (part 0 comes first), `docs/TEAM.md` the shared note with who does what.

**Mo and their sister start playing on WEDNESDAY, December 23**, two or three houses a day, done with CS 65 and CS 66 before January 25. **Houses 1 to 10 come first for everybody** (65-strings, names, variables, first, booleans, conditions, sequences, loops, functions, types, and the Parrot in between), they have to be perfect before we stop at 97, and after that we always stay ahead of them. The sister's laptop is most likely an HP with Windows.

**Rules right now:** no clock. **The cap is 97 percent of Mo's week** (message 23: at 95 nobody starts anything new, at 97 everybody stops, everything's saved, the game opens; past 90 it's checked every ten minutes). On Sunday, December 27, 11 AM the week starts over and KoaPact goes first. Usage: 63 % at 12:54 AM, 64 at 1:15, 66 at 1:49, 68 at 2:28, 70 at 2:55. **The lessons come first**: a beginner plays all of CS 65, then CS 66, and what trips them is fixed right away. The builder does one project of CS 65 after the other, also after the third. The visuals go on the whole time. Only as many helpers awake as the Mac can take. The bar for characters is `docs/pictures/mo/pictures/THE-ONE-red-hood.jpg`, for everything else the Radio Tower. A piece goes in through `tools/ready.mjs`, only `mo`'s yes counts.

## In the real game (`dist/UNLIT.html`, one file, about 38 MB, opens at any minute)
- **1:43 AM the painted board with Glim on every house, 2:03 no letter flies over the code any more, 2:09 a real body for all 185 people, 2:18 Deepwick's own sentences for its known mistakes, 2:24 play's lessons: houses 1 to 9 new after the beginner, all 37 first floors of Saltwick start with gaps, 2:30 no dark street in a guessing round any more, 2:34 reactions and the stick over her shoulder, 2:36 less memory than before the bodies, 2:37 the code is painted on the planks.**
- **3:38 to 4:29 AM:** the jump is 2.60 m in 0.67 s and she moves in the first picture after a key (smooth, 3:50), lifts go up again (street, 3:52, check `tools/watch/climb.mjs`), old saves survive every new version (keeper, 3:45, `src/play/moved.ts`), second girl in blue, lantern never over a face (people-c, 3:47), Glim one flame (3:26), painted speech bubbles (words, 3:58, cream again since 4:20, check `tools/watch/cream.mjs`), 39 house fronts (houses, 4:01), ten owners with uniforms and faces (people-a, 4:12), **the Parrot Who Judges You at the end of The Quay** (builder, 4:29).
- **Not good yet:** with a processor four times slower 4 to 26 pictures a second since the fronts (houses builds them beside the game, smooth takes shaders and `src/render/pace.ts`), the Ferry Office's first light had a letter with no way on (first), title and keys flat (tower), an empty print shows no empty line and the small sign swallows spaces in house 1 (street), owners float while they climb (people-a). The moon stays with its bites, Mo said so.
- Every house on Saltwick and Deepwick (80) has its lesson. Cogwick 19 of 24, Foxwick 12, Starwick 32, Dawnwick 18. On the new board scripts went through 37 of 40 Saltwick houses; 65-variables, 65-functions and git-commit still to repeat, Deepwick not yet.
- Deepwick for beginners (first floors in pieces, a picture that moves with the program): The Lip, The Vaults, The Chains, The Echo, The Roots. The Tunnels are next.
- Our girl with the red hood, small moths, the opening swarm, Nura's lamp that calls in the dark, the map with lit houses, the ferry at Deepwick, the title and its tune, all sounds, playing together on two laptops, two words read out loud.

## Awake (14, since 3:08 AM: CS 66 sleeps until houses 1 to 10 are through, the Mac's memory was full)
| who | id | on what |
|---|---|---|
| beginner | a93b6b14ed595b6f7 | houses 1 to 10 again on the newest version, then 11 to 40. `docs/research/real/beginner-65.md` |
| play | a8d5201bd1f9e4e73 | fixes what the beginner finds; "Why?" with nothing not shown yet (its piece turns `tests/explain/taught.test.ts` green) |
| builder | a4db63fb87c670729 | Parrot, Stair Organ, Safe With a Temper, then the next project |
| **smooth** (new) | ad05f3c2d41388f94 | camera, keys, jump, no stutter: research first, then `tools/watch/smooth.mjs`, then building. Page `~/Developer/unlit-try/BRIEF-smooth.md` |
| **keeper** (new) | af6dcf1cfb24d6b3f | saves over new versions, two laptops, the page for the sister. Page `~/Developer/unlit-try/BRIEF-keeper.md` |
| **tower** (awake again) | a8750af5c34ec1b0b | the title (word, papers, rope, clips), then every flat button, menu and note |
| words | a492dacb8bc7e4c6f | painted speech bubbles with the tip at the mouth (`src/world/scrap.ts`), Glim's sentences |
| street | a0784ac20830839cd | order of things on the board, its keys, code never covered |
| flame | a64d554156b297fd5 | light without flicker, home through the lantern's chimney, then pause |
| mo | afd369984a893aa0b | goes title, opening, houses 1 to 10, frame by frame, YES or NO for each |
| people-a | a420c49d81e42b452 | dark hands, eyes under caps at houses 1 to 10, then pause |
| people-c | a1132d8edc3dfd24b | two players and the cut shadow, second girl in blue, moths never over a face |
| first | a0942a91a72097b9d | hello, owner climbs ahead, thank-you, next lamp at houses 1 to 10 |
| houses | a4b7bd02158d04e5e | fronts: The Quay, then Lamp Street, then the rest |

## Paused, all committed on `live/<name>` (one SendMessage wakes them)
- **deep-two** af51a488572d6d1a0, 488cb47 on `live/deep-two` (folder live/java-two): painted moving pictures (`src/world/shelf.ts`, seen in about 20 houses, last round not looked at, cost not measured), The Tunnels written and checked (2016 programs, 0 wrong), only graphs played. First when it's back: three paint flaws (66-sort floor 2 and 3, 66-network maps), film a run to its end, hand in, then The Tunnels. Idea: houses that ask each other in 65-functions (`day` asks `fare`), talk to play.
- **deep-one** a699b0947f415df10 (`live/deep-one`, folder live/java-one, everything in since 3:24 AM): "Show me one line" after three wrong programs (by tests, nobody has seen it on a screen yet), its 19 Deepwick houses ask for nothing that wasn't shown. Open: only 66-indices and 66-sets walked on the new board, the other 17 and the visits 66-adt to 66-hashing; cards that lie on the question in 66-indices and 66-debug (`tools/watch/cards.mjs`, words is on it); The Echo Box (`docs/later/echo-box.txt`), The Paint Mixer, The Hurdy-Gurdy. First when it's back: merge live/deep-two, walk all 19.
- **beginner two** a7deff660f732ec0d (Deepwick, `docs/research/real/beginner-66.md`, driver `scratchpad/drive3`, its save is kept): played 66-indices and 66-cost, both last programs written alone, 2 floors stuck (the lift). Goes on with 66-sets.
- **engine** a3aee5a13701e75df, 6988732: low quay with water while running, then the ship; `mo` saw a thin straight light line in the middle of the sea at the horizon that ends left and right (from the top floor of the Radio Tower). **moths** a0c649ce3a79227b0, d8decb6: only one of six Great Moths is painted, don't hand that branch in; no moth ever covers a face. (Smoke is researched on live/tower, f7962ec, not built.) **sound** aa3a303e8220d7ff4: sounds of the board, the full minute of film.

## What a beginner said (`docs/research/real/beginner-65.md`)
Houses 1 to 9 and The Hush played, all nine last programs written alone, five of them on the second try. Lost at: "Why?" (houses 8, 9, 10), where to look (3 of 5 everywhere), nothing tells you what's next after a house.

## The lead's own things
`tools/land.mjs` (puts pieces in, log `.cache/land.log`, start it after `unsetopt bg_nice`), `.cache/polite.mjs`, server 4176 for the real game, **`tools/turnstile.mjs`: a line for heavy work, ON since 1:40 AM (since 2:55 AM the beginners start at once, Deepwick's helpers are last, and `quiet smooth 3` stops everybody for a clean measurement), one changed line in four files of `node_modules`, switch it off at the end with `node tools/turnstile.mjs off`**, `tools/watch/houses.mjs`, `visits.mjs`, `talkie.mjs` (film with sound). My picture scripts in `~/Developer/unlit-try/live/lead/.cache/`: `play.mjs`, `close.mjs`, `film.mjs`.
`live/watcher` stands on a throwaway merge: at the end `git checkout live/watcher` there and pop the stash "WIP on live/watcher".
The Mac: Mo restarted fseventsd at 1:51 AM (28 GB before, 10 MB after). iCloud's bird still takes a whole core.
