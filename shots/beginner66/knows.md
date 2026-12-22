# What I know when I get off the ferry (only from Saltwick's 40 houses)

I'm 15. Houses 1 to 10 are in the first beginner's list (~/Developer/unlit-try/shots/beginner/knows.md), I know all of that too. Here is the rest, in my own words. Worked out from src/content/path.ts, taught.ts and the Saltwick houses on Dec 22, 2026, 2:50 AM.

## Short form of houses 1 to 10
print, quotes, names, `=`, `+ - *`, True/False, `== > < >= <= !=`, and/or/not, if/elif/else, lists `[a, b]`, `x[0]`, `x[-1]`, `x[1:3]`, `len`, `in`, `for`, `range(start, stop, step)`, `+=`, `-=`, `def`, `return`, `None`, `type(x)`, `str` = writing, `int` = whole number, `float` = with a point.

## Houses 11 to 40
- Tile Works (65-arithmetic): `/` always gives a point (4.0), `**` = times itself, order: ( ), `**`, `* /`, `+ -`.
- Florin's Cart (65-history): `copy = songs` keeps the old value, a second tag on the same lantern. A list can be given back to say two things: `return [cart, attic]`.
- Egg House (65-packing): `//` = full groups, `%` = what is left. `print(a, b)` puts a space between.
- Weights Shop (65-conversion): `int("12")`, `float("2.5")`, `str(7)`.
- Telephone Exchange (65-input): `input()` always brings writing.
- Print Shop (65-output): `sep=`, `end=`.
- Juice Bar (65-params): `def f(a, b=1)`, `f(b=2, a=1)`. What I name inside a function is gone when it is over.
- Water Tower (65-while): `while question:`. Something inside has to change.
- Fish Auction (65-loopctl): `break` ends the loop, `continue` only this round. `while True`.
- Git: album = the folder's past. `git init`, `git status`, `git diff`, `git add`, `git commit -m "..."`, `git log --oneline`, `git diff --staged`, a branch is a name on the newest photograph (`-b launch`, `git branch --show-current`). GitHub was only said once: "a place on the web where copies of albums can live".
- Tailor (65-text): `word[0]`, `word[2:-1]`, `.strip()`, `.upper()`, `.lower()`, a word never changes, I get a new one.
- Sign Painter (65-format): `f"{pet} is {age}"`, `{n:03d}`, `{x:.2f}`.
- Bead Stringer (65-lists): `[]`, `.append(x)`, `for i in range(1, len(row))`, `row[i - 1]`.
- Picture House (65-listmethods): `min`, `max`, `.index(x)`, `.insert(0, x)`, `.remove(x)`, `.pop()` takes the last and hands it to me, `.copy()`, `.sort()`, `sorted(row)`, `reverse=True`. `notes = guests` is a second name for the SAME row.
- Shoe Shop (65-tuples): `("C", 7)`, `letter, number = seat`, `left, right = right, left`, `for name, left, right in boxes`. A pair can't be changed.
- Hotel (65-maps): dictionary `{"fig": 4}`, `jars["fig"]`, `jars.get("lime", 9)`, `"lime" in jars`, `for name in book` gives the names, `book[name]` the value, `counts[thing] = counts.get(thing, 0) + 1`.
- Bath House (65-grids): list of lists, `wall[r][c]`, a loop in a loop.
- Library (65-library): `import math`, `math.isqrt`, `math.ceil`, `statistics.median`.
- Toy Shop (65-random): `random.Random(key)`, `wheel.randint(1, 6)`, `wheel.choice(list)`.
- Post Office (65-records): `.splitlines()`, `.split(",")`, `", ".join(words)`.
- Bookbinder (65-files): `with open("a.txt", "w") as f:`, `f.read()`, `f.write(...)`.
- Spice House (65-csv): `csv.reader(f)`, `csv.writer(f)`, `.writerow([...])`, `newline=""`.
- Lifeboat (65-errors): `try:` / `except ValueError:`.
- Gatehouse (65-prompts): ask again with `while True`, `replies.pop(0)` = the first one off the pile.
- Clock Mender (65-workshop): follow a wrong number back, print in between, a list handed to a function is the same list.
- Puppet Theatre (65-objects): `class Cup:`, `def __init__(self, drink):`, `self.drink = drink`, `mine.drink`, `mine.eat(2)`, `other`.
- Greenhouse (65-objects2): `__str__`, a list of things I made, `pet.age`, `if __name__ == "__main__":`.

## What nobody ever showed me (so it may not come up without being shown)
sets `{1, 2}` and `set()`, `.items()` / `.keys()` / `.values()`, `sum`, `abs`, `round`, `enumerate`, `zip`, `any`, `all`, `is`, `del`, `raise`, `lambda`, `map`, `filter`, `key=`, a loop inside square brackets `[x for x in ...]`, `yield`, `json`, `from x import y`, `tuple()`, `dict()`, `reversed`, `[::-1]`, `*=`, `//=`, `"=" * 5`, `while row:` (a row as a question), KeyError and IndexError as words, `deque`, `heapq`, `float("inf")`, a function that calls itself, a thing that holds another thing (like a chain), "big O", stack, queue, tree, graph, "index" as a word, "object", "method", "module", "node", "pointer", "algorithm", "hash".
Git: `push`, `clone`, `remote`, `origin`, `merge`, `switch`, `fetch`, `pull`, `HEAD`, a conflict.

## New since Deepwick (only what a house showed me)
- after 66-indices: `[a:b:step]`, `[::2]`, `[start::step]`, `[n:]`, `[:n]`, `for i, who in enumerate(line)`, turning a list with two pieces and `%`
- after 66-cost: counting every look, `break` saves work, a loop in a loop grows fast, halving with `//` in a `while`, keep a number under a second name before the loop eats it
