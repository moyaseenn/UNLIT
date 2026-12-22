# A save that is never lost

Looked up and measured December 22, 2026. What belongs to one file opened from the disk is in browser-from-disk.md. Here: a new version over an old save, two laptops, and a copy outside the browser.

## How the makers do it

1. **A house that gets a new name needs one line that says so.** Factorio keeps a list "old name → new name" beside the game. It's read while a save opens, and whatever stood under the old name stands under the new one ([Wube](https://lua-api.factorio.com/latest/auxiliary/migrations.html)). Without that line the old thing is gone.
2. **What a program doesn't know it carries along.** Google's own format for data keeps fields it can't read and writes them out again, and a name that was used once is never used for something else ([protobuf](https://protobuf.dev/programming-guides/proto3/)).
3. **Every old form is kept, and a test opens all of them.** Google tells every Android maker to keep the form of each version in the project and to test the way from the oldest to the newest, because a person can come from any of them. Without a way Android's Room stops the app instead of starting empty, and throwing the data away has to be asked for by hand ([Android](https://developer.android.com/training/data-storage/room/migrating-db-versions)).
4. **The day before is always still there.** Stardew Valley keeps the last two saves of every farm, the older one a day behind ([the makers' own help page](https://www.stardewvalley.net/?p=1547)). It works, but people have to rename files by hand, and the forums are full of it. Ours comes back by itself.
5. **Writing can fail, and the player can delete everything by accident.** Google's advice for pages: expect both, keep playing from memory, never stop with an error ([web.dev](https://web.dev/articles/indexeddb-best-practices-app-state)).
6. **Two people with two versions.** Old and new have to understand each other in both directions, and what's written stays as it was written and is translated when it's read ([Ink & Switch](https://www.inkandswitch.com/cambria/)). Many small pieces travel better than one big one ([Valve](https://partner.steamgames.com/doc/features/cloud)).

## What a browser does with a file from the disk

Measured in the real Google Chrome 159 with a new, empty profile. Edge is built from the same parts, but this Mac has none, so Edge itself is only looked up.

| Question | Answer |
|---|---|
| File moved, renamed, a second copy beside it | Same save. All files on the disk share one drawer, so another file can read and write it too |
| Browser closed and opened | Still there |
| "Never throw this away" (`persist()`) | **No.** Chrome says no to a page from the disk without asking anybody. So it may go when the disk is nearly full, the longest unused first ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)) |
| "Clear browsing data", or "clear when you close" | Gone, with everything else. Measured in Chrome: with that switch on, the drawer of the disk is empty after every closing too. Edge has the same switch ([Microsoft](https://support.microsoft.com/en-us/help/17442)) |
| Another browser, a private window | A new, empty drawer |
| May the page put a small file into Downloads by itself | **Yes**, also twice, also without a key. Chrome asks when a second one comes without anybody touching anything in between ([its own source](https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/download/download_request_limiter.h)). A web page isn't on Edge's list of files it warns about ([Microsoft](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-security-downloads-interruptions)) |
| May it write over a file it made earlier | Only after a "save as" window, and again after every new start unless somebody picks "on every visit" ([Chrome](https://developer.chrome.com/blog/persistent-permissions-for-the-file-system-access-api)). Too many windows for us |
| Edge puts pages to sleep | After two hours out of sight, but never one that holds a lock ([Microsoft](https://techcommunity.microsoft.com/t5/articles/sleeping-tabs-faq/td-p/1705434)). Our save holds one. Chrome leaves two laptops that talk to each other awake ([Chrome](https://developer.chrome.com/blog/freezing-on-energy-saver)) |
| Google Drive | **Since December 8 it opens such a file right inside Drive** ([Google](https://workspaceupdates.googleblog.com/2026/12/preview-html-files-natively-in-google-drive.html)). A game played in there is a different, closed-off drawer. So: download first, then double-click. The arrow for that is at the top left, under the name, and a file that's too big to show has a blue button in the middle (seen on a public file, December 22). A new version goes in under the same entry: Manage versions, Upload new version ([Google](https://support.google.com/drive/answer/2409045)) |
| Edge stops the file | It says that it was blocked or that hardly anybody downloads it. The way through: the three dots, Keep, Show more, Keep anyway ([Microsoft](https://learn.microsoft.com/en-us/troubleshoot/microsoft-edge/development/download-failures)). Which program opens it is in Settings, Apps, Default apps ([Microsoft](https://support.microsoft.com/en-us/windows/change-default-apps-in-windows-e5d82cad-17d1-c53b-3505-f10a32e1894d)). Nobody here has seen it on a real Windows laptop |

## What we do

1. **Rows, not one lump, and only ever adding.** That was there already: two places in the browser, ten older copies, one for each of the last 14 days, and joining never takes anything away.
2. **One line per house that moves** (`src/play/moved.ts`), and a test that is red until the line is there. The same for streets.
3. **Real saves of every version in `tests/play/old/`**, opened by every new version before it goes out, and today's save opened by the older versions too.
4. **What this version can't read stays in the save**, untouched.
5. **A copy outside the browser that nobody has to think about: a postcard.** The game offers it once, when the first street is lit, and after a yes there's one with every street. P on the map makes one at any time. It's a page with a photo of the street on it, and the whole save is hidden inside. A click on its board puts everything back, because it shares the drawer with the game, or it's dropped onto the window. It never comes over a town of somebody else without asking. It's painted like the American cards of the 1930s to 1950s: "Greetings from", the place in big letters with a side to them, paper like linen ([Wikipedia](https://en.wikipedia.org/wiki/Large-letter_postcard)).
6. **Two laptops keep each other's lights.** Each one quietly holds a copy of the other's, and gives it back when the other one starts empty.
7. **Every game knows its birthday.** An older file says that there's a newer one, and two laptops with different files are told who needs the new one.
8. **Whatever is wrong is said in one sentence**, and the game never starts from nothing without saying so.
