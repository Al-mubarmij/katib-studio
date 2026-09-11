# 0036 — The read and the record: a prompter, a delivery channel, two transcripts, a soft break, and the report before the hand off

**Status:** Accepted (2026-08-18, owner) — N7 of the next build sequence. **§3 is superseded by ADR 0053** (2026-08-21): the transcript is cut, and with it the `transcripts` record, its view, its `.ktb` persistence and the `05-transcripts/` folder in Hand off. Captions and subtitles derive from the script instead. Everything else in this ADR stands. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_

**Relates to:** ADR 0003 (one continuous editable page; lenses are not modes) · ADR 0004 (honest labelled values; no invented precision) · ADR 0008 (capabilities ship as pairs) · ADR 0011 (explicit save) · ADR 0013 (containers) · ADR 0014 (ProseMirror is the one canvas; the keymap's recorded refusals) · ADR 0015 (Two Clocks) · ADR 0017 (held beats) · ADR 0021 (the production packet foundation and its preflight) · ADR 0025 (words, data and specs; captions are plain by design) · ADR 0027 (Hand off) · ADR 0028 (the marks ladder) · ADR 0030 (Shorts speak one language) · **ADR 0035 (formatting marks over the plain string — written and accepted first, as N7's roadmap row required)**.

**Supersedes nothing.** It narrowly revises one recorded thing and says so: the schema's "no marks at all" comment, which ADR 0035 already closed, and the keymap's list of refusals, which gains one KEY without losing a refusal (§4).

## Context

Five things sit between "the script is written" and "somebody reads it out loud and it gets made", and none of them existed.

**The script could not be read as it will be read.** `toAutocue()` has produced a correct plain-text prompter file since Phase 0, but `reference/video-script-workflow-research-2026-08-17.md` R10 names the gap exactly: a `.txt` file is blind. The writer cannot see how much fills one screen, how many words sit on a line, or what the presenter is actually looking at. The roadmap has carried "read-aloud preview (the cold read) + typeset lenses" as unbuilt since Phase 3.

**Delivery instructions had nowhere to go but into the prose.** R3 found the convention unanimous across multi-camera scripts (ALL CAPS, typographically distinct), TV news (a separate video column entirely), and newsroom computer systems (Avid's Cue List, a dedicated sub-editor whose contents never reach the prompter): camera and delivery cues are kept **structurally** apart from what is spoken. `FR-U264` — "structured production-directions layer" — has been `candidate` and unsequenced since the reconciliation.

**What was actually said had nowhere to live either.** R5: Descript keeps "the script you wrote" and "the transcript of what was said" as two texts with an explicit reconciliation step and never silently merges them; Netflix tracks translations as parallel files against one timeline, never as edits to the source. `FR-U267` — the as-recorded text object, which the union audit called the highest value-to-cost idea in the whole Katib audit — has been `candidate` and unbuilt.

**Every Enter started a new piece.** The canvas offers the paragraph break and nothing else. Word, Google Docs, Scrivener and Ulysses all carry a second key for a line that belongs with the one above it; this had none. The owner added it to the phase on 2026-08-17.

**And the writer could only find out what would go wrong by making it go wrong.** ADR 0027 supplied `FR-U059`'s missing recipient and shipped the engine's fail-closed REFUSAL. A refusal after the fact is not a report before it. The row has said so, in those words, since Phase 5.

## Decision

### 1. A teleprompter lens — the fourth read lens, over the live document

A read-only lens beside Skim, Shorts and Coverage, built on the pattern `ReelsLens.tsx` already states in its own header: a derived read view over the one continuous page, reading the live document straight off the session, never a mode that gates editing and never a second copy of the text.

**It reads `toAutocue()`'s own text.** Not a second text-generation path — the export and the lens are now two renderings of one structure (`autocueBlocks`), so the file the presenter is emailed and the view the writer judges it in can never disagree. The `.txt` serializer is that structure flattened, byte for byte what it produced before.

**Prompter type in the cited band.** Three named steps — 48 · 60 · 72pt — because R10's evidence is a band with a narrower broadcast figure inside it ("48 to 60 point is a safe starting range on a 1080 canvas"), and because every professional tool researched, Autocue's own hardware guidance included, treats size as adjustable rather than fixed. Three named steps rather than a slider, for the reason N1 gave for the editor width: the useful range is small and a named step is a decision the writer can repeat.

**The measure is CSS and nothing else.** R10's line-length band (~8–12 words) is applied as a `max-width` on the reading column, computed from the current type size in `ch`. **The writer's stored text is never rewrapped**, never re-split, and never reflowed into lines and saved back. A prompter line is a reading unit produced by the glass, not a thing in the file.

**It plays at the labelled speaking clock, and at nothing else.** ADR 0015's `tempoWpm`, resolved through N6's pace ladder (`spokenWpm`) exactly as the status bar, the chapters and the Shorts lens resolve it. R10 confirms this is also the trade's own unit: every cited tool sets prompter speed in words per minute. No new number is invented and no second pace is introduced.

**Every derived figure is measured from the lens itself and labelled an estimate.** R10's honest finding is that the trade publishes no "N words per screen" constant — it is (words per line) × (lines visible), both adjustable. So the readout is computed at render time from the lens's own rendered line height, its own measured average words per rendered line and its own visible height, and it is printed as an estimate in the same posture the runtime target already uses. Nothing is hardcoded and nothing is presented as a specification.

**No mirror mode**, because mirroring exists for beam-splitter glass and drawing it would imply hardware the studio cannot know is attached (R10's own ground rule). **No cue objects** beyond the scroll position a reader can already see.

> **Superseded 2026-08-23 (owner decision, ADR 0083).** The owner decided Mirror IN, as a paint-only left-to-right flip and a plain reading preference — the studio still draws no hardware, and the flip does not claim a rig is attached. The teleprompter also grew a fixed **cue line** and a per-line **focus/dim** reading aid among its view options. This bullet is left standing rather than deleted, because "the owner's live decisions outrank the written record" means recording the reversal beside the original, not erasing the reasoning. See ADR 0083 for the full view-options set and the honesty constraints it keeps.

### 2. Delivery marks: a channel beside the prose, never inside it

A per-section **delivery mark** — "To camera 2", "Direct address", "Voice-over" — chosen from a **pack-declared vocabulary** (`DeliverablesProfile.deliveryMarks`, data for exactly the reason `footageTypes` is data: a different kind of production says different words and no component changes).

**It is a new field on `ShotRow`.** That is R3's own smallest conventional design, quoted: "a plain per-section text field that lives beside the section the way `ShotRow` does, is never included in `toAutocue`/word count/runtime, and surfaces in the shot list as its own column — not a new anchor type, not a rewrite of the comment substrate." `ShotRow` is already the AV script's video column, keyed by section, residue-free, and already excluded from every spoken output. Giving delivery its own parallel keyed map would have been a second copy of the same lifecycle for no gain.

**Two surfaces, and they are the two R3 names.** A **column in the shot list** (and in its CSV), and a **quiet marker in the canvas margin**, drawn on ADR 0028's ladder with its own declared voice: not an anchored mark over the writer's words at all, but a small upright label in the heading's standing gutter, beside the role marker, in the same categorical register and deliberately never in the `--w-status-*` family.

**It is excluded by construction, not by filtering.** It lives in `deliverables`, so the word count, the reading and speaking clocks, the caption chunker, `toAutocue()` and the teleprompter read never see it — the same structural exclusion Materials already have. Tests assert each of those five, because "by construction" is a claim that stops being true the first time somebody widens a serializer.

### 3. Two transcripts, document-owned, pasted by hand, never merged back

`StudioDocument.transcripts` holds two plain texts and one label: **the as-recorded transcript** (what was actually said) and **a translated transcript**, with the writer's own name for the language it is in.

Document-owned, optional and residue-free — ADR 0024's decision applied a fifth time rather than re-taken, and for the same one reason: the writer types into these fields, so ⌘Z in one must undo THAT. Being on the document buys the one undo route, the dirty mark, the crash backup, explicit Save, History, Cuts, Duplicate/Trash/Move and `.ktb` with **no second persistence model**. ADR 0011 is untouched.

**Three refusals, each from R5.** No transcription: nothing here records, uploads or listens, and the text arrives by paste. No merging: there is no "apply to script" button, no diff against the manuscript and no reconciliation step, because Descript's own lesson is that these are two texts a person reconciles by hand. And no translation machinery: the field holds a translation the writer already has, the roadmap's translation lane stays its own later phase, and nothing here produces, checks or aligns one.

They are **clearly not the script** wherever they appear: their own view, their own heading, a plain statement that neither is counted, timed or exported as the manuscript. They are excluded from the word count, every clock, captions, the autocue and the prompter — the same structural exclusion Materials have. They ARE exportable, as their own plain-text files and as their own folder in Hand off, because a transcript that cannot leave the studio is a transcript nobody will paste in.

### 4. Shift+Enter is a soft line break, and Enter does not change

**⇧⏎ inserts a hard break inside the paragraph** — the standard second key in Word, Google Docs, Scrivener and Ulysses — rendered tight, with no paragraph gap.

**Enter's shipped behaviour is untouched**, and the keymap's recorded refusals all stand: Enter at the end of a section's last paragraph still starts a new PARAGRAPH and never a new section; Enter in the title or a heading still walks down into the body; Backspace at the start of a section and Delete at its end still refuse. What is added is a key, not a change to one.

**Storage is a single `\n` inside the paragraph's plain-string body.** This falls out of the shape `sync.ts` already has: `splitBody` cuts on `\n{2,}`, so a run of two or more newlines is a paragraph boundary and a lone `\n` has always been ordinary text inside a chunk. **A blank line still means paragraph.** The round trip is byte-identical, and this ADR does not relax that rule by one character.

Downstream, the honest report of what a lone `\n` does, each proved by a test rather than assumed:

- **The word count, the clocks, Find, Replace and the concordance** treat it as whitespace, which it is. Nothing changes.
- **`toAutocue()` does not fabricate a sentence.** It already collapses all internal whitespace to single spaces BEFORE splitting, with the reason written beside it — on a prompter the line is the unit of reading. A soft break therefore becomes a space in the prompter feed, which is right: the writer broke a line for the page, not for the read.
- **The caption chunker DOES break there, and that is correct.** `splitSentences` treats a hard line break the writer typed as a boundary, and its own comment says why: neither a caption nor a prompter line should run two deliberately separate lines together. The two differ because the prompter collapses first and captions do not — a difference that predates this phase and is now covered by a test in both directions.
- **`toPlainText`, `toMarkdown` and `Script + sources` pass it through unchanged**, because the byte-identity rule is the whole promise of those files. **Email HTML** already renders a single break as `<br>`.

### 5. `FR-U059`: the report you read before you hand off

A **Before you hand off** report at the head of the Hand off view, run over the current choice, listing in plain sentences what would stop the folder being written and what is missing from what has been ticked.

**It is built on the packet engine's existing preflight and adds no second checker** — `validateProductionPacketRegistry` and `preflightProductionInputs`, over the same registry the button would build from the same selection. That is what makes the report and the refusal the same verdict: a report that could disagree with the thing it predicts would be worse than no report.

**Findings are facts, never a score.** No count out of ten, no percentage, no traffic light, no readiness bar, no "ready to hand off" badge. Each finding is one sentence naming what is wrong; the head of the report says either that nothing would stop it or how many things would, in words. ADR 0004 forbids the alternative and ADR 0024 already refused the same shape for titles.

It **never gates the button**. A writer may hand off with findings showing; the engine's own fail-closed refusal is still the thing that actually stops a broken packet, and it still says why. The report exists so that refusal is not the first time they hear it.

## Consequences

- The Centre gains a fourth read lens against ADR 0013's rules; the companion-pane budget (ADR 0031) is untouched, because a lens is not a pane.
- `ShotRow` gains a field, `DeliverablesProfile` gains a vocabulary and a column name, `StudioDocument` gains `transcripts`, `Section` gains `marks` (ADR 0035), and `.ktb` validates all four. Every one is optional and residue-free, so a document written before this phase reads forward with no key and no migration.
- `ProjectRootNodeId` gains `transcript`, declared by the Long-video type only. Like Packaging and Deliverables it acts on the OPEN document and names it, until N8 re-homes all three. This ADR does not begin that re-homing.
- The publish recipe gains one folder, `05-transcripts/`, offered and unticked by default — a transcript is the writer's own record, and ADR 0027's promise is that working material is listed, named and off.

## Not included, deliberately

Remote or foot-pedal control, and any prompter setting that persists per document (R10, §1). Timed captions and real WebVTT/SRT, still (ADR 0025).

> **Amended 2026-08-23 (owner decision, ADR 0083).** This list originally opened with "Mirror mode, ... a countdown, a per-line cue object" as out of scope. The owner decided the teleprompter's view options IN, so all three now ship: Mirror is a paint-only flip, the countdown is a pre-roll before the scroll, and the reading cue is a fixed cue line plus per-line focus/dim. What is still refused here is unchanged: remote and foot-pedal hardware control, and any prompter setting that persists PER DOCUMENT — the view options are session-only, exactly as this list still requires.
 Transcription, alignment, diffing a transcript against the script, and any translation the studio produces itself (R5, §3). Delivery marks per paragraph rather than per section, a placement vocabulary, and delivery text inside the prose in any typographic register (R3). A preflight that blocks the button, scores the project, or checks anything the packet engine does not (§5). And the held-beat cues stay where they are, printed in the autocue text: R4 names moving them into the delivery channel as a possible later tidy, and a pause the presenter must take is not a camera instruction.
