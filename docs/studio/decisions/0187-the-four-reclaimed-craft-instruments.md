# ADR 0187 — The four reclaimed craft instruments: why you started, parked worries, the obvious takes, and constraints

- **Status:** Accepted
- **Date:** 2026-09-04
- **Authority:** the roadmap's own row, *"The remaining craft instruments — Spark · Worry
  Ledger · the widened constraint/corset family + the Obvious List"*, adopted now under the
  owner's decision rule of 2026-09-04 06:00 (does it augment the writer · does it follow the
  studio's soul and purpose · is it verified and grounded) and his 05:44 directive that the
  studio keeps being enhanced in parallel. The row had carried "the rest stays deliberately
  unstarted — do not continue into these without adoption"; this ADR is the adoption, and
  the roadmap row moves in the same commit.
- **Numbering:** 0187, claimed on the `adr-numbers` ledger before this ADR was finished
  (ADR 0185), so no other branch can hold it. This unit was drafted as 0181 under the old
  scan-for-a-gap rule and renumbered twice while it was being written — 0181 to 0185 when a
  scan found the 360-authority branch had taken 0181, and 0185 to 0187 when the ledger
  landed and 0185/0186 went to the branches that claimed them. That is exactly the cost
  ADR 0185 exists to end, and this is the first unit to pay it and then use the ledger.
- **Grounding:**
  [`research/craft-instruments-spark-worry-constraint-obvious.md`](../research/craft-instruments-spark-worry-constraint-obvious.md)
  (2026-09-04) — the practices, their named originators, and the software precedent or the
  honest absence of one, per instrument.

## The three questions, answered first

**Does it augment the writer?** Yes, and each one answers a different failure. A draft
wanders from the thing that started it, and nothing in the studio holds that thing. A worry
arrives mid-sentence and the writer either obeys it (and stops) or suppresses it (and keeps
paying for it) — Borkovec's 1983 stimulus-control work is the measured evidence that the
third option, writing it down and deferring it, works better than either. The obvious take
is the one a writer reaches for without noticing; advertising's own teaching is to name it
on purpose so it stops being available (Sullivan, *Hey Whipple, Squeeze This*). And a
chosen constraint is the most attested generative device writing has — the Oulipo is a
sixty-year-old movement built on nothing else.

**Does it follow the studio's soul and purpose?** Yes, and one part of the ask did not, so
it is not built. Every instrument here holds the WRITER's own words: nothing generates, nothing
scores, nothing is read back as a verdict (ADR 0004), and nothing appears until the writer
opens the drawer (Charter principle 6). Three of the four are language-blind by construction;
the fourth ships only constraints that can be checked by counting and by matching the
writer's own words, so it is not silently English-only. What was refused is the exploratory
record's *whalebone* enforcement — an editor that declines the seventh word — because ADR
0003 makes the page one continuous editable document that nothing gates, and because the
seventh word chosen against a felt pressure is the whole product of working under a
constraint.

**Is it verified and grounded?** Yes, and the grounding pass is what set the forms. It also
came back with two clean negatives, and both are honoured rather than papered over: no craft
tool anywhere freezes a note against its own writer, and no ideation tool ships a
"claimed / off-limits" label. Neither mechanic ships here.

## Context

Four capabilities from the 2026-08-12 reconciliation have sat unbuilt since: `U012`
(constraints — a session target and a banned-word list, soft or hard enforcement), `U013`
(the Spark — an immutable founding note), `U072` (the Obvious Draft / Obvious List) and
`U127` (the Worry Ledger — one-key parking of mid-flow anxieties). None is a `FR-U###` row:
the Feature Register's table is the reconciliation's guarded top-100 subset and these four
are outside it, so this ADR and the roadmap are their record, and the register gains a dated
paragraph naming them so they cannot drift into being assumed done.

They had one thing in common that had kept them unstarted: each was described in the
studio's own exploratory language rather than the world's, so none could be built without
first finding out what it actually was.

## Decision

### 1. Three tabs, not four. Each instrument joins the tab it already belongs to.

The Craft drawer is Method · Ideate · Memory, and it stays that way. A fourth tab would have
been the junk-drawer move ADR 0013 exists to prevent, and it was not needed, because each
instrument has an obvious home:

- **Method ← the constraint family.** Method's picker has always held named, credited ways
  of working laid over the piece — a plain name, one line of what it does, the credit as a
  caption. A constraint set is exactly that shape.
- **Ideate ← the obvious takes.** Ideate is ways into a subject; the obvious takes are the
  ritual of clearing the worn ones out of the way first. It is the tab's first card, because
  it is the one thing there that happens before the words.
- **Memory ← why you started, and the parked worries.** Memory is what is set beside the
  piece to be read later. Both are that, and neither is a saved LINE, so each is its own
  headed card above the saved lines.

### 2. All four are document records, written through the ordinary edit door.

`spark`, `worries`, `obviousTakes` and `constraints` on `StudioDocument`
(`packages/core/src/craftInstruments.ts`), each optional and residue-free: removing the last
thing DELETES the key, so a document nobody used an instrument on is byte-identical to one
written before they existed. This is `beatSheet`'s and `sceneCard`'s posture taken again
rather than re-argued — the writer types into these, so ⌘Z has to undo THAT, and being on
the document buys the one undo route, the dirty mark, crash backup, History, Duplicate,
Trash and `.ktb` with no second persistence model. All four travel with a duplicate; the
worries are reminted through the same injected minter materials use, so no worry's identity
lives in two documents.

### 3. Why you started — two dates, and no freeze.

`{ text, writtenAt, rewrittenAt? }`. The first write sets `writtenAt` and it never moves; a
later write that actually changes the words keeps it and stamps `rewrittenAt`, and the card
says both. The exploratory record called this an IMMUTABLE note and the immutability is
deliberately not built: the grounding pass found the container half well precedented
(Henry James's "germ"; Scrivener's Inspector Document Notes; Ulysses' Material Sheets) and
found **no craft tool anywhere that locks a note against its own writer** — the only
software analogue is Notion's page lock, which is generic and reversible by design. Refusing
a writer's edit to their own note would also be the one gate ADR 0003 allows nowhere else.
What the instrument really buys is that the beginning is DATED and shown as first written,
so the card claims that and nothing more.

The writer-facing name is **"Why you started"**, not "Spark". "Spark" is the internal id and
the roadmap's word; in the world it already means a different thing (Johnson's spark file is
one running list of many ideas across projects, not one note per piece), and a plain name
costs nothing (ADR 0004's rule, and ADR 0039's).

### 4. Parked worries — one line, one key, and nothing is burned.

One field and one key: type the line, press Enter, the field clears for the next. **Edit ▸
Park a worry (⌥⌘W)** opens Craft ▸ Memory and puts the caret in that field from anywhere in
the manuscript. That is as close to "without leaving the draft" as this studio gets, and the
limit is stated rather than dressed up: ADR 0013 allows no overlay over the manuscript, so
a floating capture box is not available and is not faked. It is the only one of the four
with a shortcut, for the reason the instrument exists — a worry parked three keystrokes
later has already broken the writing. The capture form is Cirillo's pomodoro interruption
sheet and the facilitator's parking lot (FigJam ships a first-party template of it);
the global-hotkey capture is macOS Quick Note's and Obsidian QuickAdd's, neither of which
is bound to one document or framed around anxiety.

The exploratory record's read-or-burn ritual becomes a plain tick (settled) and an ordinary
undoable removal. A worry you decided was groundless is worth seeing at the end of a draft,
and nothing in this studio is destroyed to make a point.

### 5. The obvious takes — five slots, and no "TAKEN" label.

Five, because a fixed small number is a ritual that finishes and an open-ended list is a
brainstorm abandoned at two. The theory is Sullivan's — get the obvious ones out early, on
purpose, and never use them — and the go-for-quantity rule under it is Osborn's, 1953; the
same root produces Crazy 8s and IDEO's Worst Possible Idea. **The "pin it TAKEN" mechanic is
not built**: the grounding pass searched ideation and whiteboard tools for a claimed /
off-limits state and found none (FigJam's Parking Lot and Readwise's discard both mean "set
aside", not "used up"). The takes sit under a heading that says what they are.

### 6. Constraints — declared by the writer, never enforced against the keystroke.

A catalogue of three, each with its own credit, each parameterised by the writer:

| Constraint | What the writer sets | Credit |
|---|---|---|
| A cap on the sentence | a number of words | constrained writing at its plainest; no single originator |
| Words you are avoiding | their own list, either language | after the Oulipo's lipogram (Perec, *La Disparition*, 1969) |
| Every sentence a question | nothing | Powell's *The Interrogative Mood* (2009), an existence proof |

Crossings arrive in **Findings**, under a `constraint` check that produces nothing at all
until the writer declares one — the pull-only posture made structural rather than promised.
The surface's posture is transcribed from the **Up-Goer Five Text Editor**, which marks
disallowed words as you type and lets you type them; the hard-blocking precedents that exist
(the Common App essay editor, Cold Turkey Writer) are submission and lock-out tools, not
writing tools. The graduated "tightness dial" the exploratory record wanted has **no
precedent at all** — the pass searched Grammarly's Goals and ProWritingAid's style presets
and found discrete categories, never a strictness slider — so it is not invented; the studio
has one honest level, and it is soft.

**What is deliberately not in the catalogue,** and the reason is the language-equality law
rather than effort: every corset-family member that needs a dictionary or a part-of-speech
tagger — "no adjectives", "only words a ten-year-old knows", "only words that existed before
1900". Half the writing here is Arabic and no published source gives those lists for it, so
they would ship English-only. Also absent: a word target for the whole piece, which already
exists as `RuntimeTarget` and would be one fact with two homes.

The avoid-list matches through `checks.ts`'s own normaliser, which reads Arabic through its
marks and the و/ف and ب/ك/ل/س proclitics. That matcher does not read the definite article,
and should not learn to — the lists it was built for are function words that never take one
— so the article is added to the WRITER's words only (`withArabicArticle`): ban رحلة and
الرحلة, وبالرحلة and للرحلة are named too. Nothing else is inflected; this is not a
morphological analyser and the code says so.

### 7. None of it leaves the studio.

No export, packet, hand-off or `.ktb` recipient carries a spark, a worry, an obvious take or
a constraint. They are the writer's working record, not anything the next person needs, and
every project type ends where its writing's job ends. They travel inside `.ktb` because that
is the writer's own archive of their own project, not a hand-off.

### 8. Availability: universal, on the real condition.

Craft is not gated per project type, and this ADR does not gate it either. Under CLAUDE.md's
feature-availability rule that is the case to state explicitly rather than pass over: a
founding note, a parked worry, an obvious take and a chosen constraint are things a writer
of ANY project type does, in either language — there is no pack fact that would make one of
them wrong for a Campaign and right for a video. The real condition is "a document is open",
which is what they gate on. If a later project type genuinely wants a craft instrument
withheld, the seam to add is a declared craft list on the type, and this paragraph is the
record that it was considered and found unnecessary rather than forgotten.

### 9. The drawer's words travel with the drawer, not in the first file a writer downloads.

Adding four surfaces to Craft pushed two of the bundle budgets over (`all JS a writer
loads` by 1.58 kB, `CSS` by 65 B), and merging `main` pushed a third over (`entry JS`, by
1.33 kB). The answer is not a bigger number: ADR 0129's budgets are the gate precisely so a
growing surface has to say where its weight goes.

**The drawer loads on demand — and by the time this landed, it already did.** Craft is the
one tab in the Properties dock a writer opens on purpose, so `PropertiesPanel` reaches it
through `React.lazy`. This unit made that change and so did ADR 0188, which landed on
`main` first and generalised it: every surface a writer opens is now its own chunk, the
always-loaded budget rows name what a writer downloads instead of subtracting what they
do not, and `startupChunks.test.ts` walks the static import graph so a plain `import`
cannot quietly fold a surface back in. This unit's version of that split is dropped in
favour of 0188's, and its budget row — `Craft tab chunk` — rises from 5 kB to 8 kB to
carry the four instruments' surfaces. Measured on the merged tree: 6.08 kB.

**Its catalogue travels with it, through a subpath, not the barrel.** Lazy-loading a
studio module does not by itself keep CORE code out of the entry chunk: a bundler assigns
whole MODULES, so a module the entry needs is an entry module in full. The four
instruments' credits shared a file with the readers `ktb.ts` calls before any document is
open, and `craft.ts`'s beat names and template credits shared one with the ops
`StudioProvider` and `savedLinesStore` call — which is why those had been in the first
file every writer downloads all along, unnoticed, though nobody but the drawer reads them.
So the writer-facing half moved into `packages/core/src/craftCatalogue.ts`: the constraint
catalogue, the three note instruments, the structure templates and the fifteen beats'
names, notes and positions. The half the DOCUMENT needs stays where it has to be —
`CONSTRAINT_SHAPES` and the tolerant readers in `craftInstruments.ts`, `BEAT_IDS` and
`toggleBeat` in `craft.ts`. Each catalogue is the JOIN of the two, in one order, and
`craft.test.ts` and `craftInstruments.test.ts` fail if a row loses either half — one fact
with one home twice over, not two homes for one fact.

Splitting the file is half the answer; the second half is that it is reached as
`@katib/core/craftCatalogue` and deliberately NOT re-exported from `@katib/core`'s barrel.
The barrel module itself sits in the entry chunk, and this file JOINS its catalogues with
`.map()` at module scope, which a bundler will not remove from a module it can reach. Not
a guess, and not a general rule about barrels either: `ideaSets.ts` (ADR 0180) is
re-exported from that same barrel and does not land in the entry chunk, because it is
plain literals nothing eager reads. Measured both ways on 2026-09-04 with everything else
identical, on the tree that carries ADR 0188 — re-exported, entry JS **182.72 kB**; on its
own subpath, **180.98 kB**. The subpath is worth 1.74 kB of first-load JS to every writer,
and it is the studio's first. It is what this unit contributes to the startup path that
0188 did not already do, and the reason it survives that merge rather than being dropped
with the rest.

The numbers on the merged tree, against `main` at 69e9f56: entry JS **180.98 kB** of 195,
all JS a writer loads **311.27 kB** of 340, CSS a writer loads 26.84 kB of 30, every JS
chunk 547.15 kB of 580. `scriptExportRoutes.test.ts` keeps a check of its own for this
drawer: the chunk row names `CraftTab-*.js`, the dock reaches it with `import()` and never
statically, and `craft.css` is imported inside the chunk rather than sitting in the sheet
a writer loads.

**What this unit did NOT have to do, and why it is worth saying:** the largest block of
drawer-only text in the entry chunk was `craft.ts`'s idea cards and question sets, and
ADR 0180 (PR #42) moved them into `ideaSets.ts` behind a lazily-loaded `IdeatePanel` while
this unit was in flight. It landed first, so the two fixes met on the merge rather than
colliding, and the obvious takes moved into that panel with the tab they belong to.

## Consequences

- The right dock still holds three tabs and Craft still holds three sub-tabs; no container
  budget moves (ADR 0013).
- Opening Craft for the first time in a session fetches a 6.08 kB chunk and shows one
  "Opening…" line while it lands. Every later open is instant, and a writer reaching the
  manuscript downloads LESS than before this unit rather than more.
- `@katib/core` gains its first subpath export, `@katib/core/craftCatalogue`. Anything a
  writer only reads inside the Craft drawer belongs there, not in the barrel.
- `CheckId` gains `constraint`, and Findings gains a chip that is empty until the writer
  declares a rule.
- The Edit menu gains one row and one shortcut (⌥⌘W).
- Two shipped words widen their meaning, and both are recorded here rather than left to be
  rediscovered: **Method** now means "a named, credited way of working laid over the piece"
  rather than "a structure template" (the scene card already was the wider thing), and
  **Memory** now means "what you set beside the piece to read later" rather than "saved
  lines". Neither word is in `vocabulary.test.ts`'s reserved table and neither now carries a
  second meaning, which is the test that matters (ADR 0039).
- `research/craft-instruments-spark-worry-constraint-obvious.md` joins the corpus with its
  own provenance line (ADR 0159), including everything the pass surfaced along the way and
  an honest list of what it could not reach.

## Limits, stated

- **The capture is a panel field, not an overlay.** Edit ▸ Park a worry puts the caret in it
  in one key, but the writer's eyes leave the manuscript. ADR 0013 forbids the alternative.
- **"Why you started" can be rewritten.** The record dates the rewrite; it does not keep the
  old words. A writer who tidies the note has changed it, and the studio says only that it
  was changed and when.
- **Three constraints is a family, not the family.** The dictionary-needing members are not
  postponed for effort; they are refused until Arabic can have them too.
- **The avoid-list is not a lexicon.** It matches the words the writer names, plus the
  definite-article forms. A plural they did not name is not banned, and
  `FR-U184`/`FR-U185`'s per-project lexicon, in build elsewhere, is a different record: this
  is one piece's rules, not the project's agreed spellings.
