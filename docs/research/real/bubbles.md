# What people say, on a scrap of paper

Looked up on December 21 and 22, 2026. For `src/world/scrap.ts` (the paper), `src/stage/room.ts` (where it goes) and `src/stage/say.ts` (when).

## How comics do it, and what we took

- The tail points to the mouth, as if its line went on to it ([Blambot's grammar](https://blambot.com/articles_grammar.shtml)). In print it ends at 50 to 60 percent of the way, or a third to a half ([Balloon Tales](https://www.balloontales.com/creating-tails-and-joins), [Tapas](https://tapas.io/newsfeed/183)). Ours ends a finger's width beside the lips, because Mo wants to see at once who is talking, and "if it works, if it communicates" it's right ([Jim Shooter's memo](http://jimshooter.com/2011/05/lettering-and-balloon-placement-memo.html)).
- It isn't straight. It lies on a soft curve from the middle of the balloon to the mouth ([Balloon Tales](https://www.balloontales.com/creating-tails-and-joins), [Webcomics](https://webcomics.com/?p=12117)). Ours bends once: it leaves the paper at a right angle and arrives from in front of the face.
- Never over a face, a hand that does something, or whatever the picture is about, and no tail across a face or a neck ([Clip Studio](https://tips.clip-studio.com/en-us/articles/4811), [Balloon Tales](https://www.balloontales.com/?p=418), [Graphixly](https://graphixly.com/blogs/news/balloon-placement-in-comics)).
- Two people talking stand so that both faces can be read ([two-shot](https://www.studiobinder.com/blog/two-shot/), [over the shoulder](https://www.masterclass.com/articles/over-the-shoulder-shot)).

## How games do it, and what we took

- Heaven's Vault lays a grid over the screen, gives every place points, moves a balloon as little as possible, and waits when no place is good until the old one is gone ([dynamic comic book composition](https://www.gamedeveloper.com/design/dynamic-comic-book-composition)). `room()` does the same, with prices: covering code, a face, a lamp or a key costs so much that it only happens when there is nothing else at all.
- In the balloons of a Godot team balloon and tail are two shapes joined into one, everybody has a marked spot where the tail arrives, and every change is a movement and never a jump ([paper-thin speech bubbles](https://d34kmbgkaszffl.cloudfront.net/blog/paper-thin-dynamic-3d-speech-bubbles-made-in-godot)). Our spot is the mouth of the moving head itself.
- Big enough letters without crowding, and never a long text in one balloon ([Restless](https://www.gamedeveloper.com/design/restless-making-a-new-conversation-ui)). Everybody reads at their own pace, so a sentence waits for a key ([Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/allow-players-to-progress-through-text-prompts-at-their-own-pace/), [Xbox 116](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/116)).
- Whoever makes a world out of paper paints or scans real paper and lets the light of the world fall on it ([Woods](https://studio.blender.org/blog/devlog-papercraft-woods/), [Paper Cut Mansion](https://www.gamedeveloper.com/art/deep-dive-how-paper-cut-mansion-was-made)). Nobody we found shows how a balloon in a painted world is made, so ours is what lies around in this town anyway: the thick paper of the order on the sign, with the same paint, ink and lamp.

## How ours works

- One paper for everybody, so there is one voice at a time. Before somebody else talks, the last words roll up. It grows out of the mouth as a small roll and unrolls (.42 s), and goes back the same way (.22 s). The letters are only where the paper is already open.
- Paper that comes off a roll lies flat up to a line and goes round a cylinder behind it: along = F + r sin a, up = R - r cos a, with a = (s - F) / R. s is how far a place is from the edge with the tail, F how far it's open.
- It's held 2.3 m in front of the lens and measured in dots of the page, so its letters stand still and are always equally big: a 38th of the picture's height, 16 dots at least. The gap round them is .95 of a letter on every side.
- Its own lamp hangs over its left half and shines on nothing else, and nothing else shines on it. So everybody's words are equally easy to read, in a dark lane and beside the flame.
- While it lies there it looks ten times a second whether something has come under it. What only swings by doesn't count (.3 s). Else it glides over, or it rolls up and opens where there is room.

## Where the eye goes in a house, one thing at a time

1. The wish: the owner's face in the light of our lantern, and one paper. 2. The sign comes down: it moves, its lamps go on, the house gets darker. 3. Glim jumps out of the lantern on to its line: one flying light. 4. The small game: the question, and right under it what to turn, choose or type. 5. Writing: the line where the letters come, the order over it. 6. Running: the line that is read, then the small boards turn one after the other. 7. Wrong: the line with the moth, a blue flame, one paper. 8. Right: the small letters light up, the sign goes up, the same letters get big. 9. Both look up at the word, a thank-you, and the key that says what's next.

The check: at 160 dots wide every one of these pictures still shows what it's about.
