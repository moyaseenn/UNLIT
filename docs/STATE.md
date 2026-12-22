# Where UNLIT is (the lead, Tuesday, December 22, 2026, 2:35 AM)

`docs/ASKS.md` has Mo's 23 messages word for word (23, 22, 21 and 20 are the newest and win, then 18 and 17), `docs/pictures/mo/what-mo-wants.md` answers for Mo (section 00 on top = the newest words and the five rules), `docs/NEXT.md` is the one plan (part 0 comes first), `docs/TEAM.md` the shared note with who does what.

**Rules right now:** no clock. **The cap is 97 percent of Mo's week** (message 23: at 95 nobody starts anything new, at 97 everybody stops, everything's saved, the game opens; past 90 it's checked every ten minutes). On Sunday, December 27, 11 AM the week starts over and KoaPact goes first. Usage: 63 % at 12:54 AM, 64 at 1:15, 66 at 1:49, 68 at 2:28. **The lessons come first**: a beginner plays all of CS 65, then CS 66, and what trips them is fixed right away. The builder does one project of CS 65 after the other, also after the third. The visuals go on the whole time. Only as many helpers awake as the Mac can take. The bar for characters is `docs/pictures/mo/pictures/THE-ONE-red-hood.jpg`, for everything else the Radio Tower. A piece goes in through `tools/ready.mjs`, only `mo`'s yes counts.

## In the real game (`dist/UNLIT.html`, one file, about 38 MB, opens at any minute)
- **1:43 AM the painted board with Glim on every house, 2:03 no letter flies over the code any more, 2:09 a real body for all 185 people, 2:18 Deepwick's own sentences for its known mistakes, 2:24 play's lessons: houses 1 to 9 new after the beginner, all 37 first floors of Saltwick start with gaps, 2:30 no dark street in a guessing round any more.**
- Every house on Saltwick and Deepwick (80) has its lesson. Cogwick 19 of 24, Foxwick 12, Starwick 32, Dawnwick 18. On the new board scripts went through 37 of 40 Saltwick houses; 65-variables, 65-functions and git-commit still to repeat, Deepwick not yet.
- Deepwick for beginners (first floors in pieces, a picture that moves with the program): The Lip, The Vaults, The Chains, The Echo, The Roots. The Tunnels are next.
- Our girl with the red hood, small moths, the opening swarm, Nura's lamp that calls in the dark, the map with lit houses, the ferry at Deepwick, the title and its tune, all sounds, playing together on two laptops, two words read out loud.

## Awake
| who | id | on what |
|---|---|---|
| beginner | a93b6b14ed595b6f7 | CS 65 on the new board: house 10 to 40, all four floors, then 1 to 9 again. `docs/research/real/beginner-65.md` |
| play | a8d5201bd1f9e4e73 | fixes what the beginner finds in CS 65, "Why?" in every house (`src/content/taught.ts` knows what was shown) |
| builder | a4db63fb87c670729 | Parrot, Stair Organ, Safe With a Temper, then the next project |
| deep-one, deep-two | a699b0947f415df10, af51a488572d6d1a0 | CS 66: openers, hints, messages; painted moving pictures, The Tunnels |
| words | a492dacb8bc7e4c6f | painted speech bubbles with the tip at the mouth, Glim's sentences |
| street | a0784ac20830839cd | code painted on the wood, keys in the corner, one thing after the other |
| flame | a64d554156b297fd5 | light without flicker, never on a letter, the lantern while she turns |
| mo | afd369984a893aa0b | checks everything against the five rules, frame by frame |
| people-a | a420c49d81e42b452 | memory of the 185 painted sheets first, then dark hands, eyes under caps |
| people-c | a1132d8edc3dfd24b | "reactions" (stick over her shoulder), then the second girl in blue |
| first | a0942a91a72097b9d | hello, owner climbs ahead, thank-you, next lamp |
| houses | a4b7bd02158d04e5e | 39 new fronts of Saltwick, then Deepwick |

## Paused, all committed on `live/<name>` (one SendMessage wakes them)
- **engine** a3aee5a13701e75df, 6988732: low quay with water while running, then the ship; `mo` saw a thin straight light line in the middle of the sea at the horizon that ends left and right (from the top floor of the Radio Tower). **moths** a0c649ce3a79227b0, d8decb6: only one of six Great Moths is painted, don't hand that branch in; no moth ever covers a face. **tower** a8750af5c34ec1b0b, f7962ec: smoke researched. **sound** aa3a303e8220d7ff4: sounds of the board, the full minute of film.

## What a beginner said (`docs/research/real/beginner-65.md`)
Houses 1 to 9 and The Hush played, all nine last programs written alone, five of them on the second try. Lost at: "Why?" (houses 8, 9, 10), where to look (3 of 5 everywhere), nothing tells you what's next after a house.

## The lead's own things
`tools/land.mjs` (puts pieces in, log `.cache/land.log`, start it after `unsetopt bg_nice`), `.cache/polite.mjs`, server 4176 for the real game, **`tools/turnstile.mjs`: a line for heavy work, ON since 1:40 AM, one changed line in four files of `node_modules`, switch it off at the end with `node tools/turnstile.mjs off`**, `tools/watch/houses.mjs`, `visits.mjs`, `talkie.mjs` (film with sound). My picture scripts in `~/Developer/unlit-try/live/lead/.cache/`: `play.mjs`, `close.mjs`, `film.mjs`.
`live/watcher` stands on a throwaway merge: at the end `git checkout live/watcher` there and pop the stash "WIP on live/watcher".
The Mac: Mo restarted fseventsd at 1:51 AM (28 GB before, 10 MB after). iCloud's bird still takes a whole core.
