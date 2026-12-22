# How this style is made, and how it gets onto characters

Collected December 21, 2026, about 6 PM, for the UNLIT team. Every link was opened and read or looked at. The ones in part 4 were nearly all checked again by somebody fresh. Guesses say they're guesses.

**The rule that never changes:** look, measure and learn. Nothing of theirs goes in our game, not a house, not a person, not a stroke. Don't take the model or the paint out of the viewer below. Practice copies stay private and out of git.

**ArtStation only opens in a real browser.** Page readers get turned away, so use the browser pane. If a brief says no internet, this is the exception.

## 1. The teapot house: two things our notes don't have yet

**A. Her real 3D house is online and you can turn it:** https://www.artstation.com/embed/18312275 (it's the viewer on her page, https://www.artstation.com/artwork/oO8LeB). It runs live in the browser, in WebGL, like our game.
- Press play. Drag to turn it, scroll to zoom in right up to a bolt.
- The button with three slanted lines at the top right cuts the picture into layers: normals, albedo, reflectivity, gloss, topology. Click one to see only that. **Albedo is only the paint, with no light on it.** Topology is the bare shape with its edges. The whole thing is 255,116 triangles.
- **With the light off it already looks almost finished.** The thin lines, the dark corners, the lighter strokes along the edges, the broken orange strips, the rust and the half drawn bricks are all paint. The light only adds warm and cool, the white shine and the real shadows. So if ours looks flat, fix the paint first.
- So compare in three steps, from a few angles: bare shape with bare shape, paint with paint, then everything lit. The front is enough, nobody has to build the back.

**B. She learned the lines from Borderlands, and she says so.** Her write-up: https://80.lv/articles/001agt-002mrs-004adk-embellishing-a-teapot-house-with-cel-shading. She studied how its pieces are built to learn where and when a line goes. Romain Lambert, who worked on Borderlands 3, wrote down how he does it: https://80.lv/articles/making-a-compact-gun-in-the-borderlands-style
- He inks by hand, before the materials, so he can draw freely.
- Not too many straight lines. Different thicknesses. **A different kind of line for each material**: metal isn't inked like plastic, and soft things aren't inked like hard ones.
- The black line goes in the paint and also in the shine.
- White lines and shadows, only in the paint, at about a quarter strength. The white lines make the ink stand out.
- The paint needs the same sharpness on every piece, or the ink looks different from piece to piece.

**Her steps in her order.** Simple shapes until it matches the painting, three lights on that gray model, a few good pieces to reuse, then the paint: one flat color per material, small differences in shine, a slightly lighter tone on the edges that she rubs out where it's too much, touches of the opposite color, painted shadow and light, and the thin black lines last. The thick outline is a flipped copy pushed out a little, in plain matte black. She took that thick one off the greenery because it got too busy, so plants only have lines in the paint. At the very end a bit more contrast and color.

## 2. The painter's people, in the same style

Jourdan Tuffan painted the picture her house came from, and he paints people too. (Her own page has eight pieces and no characters.)
- **A grandmother and a kid in front of the same house:** https://www.artstation.com/artwork/1vPre
- **An old warrior eating by a fire at night:** https://www.artstation.com/artwork/kNEVwd. That's almost exactly our light, one warm flame and violet night around it.
- Also https://www.artstation.com/artwork/NqLZxN (a rider on a big bird, great faces) and https://www.artstation.com/artwork/98eVKL (a woman washing a dragon, with the gray sketch under it).

Up close, at the fire:
- **The line changes color.** Red-brown near the fire, dark violet in the shadow.
- **The warm light lands in patches with a brush edge you can see**, only on the side of the fire. The other side gets a thin cool blue edge along the top of the hair, the beard and the horns.
- **The beard is one big white shape** with a few short curved strokes. It isn't made of hairs.
- Nose, ears and cheeks glow redder than the rest of the face.
- **One clear action.** Head thrown back, mouth wide open, a big fist around the bone. Nobody stands straight.
- The trees behind are pale with almost no line, so he stands out at once.

The grandmother is one egg shape in about three tones with four or five thin fold lines, tiny feet, a bun bigger than her face, closed happy eyes made of two curves, one hand on the stick and one on her back. You see the kid from behind and still know what she's thinking, because she's scratching her head over a map.

## 3. Mo's pictures of Ultimate Spider-Man

They're in `mos-pictures/` in this folder. Mo: "You see how the characters look? It looks so much better."

Somebody fresh measured them next to the teapot house and our own people (cut out half by hand, so a few points either way):
- **Big solid black shapes, not only lines.** About 40 to 50% of Venom is near black, and 21 to 24% of Rhino and the running Spider-Man. The hanging Spider-Man only has 8%, and he's the weakest one. The teapot house has 17 to 18%. **Our modelled people have 1 to 4%, and that's the biggest gap.**
- **The black follows the form.** On Rhino and Spider-Man it fills the side turned away from the light: under the arm, the far side of the leg, behind the knee, in the palm. More than half of it runs into the outline, so shadow and outline turn into one shape. The lit side keeps a thin line.
- **The outline is thin,** about 0.3 to 0.6% of the body's height, and the lines inside are half of that. Ours already are too. So the line isn't what's missing, the black is.
- **Next to the black there's always a darker, richer version of the same color,** never gray.
- **One small bright spot owns the face.** Pure white is only 1 to 2% of the body, nearly all of it in the eyes.
- **Open, tilted poses with air between arms and body.** Stretch a string around Venom and he fills 50 to 60% of it. Ours fill 68 to 92%.
- **The street behind them is quiet.** Thinner lines, no big black shape right behind a figure, and a soft shadow under the feet.

What to try on ours (that's judgment, not a fact):
- Three to five clear black shapes on each person, about 12 to 18% of the body, up to 25% on our two players. Under the hat and the chin, in the armpit, under the belly or the hem, between the legs, the far side of the far leg. The front of the face, the eyes and the hands stay clear.
- Three flat steps by which way a surface faces the lantern: lit paint, a darker and richer version of it, then black. Right where it turns, a thin band of burnt orange or red-brown, like the orange chips on the house's teal wood.
- **At night, a thin cool blue edge on the dark side,** or a paler wall behind it. In the rain picture body and sky are almost the same, and only the line, the white eyes and the red tongue pull him out. Far from the lantern go to dark blue, not to black.
- Paint the blacks under hats, chins and hems on for good, and let only the big side shadow follow the lantern, in small steps that hold, so nothing flickers.
- Bigger hands, one bent knee, one hand away from the body.

What to leave out: half black bodies (they'd vanish at night and look like they're from another game), muscle blocks, claws, the shiny latex look, tiny scratches and web lines, and a gray street.

What the makers said: https://www.cbr.com/ultimate-gaming-bendis-busse-on-the-ultimate-spider-man-video-game/. They dropped normal cel shading because it felt like a Saturday morning cartoon, and called their own way 3-D Comic Inking. They wanted lines of different lengths on the outside, and **the ink inside the body was really important to them too. That's where the name comes from.** One of their concept artists also names the stylized body shapes as part of the look, not only the shader: https://ianhosfeld.com/ultimate-spider-man. We didn't find the technical side written down anywhere, so how they did it is a guess. If you run into the game's code rebuilt by fans, leave it alone. None of that goes in ours.

## 4. What other artists do on characters

1. **Two kinds of line, always.** The outside one is a pushed-out copy with a width stored at every point: thick on big masses, thin on hair and small parts, zero at the bottom of a fold and wherever a line isn't wanted. Give that copy its own smooth normals or it tears open at hard corners. Arc System Works: https://www.docswell.com/s/ASW_Academy/5LVY67-GG-Toonline-Eng. Working WebGL math under the MIT license, one width for everything: https://github.com/mrdoob/three.js/blob/dev/examples/jsm/effects/OutlineEffect.js
2. **Inside lines are drawn, not computed.** This artist let the computer do it first, was never happy, and drew most of them by hand with the computer's lines only as a guide: https://80.lv/articles/breakdown-toon-style-character-with-inking-in-zbrush-substance-3d
3. **Black shape first.** Fill everybody with black at street size. If you can't say who it is, change the body, the hat, the shoes or the thing they hold, not the paint. Folds repeat the outer shape. Dark feet, light chest, and the most contrast at chest height, where they hold something. Valve: https://www.cs.princeton.edu/courses/archive/fall07/cos597B/papers/mitchell-team-fortress.pdf and https://cdn.steamstatic.com/apps/valve/2008/GDC2008_StylizationWithAPurpose_TF2.pdf
4. **Light from a painted strip:** a cool shadow, a thin reddish band where it turns, then the warm side. Same Valve paper.
5. **Get it working in gray before any color:** https://www.creativebloq.com/how-to/create-stylish-hand-painted-character-art-in-3d
6. **Paint only the shadows that are always there** (under the brow, eyelids, nostrils, corners of the mouth, deep folds) and let the live light do the big sides: https://80.lv/articles/how-to-enhance-hand-painting-with-blender-shaders-for-stylized-character-art. Paint made for one pose has to be done again in another: https://80.lv/articles/sculpting-texturing-a-fierce-character-in-3d/
7. **When it looks wrong, it's usually the painting and not the settings.** This artist needed 78 test pictures to find that out: https://80.lv/articles/how-to-make-3d-model-of-avatar-s-zuko-look-like-painting
8. **Flat color, broad strokes, sharpen them so they read from far away, tinted corners and not gray ones, a few black and bright strokes last:** https://80.lv/articles/modeling-texturing-a-comic-style-character
9. **Moving.** Body parts don't start and stop together, strong poses are held a moment longer, and the player gets control back before the move is over: https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games. A pose close to losing its balance is more exciting than a straight one: https://www.cs.ucdavis.edu/~neff/papers/stancePrePrint.pdf. Hair and cloth can swing on a short row of springs. That one was made for flat drawings, so using it here is our own idea: https://pixl.cs.princeton.edu/pubs/Willett_2017_SMF/paper.pdf

## 5. Our own people, seen by somebody who had never seen them

They looked at both new ways next to the teapot house, at about 5:55 PM. The pictures named here are in `~/Developer/unlit-try/`.

**Why the ones drawn like animation look like cutouts:** every arm is its own flat piece on top of the body, stripes meet in hard cuts at the shoulder, the shadow is a second flat shape that ignores the body, and the body never turns while the arms swing around it.

**What the modelled ones already have:** real weight, light that runs across belly, sleeve and skirt as one body, hands that really hold things, and people who stay themselves when they turn.

**What still keeps them from looking painted by a real artist, biggest first:**
1. In the real street at 5:51 PM the heads were on backwards (`people-c/.cache/w1/hero.png` and `street.png`). Check that, and judge them in the street from now on, not on the lilac sheet.
2. There's no paint on them. An apron is one flat cream with one flat shadow. The house has long strokes that follow the shape, four or five tones of one color and light, worn edges.
3. There's almost no solid black on them (see part 3). The person who looked also felt the outside line was too thin next to the house, but measured it's about the same as Spider-Man's, so try the black shapes first.
4. The faces are the weakest part, and that's where everybody looks first. Four of the six have nearly the same nose, eyes and smile.
5. They're correct but not funny yet. Heads, hands and feet could be bigger, and nobody should stand straight. The 5:56 PM sheet (`people-c/.cache/r1/A.png`) already acts a lot more.
6. There's no warm side and cool side yet, no dark spot where the feet touch the ground, and no dark under the hat, the chin and the cuffs.
7. **Our own player is still the old doll**, with the pole across the face.
8. At street size the plaid, the quilting and the straps turn into noise. Go for three big colors, a lighter face, and the thing they hold away from the body.

**Worth taking over from the animation ones, as ideas:** the funny faces and big clear eyes, the inspector's long pointed nose, the huge ginger moustache, the open hands and the pointing finger, the cat on the cap, the spoon in the tall bun.

## 6. What nobody has proven

- We didn't find anybody who wrote down how to do this in a browser game with people made by code. So try it on one person first, at street size and up close, moving, lit and dark.
- Valve uses bright edges and cool shadows, no dark lines and no black. We'd mix that with ink. No page shows that mix.
- Line widths in pixels, how many springs and how many poses a second are for us to try out.
