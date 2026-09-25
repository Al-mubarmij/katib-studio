# ADR 0246 — Every unit is proved on screen, by its builder, against the writer's job

- **Status:** Accepted (2026-09-26). Revises ADR 0222 §9, whose "no browser, no dev server" for an implementing brief is rewritten there to point here, and ADR 0126, whose suite now also runs with each unit's build.
- **Date:** 2026-09-26
- **Numbering:** 0246, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Authority:** the owner, 2026-09-26: "look for the roots don't fucking patch".
- **Builds on:** ADR 0126 (the real-browser suite), ADR 0237 (every surface copies a record), ADR 0222 §5 (ground a phase once), HANDOFF constraint 8 (what each verification surface is blind to).

## Context

Three builds came back on 2026-09-26 with every check in the gate green: the materials rebuild (MB-1, ADR 0244), sections (SX-1, ADR 0242) and an Arabic project (AR-1, ADR 0243). On the main session's walk in the Browser pane, each failed the writer's job:

- **Materials.** At 1315×837 with both docks open, the source a writer reads beside the script got about three lines, in a strip under the script. The record's own sources say a reading pane at a narrow width becomes a sheet or a full page (`patterns/the-reading-pane-beside-the-editor.md`, States). Its design table marked the old strip "Kept", and the builder followed the table.
- **An Arabic project.** Two of the four seeded section titles and every placeholder stayed English, because no record held their Arabic. The Arabic titles sat on a left-to-right heading line, because the heading's direction was the sections unit's work. The language menu printed "Arabic (Moroccan (Maghrebi))", in the status bar's monospace face.

The owner, watching: "the material is much much worse than before you need to justify this"; "it's fucking unreadable what are you talking about! do you even know what the purpose of it is!!"; "you are patching, why are these issues fucking there to begin with, we spent hours and millions of tokens for what!!!!!!!!!! why are they keep fucking up, look for the roots don't fucking patch for godsake".

The roots:

1. **Builders never saw the screen.** ADR 0222 §9 kept every implementing agent out of any browser, so a builder's proof was jsdom. jsdom has no layout, no fonts and no text direction, and HANDOFF constraint 8 already lists what it cannot see. Every fault above is on that list. The first eyes on a build were the main session's, at the end.
2. **One job was split across two builders.** The page an Arabic writer sees was two units, and each was broken on its own.
3. **Records carried old faults forward.** A design table's "Kept" row overrode its own sources, and a word no record held was found by the builder, mid-build, instead of before the brief.
4. **Acceptance was a list of points,** each with a unit test, and never the writer's job on screen.

## Decision

1. **A unit's acceptance is the writer's job, on screen.** Before any code, the brief names the job from its journey record (`reference/patterns/journeys/`) in one sentence of purpose. The job is written as real-browser checks in `apps/studio/e2e/<unit>.spec.ts`:
   - **The steps.** Each step is one a writer takes, with browser-shaped input.
   - **The sizes.** Each check runs at 1280×720, at 1315×837 with both docks open, and at 1440×900.
   - **The languages.** Each check runs in English, and in Arabic wherever the job has text.
   - **The measures.** Each check measures what the screen shows:
     - the size and place of each surface (for a surface that is read, the lines of text in view);
     - the direction of each line;
     - the words on screen, against the record's words and the font the record's surface uses;
     - that nothing overlaps and nothing leaves the window.
2. **The builder runs those checks, and the unit is not done until they pass.** They run headless in Chromium, Firefox and WebKit, through the suite's own built preview on a port of the builder's own (`E2E_PORT`). A builder never drives the Browser pane and never starts the dev server.
3. **One job, one builder.** A writer's job is never split between two builders. When two units meet on one screen, the second is built on the first once it has landed, and its checks cover the whole screen.
4. **Records are checked before a brief is pinned.**
   - Every "Kept" row in the pattern records a brief hands over is checked against that record's sources; a row its sources contradict is rewritten first.
   - Every word the job puts on screen is checked against a record. A missing word is found from sources, or ruled by the owner, before the build starts.
5. **The unit's checks join its landing gate.** After `build` and `run size`, `npx playwright test e2e/<unit>.spec.ts` runs from `apps/studio` in the three engines, and its exit code is read. The whole suite stays per phase (ADR 0126).
6. **The main session still walks the job** in the Browser pane before landing, in both languages, and shows the owner. The walk is the owner's view of the work; it no longer finds faults a builder could have measured.

## The three builds in flight

- **MB-1** goes back with its job as checks: a source read beside the script at full height, words from it put into the script, and the link followed back to them.
- **SX-1** lands first, once its jobs (working with sections, splitting and joining) pass as checks in both languages.
- **AR-1** is then built on SX-1 and owns the Arabic writer's whole page. The Arabic words no record holds are found from Arabic sources before it resumes, and go to the owner's native check with the rest (A12).

## Stated limits

- A build takes longer. The suite ran 81 tests in three engines in 3.5 minutes on 2026-09-26, and a unit's own checks are a fraction of that.
- The checks measure layout and words, not pixels, so the look is still judged on the walk.
- CLAUDE.md's line "No browser, no dev server, no commit inside an agent (ADR 0222 §9)" is the owner's to edit; it is added to A26.

## Consequences

The builder sees what the writer will see, at the sizes writers use, before anyone else does. A fault that can be measured is caught by the person who made it, and a job reaches the owner whole.
