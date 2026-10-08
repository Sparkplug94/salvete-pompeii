# Next up

Work queued by the orchestrator. Read CLAUDE.md first. Pick a task up on its
own branch off `origin/master`. It merges only after `npm test`,
`npm run story-check` (0 FAIL) and a reviewer read of the transcript `.md`.

## 1. Stage I: set up the wineskins before the trial (approved 2026-10-06) · DONE

**Done (branch `wineskins`):** on 24 March Photis's hair errand (task `capillus`: tōnsor, capillus caprīnus, Tacē!), that night you walk drunk Lucius home and he stabs three dark shapes at Milo's door (card, follower, fade), and after the trial Photis owns up in one line ("Errāvī! Capillī caprīnī…").

Playtest feedback: Photis explaining the goat-hair mix-up *after* the trial
makes no sense to anyone who doesn't know the Golden Ass. The fix is
dramatic irony, so the player lives the setup (design doc §II, Stage I,
Draft 2.4; Apuleius, *Met.* 2.32–3.18):

1. **The hair errand** (new beat, before the Hilaria, after `metPhotis`).
   Photis pulls you aside. Pamphile wants a lock of a young man's hair for a
   love spell. At the barber's (*tōnsor*) she tries to sneak some and gets
   chased out. On the way back she snips goat hair from a wineskin maker's
   drying goatskins (*uter*, *capillus caprīnus*) and swears you to secrecy
   (*Tacē!*). Short, funny, Stage I Latin. New words: *capillus*, *tōnsor*,
   *uter*, *caper/caprīnus* (one definition per lemma, lint-checked).
2. **The night walk** (new beat: the night before the Hilaria; it can replace
   or precede the "twenty days later" card). You walk very drunk Lucius home
   from a dinner. At Milo's door, three big dark shapes are banging to get in.
   Lucius draws his sword and stabs all three, and they collapse. Then a
   fade. In the dark the player can't tell what they are. Mostly narration
   plus a short scripted walk. Use a transition for anything that appears or
   vanishes.
3. **The trial payoff** (existing). Keep "you lift the sheet: wineskins".
   Shrink Photis's after-trial confession to a short line that points back
   at the errand ("Errāvī! Capillī caprīnī…"), since the player already knows.

Update `tests/script/stage1.mjs` (new beats, `after` order: errand → night →
trial, the facts learned, the transitions) and re-render
`docs/script/stage1.md`. Update `tools/playthrough.mjs` for the new beats.
Done when story-check shows 0 FAIL on normal, --steal and --push.

## 2. Stage II, complete (8 October 2026) · DONE

The main line (merged 7 October) plus all of the stage's optional content:
the story polish, Psyche's first two tasks, the town side quests, the Stage II
half of Mārcus philosophus, and the side lines (games notice and Aemilius
Celer, Celadus, Photis's savings, Publius's sparrow and dinner, the hat boy,
the baker's wife). Details in `docs/stage2-script.md` ("The optional content,
built"). `npm run story-check` now runs seven playthroughs (normal, steal,
push, rich, psyche, side, marcus); all pass with 0 FAIL.

Playtest notes wanted: everything in the side lines is new and unplaytested.

## Later

- The **Mārcus philosophus** side line (design doc §III), Stages II–III.
  Stage II half merged (Epistula Caesaris, Ubi est Diodōrus?, Magister
  ēbrius, and the unnamed merchants planted). Left for later: the bath
  attendant as a third stop on the tavern trail (the baths now exist;
  `story/marcus.js`), Hedone's own Gradus I price-list quest, dice at
  Salvius's, and the Stage III half (Medus et Lȳdia, Cursus celerrimus,
  Disputātiō).
- **Publius's Stage I errand** (*Vīvāmus, mea Lesbia*, counting the kisses):
  not built, so players meet him first in Stage II.
- Psyche's tasks 3–4, Hedone's Falernian barge and Scaurus's mackerel
  contracts: they need Stage III's travel and boats.
- The vulgarity settings (default / Vulgāria / Schola, design doc §XIII).
  Not built.
- Plot questions left as coded until the user playtests them: stealing both
  loaves vs one; Lucius already having the box vs Photis bringing it; the
  robbers at Avus's stable vs Milo's house.
