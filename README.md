# Salvēte, Pompēiī

A pixel-art Latin adventure set in Pompeii in AD 79, with the plot of Apuleius's
*Golden Ass*. It is a fork of [Nǐ Hǎo, Shanghai](https://nihao-shanghai.nihao-shanghai.workers.dev/)
(code reuse agreed by its author) with the Mandarin replaced by Latin.

Design document: https://claude.ai/artifact/YT9CroETxy6uEYdbDeCizt

## Play

Double-click **`Play.command`** (macOS). It starts a local server and opens the
game in your browser. Opening `play/index.html` directly won't work, because
browsers don't run ES modules from `file://` pages. Or, from a terminal:

```sh
npm start            # http://localhost:4180/play/
```

No build step and no dependencies: plain ES modules on a 2D canvas.

## What exists (Build Stage 3: the vertical slice)

Stage I, from the harbour to "Asinus!": seven story quests, the bakery side
quest with a theft-and-chase branch, Lucius following you as a donkey, and
the robbers. About 240 Latin lemmas; every form is generated.

- **Learning loop** (from Nǐ Hǎo): words go Unknown → Discovered → Practiced →
  Mastered. Two hint-free task runs master a word. Changes: a node gives
  hint-free credit only if answered right on the first try, and asking for a
  word's English (second tap in the word popover) withholds credit for that
  word in that run. The first tap shows a Latin explanation and is free.
- **Latin** (`play/src/lexicon/latin.js`, `latinData.js`): paradigms for five
  declensions, four conjugations and the irregulars; a form index so any form
  in any line can be tapped and parsed; macrons can be hidden (M).
- **Bad ideas need good grammar**: some steps have an extra button with a
  correct-Latin bad idea (push past Milo, steal the loaves). They lead to
  outcomes such as a chase by the aedile's man.

## Recording voices

The voice studio from roma-victrix is copied into `play/studio/`.

1. `npm run voices:lines` writes the line catalogue (every conversation line,
   joke reaction, player answer and word: 428 for Stage I).
2. `npm start`, then open http://localhost:4180/play/studio/ . Pick **Vir** for
   your lines or **Fēmina** for your wife's; filter by role (Fulvia, Phōtis,
   Pamphilē and the woman at the fountain are the female roles).
3. **Sessionem exporta** saves a JSON file with every take.
4. `npm run voices:import -- path/to/salvete-voices-….json` writes
   `play/audio/voices/` and its manifest. The game plays a recording whenever
   one exists, and falls back to an Italian system voice or text otherwise.

Lines with your character's name are recorded with a pause where the name
goes (shown as “…”). Lines that say “my friend” have a male and a female
version (`.m` / `.f`). If you edit a line after recording it, the studio marks
the old take “script review needed” and the import skips it.

## Advanced mode (Prōvectus)

Chosen on the character screen and switchable any time in Settings. A task
node can carry an `adv` block that replaces its line, task and step in
advanced mode (`forMode` in `play/src/dialogue/tasks/index.js`); nodes without
one stay the same. So far only *Asinus!* (`tasks/asinus.js`) has advanced text.

Advanced steps can be typed (`type: 'write'`). `lexicon/latinCheck.js` checks
the answer by grammar instead of matching a stored string: each accepted
shape lists the words it needs and their forms, in any order, with macrons
optional. A wrong form gets an explanation (`note`), and a word the game
doesn't know counts as a typo, which costs no patience. The lint confirms that
every `model` answer passes its own check.

The morphology covers the subjunctive, the passive, the pluperfect and future
perfect, participles, gerundives, deponents (`dep: true`) and the irregular
verbs (`par: 'irr'`). A verb row needs `sup` (the supine stem, e.g. `duct`)
for its perfect passive and future participles; first and fourth
conjugations derive it if it's left out.

## Checks

```sh
npm test               # content lint (every Latin word must parse) + morphology and answer-checker tests
npm run playthrough    # plays Stage I in headless Chromium through the visible controls
npm run playthrough:steal   # the same, but steals the bread and gets caught
```

The playthrough needs Playwright; set `PLAYWRIGHT_MODULE_PATH` if it is not at
`/tmp/fieldnotes-browser/node_modules/playwright/index.js`. Screenshots go to
`tools/out/`.

## Layout

- `play/src/dialogue/tasks/` — conversation scripts (Latin, English, joke reactions)
- `play/src/world/maps/` — the six Pompeii maps
- `play/src/story/stageOne.js` — story beats across maps (sleep, transformation, robbers, chase)
- `play/src/assets/romanArt.js` — streets, walls, mosaics, mills, props
- `play/src/dialogue/romanBackdrops.js` — conversation backgrounds

Shanghai modules that are not used yet (metro, bikes, cats) are still in the
tree; they are dormant and will be removed or replaced (the cats become the
donkey system).
