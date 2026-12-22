# The Jukebox With an Undo

Looked up Tuesday, December 22, 2026, 7:20 to 8:15 AM, by the builder. For the fourth build of Saltwick: a machine at the end of Ribbon Row that keeps a list of songs, plays them, and takes the last change back.

## What a real one looks like

Before records there were steel discs. Photos: two automatic changers of about 1901 in the [Nethercutt Collection](https://commons.wikimedia.org/wiki/File:Regina_Automatic_Disc_Changer_Music_Box,_Regina_Music_Box_Co.,_c._1901_-_Nethercutt_Collection_-_Los_Angeles,_CA_-_DSC02642.jpg), [the second one](https://commons.wikimedia.org/wiki/File:Regina_Automatic_Disc_Changer_Music_Box,_Regina_Music_Box_Co.,_c._1901_-_Nethercutt_Collection_-_Los_Angeles,_CA_-_DSC02673.jpg), [one with its door open](https://commons.wikimedia.org/wiki/File:Regina_Music_Box_with_automatic_disc_changer_(photo_by_Shannon_Prickett).jpg), and a small [table box](https://commons.wikimedia.org/wiki/File:Muzeum-Rumburk-Plattenspieldose-2.jpg).

- **Two floors.** Below, behind glass, the discs stand on their edge in a rack, one behind the other. Above is the music: a brass plate as wide as the box, on it a steel comb, and over the comb a round bar with little rollers that presses the disc down.
- **A disc is mostly holes.** Rows of small punched slots in rings, a ring of square holes round the edge where a cogwheel drives it, one hole in the middle, the name of the song printed on it. Bright steel, a bit bent.
- **The box is furniture:** red brown wood, turned columns, a carved crest on top, gold corners in the glass.

## The numbers

| | |
|---|---|
| a changer | 0.89 m wide, 1.70 m high, 0.61 m deep, a dozen discs of 27 inches, that is 69 cm ([Intertique](https://intertique.com/TwentySevenInchChanger.html)) |
| what drives it | two springs one winds by hand: one turns the disc, the other one changes it ([Smithsonian, Orchestral Corona No. 33](https://www.si.edu/object/nmah_605794)) |
| its comb | double, 86 teeth |
| how long a song is | a disc of 15.5 inches runs about 50 seconds ([a player's own watch](https://www.mmdigest.com/Archives/Digests/200003/2000.03.31.02.html)), and a big disc runs longer than a small one |

## How it works

A hole in the disc has a lip that sticks out on the back. The disc turns past a row of small star wheels, a lip catches one, the star turns by one point (40 degrees when it has nine) and its next point plucks one tooth of the comb ([how a Polyphon does it](https://www.mmdigest.com/Pictures/finger_polyphon1.html)). A felt stops the tooth before it's plucked again, or it buzzes. High teeth are short, low ones long, like every spring.

**Changing.** The rack slides until the right disc stands under the music. Two arms push it up out of the rack, the bar comes down on it, it plays one round, the bar lifts, and the disc falls back into its place by its own weight. It can play them in order, or somebody chooses one.

    up: a spring lifts 1 kg of steel about 0.8 m, slowly, 1.5 s
    down: it rolls back, nearly falling: √(2 x 0.8 / 9.81) = 0.4 s, and it rings when it lands

**A disc that stands on its edge rolls.** It turns by exactly the way it goes: one round for every 3.14 times its width. A disc of 40 cm that moves over by one place of 18 cm turns by 52 degrees.

## What we do with it

| ours | |
|---|---|
| the machine | as high as the ground floor of a house. The rack stands across, so one looks at every disc from the front, a bit overlapping, in the order of the list |
| a song | one steel disc. The longer the song, the bigger the disc, as it really is, because the length goes with the area: 50 seconds is 46 cm, 200 seconds is 92 cm, a third bigger than a real one, because the machine is as high as a house. On its pin sits a badge with its first letter. The badge is heavier below, so the letter stays upright while the disc rolls |
| `show` | the rack puts itself in the order that was said: what's gone sinks into the chest through a slot, what's new comes up through it, what moved rolls over |
| a star at a song | that disc is the same one as the one before it: it hums |
| `undo` | everything rolls back, the spring winds itself up again |
| `stop` | the first disc is lifted up and plays |
