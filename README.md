# Visual dictionary

Open `index.html`. Find a picture that looks like what you have in mind, and copy it for your agent.

To ask for several at once, press + on each picture (on a phone, "Combine with other words" on the word's page), or choose a starter set. "Copy all" at the bottom copies one request for all of them. Where two disagree, the agent follows the one you picked first.

`refs/` has one image per word that any agent can read, and `refs/index.md` lists them all.

`cards/` has the small images the page shows. Keep it beside `index.html`.

It also works on a phone. Ending the address in a word, such as `#bloom`, opens that word.

## Putting it on GitHub Pages

Everything the page needs is already in this folder, built. Push it, then in the repository's Settings, under Pages, choose "Deploy from a branch", your branch and `/ (root)`. After changing words, run `npm run build` and push again.

## Adding and removing words

Open this folder with an agent and ask: "add chromatic aberration", "remove halftone", "add these five". The `dictionary-words` skill tells it how.

## Working on it

Needs Node 22 or later, and Chrome or Edge.

| Command | What it does |
| --- | --- |
| `npm install` | Once, before anything else |
| `npm run dev` | Live preview while you change things |
| `npm run build` | Rebuilds `index.html`, and the `refs/` and `cards/` images of changed words |
| `npm run check` | Builds, then checks every word, picture and control |

After a subtle change to the drawing code itself, run `npx tsx scripts/make-refs.ts --fresh` as well: a build keeps images that look almost the same.

- `src/words/` has one file per word, in a folder per category.
- `src/pictures/` draws them. `picture.ts` describes everything a word can ask for.
- `src/dictionary/` loads and searches them, writes what gets copied, and lists the starter sets in `recipes.ts`.
- `src/ui/` is the page, built with React and shadcn/ui.

`mockup/` is the original prototype. Nothing here uses it.
