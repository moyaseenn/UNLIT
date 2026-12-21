# Out of the game and into the world: real Python, real Git, real GitHub

Written December 21, 2026. Versions, prices and paths were read on official pages that day and will change, so re-check them before the chapter ships. "Strong" means official documents, our own test, or several studies agree. "Medium" means one good study or several weak ones that agree. "Weak" means one teacher's experience, or our own judgement. Numbers in brackets are the sources at the end. "Tested" means we ran it today (see Findings 1). Numbers that are our proposal say "ours".

## What UNLIT should do

- **O1 · Six crossings, not one chapter at the end.** The first real "hello" comes after The Quay and Lamp Street in Saltwick, then one short crossing per stretch, and the own project fills the last weeks. *Why:* setup trouble on students' own laptops was "the main reason students fell behind" in 64 students over three terms, with helpers in the room [1]. Meet it early, once, small. **Medium** (the exact spot is ours)
- **O2 · Idea inside, tool outside.** Nobody installs a tool before they have used its idea in the town. No Git word appears for the first time in a real terminal. *Why:* the same teachers moved setup out of the way and rated understanding 3.7 of 5, no control group [1]. **Weak**
- **O3 · Setup is never a puzzle.** Ask which laptop, then show one action per picture with the exact words to type. No clues, no ladder, no wrong answers. *Why:* nothing is learned from a bad PATH, and it is where people quit [1]. **Medium**
- **O4 · Windows: Python install manager, VS Code user setup, Git for Windows, in that order, each on its own evening.** Type `python`. Never the old .exe installer. *Why:* the old one is deprecated and will not be made for 3.16 [2]. Current is 3.15.3 (Dec 8, 2026) [3]. VS Code user setup needs no admin rights [4]. **Strong**
- **O5 · Mac: the python.org package, run `Install Certificates.command`, VS Code into Applications, then `xcode-select --install` for Git.** Type `python3`. *Why:* the Python already on a Mac is old, incomplete and belongs to Apple [5]. The package asks for an administrator password [5], so say so before the evening starts. **Strong**
- **O6 · One editor for both laptops: VS Code, with its AI switched off until the project is finished** (`"chat.disableAIFeatures": true` [6]). Thonny is plan B: one download, Python inside, a portable ZIP for Windows [7]. *Why:* the bar is that they built it. **Strong** on facts, **weak** on the choice
- **O7 · Nothing can be installed? Three ways out, in this order.** Own Chromebook: turn on Linux [8]. Locked machine: GitHub Codespaces, a real computer in a browser tab, 60 free hours a month on the smallest machine, and without a card it just stops [9]. github.dev is only for editing, it cannot run anything [10]. School Chromebooks may forbid Linux [8]. **Strong**
- **O8 · "Read me what it says."** The player pastes whatever the terminal said, and the game recognises it from the table in Findings 3 and shows the one next step. An unknown message opens a short list of pictures, never "something went wrong". *Why:* O1, and beginners type random commands when they have no picture of what is happening [11]. **Medium**
- **O9 · Three proofs, from no trust to no internet.** (a) *A number back:* the game hands over a file of 20,000 crates, their own program reads it, they type the answer in. (b) *The folder:* they show the game their project folder. (c) *The telescope:* the game looks at public GitHub. All three work from our offline file. **Strong**, tested
- **O10 · The folder is the main proof.** Read-only, on a press, through `<input webkitdirectory>`, parsed with the isomorphic-git we already ship. It shows branches, commits, author, changed and untracked files. *Why:* it works for private projects and with no account. Tested in Chromium and Firefox. **Safari's engine hides `.git`**, so on a Mac say "open me in Chrome or Firefox" or use (a) and (c). **Strong**
- **O11 · The telescope is pulled by hand and never polls.** 60 looks an hour for the whole house, because the limit is per internet address [12]. Three requests a look makes 20 looks. Read files through raw.githubusercontent.com and the finished page through github.io, which don't use that allowance. *Why:* repeat checks that find nothing new still cost one without a sign-in, tested and documented [13]. **Strong**
- **O12 · The game never asks for a token, a password or an email, and never offers "sign in with GitHub".** Signing in happens in VS Code's own browser window. *Why:* GitHub says to treat tokens like passwords [14]. **Strong**
- **O13 · Name-hiding is done before the first commit, and the game checks it.** From the username the game reads the public id and writes the hidden address for them: `ID+NAME@users.noreply.github.com` [15]. Then both boxes: keep email private, block pushes that expose it [16]. *Why:* anyone can read the author email of every public commit without signing in (tested), and old commits keep the old address [17]. **Strong**
- **O14 · Thirteen or older, one account each, made by themselves with an adult told.** Under 13 GitHub closes the account [18]. The game asks nothing about age, it says the rule and offers the no-account path (folder, private forever). A name that isn't theirs, no school, town, face or birthday. **Strong**
- **O15 · Private is the default and a complete ending.** Private project plus the sibling invited as a collaborator counts exactly as much as a public page. *Why:* free accounts have unlimited private repositories and collaborators [19]. A free web page needs a public repository [20], so going public is a choice they make once, after a check of every file. **Strong**
- **O16 · Before anything goes public the game walks the folder with them.** Real names, addresses, other people's messages, keys, photos with faces. *Why:* what was pushed can stay reachable in copies, forks and cached views even after deletion [21]. GitHub's own key blocker is on by default [22] but doesn't know what is personal. **Strong**
- **O17 · Teach Git in the order it helps: lose nothing, go back, two at once, somebody else.** Always draw three places (this laptop, GitHub, the sibling's laptop) with *their real* commits in them. *Why:* students mix up local and remote, take a branch for a folder and `add` for "make a file" [11]. Seeing a partner's side lowered mental effort (3.53 against 4.30) for 26 people, with no gain in scores [23]. **Medium**
- **O18 · Break it on purpose, together, before it breaks by itself.** A wrecked program, a deleted folder, a refused push, a conflict, a detached HEAD, all rehearsed on real files with a way back on screen. *Why:* 32% of 21 students named conflicts as the hard part, and some simply cloned again [11]. In a second study only 6 of 11 daily-to-monthly Git users could switch branches in the middle of a conflict [24]. **Medium**
- **O19 · The project starts from one named person with one annoyance.** First version in one evening, used by that person the same week. *Why:* all 21 students in a real group project found Git useful, but on throwaway exercises they used it as a hand-in box [11]. **Medium**
- **O20 · Done means somebody else used it without help.** Clean clone on the other laptop, only the README, the builder silent. Then a fix that person asked for, then a new feature two to three weeks later. Never count commits, stars or green squares. **Weak** on evidence (ours), it is the client's bar
- **O21 · Their finished project becomes a house in the town, drawn from the real thing,** and it stays there on both laptops. The only house in the game nobody at our end built. **Weak** (ours)
- **O22 · Say real names out here.** Python, Git, GitHub, terminal, repository. *Why:* they will search for these words for the rest of their lives, and Git's words already confuse adults: 54% of about 1,700 people asked were only somewhat sure, or had no idea, how HEAD works [25]. **Medium**

## Where the evidence argues against the current design

Section names are from docs/DESIGN.md unless another file is named.

1. **There is no section for this at all.** The client asks for it in plain words, and DESIGN.md mentions Git only as a door per district. *Instead:* add a section "Beyond the glass" with the six crossings below, and give each crossing a place on the road.
2. **"The road" and src/content/path.ts: sending, branches, reviews, merging, syncing and conflicts are all in Deepwick.** Saltwick has only git-start, git-inspect, git-stage and git-commit. Deepwick is built near the end, and anyone may sail to Cogwick first. So a player could finish four islands and never have pushed. *Instead:* git-push and git-sync move to Saltwick, right before crossing 4. git-branch, git-review, git-merge and git-conflict belong to crossing 5, whichever island the player is on, and need no Deepwick idea.
3. **"about programs you wrote".** Right idea, but if Florin's album only ever lives inside the page, Git stays a trick. Students who met Git on exercises treated it as a hand-in system [11]. *Instead:* from crossing 3 on, Florin's album *is* the real folder on their laptop. He opens it by being shown it.
4. **"Help is a ladder… Never your own answer to copy".** Good for programs, wrong for installing. *Instead:* O3. The answer is on screen at once.
5. **WRITING.md, "Words never shown: … Python, Java".** *Instead:* keep it inside the town. The first crossing is the moment things get their real names: "Out there they call me Python." Fix the word checker so it allows these files.
6. **"Hard rules: One file, double-click, offline".** Still true for the game. Crossings 1, 4, 5 and 6 need the internet for downloads and GitHub. *Instead:* say so at the door ("This one needs the net and about 30 minutes"), and keep crossings 2 and 3 fully offline.
7. **"The engine's verdict is the only judge".** It can't judge a project nobody has seen before. *Instead:* out here the judges are the tests they wrote, a clean clone, and the person who uses it. The game checks facts (it runs, history is there, the name is hidden, no keys), never taste.
8. **"At the very end you write one [scrap] for whoever comes next".** Lovely, and it already exists in the real world. *Instead:* the scrap is their README. The sibling gets only that.
9. **"Coming back": three returns after about 2, 5 and 12 days.** Too short for a project. *Instead:* one return two to three weeks after publishing: a real request from their real user, on code they have half forgotten. That is the moment commit messages start to matter.
10. **"Hard rules: Progress… can move between laptops as a file".** Add: the save must hold only the project's name and pictures drawn from it. Never the folder's contents, never an email address.

## Findings

### 1. What an offline page can really see (tested December 21, 2026)

We opened a page from `file://` in the three browser engines that ship with our Playwright: Chromium 161, Firefox 162, WebKit 27.2 (Safari's engine).

| What we tried from file:// | Chromium | Firefox | WebKit |
|---|---|---|---|
| Read api.github.com without signing in | yes | yes | yes |
| Read raw.githubusercontent.com | yes | yes | yes |
| Read a page on github.io | yes | yes | yes |
| Download the project ZIP, or clone from github.com | no | no | no |
| `showDirectoryPicker` | present | missing | missing |
| `<input webkitdirectory>` with a folder | works | works | works |
| … and are the hidden `.git` files in it? | **yes** | **yes** | **no** |

- GitHub's API answers any origin, `file://` included [26]. The answer carries the remaining allowance and the reset time in headers a page may read, so the telescope can say "the mist lifts at 9:40" and never guess.
- **The trap:** GitHub's events page says a "nothing new" answer (304) is free [27]. Its best-practice page adds that this is only so when you are signed in [13]. We tried it without: the counter went from 53 to 52. So polling, even polite polling, would empty the house's 60 in an hour.
- In the same test the page also read raw files and a github.io page, and the counter fell only by the one API call. Raw files are cached for 5 minutes, API answers for 1, github.io for 10.
- One look at a public project: `/repos/O/R` (branch, has_pages, last push), `/repos/O/R/commits?per_page=100` (messages, times, author name and email), `/repos/O/R/git/trees/BRANCH?recursive=1` (every file). `/repos/O/R/issues` and `/pulls` only when a crossing needs them. The activity feed can lag 30 seconds to 6 hours and holds 30 days [27], so never use it.
- We expect a private project to look like a missing one from outside. We did not test it. The player must be told "not found, or private", not "wrong".
- **Real repositories read in the page.** We made one with real Git, packed it with `git gc`, loaded its files into memory and read it with isomorphic-git (already a dependency). We got both branches, all commits with author emails, the changed file and the untracked file. src/engine/git already has a file system in memory to reuse. File paths have to be normalised or the status call fails.
- `showDirectoryPicker` would give live re-reading in Chrome and Edge. Chromium refuses the whole home folder, Desktop, Documents or Downloads but allows a folder inside them, and always blocks *writing* to `.git` settings [28]. Ask for read only. Start with `webkitdirectory`, it covers two engines and re-picking is one click.
- **A folder of their own means a folder of their own.** If they pick a parent, the page lists everything in it. Stop at 2,000 files (ours) and say "one folder further in". Skip `.venv` and `node_modules`. Nothing from the folder is stored or sent.
- Not tested: the real folder window clicked by a person, on Windows and on a real Mac. Our test handed the folder over in code. Chromium's source lists every file and has no filter for hidden ones [29], so we expect the same result, but someone has to click it.
- **A number back.** The page can hand over a file by download from `file://` (tested in Chromium only). Make the crates from the player's own seed, so the sibling's answer doesn't work. The same trick checks any later program without seeing its code. Advent of Code works on this idea in any language [30].
- **The first proof is a paste, not a file.** `import sys` and `print(sys.version, sys.platform)` pasted back tells the game what it needs: which Python, which system, and whether the Mac is using Apple's old one. It is proof and diagnosis in one.

### 2. Today's paths

**Python on Windows.** Install the "Python install manager" from the Microsoft Store or python.org, the two are identical. Open a terminal, type `python`. If no Python is there yet, it fetches the newest by itself. It may ask to add a folder to PATH, answer yes [2]. Every Python goes into the user's own space, not the whole machine [2].

**Python on a Mac.** Download the package from python.org, click through, type the Mac's password, open the Python 3.15 folder in Applications and double-click `Install Certificates.command` [5]. Skipping that last one doesn't show until the first program that reads from the internet fails.

**Our Python is 3.14, theirs will be 3.15.** The game ships Pyodide 314 (Python 3.14.2). Anything taught inside must run on both. No feature new in 3.15.

**Editor.** VS Code. On Windows the *user* setup, no admin rights, and terminals opened before the install don't know about it [4]. On a Mac drag it to Applications, or it runs from the disk image and gets lost [31]. The first program is one file run by typing `python hello.py` in VS Code's own terminal. No extension, no environment, no Run button yet: three more things to break, and typing the line shows what running means. The Python extension comes at crossing 2. Virtual environments only when a project really needs a package.

**Git.** Windows: the installer from git-scm.com, 2.56.1(2) of November 30, 2026 [32]. It brings Git Credential Manager, which signs in through the browser [33]. During setup, change one thing: choose VS Code as Git's editor. Beginners get trapped in Vim [11]. Mac: `xcode-select --install`, Apple's own Git [34]. It does not bring the credential manager [33], which is why we sign in through VS Code on both.

**GitHub Desktop or the command line? Both, in this order.** Typed commands for what they must understand (`status`, `add`, `commit`, `diff`, `log`, `restore`, `switch`, `merge`, `push`, `pull`). VS Code's "Publish to GitHub" button for the one hard step, creating the project online and signing in. It asks public or private [35]. After that, `git push` typed in VS Code's terminal uses the same sign-in, because VS Code answers for Git there by default [36]. GitHub Desktop is plan B when the terminal won't cooperate: Windows 10 or macOS 12 and up, not Linux [37], and its publish window starts with "keep private" ticked in the current source [38]. SSH keys and personal tokens: never in this chapter. Passwords stopped working for Git long ago [39], so a password box in a terminal means stop, not type.

**Chromebook.** Settings, About ChromeOS, Developers, Linux development environment, Set up. Ten minutes or more. It is a real Debian computer. A school can switch it off [8].

**Codespaces.** Needs an account and a project first, so on a locked machine crossing 4 comes before crossing 1. Free accounts get 120 compute hours a month, counted double on the smallest machine, so 60 real ones, and 15 GB. No card, no bill: it stops [9]. Commit before closing. A forwarded web page there is not a published one.

**Windows in S mode** runs only Store apps. Leaving it is free and can't be undone [40]. That is the owner's decision, so the game explains and suggests Codespaces first. **Smart App Control** on newer Windows laptops blocks unknown unsigned programs [41]. Everything above comes from signed, well-known makers, so it should pass. We could not test it.

**Where the project lives.** `lamp` in the home folder. Not Desktop or Documents, which OneDrive can back up [42] and iCloud can too. A sync program and Git fighting over the same files was already among the most-read Git questions years ago (Dropbox, 215,000 views) [24].

### 3. What goes wrong, and the way out

This is the content of "Read me what it says" (O8). The match is on a few words of the message. Rows without a source are common knowledge among teachers and must be seen once on a real machine before they ship.

| Step | They see | What happened | One next step |
|---|---|---|---|
| Terminal | types `python hello.py` after `>>>` | already inside Python | type `exit()`, then the line again |
| Python, Windows | the Store opens, or "not found" | the short name isn't switched on | Start, "Manage app execution aliases", turn on Python (default) [2] |
| Python, Windows | `py`: can't open file | an older launcher is in the way | uninstall "Python launcher" [2] |
| Python, Mac | "command not found: python" | on a Mac it is `python3` | type `python3` |
| Python, Mac | version 3.9 or so | that is Apple's | install from python.org, new terminal [5] |
| Python, Mac | "certificate verify failed" | one double-click was skipped | `Install Certificates.command` [5] |
| Any install | "not recognized" right after installing | old terminal, old map | close every terminal, open a new one [4] |
| First file | "can't open file … No such file" | the terminal stands in another folder | File, Open Folder, `lamp`, new terminal |
| First file | the file is `hello.py.txt` or `.rtf` | Notepad or TextEdit added an ending | make it in VS Code |
| First file | nothing prints | the file isn't saved (a dot on its tab) | save, run again |
| Git | "Please tell me who you are" | no name set | the two lines the game has filled in (O13) |
| Git | "not a git repository" | wrong folder | same as the wrong-folder row |
| Git | hundreds of untracked files | the album was started in the home folder or Desktop, a known one [43] | show the picture of where `.git` sits, remove that hidden folder with help |
| Git | a strange full-screen editor | Vim, waiting for a message | Esc, `:q!`, Enter, then `git commit -m "…"` |
| Git | "nothing to commit" but they changed it | not saved, or already committed | save, `git status` |
| Git | `.DS_Store` in the list | a Mac's own note to itself [43] | a line in `.gitignore` |
| Push | asks for a password | wrong door | cancel, use VS Code's sign-in [39] |
| Push | "would expose your private email" | the hiding works | set the hidden address, remake the last photo with `git commit --amend --reset-author --no-edit` |
| Push | "rejected … non-fast-forward" | someone sent first | `git pull`, look, `git push` [44] |
| Push | "Everything up-to-date", nothing arrived | the change was never committed | `git status` |
| Pull | `<<<<<<<` in the file | two people changed one line | choose, delete the three marks, `git add`, `git commit`. The `add` is what people forget [43] |
| Any | "detached HEAD" | standing on an old photo, nothing lost | `git switch main` |
| Any | they want it all gone | | whatever was committed can nearly always be found again, what wasn't can't [45] |
| Pages | 404 after publishing | it takes up to 10 minutes [20], or no `index.html` at the top | wait, then check the name |
| Pages | the old version | cached 10 minutes | reload while holding Shift |

Turning a public project private again on a free account takes its web page down by itself [46]. Good to know as an emergency brake.

### 4. Which Git ideas confuse people, and how to teach them

Evidence is thin. One survey of 21 students plus teachers' notes [11], one analysis of about 2,400 Stack Overflow questions with a test on 11 people [24], one lab study with 26 [23], one teaching report [1], and one careful writer who collected complaints and ran a poll [25, 47, 48]. They agree on the list. A new study from nine US colleges on students' GitHub mistakes came out in July 2026, but we could only open its catalogue page [49].

| Idea | What people believe | How UNLIT shows it |
|---|---|---|
| Git and GitHub | the same thing [43] | crossing 3 has no internet, crossing 4 is a boat trip |
| `add` | "makes a new file" [11] | Florin: who is in the picture, before he presses. First time with a file they already have |
| commit | uploads | the album stays on the shelf until the boat leaves |
| branch | a folder, or a copy [11]. Really a name that points at one commit [47] | Florin's donkey Main *stands on* the newest photo and steps forward. A second animal, same album |
| "up to date with origin/main" | "I have the newest" [48] | the harbour's copy has a time on it: "as of 7:10 PM" |
| `origin/main` and `origin main` | one is a typo [11] | shown once in the three-places picture, then let go |
| switching with unsaved work | changes stay behind [24] | they follow you, so take the photo first |
| detached HEAD | broken, work lost [24, 25] | standing in an old photo. Looking is free |
| ignoring a file already in the album | `.gitignore` is enough. The biggest family of questions: 15 of 41 [24] | "He can't un-photograph it. He can stop taking it along" |
| conflict | an error, a punishment [11] | two true sentences for one line. Somebody must decide |

Teach `switch` and `restore`, not `checkout`, which does two unrelated things [48]. Leave out rebase, stash, reflog, cherry-pick and submodules until someone asks.

What good tools do. Git-it checked *real* folders and real GitHub on the learner's machine, exactly our plan [50]. Oh My Git shows the real inside of a repository change live while you play, with real Git in a terminal [51]. Learn Git Branching is a picture that moves with typed commands [52]. None of them is about a program you care about. That is the gap.

The JISE teachers go further and start with branches, before commits, with good student feedback and no comparison group [1]. We don't copy that. Rescue is the first thing a beginner needs, and docs/research/fun.md found the same as a story moment.

### 5. The chapter: Beyond the glass

**The idea.** From the first evening there is a seventh light tower far out at sea, dark, on no map. No program in the town can light it. Ask, and people shrug. After Lamp Street, Glim says why: "That one is not in here with me. It is out there with you."

The player then learns the biggest secret of the game: Glim is real. The same fire is on their own laptop, or can be, and it does what they write without any town around it. Each crossing lights one floor of the tower, and the tower takes its shape from *their* files. At the end there are two towers, one per sibling, seen from every roof in the city.

**How each crossing plays.** The town goes quiet, the picture pulls back until the city is a small lit model in a dark room, and the game steps aside in a narrow strip so their own terminal has the big half of the screen. That is the wow: the game gets *smaller*. Glim's voice is the only sound. When the proof comes back, the camera dives in again and the tower answers. Every crossing opens with a line about time and what is needed, can be left at any point, and picks up where it was. Nothing in the town is locked behind one, except the tower.

**Crossing 1 · "Out there they call me Python." (after Lamp Street, about 40 minutes, ours. Net needed.)**
Install Python and the editor. New folder `lamp`, new file, one line, their own words. In a bare black window the answer appears with no light, no music and no town. Then the version line goes back to the game, and a window far out at sea comes on with the exact words they printed. The sibling's laptop shows it too.
*Way out:* 25 minutes stuck (ours) and Glim proposes the plan-B tool or stopping. Best done with the sibling next to them, and the game says so.

**Crossing 2 · "Twenty thousand crates." (after files and csv. Offline. An evening.)**
A file lands in Downloads, far too long to read. A question from the harbour. They write the program out there, in an empty file, and bring back a number. Then a second file with a surprise in it: an empty row, a crate that weighs "n/a". Their program breaks, on their machine, with nobody's moth. They fix it.
Then something for themselves: any folder or file of their own that annoys them, twenty lines. This is where the first project idea usually comes from.

**Crossing 3 · "Hold still." (after git-commit. Offline.)**
Florin wants to photograph a real folder. `git init`, choose, commit, twice. Then he asks them to ruin the program properly, delete half, save, run, see it dead. Then one line brings it back. They show the game the folder and their own real photos hang in his cart, with their own messages under them.
*Checks:* two commits or more, a hidden address, nothing left over.

**Crossing 4 · "The post boat." (after git-push and git-sync, about 40 minutes. Net and an email address needed.)**
An account, with the name-hiding first (O13, O14). Publish, private. Then the brave part: throw the folder in the bin. Really. And get it back from the boat. Then the sibling is invited, clones it, runs it. Two laptops, one program.
*Tip:* use a personal email address. School mail often blocks messages from outside (practitioners' knowledge, not researched).

**Crossing 5 · "Two hands." (after branch, review, merge and conflict. Both laptops. One evening.)**
Each adds one thing to the other's program on a branch and asks for it to be taken in with a pull request. The owner reads it, asks one question, runs it, merges. Then the game gives both the same line to change, differently, at the same time. A conflict, planned, and settled by talking. Then one plants a real bug on a branch and the other has to find it from the history. That is "plant a moth", with real tools.
*Alone?* Two folders on one laptop play both people.

**Crossing 6 · "The seventh light." (from the middle of the game to its end, in pieces.)**
1. *Whose annoyance?* Choose a person and write down, in their words, what bothers them. Three sentences: who, what, how you'll see it helped.
2. *The smallest light.* A version that does one thing, used by that person within a week. If it can't be done in an evening, cut.
3. *Growing.* Five to eight more evenings (ours). Each starts with one line of what will be different and ends with a commit. After every new idea in the town, someone asks once: "Would that help out there?"
4. *Storm night.* Their own tests, bad input, an empty file, a very long one.
5. *The README.* What it is, how to start it, one picture, what it can't do. The scrap from "At the very end".
6. *The silent evening.* The user, or the sibling, gets the README and a clean clone. The builder may not speak. What they stumble over becomes three issues on GitHub. Fix them. This is teaching where the pupil only succeeds if it was taught right, with a real pupil.
7. *Open the shutters.* Private and shared, or public after the walk through the folder (O16). Three shapes: clone and run. Or Python writes a web page into `docs/` and GitHub Pages shows it [20, 53]. Or the Python itself runs in the visitor's browser with PyScript, three files on a plain web host [54].
8. *The light.* The address goes into the game, or the folder does. The tower at sea is rebuilt from the real project: a floor per file, a balcony per merged branch, their own title in light on the front. The beam swings once around, over every house they ever lit. The sibling sees it from their own roof, walks over, and there is a door: it opens the real project.
9. *Two to three weeks later* the user wants something. Old code, half forgotten, no hints. That is the client's bar, in the real world.

**Why this is the high point.** Everything before was lit by a story. This is lit by something that still works when the game is closed. Make this the last flame Dawnwick needs, so the sunrise is started by a light from outside. For someone who stays private or has no account, the same scene plays from the folder.

**Finished means** (facts the game or the sibling can see, none is a count to chase): a clean clone starts with only the README. It survives bad input. It has tests. There is a history they can explain. A bug somebody else found is fixed. No private data, hidden address. One new feature made weeks later. Size is about 150 to 400 lines of their own (ours), and they can say what any function would do if one line in it changed.

### 6. Twelve projects

Ours, not taken from any course. Check each against docs/research on what Drake sets before shipping, so none sits close to graded work. "First light" is the one-evening version.

1. **Whose Turn Is It.** Settles who does the dishes. Remembers who did what, weighs the horrible jobs, and *shows its reasoning* so nobody can argue. First light: names in a list, a file that remembers. Grows into: fairness over months, swaps, a page on the fridge tablet.
2. **The Argument Settler.** Everyone taps which of two things is better, over and over (cereals, films, footballers). It works out the order and points out where you contradicted yourself. First light: count wins. Grows into: loops in a graph, ranking with a matrix.
3. **Leave Now.** Reads your city's public bus timetable file and says when to stand up from the sofa. First light: one stop, one line, next bus. Grows into: changes, walking, shortest path by time.
4. **Which of Us Wrote This?** Learns from your and your sibling's own messages and guesses the author of a new line, with the words that gave you away. First light: count favourite words. Grows into: Bayes, an honest error rate. The program can be public, the messages never leave the laptop.
5. **Spoons That Exist.** Stretches a recipe from 4 people to 11 without telling you to use 0.6875 of a teaspoon. First light: multiply and round. Grows into: units, a shopping list for three dishes at once.
6. **A Game Nobody Has Played.** Invent a small board game and build an opponent for it that thinks ahead. Then use it to find out whether your own rules are fair. First light: two people, one keyboard. Grows into: minimax, ten thousand games against itself.
7. **The Sky Over My Street.** Which stars are up tonight, drawn as they stand over your own roof. First light: ten bright stars and the hour. Grows into: turning the sky with matrices, any place, any date. Don't publish your street.
8. **The Photo Untangler.** Sorts a messy folder of pictures by date and finds the ones you have twice. Shows what it *would* do first and can undo everything. First light: list files by month. Grows into: hashes for doubles, an undo diary.
9. **Rhyme Doctor.** For someone who writes lyrics: counts the beats in each line and finds words that rhyme by sound, not spelling. First light: a small word list by ending. Grows into: a real pronunciation dictionary, near-rhymes.
10. **Who Sits Where.** Class trip, wedding, long car ride. People, wishes, and two who must not be near each other. First light: try random seatings, keep the best. Grows into: real search with backing up, "impossible, and here is why".
11. **What Is This Leaf?** Photograph three kinds of tree on your way, twenty leaves each. It learns to tell them apart, and admits when it can't. First light: average colour. Grows into: shape numbers, nearest neighbours, a table of what it mixes up.
12. **My Own Drawing Language.** Ten words you invent, a program that reads them and draws. Somebody else writes a picture in *your* language. First light: `forward` and `turn`. Grows into: repeat, own words, errors that say something kind. Fits Java as well as Python.

They cover the islands: 1, 5, 8 and 9 need only Saltwick. 2, 3 and 10 want Deepwick. 6 and 10 are Foxwick, 7 is Starwick, 4 and 11 are Dawnwick, 12 is Cogwick. An idea of their own always beats the list. For lists and dictionaries somebody else made (timetables, stars, sounds), check the licence and name the source in the README. That is a habit worth having anyway.

### 7. What a real person still has to try

The Windows path from a clean account, on a normal and on an S-mode laptop. The folder window in Chrome and Edge on Windows. The sign-in window from VS Code. A school Chromebook. How long crossing 1 takes with a 14-year-old and nobody helping. Whether the shrinking game feels brave or feels like being thrown out.

## Sources

1. Rethinking How We Teach Git, Wagner and Thurner, Journal of Information Systems Education 36(1) · https://jise.org/Volume36/n1/JISE2025v36n1pp1-12.pdf · 2025 · (T2, a teaching tip, no control group) · opened, read in full text
2. Using Python on Windows, Python 3.15 docs · https://docs.python.org/3/using/windows.html · 2026 · (T1) · opened
3. Python releases for Windows · https://www.python.org/downloads/windows/ · 2026 · (T1) · opened
4. Visual Studio Code on Windows · https://code.visualstudio.com/docs/setup/windows · 2026 · (T1) · opened
5. Using Python on macOS, Python 3.15 docs · https://docs.python.org/3/using/mac.html · 2026 · (T1) · opened
6. Set up Copilot in VS Code (turning AI features off) · https://code.visualstudio.com/docs/copilot/setup · 2026 · (T1) · opened
7. Thonny, Python IDE for beginners · https://thonny.org/ · 2026 · (T1) · opened
8. Set up Linux on your Chromebook, Google · https://support.google.com/chromebook/answer/9145439?hl=en · 2026 · (T1) · opened
9. GitHub Codespaces billing · https://docs.github.com/en/billing/concepts/product-billing/github-codespaces · 2026 · (T1) · opened
10. The github.dev web-based editor · https://docs.github.com/en/codespaces/the-githubdev-web-based-editor · 2026 · (T1) · opened
11. Challenges and Confusions in Learning Version Control with Git, Isomöttönen and Cochez · https://jyx.jyu.fi/bitstream/handle/123456789/44859/dvcsmisconceptionsfinal%203.pdf · 2014 · (T2, 21 answers plus teachers' notes) · opened, read in full text
12. Rate limits for the REST API · https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api?apiVersion=2022-11-28 · 2026 · (T1) · opened, and tested
13. Best practices for using the REST API · https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api · 2026 · (T1) · opened, and tested
14. Managing your personal access tokens · https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens · 2026 · (T1) · opened
15. Email addresses reference · https://docs.github.com/en/account-and-profile/reference/email-addresses-reference · 2026 · (T1) · opened
16. Blocking command line pushes that expose your personal email address · https://docs.github.com/en/account-and-profile/how-tos/email-preferences/blocking-command-line-pushes-that-expose-your-personal-email-address · 2026 · (T1) · opened
17. Setting your commit email address · https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-personal-account-on-github/managing-email-preferences/setting-your-commit-email-address · 2026 · (T1) · opened
18. GitHub Terms of Service, sections A and B · https://docs.github.com/en/site-policy/github-terms/github-terms-of-service · 2026 · (T3) · opened
19. Types of GitHub accounts · https://docs.github.com/en/get-started/learning-about-github/types-of-github-accounts · 2026 · (T1) · opened
20. Creating a GitHub Pages site · https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site · 2026 · (T1) · opened
21. Removing sensitive data from a repository · https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository · 2026 · (T1) · opened
22. About push protection · https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection · 2026 · (T1) · opened
23. Git Takes Two: Split-View Awareness for Collaborative Learning, Bucher and others, CHI 2026 · https://arxiv.org/html/2602.19714v1 · 2026 · (T2, 26 people, lab) · opened
24. Purposes, Concepts, Misfits, and a Redesign of Git, De Rosso and Jackson, OOPSLA 2016 · https://spderosso.github.io/oopsla16.pdf · 2016 · (T2, 11 people, about 2,400 questions read) · opened, read in full text
25. How HEAD works in git, Julia Evans (poll of about 1,700) · https://jvns.ca/blog/2024/03/08/how-head-works-in-git/ · 2024 · (T5) · opened
26. Using CORS with the REST API · https://docs.github.com/en/rest/using-the-rest-api/using-cors-and-jsonp-to-make-cross-origin-requests · 2026 · (T1) · opened, and tested
27. REST API endpoints for events · https://docs.github.com/en/rest/activity/events · 2026 · (T1) · opened
28. Chromium source, file system access rules · https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/file_system_access/chrome_file_system_access_permission_context.cc · 2026 · (T1) · opened
29. Chromium source, folder upload · https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/file_select_helper.cc · 2026 · (T1) · opened
30. Advent of Code, About · https://adventofcode.com/2026/about · 2026 · (T5) · opened
31. Visual Studio Code on macOS · https://code.visualstudio.com/docs/setup/mac · 2026 · (T1) · opened
32. Git for Windows, install page · https://git-scm.com/install/windows · 2026 · (T1) · opened, version checked against its release list
33. Caching your GitHub credentials in Git · https://docs.github.com/en/get-started/git-basics/caching-your-github-credentials-in-git · 2026 · (T1) · opened
34. Git for macOS, install page · https://git-scm.com/install/mac · 2026 · (T1) · opened
35. Repositories and remotes in VS Code · https://code.visualstudio.com/docs/sourcecontrol/repos-remotes · 2026 · (T1) · opened
36. VS Code source, Git settings and their defaults · https://raw.githubusercontent.com/microsoft/vscode/main/extensions/git/package.json · 2026 · (T1) · opened
37. Installing GitHub Desktop · https://docs.github.com/en/desktop/installing-and-authenticating-to-github-desktop/installing-github-desktop · 2026 · (T1) · opened
38. GitHub Desktop source, publish window · https://raw.githubusercontent.com/desktop/desktop/development/app/src/ui/publish-repository/publish.tsx · 2026 · (T1) · opened
39. About authentication to GitHub · https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github · 2026 · (T1) · opened
40. Windows in S mode FAQ, Microsoft · https://support.microsoft.com/en-us/windows/windows-10-and-windows-11-in-s-mode-faq-851057d6-1ee9-b9e5-c30b-93baebeebc85 · 2026 · (T1) · opened
41. Smart App Control overview, Microsoft Learn · https://learn.microsoft.com/en-us/windows/apps/develop/smart-app-control/overview · 2026 · (T1) · opened
42. Back up your folders with OneDrive, Microsoft · https://support.microsoft.com/en-us/office/back-up-your-folders-with-onedrive-d61a7930-a6fb-4b95-b28a-6552e77c3057 · 2026 · (T1) · opened
43. Version Control with Git, instructor notes, Software Carpentry · https://swcarpentry.github.io/git-novice/instructor/instructor-notes.html · current · (T5) · opened
44. Dealing with non-fast-forward errors · https://docs.github.com/en/get-started/using-git/dealing-with-non-fast-forward-errors · 2026 · (T1) · opened
45. Pro Git, Undoing Things · https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things · current · (T1) · opened
46. Setting repository visibility · https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility · 2026 · (T1) · opened
47. git branches: intuition and reality, Julia Evans · https://jvns.ca/blog/2023/11/23/branches-intuition-reality/ · 2023 · (T5) · opened
48. Confusing git terminology, Julia Evans · https://jvns.ca/blog/2023/11/01/confusing-git-terminology/ · 2023 · (T5) · opened
49. Student Misconceptions and Strategies in Git/GitHub Processes, Postner and others, ITiCSE 2026 · https://researchdiscovery.drexel.edu/esploro/outputs/conferenceProceeding/Student-Misconceptions-and-Strategies-in-GitGitHub/991022194937804721 · 2026 · (T2) · catalogue page opened, the paper itself not opened
50. Git-it, README · https://raw.githubusercontent.com/jlord/git-it-electron/master/README.md · older, not dated · (T5) · opened
51. Oh My Git! · https://ohmygit.org/ · current · (T5) · opened
52. Learn Git Branching · https://learngitbranching.js.org/ · current · (T5) · opened, start page only
53. Configuring a publishing source for GitHub Pages · https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site · 2026 · (T1) · opened
54. Beginning PyScript, 2026.7.3 · https://docs.pyscript.net/2026.7.3/beginning-pyscript/ · 2026 · (T1) · opened

Also opened, for background: the Terms' neighbours GitHub General Privacy Statement (https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement, effective April 27, 2026: nothing special for ages 13 to 17 except deletion and no-sale rights in California), Profile reference (https://docs.github.com/en/account-and-profile/reference/profile-reference: a private profile doesn't hide activity in public projects), Limiting interactions (https://docs.github.com/en/communities/moderating-comments-and-conversations/limiting-interactions-in-your-repository: a public project can be closed to strangers' comments for up to 6 months at a time, worth switching on for a minor), and Mandatory two-factor (https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/about-mandatory-two-factor-authentication: making a "release" can trigger a 45-day deadline, so the chapter doesn't use releases).

Web searching was limited that afternoon to one query before a shared limit was reached. Everything else came from pages opened directly, so newer studies on teaching Git may be missing.
