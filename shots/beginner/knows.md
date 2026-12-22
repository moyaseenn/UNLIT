# What I know (only what the game has shown me)

I'm 15 and never wrote code. Every line here says what I think it means and in which house I saw it.

## The town
- ← → walk, space jumps. (opening)
- The fence stops me, "← the lift" tells me to go back to the lift. The lift goes up by itself. (opening)
- Moths came, all lights went out, everybody stands there like stone. My lantern paints a bit of colour back. (opening)
- M = map. 40 houses here, all dark. I think I have to light them. (opening, map)
- Enter at a person = talk / next light. The words I write turn into blocks and I climb on them. (house 1)
- Esc = let go (stop writing). ⌘ Enter = light it when there is more than one line, plain Enter makes a new line then. (house 1)

## House 1, Radio Tower ("65-first"? the sign says HELLO)
- Glim = the flame. It reads what I write.
- `print` = the word for "put it on the sign".
- quotes `"` `"` = they stand at both ends of the words. They don't go up on the sign themselves. I need both.
- round brackets / parentheses `(` `)` = right after print, the words go inside.
- `print("hello")` puts hello on the sign.
- The line needs print. Only `"SALTWICK"` = the sign stays dark.
- A word without quotes = Glim looks for something with that name and finds nothing (NameError).
- Top line first, then the next one down.
- Every print starts a new line on the sign.
- "line 1", "line 2" = counted from the top.

## House 2, the man with the cap at the boat stop (65-names)
- "I hang the word in a lantern and tie a name to it." `gate = "North"` = hang "North" up, the tag says gate.
- A name has no quotes. `print(gate)` = go and look in the lantern, so the sign shows North.
- With quotes = say exactly these letters. Without = look it up.
- `=` : name on the left, value on the right. "Value" = what hangs in the lantern. A word in quotes can't stand on the left.
- The three windows are three nights. The lanterns with a blue tag are given to me, and what's inside can change every night. So I must use the name, not the word I see.
- One lantern can be used as often as I want.
- (seen in a "Why?" bubble: `count = 5`, a number without quotes. Nobody explained it yet.)

## House 3, Marisol's crane (65-variables)
- Numbers have no quotes. `*` = times, `-` = minus, `+` = plus. Numbers can go below 0 ("wet"), like -2. Glim does the math and hangs up only the answer: `hook = 4 * 2` hangs 8.
- Hanging something new up under the same name throws the old one away: hook was 8, then -2.
- `pile = crates * 2` = I can use a name in the math, Glim looks the number up.
- `hook = hook * 2` = "Right side first, with the old number. Then the hook moves." So `hook = hook + 7` = 7 more than before.
- I don't have to know the number. "It knows."
- `hook = lunch` copies the number. "I copied a number. I did not tie the ropes." If lunch changes later, hook stays.
- To come back to a number later I have to put it in a second lantern BEFORE I change it (`lunch = hook`).
- Swap two lanterns: three lines with a third lantern. `lunch = you`, `you = her`, `her = lunch`.
- `print(hook)` with a number puts the number on the sign.
- In the filling-in screens there can be two gaps. Arrow up / down goes to the other gap (I found that out myself).
- The number blocks are lifts. Step on them.

## House 4, the lady with the bun, sweets and cups (65-first)
- `print(cups + 1)` shows a sum, but cups stays the same. "Only = moves a tag."
- "If you need a number twice, hang it in a lantern." `bags = guests + spare`, then use bags.
- Order in math: brackets first, then `*` (and `/`, I haven't met that one), then `+` and `-`. `(guests + spare) * 3`.
- Everything that goes on the sign has to be inside the brackets of print. After print( ) nothing more.
- First work out one night in my head with real numbers, then write the same thing with the names. "If you can say it for one night, you can write it for all."
- A program can run without any error and still be wrong. "I do what the line says. Not what it meant." A line with a moth in it: run it, compare, mend it.
- (seen in Why?: `# 14` behind a line. I think it's a note, nobody said so.)

## House 5, the ticket man with the hat (65-booleans)
- `==` asks "are these two the same?", `=` ties a name. The answer is `True` or `False` (big first letter, no quotes).
- Big and small letters are different: "Cat" is not "cat".
- `>` bigger, `<` smaller, `>=` at least (12 >= 12 is True, 12 > 12 is False).
- `and` wants both, `or` wants one, `not` turns it over. Order: brackets, not, and, or.
- Both sides of `and` need the whole question: `height >= low and height < high`, not `>= low and < high`.
- True and False can hang in a lantern: `tea = True`, then `print(not tea)`.
- `print("True")` would say True every night, that's cheating.

## House 6, the bridge man with the cat (65-conditions)
- `if weight <= limit:` asks a question. When it's True I do the lines that are pushed in below it, when it's False I skip them.
- `else:` = the other road, when the question was False. `elif ...:` = the next question, only asked when the ones above were False.
- `if`, `elif` and `else` lines end with `:`. What belongs to them is pushed in (4 spaces), the editor does it by itself after the `:`. To get back out I press Backspace once at the beginning of the line.
- "I take the first road that says True. Then I am done." The order of the questions matters.
- `<=` = this or less.
- One `=` can't stand in a question, it has to be `==`.
- A lantern that holds True or False can be the question all by itself: `if cancelled:`.
- Lines at the left edge after the roads are always done.
- Seen, not explained: for, while, def.

## The Hush (big moth between The Quay and Lamp Street)
- `dark(1)` = puts lamp 1 out. A new word with brackets that only the moth uses. Inside can be a name or a sum: `dark(n - 1)`.
- I run a program in my head line by line and keep the number of n in mind, also through if / elif / else.
- To prove somebody wrong I need the one value where it breaks: with `age > 12` it's 12.

## House 7, The Laundry (65-sequences)
- `shelf = ["tea", "salt", "soap"]` = many things in one row under one name. Square brackets, commas between them. (Glim called it a "list" in a mistake message.)
- `shelf[0]` = the first one. "The number in the square brackets says how far I walk." Counting starts at 0. The number can be a name or a sum: `shelf[n + 1]`.
- `shirts[-1]` = the last one, `-2` = the one before it.
- `len(shirts)` = how many there are. The last one sits at `len(shirts) - 1`. "The number of things is always one more than the last place."
- `keys[1:3]` = a piece, from 1 and stops BEFORE 3. `shirts[1:-1]` = without the first and the last.
- `"E" in keys` = asks if something is there, gives True or False.
- If I print a whole piece the sign shows the brackets and little quotes: `['B', 'C']`. (Nobody said why.)
- Round brackets after the name of a list = mistake. Square ones take one thing out.

## House 8, The Bell Tower (65-loops)
- `for laid in [2, 4]:` = do the pushed-in lines once for every thing in the row. Each time the name after `for` holds the next one. "That going round is a loop."
- "Round again, or out?" When nothing is left in the row, I walk on to the line at the left edge.
- Adding up: hang up 0 above the loop, inside `total = total + n`, print at the end outside the loop.
- `big_fish += 1` is short for `big_fish = big_fish + 1`. `count += n` too.
- An `if` can stand inside a loop, then its line is pushed in twice. "Only a yes gets there." That's how I count only some of them.
- `range(3, 8, 2)` = where I start, where I stop, how far I step. "I never say the stop. To hear it too, stop one later." So up to and with last: `range(1, last + 1, 2)`. `range(5)` = 0, 1, 2, 3, 4. `range(1, 5)` = 1, 2, 3, 4.
- A line inside the loop runs every time round, a line outside only once.
- `not hour == nap` = the hour is not nap (my own idea out of house 5).
- `[ ]` = an empty row. The loop does nothing then.
- Seen in a Why?, not explained: `.append()` "puts one thing at the end of a list". `# ...` = a note.

## House 9, The Fare Machine (65-functions)
- `def twice(n):` = I give a word of my own to the pushed-in lines. "I only learn the name here. Nobody has called it yet." Nothing happens until somebody writes `twice(4)`.
- `twice(4)`: the 4 hangs in n while the lines run.
- `return n * 2` = "how I come back with something in my hands". The number goes to the place where it was called, so `box = twice(4)` works.
- `return` ends it at once, even in the middle of a loop. "I leave at the first return I reach."
- `print` in there only lights the sign, the one who called gets `None`. "None is what I bring back when nothing was handed over."
- Two names in the brackets, comma between: `def fare(km, rate):`. They already hold numbers when it starts.
- One word can call another: `total = total + fare(km)`.
- `pass` = nothing yet, there my line goes. (Nobody said so, I guess.)
- Glim said once "function", N. says "word". I think it's the same thing.
- `loud = loud * 2` in there is allowed, I can hang a new number into a name from the brackets.
- Seen, not explained: a pink line `TypeError: '>' not supported between instances of 'list' and 'int'`.

## House 10, Lost Property (65-types), only the first light so far (paused 1:45 AM, Dec 22)
- `box = "9"` and `coat = 9` look the same on the sign, but they're not the same thing. "Is it a seven, or a drawing of one?"
- `type(box)` tells me what kind of thing it is. It doesn't light the sign by itself, I need `print(type(box))`.
- The sign then says `<class 'str'>` for the one with quotes and `<class 'int'>` for the plain number. (Nobody said what str and int mean, I only see which is which.)
- `<class 'float'>` = "a number with a point". (I haven't seen one yet.)

# New round from the title (Dec 22, from 4 AM): only what's NEW compared to the list above
## House 1 to 3
- `print()` with nothing in it makes an empty line on the sign. `\"` puts a quote mark on the sign, `\n` starts a new line (seen on the board).
- The name stands left of the `=`, the value right. The value is what hangs on the lantern. Big S and small s are two names.
- "I copied a number. I did not tie the ropes." `lunch = hook` keeps the number of that moment.
- To swap two: `old = you`, `you = her`, `her = old`. I need a third one so nothing gets lost.
## House 4
- `print("cups", cups)`: a comma stands between two things, both go on one line, the space comes with the comma.
- `print("cups", cups * 2)`: "I work that out first. What comes out goes up."
- `#` = after it Glim stops reading. That line is a note for people.
- A print line can only show. `now = now - 4` needs a line of its own.
## House 5
- `<` `>` `<=` `>=` ask, the answer is `True` or `False`, with a big letter. `=<` doesn't exist.
- `==` asks if two are the same. `=` hangs something up.
- `or` is happy with one yes, `and` wants two. "Each side of `or` is a whole question, with the name in it."
- "Between two edges I need `and`. Outside of them, `or`."
- `and` doesn't add. Two weights together need `+`. (nobody said it, I found out)
## House 6
- `if question:` with a colon at the end, below it lines pushed in (four spaces, it happens by itself). They only run on a yes.
- `else:` = if not. `elif question:` "asks again, but only when everything above said no". "I stop at the first yes. So the order matters."
- What stands at the edge again happens every time. Back to the edge: cursor in front of the line, delete. (nobody said it, I tried)
- `if thirsty:` works without `==` when the lantern already says True or False.
## The Parrot
- A new question that has nothing to do with the one before starts with a new `if` at the left edge.
- Enter keeps me pushed in. Delete takes the line back one push.
- `if rain and hours < 6:` before `elif rain:`: the narrow question first.
- `elif mood >= 6 or hours >= 8:` two ways into the same line.

## House 7 (new round)
- `shirts[peg]` a name can stand in the square brackets too, and also `shirts[peg - 1]`.
- `len(bugs)` counts what is in the row. Three things end at number 2, because it starts at 0.
- `"BEE" in bugs` asks if something is there, the sign says True or False. `name in shirts` works with a name too.
- `keys[1:3]` cuts out a piece: from number 1 on, and it stops before number 3. On the sign the piece has square brackets and quotes.
- `keys[-1]` is the last one, from the back it counts -1, -2, -3. `days[2:-1]` stops right before the last one.
- `shirts[0:-lost]` cuts nothing off right on a night when lost is 0 ("and then nothing is left"). `shirts[0:left]` with a number I worked out before always works.

## House 8 (new round)
- `for snack in ["plum", "nut"]:` takes one after the other, does the pushed-in lines, comes back for the next. Nothing left: it goes on below. "That going round is a loop."
- `total = 0` above the loop, `total = total + ring` pushed in, `print(total)` at the edge. "For a sum that starts with nothing, that is 0."
- `eggs += laid` is the short way to write `eggs = eggs + laid`.
- `range(3, 6)` says 3, 4, 5. It never says the second number. `range(1, last + 1)` when I want the last one too. `range(5)` says 0, 1, 2, 3, 4.
- An `if` can stand inside a `for`, then its lines are pushed in twice. `else:` jumps back by itself when I type the `:`.
- Counting: start with 0 and `fog = fog + 1` whenever it's a yes. (nobody showed it, my idea)

## House 9 (new round)
- `def name(…):` "I only learn the name here." When a line below says the name, he goes up there first and comes back.
- `return` is what he carries back. Without one he brings `None`, "which means nothing". `print` in there only shows, and the caller gets `None`.
- He leaves at the first `return` he reaches. A `return` that's pushed into a loop ends the loop too.
- `pass` only keeps the place, "so write over it". (now it's said)
- A call can stand inside something else: `print(entry(3))`, `total = total + fare(ride)`.
- If I still want to ask something afterwards, I don't leave with `return`, I give the name a new number: `loud = loud * 2`.
- `box + 1` in a print works out first what's in it.

## House 10 (new round)
- `str` is writing, `int` is a whole number, `float` is one with a point. `type(x)` finds out which one. `print(type(x))` shows `<class 'int'>`. (what class means, nobody said)
- `"4" + "4"` is 44, `4 + 4` is 8. "Numbers add up. Writing joins end to end. One of each, and I stop."
- `type(left) == int` asks about the kind, `int` needs no quotes. `thing == int` is always no.
- `4 == 4.0` is a yes. "`==` does not mind the point. `type` does."
- `type(a) == type(b)` asks if both are the same kind. (my guess, it worked)
- How I ask "not the same" I still don't know. I use `else:`.
