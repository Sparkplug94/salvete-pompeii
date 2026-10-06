# Salvēte, Pompēiī

A pixel-art Latin adventure in Pompeii, March–October AD 79, built on the
engine of *Nǐ Hǎo, Shanghai*. Its plot follows Apuleius's *Golden Ass*.

## The design document is the source of truth

**Read it before designing or changing any story, quest, setting or content.**

- Live: https://claude.ai/artifact/YT9CroETxy6uEYdbDeCizt (the user's artifact; this one is canonical)
- Local copy: `docs/design.html` (the page as published) and `docs/design.txt`
  (plain-text extract, easier to grep and read)
- Re-pull when the live doc changes: Artifact tool `action: "read"` on the link
  above, copy the saved HTML to `docs/design.html`, then
  `textutil -convert txt -stdout docs/design.html > docs/design.txt`.

It covers the cast, the four stages and every planned quest, side lines,
the learning loop, Latin systems, the world, collections (graffiti), the last
day, engine changes, voice, art, **content rules (section XIII)**, the build
plan and open questions. When the code and the doc disagree, ask the user
which one is right. Don't silently pick one.

Settings named in the doc that aren't built yet include case colours and the
vulgarity levels. The doc defines those levels in "How vulgar": the default
is a bit vulgar; **Vulgāria** adds the sexually explicit graffiti and the
magpie's full vocabulary; **Schola** removes the crude jokes too.

`docs/stage2-script.md` is the working script for Stage II. It records
the user's decisions on its open questions.

## Layout

- `play/`: the game (vanilla ES modules, no build step). `play/src/`:
  `dialogue/tasks/*.js` (one encounter per file, registered in `tasks/index.js`),
  `world/maps/*.js` (maps, NPCs, scripts; set dressing in `world/maps/dressing/`),
  `story/` (stage scripts, day cards), `lexicon/` (Latin words and parser),
  `core/gameState.js` (flags, quests, settings), `assets/` (art made in code).
- `play/studio/`: the voice-recording studio.
- `tools/`: `serve.mjs` (dev server), `lint.mjs`, `playthrough.mjs` (browser
  playthrough), voice tools. `tests/`: grammar and typed-answer checks.

## Commands

```sh
npm start                    # http://localhost:4180/play/  (or double-click Play.command)
npm test                     # lint + morph + check: must stay green
node tools/serve.mjs 4196 &  # then:
node tools/playthrough.mjs http://localhost:4196/play/            # full Stage I run
node tools/playthrough.mjs http://localhost:4196/play/ --steal    # the stealing branch
```

Playwright lives outside the repo, in `/tmp/fieldnotes-browser`; the script
imports it from there by default.

**Playthroughs must be silent.** The game speaks through `speechSynthesis`,
which macOS plays via its system voice service, and Chromium's `--mute-audio`
doesn't stop it. `tools/playthrough.mjs` hides all voices with
`page.addInitScript`. Keep that in place. Run one playthrough at a time, and
kill your server afterwards. For screenshots, use Playwright rather than
`Google Chrome --headless`. If you must use system Chrome, pass `--mute-audio`
and a timeout.

## Latin content rules

- Words: `lexicon/latinData.js` builds `WORDS` from
  `[...ROWS, ...DRESSING_ROWS, ...STAGE2_ROWS]` (`dressingWords.js`,
  `latinDataStage2.js`). One definition per lemma id. Add new words to the file
  that owns them, and check new forms don't make existing Latin ambiguous
  (lint and `tests/check.test.mjs` catch most of it).
- Advanced mode (Prōvectus, `settings.advanced`): a task node may carry an
  `adv` block that replaces its line, task and step (`forMode` in
  `tasks/index.js`). Lint checks both versions.
- A conversation with a different person is its own encounter with that NPC's
  `npc` and `npcName`. If a second character holds a real exchange (asking,
  answering, selling), that's their own encounter. One-line bystander reactions
  inside an encounter are fine ("Asinus: Ō!", the crowd laughing).
- Story flags gate NPCs (`when`), quests (`core/gameState.js`) and story days
  (`story/stageOne.js` DAYS). A quest step must never tell the player about an
  event that hasn't happened yet.

## Git workflow (several agents work in parallel)

- `master` is the integration branch, and the user playtests from it. `next`
  is retired.
- Each agent works in its own worktree under `.claude/worktrees/<name>`,
  branched from `origin/master`, and pushes only to its own branch. Never edit
  the main checkout, and never push to `master`.
- One orchestrator session does the merging. Before a branch is merged, it is
  rebased onto `origin/master` and must pass `npm test` and the playthrough.
  It then goes straight to `master`.
- Commit messages end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
