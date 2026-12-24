---
name: dictionary-words
description: Add, remove or change words in this visual dictionary. Use when the user says things like "add chromatic aberration", "remove halftone", "add these five", "the picture for bloom is unclear", or describes a look that is missing.
---

# Dictionary words

The dictionary works backwards. Its owner is a software engineer, not an artist. They scan the pictures, recognize the look they have in their head, and only then learn its name and hand it to an agent. So **the picture is the entry and the word is its label.** If the picture could be mistaken for another word's picture, the entry has failed, however good its text is.

Each word is one file: `src/words/<category>/<id>.ts`. Adding or deleting that file is the whole change. Never edit the interface to add a word.

## Before you start

Run `npm install` once if `node_modules` is missing. Drawing the images needs Chrome or Edge, or `CHROME_PATH` pointing at another Chromium browser.

## Add a word

1. **Check it is not already there** under another name: search `refs/index.md` for the term and for its synonyms. If it is, add the new name to that word's `searches` instead and tell the user.
2. **Use the standard term.** Pick the name an agent working in any tool would understand. Put other common names in `searches`. If the user described a look rather than naming it, say which term you chose and why.
3. **Pick a category** from `src/words/categories.ts`. Only add a category when nothing fits, and tell the user you did.
4. **Read two existing words** before writing: the closest look-alike, and one with the same kind of picture. Good models: `lighting/hard-shadows.ts` (settings only), `lighting/bloom.ts` (an effect), `camera/isometric.ts` (a viewpoint), `art-styles/voxel.ts` (extra objects), `movement/overshoot.ts` (motion), `materials/roughness.ts` (a material), `lighting/spot-light.ts` (a painted 3D scene), `water-and-nature/foam.ts` (a painted flat scene), `characters/ragdoll.ts` (physics), `hit-reactions/launch.ts` (two fighters).
5. **Write the file**, following the two sections below. The types in `src/dictionary/word.ts` and `src/pictures/picture.ts` document every field.
6. **Link it both ways.** Add the word to `confusedWith` of its look-alikes, and them to its own.
7. **Build and check:** `npm run build`, then `npx vitest run -t "<id>"`.
8. **Look at `refs/<id>.png` and `cards/<id>.webp` yourself.** The second is the card in the gallery. This step is not optional; the checks cannot tell whether a picture is clear. See "Judge the picture".
9. When every word is done, run `npm run check` once.

### The text

- `summary`: what you see, in six words or fewer. "Bright edge from behind", not "A lighting technique".
- `meaning`: one to three plain sentences for someone who has never heard the term. No jargon, or explain it in the same breath.
- `ask`: the sentence an agent receives. Name the technique, say what to do, and say what not to do. Give numbers where they matter ("about 100 ms", "15 to 20 degrees"). **Never name a tool** such as Blender or Unreal: the term is enough.
- `right` and `wrong`: things you can see, not things you do. When a mistake is really another word, say so: "A halo around it (that is bloom)".
- `searches`: how someone would describe it badly. Feelings ("floaty", "crunchy"), complaints ("weightless"), famous examples ("lightsaber", "minecraft"), other names.

### The picture

`with` and `without` must differ in **one thing only**: the thing the word names. Pick the kind of picture that shows it most directly.

**What happens to a whole scene**: `kind: 'scene'`, the fighter's 3D world. Try these in order, and stop at the first that works:

1. Settings in `look`: light, sky, fog, outline, surface.
2. A `camera`, when the word is about viewpoint. Use the same one for both versions unless the word *is* the camera.
3. An `effect`: a GLSL function over the finished frame. `src/pictures/effects.ts` lists what it can call.
4. `props`: extra objects.

Use `setting` for anything both versions need, such as night for a glow. Use `opposite` when plain is not the right "without". If the look also brings its own colors or resolution, give both versions those, so only the named thing differs (see `art-styles/dithering.ts`). Use `cardSky` if the card looks too much like its neighbors; comparisons ignore it.

**Materials, water, weather, special light, composition**: `kind: 'painted'`, a GLSL function that paints the picture from the position, the time and `on`. `src/pictures/painting.ts` lists the helpers for shapes, shadows and surfaces.

- For a surface on an object, use `onStudioFloor` from `material-ball.ts` and write only the material. For a bumpy surface that fills the picture, such as bricks or chainmail, use `closeUp` from `close-up.ts`. For light bouncing indoors, use `inRoom` from `room.ts`. `shapes.ts` has a pawn and a statue. For hills and mountains, give `overTerrain` from `terrain.ts` a height and a color.
- Choose a subject people know the thing from: a candle for light inside wax, a swimming pool for caustics. Give it colors and framing no neighbor uses.
- Keep it light: at most about 100 march steps, and 50 samples per pixel only where nothing less works.
- When the word names a flaw, such as tiling or foot sliding, `with` shows the flaw, and `ask` says how to fix it and that the "with" picture shows the problem.

**How it moves**: `kind: 'motion'`, a 2D drawing made with the pen. Show the idea and nothing else, usually with the yellow block. Give it a `background` no neighbor uses.

- Draw from `time` alone. Never keep anything between calls: pictures are paused, slowed and drawn at single moments.
- It must read when paused. Leave faint traces of where things were or will be, with `alpha`, when `on` is true.
- When speed is the point, include a rest, so the picture shows both fast and still (see `effects/motion-blur.ts`).
- Anyone who fights, dodges or holds a sword comes from `fight.ts`: named stances, blending between them, and bursts for the moment of contact. Other people come from `figure.ts`, and anyone seen from above from `top-down.ts`. `gunner.ts` is that same person holding a gun. `sketch.ts` has maps, platforms, chests, coins, items, houses, trees and text. Falling, draping and pouring come from `simulation.ts`, which works everything out once so any moment can still be drawn. If you can write the movement as a formula instead, do.
- `still` is the one most telling moment. `frames` are the five that tell the story: before, the key moments, after. Put them close together around the thing that matters.

**What the browser cannot show honestly**, such as a realistic face or a crowd: say so, and ask the user before adding a rough version.

### Judge the picture

Open `refs/<id>.png` and answer each question honestly:

- With the text covered, could someone tell what the word means from "without" and "with"?
- Is the difference obvious at the size of a card, not just when you know where to look?
- Is anything different besides the one thing? Colors, framing and pose must match.
- Next to its look-alikes' images, is it clearly not them?
- For motion: do the five frames tell the story without the animation?
- Does anything flash more than three times a second? That can trigger seizures. Slow it down.

If any answer is no, change the picture and look again. Exaggerate: a textbook example beats a tasteful one.

## Remove a word

1. Delete `src/words/<category>/<id>.ts`.
2. Remove its id from every `confusedWith` (search `src/words` for `'<id>'`), and drop mentions of it in `wrong`. If that leaves a word with no look-alike, give it another real one. If a starter set in `src/dictionary/recipes.ts` uses it, replace it there.
3. Run `npm run check`. The build deletes the unused images from `refs/` and `cards/`; if it says it could not, tell the user which files to delete.

## Change a word

Edit its file, then follow "Build and check" and "Judge the picture". To rename one, rename the file to match the new name and update every `confusedWith` and every starter set in `src/dictionary/recipes.ts` that used the old id.

## When you are done

Tell the user, in plain language: which words were added, removed or changed, anything you chose for them (a term, a category), and any picture you are not sure is clear. They only need to refresh the page.

This skill exists twice, in `.agents/skills` and `.claude/skills`. Change both the same way; a check compares them.
