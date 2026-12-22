# A face that lives

Looked up December 21, 2026, for `src/world/life/face.ts`. How faces look in this style is in docs/research/characters.md, part 6.

**Blinking.** A grown-up at rest blinks 17 times a minute, while reading only 4 to 5 times, and the gaps are anything between 2 and 10 seconds ([Wikipedia, after Bentivoglio 1997](https://en.wikipedia.org/wiki/Blinking)). Little children blink much less. One blink takes 0.1 to 0.4 seconds, and shutting is 40 to 47% quicker than opening, at every age ([measured on healthy people](https://pubmed.ncbi.nlm.nih.gov/18565090/)). Ours: 0.04 s half shut, 0.09 shut, 0.07 half open, 17 a minute, 26 while speaking, 5 at fine work, now and then two in a row, and never two people at once.

**Speaking.** The mouth goes with the letters: open on a, wide on e and i, round on o, u and w, lips together on m, b and p, teeth on the lip on f and v ([the shapes animators use](https://www.adobe.com/learn/adobe-character-animator/web/lip-sync-mouth-shapes)). About four and a half syllables a second, a short stop at a comma, a longer one at a full stop. A shape stays at least 0.06 s or nobody sees it. Old people speak more slowly ([PMC2933259](https://pmc.ncbi.nlm.nih.gov/articles/PMC2933259)), ours take 1.2 times as long.

**Feeling.** The eyes go first, the head a tenth of a second later, then the body. Fright: white over the iris, brows up in the middle. Flinching: eyes squeezed, brows down, teeth together. A real smile shuts the eyes from below. One side always does a little more than the other.

**In our game.** One painted face at rest, and its brows (5), eyes (8) and mouth (11) painted again, each changing by itself. So nothing on it is computed, every line is a brush stroke, and it costs three small jumps on one sheet.
