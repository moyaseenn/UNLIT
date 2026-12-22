# Where UNLIT is (the lead, Tuesday, December 22, 2026, 1:55 AM)

`docs/ASKS.md` has Mo's 21 messages word for word (21 and 20 are the newest and win, then 18 and 17), `docs/pictures/mo/what-mo-wants.md` answers for Mo (section 00 on top = the five rules from message 20), `docs/NEXT.md` is the one plan, `docs/TEAM.md` the shared note with who does what.

**Rules right now:** no clock. Build until it's done or 82 percent of Mo's week is used (at 80 nobody starts anything new). Usage: 63 % at 12:54 AM, 64 at 1:15, 66 at 1:49. Check every half hour. Only as many helpers awake as the Mac can take. CS 65 first, CS 66 right behind it, both perfected. The bar for characters is `docs/pictures/mo/pictures/THE-ONE-red-hood.jpg`, for everything else the Radio Tower. A piece goes in when it's clearly better, it's done when the helper who plays Mo says yes.

## In the real game (`dist/UNLIT.html`, one file, about 32 MB, opens at any minute)
- **1:43 AM: the painted board with Glim's jump, on every house.** The lead went through 150 pictures at the Radio Tower (`unlit-try/live/lead/.cache/film.mjs`): 15 points sent to street, words and flame, `mo` found the same ones. Not done.
- Every house on Saltwick and Deepwick (80) has its lesson. Cogwick 19 of 24, Foxwick 12, Starwick 32, Dawnwick 18. Before the board came, scripts had played nearly all of them from door to roof. On the board: 37 of 40 Saltwick houses by street's script, 65-variables, 65-functions and git-commit still to repeat, Deepwick not yet.
- Deepwick for beginners (first floors in pieces, a picture that moves with the program): The Lip, The Vaults, The Chains, The Echo, The Roots. The Tunnels are next.
- Our girl with the red hood, small moths, the opening swarm, Nura's lamp that calls in the dark, the map with lit houses, the ferry at Deepwick, the title and its tune, all sounds, playing together on two laptops, two words read out loud.

## Awake
| who | id | on what |
|---|---|---|
| mo | afd369984a893aa0b | checks everything against the five rules, frame by frame |
| street | a0784ac20830839cd | the board: letters like paint, one thing after the other, values never cut off, then every house of Deepwick on it |
| words | a492dacb8bc7e4c6f | every bubble (tip at the mouth, painted, covers nothing), keys in the corner, paper with the to-do |
| flame | a64d554156b297fd5 | light without flicker at its edge, never on a letter, reads part by part |
| people-a | a420c49d81e42b452 | bodies like hers for everybody in town (clothes 48 of 185 painted), merge, speed, in |
| people-c | a1132d8edc3dfd24b | "reactions" (stick over her shoulder, lantern out of faces), then the second girl in blue |
| first | a0942a91a72097b9d | hello, owner climbs ahead, thank-you, next lamp |
| houses | a4b7bd02158d04e5e | 39 new fronts of Saltwick, then Deepwick (66-recursion's background house hangs over the water) |
| deep-one, deep-two | a699b0947f415df10, af51a488572d6d1a0 | CS 66: openers, hints and messages; painted moving pictures, The Tunnels |

## Paused since 1:43 AM, all committed on `live/<name>` (one SendMessage wakes them)
- **play** a8d5201bd1f9e4e73, 034b120: CS 65 houses 1 to 9 reworked, 27 more first floors in pieces, nobody has seen them on a screen. Next: merge, checks, look, hand in. **First one to wake.**
- **beginner** a93b6b14ed595b6f7: comes back with house 10 on the new screen. Worst spot: "Why?" sends beginners the wrong way exactly at beginner mistakes.
- **builder** a4db63fb87c670729, 911b72a: the Parrot played once to the end, needs the merge with the board and Mo's list; Stair Organ is a draft.
- **engine** a3aee5a13701e75df, 6988732: low quay with water while running, then the ship; `mo` saw a thin straight light line in the middle of the sea at the horizon that ends left and right (from the top floor of the Radio Tower). **moths** a0c649ce3a79227b0, d8decb6: only one of six Great Moths is painted, don't hand that branch in; no moth ever covers a face. **tower** a8750af5c34ec1b0b, f7962ec: smoke researched, not built. **sound** aa3a303e8220d7ff4: sounds for the board, then the full minute.

## What a beginner said (`docs/research/real/beginner-65.md`)
Houses 1 to 9 and The Hush played, all nine last programs written alone, five of them on the second try. Lost at: "Why?" (houses 8, 9, 10), where to look (3 of 5 everywhere), nothing tells you what's next after a house.

## The lead's own things
`tools/land.mjs` (puts pieces in, log `.cache/land.log`, start it after `unsetopt bg_nice`), `.cache/polite.mjs`, server 4176 for the real game, **`tools/turnstile.mjs`: a line for heavy work, ON since 1:40 AM, one changed line in four files of `node_modules`, switch it off at the end with `node tools/turnstile.mjs off`**, `tools/watch/houses.mjs`, `visits.mjs`, `talkie.mjs` (film with sound). My picture scripts in `~/Developer/unlit-try/live/lead/.cache/`: `play.mjs`, `close.mjs`, `film.mjs`.
`live/watcher` stands on a throwaway merge: at the end `git checkout live/watcher` there and pop the stash "WIP on live/watcher".
The Mac: Mo restarted fseventsd at 1:51 AM (28 GB before, 10 MB after). iCloud's bird still takes a whole core.
