/**
 * What Git prints for the example of each guided Git step.
 *
 * Real Git 2.55.0 and the Git inside the game print the same text here, as long
 * as they start from the same folder: hints and color off, `main` as the first
 * branch, a clock that starts at 1788285600 and moves on one minute with every
 * commit, and these people and places:
 *
 *   you          Lamplighter <lamplighter@example.com>, in /home/you/station
 *   a teammate   Teammate <teammate@example.com>
 *   `origin`     /home/you/station.git
 *   in a clone   Station Crew <station@example.com>
 *
 * Clock and people decide the short codes of the commits. `verify-git.mjs`
 * compares all of it with the game's own Git, so a change there shows up at once.
 */
export const real = {
  'git-start/0': `Initialized empty Git repository in /home/you/station/.git/`,
  'git-start/1': `Initialized empty Git repository in /home/you/station/.git/
?? fare.py
?? guide.md
?? route.py
?? test_fare.py`,
  'git-start/2': `Initialized empty Git repository in /home/you/station/.git/
main`,
  'git-inspect/0': `On branch main
Changes not staged for commit:
	modified:   fare.py

no changes added to commit
diff --git a/fare.py b/fare.py
index 75ff4f3..a157987 100644
--- a/fare.py
+++ b/fare.py
@@ -1,2 +1,2 @@
 def fare(rides):
-    return rides * 3
+    return rides * 4`,
  'git-inspect/1': ` M fare.py
 M test_fare.py
diff --git a/fare.py b/fare.py
index 75ff4f3..a157987 100644
--- a/fare.py
+++ b/fare.py
@@ -1,2 +1,2 @@
 def fare(rides):
-    return rides * 3
+    return rides * 4`,
  'git-inspect/2': `On branch main
Changes to be committed:
	modified:   fare.py

Changes not staged for commit:
	modified:   guide.md
diff --git a/fare.py b/fare.py
index 75ff4f3..a157987 100644
--- a/fare.py
+++ b/fare.py
@@ -1,2 +1,2 @@
 def fare(rides):
-    return rides * 3
+    return rides * 4`,
  'git-stage/0': `diff --git a/guide.md b/guide.md
index 7bdcea5..665f4c9 100644
--- a/guide.md
+++ b/guide.md
@@ -1,2 +1,2 @@
-A ride costs 3 coins.
+A ride costs 4 coins.
 Next stop is Hill.`,
  'git-stage/1': `diff --git a/notes.txt b/notes.txt
new file mode 100644
index 0000000..98ccd03
--- /dev/null
+++ b/notes.txt
@@ -0,0 +1 @@
+My private draft for later.
diff --git a/test_fare.py b/test_fare.py
index 5270a1b..a8dde66 100644
--- a/test_fare.py
+++ b/test_fare.py
@@ -1,2 +1,2 @@
 from fare import fare
-assert fare(2) == 6
+assert fare(2) == 8`,
  'git-stage/2': `On branch main
Changes to be committed:
	modified:   test_fare.py

Changes not staged for commit:
	modified:   fare.py
	modified:   guide.md
On branch main
Changes to be committed:
	modified:   guide.md
	modified:   test_fare.py

Changes not staged for commit:
	modified:   fare.py`,
  'git-commit/0': `[main b9255fb] Raise every fare to 4
 3 files changed, 3 insertions(+), 3 deletions(-)
On branch main
nothing to commit, working tree clean`,
  'git-commit/1': `[main 3497cf3] Send riders to Bay
 1 file changed, 1 insertion(+), 1 deletion(-)
 M guide.md
3497cf3 Send riders to Bay
323378e Open station`,
  'git-commit/2': `Initialized empty Git repository in /home/you/station/.git/
[main (root-commit) 25ed638] Start the guide
 1 file changed, 2 insertions(+)
 create mode 100644 guide.md
?? fare.py
?? route.py
?? test_fare.py`,
  'git-push/0': `c2784d5 Save local update
323378e Open station
 M guide.md`,
  'git-push/1': `To /home/you/station.git
 * [new branch]      main -> main
On branch main
nothing to commit, working tree clean`,
  'git-push/2': `[main 771037a] New guide price
 1 file changed, 1 insertion(+), 1 deletion(-)
To /home/you/station.git
   323378e..771037a  main -> main
branch 'main' set up to track 'origin/main'.
On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
	modified:   fare.py
	modified:   test_fare.py

no changes added to commit`,
  'git-branch/0': `Switched to a new branch 'reroute'
Switched to branch 'main'
main`,
  'git-branch/1': `Switched to a new branch 'guide-fix'
[guide-fix 30ebd05] Bay route
 1 file changed, 1 insertion(+), 1 deletion(-)
30ebd05 Bay route
323378e Open station
 M guide.md`,
  'git-branch/2': `Switched to a new branch 'fare-update'
[fare-update fe8fdd3] Test four coins
 1 file changed, 1 insertion(+), 1 deletion(-)
To /home/you/station.git
 * [new branch]      fare-update -> fare-update
branch 'fare-update' set up to track 'origin/fare-update'.
On branch fare-update
Your branch is up to date with 'origin/fare-update'.

Changes not staged for commit:
	modified:   fare.py

no changes added to commit`,
  'git-review/0': `diff --git a/fare.py b/fare.py
index 75ff4f3..a157987 100644
--- a/fare.py
+++ b/fare.py
@@ -1,2 +1,2 @@
 def fare(rides):
-    return rides * 3
+    return rides * 4
diff --git a/test_fare.py b/test_fare.py
index 5270a1b..a8dde66 100644
--- a/test_fare.py
+++ b/test_fare.py
@@ -1,2 +1,2 @@
 from fare import fare
-assert fare(2) == 6
+assert fare(2) == 8`,
  'git-review/1': `diff --git a/fare.py b/fare.py
index 75ff4f3..a157987 100644
--- a/fare.py
+++ b/fare.py
@@ -1,2 +1,2 @@
 def fare(rides):
-    return rides * 3
+    return rides * 4
diff --git a/test_fare.py b/test_fare.py
index 5270a1b..1d4ae6c 100644
--- a/test_fare.py
+++ b/test_fare.py
@@ -1,2 +1,2 @@
 from fare import fare
-assert fare(2) == 6
+assert fare(2) == 7`,
  'git-review/2': `diff --git a/fare.py b/fare.py
index 75ff4f3..a157987 100644
--- a/fare.py
+++ b/fare.py
@@ -1,2 +1,2 @@
 def fare(rides):
-    return rides * 3
+    return rides * 4
diff --git a/guide.md b/guide.md
index 7bdcea5..7963d25 100644
--- a/guide.md
+++ b/guide.md
@@ -1,2 +1,2 @@
-A ride costs 3 coins.
+A ride costs 5 coins.
 Next stop is Hill.
diff --git a/test_fare.py b/test_fare.py
index 5270a1b..a8dde66 100644
--- a/test_fare.py
+++ b/test_fare.py
@@ -1,2 +1,2 @@
 from fare import fare
-assert fare(2) == 6
+assert fare(2) == 8`,
  'git-merge/0': `On branch main
nothing to commit, working tree clean
Updating 323378e..59ff5b4
Fast-forward
 route.py | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)`,
  'git-merge/1': `d01c279 Propose change
323378e Open station
Switched to branch 'main'
323378e Open station
Updating 323378e..d01c279
Fast-forward
 guide.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)`,
  'git-merge/2': `diff --git a/fare.py b/fare.py
index 75ff4f3..a157987 100644
--- a/fare.py
+++ b/fare.py
@@ -1,2 +1,2 @@
 def fare(rides):
-    return rides * 3
+    return rides * 4
diff --git a/test_fare.py b/test_fare.py
index 5270a1b..a8dde66 100644
--- a/test_fare.py
+++ b/test_fare.py
@@ -1,2 +1,2 @@
 from fare import fare
-assert fare(2) == 6
+assert fare(2) == 8
Merge made by the 'ort' strategy.
 fare.py      | 2 +-
 test_fare.py | 2 +-
 2 files changed, 2 insertions(+), 2 deletions(-)
6a5a1b0 Merge branch 'fare-sync'
fc482b6 Update destination
bba595d Propose change
323378e Open station`,
  'git-sync/0': `Cloning into 'station'...
done.
Station Crew`,
  'git-sync/1': `From /home/you/station
   323378e..3971d20  main       -> origin/main
diff --git a/route.py b/route.py
index b05994d..327299c 100644
--- a/route.py
+++ b/route.py
@@ -1 +1 @@
-destination = "Hill"
+destination = "Bay"`,
  'git-sync/2': `From /home/you/station
 * branch            main       -> FETCH_HEAD
   323378e..3971d20  main       -> origin/main
Updating 323378e..3971d20
Fast-forward
 route.py | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
## main...origin/main`,
  'git-conflict/0': `Auto-merging guide.md
CONFLICT (content): Merge conflict in guide.md
Automatic merge failed; fix conflicts and then commit the result.`,
  'git-conflict/1': `Auto-merging guide.md
CONFLICT (content): Merge conflict in guide.md
Automatic merge failed; fix conflicts and then commit the result.`,
  'git-conflict/2': `diff --git a/guide.md b/guide.md
index 9c904cd..dbad4b1 100644
--- a/guide.md
+++ b/guide.md
@@ -1 +1 @@
-Fare 3. Stop Hill.
+Fare 3. Stop West.`,
}
