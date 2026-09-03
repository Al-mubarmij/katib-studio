# ADR 0161 — Capability follows the document, not the project it sits in

**Status:** accepted, 2026-09-04. Sharpens ADR 0002 (formats and packs are DATA) and
ADR 0037 §2 (Packaging and Deliverables are per-document); completes the gating phase
ADR 0149 phase 2b opened and left with three pieces outstanding. Reads ADR 0081's
`isSpokenSurface` and does not change it.

**Number.** 0155 to 0160 are claimed by branches that have not merged; this one takes
0161, checked against every remote branch rather than against `main` — the collision
`0158`'s own renumbering note records.

## The report

> *"in the YouTube video project, the newsletter and thread are treated like the script as
> they have the full feature scope; is that really how it should work? This was not
> checked; it's a big leakage."*

It was not checked, and it is a big leakage. The census is
[`reference/format-scope-audit-2026-09-04.md`](../reference/format-scope-audit-2026-09-04.md),
produced by four parallel read-only passes, every claim carrying a `file:line`, and it
re-verifies the earlier
[`reference/format-capability-leakage-audit-2026-08-29.md`](../reference/format-capability-leakage-audit-2026-08-29.md)
row by row at HEAD.

## The cause

A capability reaches a document by one of three routes. The **project type** declares it
(`packagingProfileId`, `deliverablesProfileId`, `documentNodes`). The **Format** declares it
(`timelineLanes`, `previewLenses`, `shipPresets`, `reelCapable`). Or **nothing** declares
it and it is simply on.

A project holds one job's documents (ADR 0029): a script, and the newsletter, thread and
article cut from it (ADR 0038). So route one hands the video's own paperwork to every
document in the project, and route three hands it to every document in the studio. Route
two is the only one that asks what this document IS. Every leak was a capability on route
one or route three.

The phrasing matters, because it is what makes this fixable rather than a list of
patches: **the project type says what is being MADE; the Format says what this document
IS. A capability that depends on the second was reading the first.**

## The rule

**A capability declares what it needs; a Format declares what it is; availability is the
two meeting.** Neither side carries a list of the other, so a sixth Format is scoped
correctly the day it is written, with no table anywhere to keep in step. Where a
capability's own condition already exists in pack data, it is read rather than duplicated.

## What ships

### 1. Packaging — `Format.packagingProfileIds`

New optional field on `Format` (`packages/core/src/types.ts`), the exact shape of
`deliverableSetIds` one line above it: the publishing destinations this Format has
packaging to write for. `packagingProfileForDocument(typeProfileId, format)`
(`packages/packs/src/packagingProfiles.ts`) returns a profile only where the project's
declared destination is one the open document's Format names. The Packaging node, view,
tree row, status-bar toggle and command all resolve through that one function.

The Video script and the Short declare `'packaging.youtube'`. **The Newsletter, Thread and
Article declare none, and that is a decision rather than an omission**: what packages a
newsletter is its own `subject` and `dek` slots, a thread's advert is its hook post, an
article's is its headline and dek — all of them slots in the Format's own
`structureTemplate`. A second, YouTube-shaped Packaging record beside them would be one
fact with two homes (ADR 0013), and the wrong fact besides: none of the three has a
thumbnail, a tag budget or a pinned comment. The seam stays open — a written destination
profile, when one exists, is declared here as data with no code change.

### 2. Deliverables — `DeliverableNodeSpec.requires`

New optional field on each node in a deliverables profile
(`packages/packs/src/deliverableSpecs.ts`), holding `FormatRequirement`s —
`'spoken-surface'` (read by `isSpokenSurface`) or `'reels'` (read by
`Format.reelCapable`). `formatMeets` answers one node; `deliverableNodesFor(profile,
format)` returns the list a document actually carries, and every surface that LISTS the
nodes reads that instead of `profile.nodes`. The unfiltered list stays what the packet
engine and the exports read.

Seven of the long-video profile's nine nodes declare a requirement: shot list, on-screen
text, quote cards, captions, pronunciation and teaser post need a spoken surface; the
Shorts export needs a Format that can mark Shorts. **Translations and the Editor handoff
page declare none**, because a newsletter is translated and handed over exactly as a
script is. A Newsletter's Deliverables node goes from nine children to two.

### 3. The spoken figures — `isSpokenSurface`, in place of `lengthUnit`

`clockTempos` hands every Format a speaking clock: where a Format names no spoken tempo it
falls through to the core's `SPEAKING_WPM`. Six surfaces printed that number.

- The status bar's clocks item states `Reading ≈ …` for every Format now. The test was
  `lengthUnit === 'run-min'`, **wrong at both ends**: it excluded the Short, which is
  spoken and measured in seconds, so a Short double-printed the very figure ADR 0042 §4
  exists to print once; and it did not exclude the written Formats, which have no speaking
  figure at all. The ticker keeps the speaking figure, and now carries its basis sentence
  on a Short as well as on a script.
- The Inspector's Time row states both clocks on a spoken Format and the reading one alone
  on a written one, with a new `readingClockMethod` (`packages/core/src/document.ts`) —
  the same sentence `twoClocksMethod` builds for its reading half, without a speaking half
  that would be quoting a pace for a delivery that never happens.
- The Inspector's per-section **Runtime** row is spoken-only. It was counting a prose
  section at the 150-wpm spoken constant, ignoring the 240 the Newsletter itself declares.
- The **Runtime target** is spoken-only in both places: the status-bar card, and the
  Inspector group where it is SET. It is stated in minutes of speech and budgeted on the
  speaking clock (`targets.ts`' own rule 2); an Article had one, priced at 150 wpm.

### 4. The lenses, the marks and the guide

Three of the six lens rows now grey with a reason, in the View menu and in the status
bar's rail together, each on the pack's own declaration: **Shorts** on `reelCapable`,
**Teleprompter** on `previewLenses` containing `'preview.teleprompter'`, **Preview** on
`Format.aspectRatio`, whose own doc comment already said a newsletter omits it. Focus,
Skim and **Coverage** carry no condition — see the correction below.

`previewLenses` had been declared by all five Formats and read by nothing since ADR 0002.
It has a reader now.

Add on-screen text, Add quote card, Add to shot list and Keep as-is now read the open
document's own deliverable list rather than the project's, and the two View ▸ Marks rows
for anchored kinds grey where the document carries no such deliverable. **Add pronunciation
guide** joins the breath mark and the emphasis mark on `spokenSurface`, in the registry
beside them, with its sentence declared in `commandFacts.ts`. Its old comment's premise —
"always true for every current project type" — stopped holding when the written Formats
became sibling documents.

The Navigator's **"Shorts to cut"** branch appears only on a `reelCapable` Format. It was
ungated, and its own empty note told the writer to "mark a moment from the Inspector" — a
control ADR 0149 phase 2b had already hidden there, so the row instructed a gesture that no
longer existed.

## What does NOT ship, and why

**No per-format checks seam.** `runChecks` runs eight checks for every Format and **none is
video-only in its mechanism, and none emits a string naming video, a camera, a shoot or
speech**. `bidi` is already gated on the real condition — Arabic share per paragraph. There
is nothing to put through a seam, and building one to answer a question the code does not
ask would be inventing a mechanism.

**No per-format craft catalogue.** The three templates measure words and structure. The
hook that earns the next 30 seconds and the sponsor read — the video-shaped craft the
report expected to find there — are `structureTemplate` roles in the Format pack, already
per-Format and already correct. `Format.methodTags` remains declared and unread; it is the
seam if one is ever needed.

**`deliverableSetIds` is untouched.** All five Formats still declare `publish.long-video`,
and that is the recorded decision of ADR 0037 §3: a repurposed document belongs to the
video's job, and the packet engine refuses a set the Format has not vouched for. The
packaging files and the video deliverable files that a written document used to contribute
fall out by themselves, because each is gated on CONTENT and this unit closes the surfaces
where that content was entered.

**The Coverage lens is not a leak, and the 2026-08-29 audit's row saying so was wrong.**
Coverage reads which parts of the page rest on a source — the Material↔Section link
(ADR 0008) — not footage. The earlier pass read it as the `exposure` lane, a different
instrument that is already correctly long-video-only. A newsletter rests on sources like
anything else.

**The Preferences ▸ Shortcuts page still lists ⌥⌘R for a Newsletter writer.** The obvious
fix — filter the listing on `commandEnabled` — is wrong: most rows are also disabled by a
transient state (no selection, no section), so the page would empty and refill as the caret
moves. Separating "this Format never has it" from "not right now" is its own unit.

## Tests

`apps/studio/src/app/formatScope.test.ts` (new, 16 tests) pins the pack data as a table
written out per Format rather than derived — a derived assertion would restate the
implementation and pass whatever it did. It covers the exact deliverable list each of the
five Formats carries, `formatMeets`' semantics (absent requirement met by anything, an
unresolved Format meets none, all-not-any), and `packagingProfileForDocument` from both
sides. **Proven non-vacuous by a positive control**: removing one `requires` line turns four
of its assertions red.

Four existing tests failed against the old behaviour and now assert the corrected one — the
red-first evidence that each leak was real:

- `honestClock.test.tsx` pinned the Newsletter's phantom `Speaking ≈` **as correct**. It now
  asserts the opposite, and gains a Short case the old `run-min` test could not reach.
- `OneScriptManyOutputs.integration.test.tsx` asserted that a Newsletter derived from a
  script must show a **Packaging** node.
- `viewRailCommands.test.ts` asserted every lens row is live over a project view; its
  fixture now declares the Video script's own capabilities, and a new case proves the three
  format-bound rows grey with their sentences on a Format that declares none.
- `standingProse.test.ts`'s row for the Inspector's clock method line.

`readAndRecordCommands.test.ts` gains the pronunciation gate and the two Marks rows, in the
shape phase 2b set: the row still EXISTS, it is disabled, it says why, and a positive
control proves the live case.

## Stated limits

1. **A document that already carries video data keeps it.** Nothing on disk is rewritten
   (ADR 0023's lossless rule). A Newsletter whose writer typed a thumbnail line before this
   change still has it in its record and still contributes `thumbnail-text.txt` to a
   hand-off; the node simply no longer offers to add more. A stored runtime target is kept
   and not shown. This is deliberate — the alternative is deleting a writer's words.
2. **The hand-off packet is closed at the input, not at the serializer.** Gating
   `publish.packaging.*` on the pack declaration would make a Format declare a set it
   cannot produce, which is exactly what the guard on the roadmap's row 5 refuses. The
   right close is a written Format's own recipe, which the roadmap already anticipates and
   which needs research this unit did not buy.
3. **`clockTempos` and `formatClockWpm` still key on `lengthUnit`.** They agree with
   `isSpokenSurface` for all six Formats in the pack today, so nothing is wrong on screen;
   re-keying them belongs with ADR 0156's move of `isSpokenSurface` into `types.ts`, which
   is what lets `document.ts` read it without a cycle.
4. **Two real defects of the same family are recorded and not fixed**: the filter-word check
   tells a Video script writer a word "distances the reader", and the coverage check nudges
   a Thread for short posts when a Thread's section IS one post. Both are the same cause —
   one list for every Format — in the opposite direction, and both need a written answer
   rather than a gate.
5. **`TakesGroup` and `edit.addTake` still carry no `'takes'` lane test.** Moot while all
   six Formats declare the lane; a defect the day one does not.
6. **Not verified in a browser.** No browser was driven for this unit (HANDOFF.md's
   delegated-agent rule). Every claim here is a code claim, proven by the gate.

Limits 2 and 3, the Shortcuts page and the untouched `deliverableSetIds` also have a row in
[`OPEN-QUESTIONS.md`](../OPEN-QUESTIONS.md) §B20, so they are found by someone reading the
open list rather than only by someone reading this ADR.

## How this composes with the branches in flight

- **ADR 0158, the Campaign** (`packages/packs/src/formats.ts`) declares a project type with
  no packaging profile and no deliverables profile, and its own comment says the spoken
  instruments "already follow the FORMAT's own surface and declared capabilities … so they
  gate themselves off". It was written against the seams this ADR builds. Its `formats.ts` hunks change `deliverableSetIds` on the three
  written Formats; this ADR adds `packagingProfileIds` to the two video ones and comments to
  the written ones. Its `MESSAGE_FORMAT` declares no `packagingProfileIds` and no
  `aspectRatio`, so it is scoped correctly the moment both land.
- **ADR 0156, the caption draft** moves `isSpokenSurface` from `publish.ts` to `types.ts`
  and gates the caption files on it. This ADR gates the caption NODE on the same predicate,
  imported from `@katib/core`, so the two agree and neither duplicates the other. Its
  `types.ts` hunk lands after the `Format` interface; this one's lands inside it.
- **ADR 0157, the row-5 guard** requires that a Format produce at least one file of every
  set it declares, testing by flipping `editorSurface` on a twin. Nothing here changes what
  any serializer writes, so the guard is unaffected — and limit 2 above is that guard's rule
  respected rather than worked around.
