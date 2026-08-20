# The de-personalization pass — 2026-08-20 (owner-directed)

**What this is.** On 2026-08-20 the owner directed a re-grounding of six studio features
that had drifted toward one person's workflow. This file is the pass's permanent resume
point: its governing principles, the settled decisions per area, and the live build status,
so **no session re-argues what is already decided.** The RESEARCH behind each decision lives
in [`../research/`](../research/INDEX.md); the WORKING principles also live in Claude's memory
(loaded every session). This file is not build authority on its own — each item lands as its
own ADR + commit — but it is what a fresh session reads to continue the pass.

## Governing principles (the pushbacks, made permanent)

These are why the six items are being redone. Repeated here so they are not re-explained.

1. **De-personalization.** The studio is for a BROAD audience of creators; the owner is ONE
   user, not the spec. Judge every feature by "what's the standard / what do creators broadly
   need," not one workflow.
2. **Standards + the studio's goal are the final arbiter — even over the owner's own
   suggestions.** The owner said plainly their requests are inputs to weigh, not commands:
   recommend what's genuinely best even when it contradicts what they asked for.
3. **Visuals are static template FRAMES.** The studio only ever SHOWS how something will
   appear in the real world — a static mock/frame that follows the STANDARD look so it feels
   real (like the thumbnail/title previews), with slots ("picture of X here"). Never a
   finished or dynamic visual, never invented, never a file. Consistent studio-wide identity;
   refines ADR 0025.
4. **The studio's place in the journey is PRE-PRODUCTION.** It is the bridge from writing to
   production and ends at Hand off, before the shoot. Features that need the finished/shot
   video are out of its place (this is why the recorded transcript is cut). Caption/subtitle
   deliverables derive from the SCRIPT, which is the best "what will be said" the studio has.
5. **Verify where the studio stands and what serves the goal BEFORE designing.** Don't guess,
   improvise, or polish a request into something fancier — so we don't build the wrong thing
   and redo it.
6. **Fix at the ROOT, hardcode nothing, full solutions not patches.** Research the corpus
   first; write new findings back.

Memory files carrying these: `owner-de-personalization-trap`,
`studio-visuals-are-static-template-frames`, `studio-is-pre-production-bridge`,
`owner-research-first-design`, `studio-no-ai-no-judgment-near-term`.

## The six areas — decision and status

Full audit findings are in the corpus entries named below.

1. **Timing pace-consistency** — audit: `research/timing-runtime-and-position.md`. "WPM is
   hardcoded" was MOSTLY REFUTED (the pace ladder is real, settable, dynamic); the genuine
   residue was two surfaces still on the bare Format clock. **DONE — commit `b324939`, ADR
   0042 addendum.**
2. **Colour picker → swatch grid** — audit: `research/toolbars-and-formatting-controls.md`
   (3rd pass). The toolbar stays MINIMAL (genre-correct — Final Draft's is B/I/U/Strike +
   element selector, not a word-processor ribbon); the reinvented part is the vertical
   text-list colour picker, which becomes a standard **swatch grid of labelled chips** (chip +
   name, per ADR 0004), with the toolbar button previewing the active colour, and strikethrough
   added as a normal mark. **IN PROGRESS (subagent).**
3. **Estimated position along the script** — audit: `research/timing-runtime-and-position.md`.
   A per-element "~4:10" is a real standard (broadcast rundown front-time) and the studio
   ALREADY derives it for YouTube chapters (`derivedChapters`) — lift that one derivation into
   a core function and surface a position on each marked short (labelled "~", error accrues
   down the list; only for things on the section spine). **PENDING.**
4. **Shot list → anchored passages** — audit: `research/shot-lists-av-scripts-and-paper-edits.md`.
   The trade grain is one row per beat/moment, never per outline section. A shot row becomes a
   writer-MARKED passage on the existing anchor substrate (the one on-screen text / quote cards
   use), zero-to-many per section. Row CONTENT stays hand-typed (deriving footage from prose
   would be inventing facts). "Untied to any section" overshoots — everything anchors to a
   section. **PENDING.**
5. **Quote card / on-screen text — REFRAMED.** See the detailed reframe below. **PENDING.**
6. **Captions + translation (transcript CUT) — REFRAMED.** See the detailed reframe below.
   **PENDING.**

Roadmap-later (needs the owner to adopt): project-type expansion
(`research/creator-content-types-and-project-axes.md` — the type is NOT owner-idiosyncrasy,
just narrow: one type, one platform); replacing the fiction-ported runtime multipliers.

## Reframe detail — Quote cards / on-screen text (area 5)

Settled with the owner 2026-08-20, correcting ADR 0025 / ADR 0032.

- A **quote card is a citation of an OUTSIDE voice** — a person or entity you are quoting —
  shown on screen at a moment in the script. On-screen text / lower thirds are the sibling:
  name + role of the person on screen. Both are on-screen content pinned to a script moment.
- **Its words are its OWN** — the quoted text, typed or pulled from a linked source Material.
  They are NOT the script's spoken words (the creator introduces/paraphrases the citation; they
  do not read the card verbatim). The current model is BACKWARDS: it forces the card's text to
  equal the marked script line (`anchor.quote` = script text).
- **The 3-state "Card shows: the script's words / the source's exact words / your own words"
  chooser is CUT.** The script quoting itself is nonsense; "your own words" is redundant (the
  script already is the writer's words). Attribution fields (who is quoted + source) only make
  sense once the framing is "a citation of an outside voice" — pick clearer labels than
  "Speaker".
- **The link to the script is POSITION**: you HIGHLIGHT the passage in the script where the
  citation is introduced (like marking a short); the anchor marks WHERE it appears, not to copy
  text. Reuse the existing anchor machinery.
- **A static template frame** previews the card (per principle 3), with a slot for the quoted
  person's picture — an idea, not an image, following the standard quote-graphic look so it
  feels real.

## Reframe detail — Captions + translation; the transcript is CUT (area 6)

Settled with the owner 2026-08-20, superseding ADR 0036 §3.

- **The "transcript" feature is cut** — the `recorded` (what-was-actually-said, pasted
  post-shoot) and single `translated` fields, and the node. "What was actually said" is a
  post-production artifact and cannot be filled where the studio sits (principle 4). Do it as a
  proper ADR-superseding cut, not a silent deletion.
- **The deliverable is CAPTIONS / SUBTITLES**, which the studio already derives from the script
  (`captions.ts`, untimed, no fabricated timecodes — that honest refusal stays).
- **The real addition is TRANSLATION / localization** (the Charter names it): the writer can add
  **any number** of translations of the script, each aligned to the original by SECTION and
  paragraph (reusing the peg everything else hangs on). Captions/subtitles then derive for every
  language for free.
- **No machine translation** — the writer or their translator writes each one; the studio holds
  and aligns it and turns each into captions. Auto-translate is AI, which the studio does not do
  yet.
