# Video-script workflow research (2026-08-17)

**Status: evidence, not authority.** This is a research memo, not a plan and not an
ADR. Nothing here is scheduled, authorized, or decided — `reference/` is provenance,
per `HANDOFF.md`. Where the product already has a mechanism, that is stated as
observed fact from reading the code, not inferred. No AI feature is proposed anywhere
in this document (product rule: no text generation, scoring, or matching for now);
every recommendation is a plain data field or a plain view of data that already
exists. Nine topics (R1–R9), one per section, each closing with a **Smallest
conventional design** note in the 2–5-sentence, no-AI, data-driven register the rest
of the docs use.

Context read before writing this: `docs/studio/NOW.md` (the "one script or several"
open decision; the Deliverables/Phase 3 and Phase 4 records), `docs/studio/
FEATURE-REGISTER.md` (rows FR-U008, FR-U264, FR-U267, FR-U166, FR-U251), and
`apps/studio/src/pages/editor/MaterialsTab.tsx`, plus the core modules the register
rows point at: `packages/core/src/documentDeliverables.ts`, `packages/core/src/
packaging.ts`, `packages/core/src/targets.ts`, `packages/core/src/export.ts`,
`packages/core/src/runtime.ts`, and `packages/packs/src/formats.ts`.

---

## R1 — A research document beside the script

**What today's Materials are.** `MaterialsTab.tsx` models a Material as a small card:
title, source, a `body` notes field, an optional `quotation` (FR-U166, shipped ADR
0026) and an optional `rights` field (FR-U250, shipped). Each field is a plain
`<textarea>`/`<input>` with `useAutoGrow`. That shape is right for a citation or a
paragraph of notes; it is the wrong shape for a document a creator receives or writes
that runs to several thousand words before scripting begins.

**How named tools hold a long reference document next to a draft.**

- **Scrivener** puts long reference material in a dedicated **Research** folder
  inside the same project as the manuscript — "any information you need for reference
  while writing" lives there as first-class documents, not a notes field. [Use
  Scrivener's Research Folder to Store Information About Your Project — Literature &
  Latte](https://www.literatureandlatte.com/blog/use-scriveners-research-folder-to-store-information-about-your-project)
- **Scrivener's split editor** is the established way to view it beside the draft:
  `View ▸ Editor Layout ▸ Split Horizontally/Vertically`, then click a Research item
  in one pane while writing in the other. [See More of Your Project: Splitting the
  Scrivener Editor](https://www.literatureandlatte.com/blog/see-more-of-your-project-splitting-the-scrivener-editor);
  [4 ways to view reference materials in Scrivener — Jen
  Terpstra](https://www.jenterpstra.com/blog/view-reference-materials-in-scrivener)
  (Split Editor, Copyholders, Inspector Bookmarks, Quick Reference — four separate
  established patterns for the same need, all shipped in one tool).
- **Ulysses** calls its version **Split View / Second Editor**: "research on the left
  and actual writing on the right… referencing a set of notes you've created in a
  separate sheet while writing a second draft." [Split View —
  Ulysses](https://help.ulysses.app/split-view); [Ulysses 16 Debuts with iPad
  Split-Screen Editor — The Sweet
  Setup](https://thesweetsetup.com/ulysses-16-debuts-with-ipad-split-screen-editor-and-ghost-blog-publishing/)
- **Microsoft Word** ships the generic version of the same idea for any two documents:
  `View ▸ View Side by Side`, with **Synchronous Scrolling** as a companion toggle.
  [View and compare documents side by side — Microsoft
  Support](https://support.microsoft.com/en-us/office/view-and-compare-documents-side-by-side-52445547-7c07-475b-bb1d-22a98175ef04)
- **Final Draft's Beat Board / Outline Editor** is the counter-example the product
  already names in `NOW.md` (ADR 0026): a *separate* object with its own explicit
  "Send Outline to Script" sync step, rather than a live view of the same data. [How
  To Use Final Draft: The Beat
  Board](https://www.finaldraft.com/blog/how-to-use-final-draft-the-beat-board) It is
  cited here as the pattern the register (`FR-U008`) and ADR 0026 both already
  decided *not* to repeat.
- **Highland**'s Bin/Shelf is closer to a scratch tray for cut text and running notes
  than a place for a long received document — useful evidence that "a place to park
  text" and "a place to hold a long research document" are two different things even
  inside one screenwriting tool. [Highland 2 Is a Screenwriting App — The Sweet
  Setup](https://thesweetsetup.com/highland-2-is-a-screenwriting-app-that-can-handle-all-kinds-of-text/)

**Synthesis.** Every tool that solves this problem does it with the *same two moves*:
(a) the long document lives as a real, addressable document inside the project
(Scrivener's Research folder; Ulysses' sheet), not a form field, and (b) the editor
can show it and the draft in two panes at once, with scrolling that stays where the
writer left it. None of them build a third "linking" mechanism beyond what the
product already has — this product's exact Material-passage↔manuscript-range link
(ADR 0020) already goes further than any of them (Scrivener and Ulysses only link at
the whole-document level, via `#` or `[[…]]` references or drag-and-drop, and even
Obsidian's linked panes are just its split-view mechanism plus its `[[wikilink]]`
convention — no cited tool does exact-passage linking with visible reattachment). The
gap named in the brief is real and narrow: a Material sized for a citation card
cannot hold 10,000 words readably, and there is no second pane to read it in while
writing.

**Smallest conventional design.** Give a Material's `body` a real multi-paragraph
reading affordance instead of a `rows={1}` autogrow field sized for a note — the
content model does not change, only how much of it is shown at once (a taller,
scrollable pane rather than a field that grows to match a form). Add a second,
optional editor pane that can display one Material's body beside the manuscript —
Scrivener's split-editor / Ulysses' Second-Editor shape, not a new window and not a
new document type — so the writer reads research on one side and writes on the
other, with the existing exact-passage link (ADR 0020) as the bridge between them.
This is `FR-U008` (already `candidate` in the register) scoped narrowly to "one
Material pane beside the manuscript," not a general multi-pane IDE.

---

## R2 — On-screen quote that differs from the spoken words

**What the product already has.** `ScreenNote` (`documentDeliverables.ts`) is one
anchored record family for both `lower-third` and `quote-card` kinds. For a
quote-card, `primary` = the speaker, `secondary` = a source **override**, and the
quote text itself is never a stored field — it is `anchor.quote`, the exact words
captured from the *script's own line* (ADR 0019's durable-range substrate), so a
card can never drift silently from what the script says. `screenNoteSource()`
(`documentDeliverables.ts:605`) resolves the source line: if `secondary` is blank, it
finds the passage link (ADR 0020) touching that anchor and derives the source text
from `materialSource(materialId)` — which, in `ScreenNotesView.tsx:55`, is
`${material.title} — ${material.source}` (the *citation* fields), **not**
`material.quotation` (the Direct-quotation field, FR-U166, which already exists on
the same Material). So today: the card's spoken-facing quote text comes from the
script line the writer typed (which may already be a paraphrase, since nothing
enforces verbatim-ness), and only the attribution line can be overridden or derived.

**How the trade actually splits "what is said" from "what is shown."**

- The standard broadcast/AV script is **two columns**: video/graphics on one side,
  audio/narration on the other, produced as two independently-written, row-aligned
  tracks — "GFX" is written in the visual column before describing on-screen
  graphics, entirely separately from the audio column's words. [What is an AV
  Script? — Celtx](https://blog.celtx.com/essential-av-script-template-for-better-video-scripts/);
  [Ultimate AV Script Template — StudioBinder](https://www.studiobinder.com/blog/av-script-template/)
- **Newsroom computer systems (iNEWS, ENPS, Octopus, Dalet)** keep graphics as a
  separate **Cue List** object attached to a story, populated from a template by the
  graphics/design desk and triggered by machine-control cues, distinct from the
  anchor copy in the script body. [Avid iNEWS User's
  Guide](https://resources.avid.com/SupportFiles/attach/Broadcast/iNEWSv20171-UG.pdf);
  a producer or graphics operator, not the anchor, typically owns and populates that
  cue.
- **Lower-third / CG graphics** conventionally carry name, title/role, and
  sometimes location or topic — abbreviated "L3" or "CG" in rundowns — and are
  refreshed independently of what is being said at that moment; they are held on
  screen "long enough to read aloud twice," a duration decision that has nothing to
  do with the spoken words underneath them. [Lower
  third](https://en.wikipedia.org/wiki/Lower_third); [What Is a Lower Third —
  Taja.AI](https://www.taja.ai/blog/what-is-a-lower-third)
- **Cloud rundown/prompter tools** (Cuez, Rundown Studio) formalize this as separate
  modules in one product — "script and rundown," "timing and cueing," and a
  **web prompter** module distinct from the graphics/cue modules, with the prompter
  reading only the copy. [Cuez Rundown](https://cuez.app/script-rundown/); [Rundown
  Studio](https://rundownstudio.app/)
- Documentary practice makes the same split for a different reason: an on-screen
  quote card is written from the **source document** (a book, a report, a
  transcript) while the narration paraphrases around it — editing-theory writing on
  documentary titles/graphics flags this explicitly as a sourcing question ("without
  quotation marks, footnotes or source — are we to presume the text cards are the
  voice of the director?"), i.e., the trade already treats the on-screen text as
  needing its *own*, separately-sourced accuracy, not inherited from the narration.
  [Titles and graphics — Narrative Documentary Production Class Notes,
  Fiveable](https://fiveable.me/narrative-documentary-production/unit-6/titles-graphics/study-guide/Ed6M8dew4T56jFdY)
- Research-management tools formalize the underlying "verbatim vs. working text"
  split even earlier, at the note-taking stage: **Citavi**'s knowledge-organizer
  distinguishes a **direct quotation** (verbatim) from a paraphrase/note, and its
  Citation Gadget exports the quotation, not the note, straight into the draft — the
  same distinction this product's Material already carries as `quotation` vs.
  `body`. [Citavi vs. Zotero comparison —
  citationstyler.com](https://citationstyler.com/en/knowledge/zotero-mendeley-citavi-endnote-co-reference-manager-in-comparison/)

**Confirms the brief's premise.** "Spoken text ≠ displayed quote" is not a special
case — it is the default shape of the trade. Every cited system (two-column AV
scripts, newsroom CG cue lists, lower-third conventions, dedicated prompter modules
in rundown software) keeps the graphic's text as an **independently authored and
independently sourced** object from the spoken copy, precisely because a presenter
paraphrases aloud while the graphic must carry the source's own exact words.

**Smallest conventional design.** Give a quote-card an explicit, writer-controlled
choice of *where its displayed text comes from*: `anchor.quote` (today's default —
the script's own words) or the linked Material's `quotation` field (FR-U166) when a
passage link exists, mirroring exactly how `secondary`/source already works
(blank = derive from the link, written = override). No new record shape and no new
anchor lifecycle — the same `screenNoteSource`-style derivation function, applied to
the `primary` quote text instead of only the `secondary` source line, with the
origin (`'written' | 'linked' | 'none'`) shown the same way the source origin
already is. There is direct precedent for deriving graphics text from a source
archive rather than the draft line — that is what a Citavi-style Direct Quotation
field and a newsroom CG cue list both already are.

---

## R3 — Camera directions in scripts, kept out of the spoken word count

**Real notation, by format.**

- **Multi-camera sitcom scripts** mark scene description and stage/camera direction
  in **ALL CAPS**, visually and typographically distinct from dialogue, which is set
  in ordinary sentence case — "very lean and economic… always CAPITALIZED," while
  dialogue is set apart in its own block. [TV Writing 101: How To Format Your
  Multi-Cam Script](https://www.antonschettini.com/post/tv-writing-101-how-to-format-your-multi-cam-script);
  [Multi-Cam Sitcom Template — WriterDuet](https://www.writerduet.com/article/388-multi-cam-sitcom-template)
- **News/TV scripts** go further and put camera and production instructions in a
  **separate column entirely**: the left (video) column carries camera directions,
  graphics instructions and "TAKE VO"/"TAKE SOT" cues, all in ALL CAPS; the right
  (audio) column carries only what is read aloud, in normal upper/lower case. "In
  TV, only the cues and directions are written in all caps. The actual spoken
  narration is in standard upper and lower case type." [Crafting Compelling Scripts
  for TV News
  Anchors](https://journalism.university/broadcast-and-online-journalism/compelling-scripts-tv-news-anchors/)
- **Newsroom computer systems** carry this into software as a **structurally
  separate field**: the Cue List, a sub-editor of the Script Editor dedicated to
  production cues and machine-control events (including camera calls), that never
  becomes part of the prompter copy. [The Script Editor —
  Avid](https://resources.avid.com/supportfiles/attach/interplay_central/ipc_help/InterplayCentral_Help/UG_ScriptBuildingBasics.14.05.html)
- **Teleprompter practice** confirms this is enforced downstream, not just on paper:
  prompter operators and NRCS integrations feed the prompter *only the copy column*
  — "when a producer updates the rundown on their terminal, those changes can appear
  instantly on the anchor's teleprompter" — the video/cue column is never sent to
  the glass. [Behind the Scenes: Producing TV
  News](https://journalism.university/broadcast-and-online-journalism/producing-television-news-behind-scenes/)

**Answer to the critical question.** Yes — in every cited convention, camera/production
cues are kept structurally separate from the spoken prose: a different typographic
register (ALL CAPS vs. sentence case) at minimum, and in the professional
two-column and NRCS cases, a **different column or a different data field
entirely**, specifically so they never reach the teleprompter or a caption/transcript
export.

**Map to `FR-U264`.** The register's own words for `FR-U264` — "Structured
production-directions layer — presenter/delivery notes, visual cues, on-screen text,
asset placeholders, emphasis/pause layer" — already names exactly this: a field kept
apart from the prose, which the union audit noted "TABLEREAD has annotations, not
production cue objects" for. The convention evidence above confirms the row's own
framing is right: camera/delivery marks are not comments *about* the prose (which is
what a Comment already is, ADR 0019) and are not prose with a different visual
style — they are a distinct, non-prose data field that a teleprompter/caption/word
count export must skip by construction, the same way `export.ts`'s `toAutocue`
already skips Materials.

**Where they'd surface in production files.** Following the AV-script/paper-edit
convention this product already ships (`ShotRow` in `documentDeliverables.ts` is
explicitly "the two-column AV script / documentary paper edit," one row per section):
a camera/delivery mark belongs in the **shot list's own column** (a `Notes` or a new
`Delivery` column, one row per section, alongside `Footage type`/`Source`) rather
than inline in the script margin — because that is the only production file this
product already emits that is structurally allowed to carry non-spoken instructions.

**Smallest conventional design.** Do not add camera marks inline in the manuscript
body — every cited format keeps them in a separate field or column, never inside the
read-aloud text. If ever built (this is `FR-U264`, still `candidate`, and building it
is not authorized by this research), the smallest shape is a plain per-section text
field ("delivery note") that lives beside the section the way `ShotRow` does, is
never included in `toAutocue`/word count/runtime, and surfaces in the shot list as
its own column — not a new anchor type, not a rewrite of the comment substrate.

---

## R4 — What an autocue/teleprompter export needs

**What the product already produces.** `packages/core/src/export.ts`'s `toAutocue()`
already implements the core convention correctly: plain `text/plain` (no markup — "a
teleprompter reads unadorned text"), Materials excluded, one sentence per line via
the shared `splitSentences` (not the caption chunker's separate, now-unified
implementation — `sentences.ts` documents that three hand-rolled splitters were
consolidated into one after a real bug split a URL across two prompter lines), and a
short bracketed section-title header. This already matches the two load-bearing
norms found below: plain unadorned text, and one complete thought per line.

**Named-tool/industry norms.**

- **Import formats**: teleprompter apps accept plain text as the baseline —
  PromptSmart accepts `.TXT, .DOCX, .GDOC, .RTF, .PDF` (PDF via OCR only), i.e. text
  is the lowest common denominator every one of them supports natively, with richer
  formats only as a convenience layer on top. [PromptSmart Lite —
  Help](https://promptsmart.com/help.html)
- **Line length**: guidance clusters around **short lines**, not paragraphs — "aim
  to keep each line between 15 and 20 words" on the longer end, with other guides
  recommending "8 to 10 words" — the common thread is that a prompter line is a
  *reading unit*, not a typographic wrap. [How to Write a Teleprompter Script —
  SyncedCue](https://syncedcue.com/blog/how-to-write-a-teleprompter-script/)
- **No stage directions**: "a teleprompter script is a spoken-word document written
  to be read aloud in real time, not a formal written text" — the standard advice is
  to write for the ear, not for the page, which is the same instinct behind keeping
  camera/delivery marks (R3) out of the prompter feed entirely rather than
  formatting around them. [How to Write a Teleprompter Script — SyncedCue](https://syncedcue.com/blog/how-to-write-a-teleprompter-script/)
- **ALL CAPS**: genuinely a house-style choice, not a hard rule — "The Prompter
  works either way, so it is a personal preference," per Teleprompter Pro's own
  guide — but caps reduce legibility per most cited guidance, so plain sentence case
  (what `toAutocue` already emits) is the safer default. [Formatting — Teleprompter
  Pro User Guide](https://guide.teleprompterpro.com/scripts/formatting/)
- **Spacing**: 1.5–double line spacing with a blank line between paragraphs/thought
  groups is standard, matching `toAutocue`'s blank-line-separated section blocks.
  [Teleprompter Script Writing Practice Tips —
  Padcaster](https://padcaster.com/blogs/stories/teleprompter-scriptwriting-tips-for-nonpros)

**What's missing, relative to the norms.** The export already gets the two things
that matter most (plain text, one-thought-per-line) right. Two gaps, both small and
both already-named elsewhere in the product rather than net-new: (1) held-beat pause
cues (`sectionHeldBeatCues`) are appended as visible text lines inside the autocue
file rather than a separate delivery-marks channel — R3's finding applies here too,
once `FR-U264` exists; (2) there is no configurable target line-length/wrap for the
`.txt` output, so a very long sentence (rare, given the shared sentence splitter, but
possible) ships as one long line rather than a soft-wrapped block — cited guidance
treats 15–20 words as an outer bound, not the studio's current unbounded-per-sentence
behavior.

**Smallest conventional design.** Keep `toAutocue()`'s plain-text, one-sentence-per-
line, Materials-excluded shape — it already matches the trade norm better than most
of the commercial tools researched, which mainly worry about *import* formats the
studio doesn't need to solve (it exports, it doesn't need to import). The one
defensible addition is a soft wrap/line-length note for exceptionally long sentences,
sized to the cited 15–20-word convention, applied only at export time (never
reformatting the writer's own prose in the canvas).

---

## R5 — Transcript and translated transcript, distinct from the script

**What exists today.** `FR-U267`'s original union-audit wording is "As-recorded text
object + recorded read as timing/pronunciation/caption spine," flagged in the audit
as the "Highest value-to-cost idea in the Katib audit." It is `candidate`, unbuilt.
Nothing in `packages/core` currently models a transcript as distinct from the script.
The roadmap (`roadmap.md`) already names the adjacent future work without building
it: "Full-piece **translation** to any language (kept as its own version)" and a
later "**Dubbing-script** export (timed speaker/source/translation table, toward the
DAPT standard) + a **protected-original + attested-translation** object."

**How named tools separate as-recorded text from the written script.**

- **Descript** treats the transcript as the *editing surface for the recording*, not
  a copy of a pre-written script: "you edit audio and video by editing text… delete
  a word from the transcript, and that word disappears from your audio or video."
  For writers who arrive with a pre-written script, Descript explicitly supports
  **replacing** the AI transcript with that script via "Replace transcript," which
  the product frames as reconciling two distinct texts, not merging them into one.
  [Edit like a doc — Descript Help](https://help.descript.com/hc/en-us/articles/15726742913933-Edit-like-a-doc);
  [Replacing an edited composition's transcript — Descript
  Help](https://help.descript.com/hc/en-us/articles/10503053996045-Replacing-an-edited-composition-s-transcript)
  The load-bearing idea for this product: Descript keeps "the script you wrote" and
  "the transcript of what was actually said" as two texts with an explicit
  reconciliation step between them — never silently overwriting one with the other.
- **YouTube** ships transcripts as a feature of the *published video*, generated
  from the caption track, entirely separate from anything the creator wrote before
  recording — confirming the industry default that an as-recorded transcript is a
  po∫t-publish artifact of the recording, not a pre-production document.
- **Netflix's professional subtitling/dubbing pipeline** is the clearest evidence for
  where a *translation* belongs: a "script file" carries dialogue and timecodes and
  is used "from when the dialog is transcribed in the original language right
  through to when the translated dialog is adapted"; for hard language pairs, a
  **pivot template** — "a timed and edited subtitle template in a language other
  than the source language" — bridges source and target. Multiple language versions
  are tracked as parallel timed-text files against one shared timeline, never as
  edits to the same document. [Timed Text Style Guide: Subtitle Templates —
  Netflix Partner Help
  Center](https://partnerhelp.netflixstudios.com/hc/en-us/articles/219375728-Timed-Text-Style-Guide-Subtitle-Templates);
  [Localization, Accessibility, and Dubbing Branded Delivery Specifications —
  Netflix](https://partnerhelp.netflixstudios.com/hc/en-us/articles/7357416307603-Localization-Accessibility-and-Dubbing-Branded-Delivery-Specifications)

**Map to `FR-U267` and the roadmap's translation phase.** The evidence converges on
one shape: an as-recorded transcript and a translation are each their **own
document/version**, timeline-anchored where relevant, never a field inside the
script or a silent overwrite of it. That is exactly what this product's own roadmap
already commits to for translation ("kept as its own version") and it is the natural
home for `FR-U267` too: this product already has a first-class **Version** object
(Properties ▸ History, read-only two-version comparison, ADR — ADR-numbered in
`NOW.md`'s shipped list) built for exactly "a second text belonging to the same
document, distinct from the live draft." An as-recorded transcript is structurally
the same shape as a translation or a historical draft: text that is NOT the live
canvas content, is not word-counted or run through the speaking clock, and needs to
be read, compared, and left alone.

**Smallest conventional design.** Do not build AI transcription. Give the writer one
plain, manually-pasted **As-recorded transcript** object per document (Descript's
distinction: this is what was actually said, kept apart from what was written,
reconciled by hand, never auto-merged) and let a translation live the same way — as
its own labeled text object, not a field on the script. Both are naturally scoped
the same as a Version already is (document-owned, excluded from word count/runtime/
export the way Materials already are) rather than requiring a new persistence model;
neither needs timecodes or AI to be useful on day one.

---

## R6 — Words-per-minute and duration estimates

**What the product already has.** Two separate wpm constants exist today, and they
answer two different questions:

- `runtime.ts`: `DEFAULT_WPM = 240` — silent **reading** speed (comment: "default 240
  wpm"), used for the reading-time readout.
- `packages/packs/src/formats.ts`: `tempoWpm: 150` on the Video-script Format — the
  **speaking** clock (ADR 0015's "Two Clocks"), with the comment "spoken tempo,
  slower than the 240-wpm reading default." `targets.ts` lets a document override
  this per-document (`target.wpm`), but there is no global settings surface for a
  *default* pace — the override only exists attached to a runtime target
  (`minutes`/`wpm` pair), so a writer who wants to change their own speaking pace
  without setting a minutes goal has nowhere to put it today.

**Published English figures.** Multiple secondary sources converge tightly: "the
average conversation rate for English speakers in the United States is about 150
wpm" (citing the National Center for Voice and Speech); "a comfortable speaking rate
for a presentation is between 140 and 160 words per minute (WPM)"; broadcast
delivery is faster, "160–180 WPM." [Average Speaking Rate and Words per Minute —
VirtualSpeech](https://virtualspeech.com/blog/average-speaking-rate-words-per-minute);
[What is a Good Words per Minute for Speeches —
SlideModel](https://slidemodel.com/what-is-a-good-words-per-minute-for-speeches/);
[Speaking Rate — Baruch
CUNY](https://tfcs.baruch.cuny.edu/speaking-rate/). **The product's existing
150-wpm default for the Video-script Format already sits exactly inside this
range** — it is a defensible figure with no change needed.

**Published Arabic figures — peer-reviewed, not a blog estimate.** Marie, AlSwaiti,
Ghanem, Suliman & Natour, *"Speech Rate in Adult Syrian Arabic Speakers: Preliminary
Data,"* *Journal of Language Teaching and Research*, Vol. 17, No. 1, pp. 12–21 (2026),
DOI 10.17507/jltr.1701.02 — 65 monolingual Syrian Arabic-speaking adults (33F/32M),
measured with Praat. Reported **speaking rate** (which includes natural pauses — the
figure closest to a teleprompter read) in **words per minute**:

| Task | Mean WPM (speaking rate, incl. pauses) | Range |
| --- | --- | --- |
| Reading aloud | **103.8** (SD 11.9) | 70.4–127.3 |
| Spontaneous conversation | **117.6** (SD 15.8) | 83.4–165.4 |

The same paper cites Jordanian Arabic data (Damhoureyeh et al. 2020) for comparison —
reading speaking rate ≈ **141.8 WPM**, markedly faster than the Syrian sample — and
states plainly: "speech rates may be vastly different between languages and even
dialects of a specific language, further studies may be needed to identify the
normal speech rate in other Arabic dialects." [Speech Rate in Adult Syrian Arabic
Speakers: Preliminary Data — *Journal of Language Teaching and
Research*](https://jltr.academypublication.com/index.php/jltr/article/view/11499)

This is exactly the pattern the brief predicted — Arabic reading-aloud WPM (≈104–142
depending on dialect) sits meaningfully **below** the English ≈140–160 range — but
the dialect spread is wide enough (Syrian 104 vs. Jordanian 142, both "reading
aloud") that no single Arabic number is defensible as a silent default the way 150
is for English; the honest move is a labelled estimate with a citation, not a second
hardcoded constant presented with the same confidence as the English one.

**How duration-estimate tools present this.** Script-timer tools (Teleprompter.com's
Script Timer, RemoteCue, SpeechMinutes) all do the same thing: word count ÷ a chosen
WPM = minutes, offered at a small number of named presets (commonly "Slow / Normal /
Fast," ~100 / ~130 / ~160–180 WPM), with an explicit accuracy caveat — "your actual
recorded pace can vary 10–20% from the estimate." [Script Timer — How to Time Your
Script Before You
Record](https://teleprompter.works/blog/script-timer/); [Free Video Script Timer —
Teleprompter.com](https://www.teleprompter.com/tools/script-timer). This is the same
shape ADR 0015's speaking clock and `targets.ts`'s labelled estimate already use —
no new UI pattern is implied, only a place to set the number.

**What the owner asked for.** (1) Per-marked-short estimated time: `Short` is
already a Format (`format.short-video`, `packages/packs/src/formats.ts:61`) with its
own `tempoWpm`; a marked short (a span of sections) can already be measured with the
exact same `runtimeMinutesForText`/speaking-clock function the whole-document runtime
target uses, just scoped to the marked span instead of the whole document — no new
math, no new constant. (2) A settings home for a default wpm: today the only wpm
override lives on `Target` (`targets.ts`), which requires a `minutes` goal to exist
before a wpm override has anywhere to live; a plain, standalone "your speaking pace"
number (independent of whether a runtime target is set) does not have a home yet.

**Smallest conventional design.** Keep 150 wpm as the English speaking-clock default
(already correct per cited research) and, if an Arabic default is ever added, use a
clearly labelled estimate in the **~110–130 WPM band** — inside the peer-reviewed
Syrian/Jordanian reading-aloud range but not pinned to either single figure —
sourced to Marie et al. (2026), never presented as a measurement. Give a
per-marked-short duration readout by running the exact same speaking-clock function
already used for the whole document against the short's own marked span — no new
formula. Give the wpm override a home of its own (a document- or writer-level
default pace setting, independent of whether a runtime `Target` exists), so setting
a pace does not require first setting a minutes goal.

---

## R7 — A Short is cut from the script's own marked spans

**What creator tools actually do.** The two most-cited AI clip tools work from the
**recorded video**, not the script:

- **Opus Clip**: "paste a YouTube link or upload a long video, and its AI analyses
  the content, identifies the most engaging moments, and spits out 10 to 30 short
  clips" — a repurposing engine over finished footage. [Descript vs. Opus Clip —
  Descript](https://www.descript.com/compare/descript-vs-opus-clip)
- **Descript**: "a full video and podcast editor where the AI works through
  transcription — you edit text, and the video follows" — clip extraction happens
  from the transcript of a **recording**, i.e. after the words exist as audio, not
  before. [Descript vs Opus Clip Comparison](https://videomaker.me/blog-descript-vs-opus-clip-comparison-which-is-better-52540)

Neither tool's short-forming step happens at the writing stage, because neither
tool has a writing stage — they both operate on a video that already exists. **At
the point this product operates (before recording), there is no finished take to
mine a clip from — the only honest object a short can be built from is a marked
span of the script itself**, exactly as the owner's instinct states. This is not a
product design choice competing against Opus/Descript's approach; it is a
consequence of which stage of the pipeline this product occupies. The instinct is
confirmed, not merely plausible.

**What this product already builds on that instinct.** `section.reel === true`
marks a span of the script as short-candidate material (the code id stays `reel`,
the UI word is "Short," per `documentDeliverables.ts`'s own comment), and
`ShortPlan { hook, caption }` (R9 below) is keyed to that same section. The Shorts
export (`deliverableExports.ts`, `shortsCsv`) already emits `#, Section, Hook,
Caption, Script` — i.e. the exported short's "Script" column is literally the marked
section's own text, not an independent object. This is already the "marked span of
the script" shape the owner's instinct calls for; nothing about R7 asks the product
to change course.

**Where a standalone-short workflow belongs instead.** `packages/packs/src/
formats.ts` already declares `format.short-video` (label "Short") as one of three
peer Formats alongside Video script and Newsletter — i.e. **"Short" is already a
Format, not a mode inside a video project.** A short whose content is not drawn from
an existing script (an idea that was never a video, a standalone vertical piece) is
therefore already representable in the product's own vocabulary: it is a *new
document in the Short format*, not a feature bolted onto Video script's Shorts
export. This is squarely the same shape as `NOW.md`'s still-open "one project or
several documents" decision — a Short cut from a video project's script belongs
inside that project (a video's "job," per the researched recommendation already on
record); a Short that is its own idea belongs in its own project or its own
document, never faked as a marked span of an unrelated script.

**Smallest conventional design.** No change needed to confirm the instinct — it is
already how the product is built (`section.reel` spans, `ShortPlan` keyed to a
section, the export's `Script` column reading straight from the marked text). The
one thing worth stating for the record: a content idea that is not drawn from any
existing script should never be forced into a fake "marked span" of an unrelated
document — it is a new document in the already-existing `format.short-video` Format,
which is exactly what that Format is for.

---

## R8 — Deliverable file naming carries the project's identity

**What the product does today.** `packages/core/src/zip.ts` and the publish
recipes (`publishRecipes.ts`) write ASCII-slugged **generic** names — e.g.
`shot-list.csv`, `teleprompter.txt` — inside a project-named top-level folder
(`{project}/01-script/…`). `00-START-HERE.html` is the one exception, already
carrying full identity as the index/manifest. Once the folder is unpacked and its
contents scattered — the exact failure mode the owner is naming — `shot-list.csv`
on its own carries no project identity at all.

**How the trade handles this.**

- **Netflix's delivery naming** is the strict end of the spectrum: every asset
  filename is required to carry `[Project Title]_[Season & Episode]_[Asset
  Type]_…` — "deviation from their naming convention — even a single character out
  of place — will cause the file to fail automated ingestion." Only `[a-z][A-Z]
  [0-9]. _ -]` are legal characters, and Netflix explicitly requires "all pertinent
  information regarding assets… included in the file name" because files are
  expected to travel and be identified independent of their folder. [Post
  Production Branded Delivery Specifications —
  Netflix](https://partnerhelp.netflixstudios.com/hc/en-us/articles/7262346654995-Post-Production-Branded-Delivery-Specifications);
  [Content Hub - Editorial Media Folder Structure & File Naming Best Practices —
  Netflix](https://partnerhelp.netflixstudios.com/hc/en-us/articles/30445419723027-Content-Hub-Editorial-Media-Folder-Structure-File-Naming-Best-Practices)
- **General post-production practice** (smaller-scale, more applicable to this
  product's actual users than Netflix's studio-scale pipeline): "the most important
  elements to include are: project name, date, scene or shot number, and version…
  `ProjectName_Scene03_Shot2_v1_20240615.mov`" — project name is the first, load-
  bearing token, precisely so a file identifies itself once separated from its
  folder. [Video File Naming Convention & Best Practices —
  MASV](https://massive.io/file-transfer/video-file-naming-convention/); [Speed Up
  Your Workflow with Good File Naming Conventions —
  Frame.io](https://blog.frame.io/2018/10/22/file-naming-conventions/)
- The same MASV/Frame.io-style guidance also warns against version words that don't
  actually version ("never label a deliverable `FINAL` unless you plan on delivering
  `FINAL-3_Ver2-1`") — a caution not directly relevant to Hand off's single-shot
  export, but confirming the norm is "identity-bearing, stable tokens," not ad hoc
  labels.

**Synthesis for this product's scale.** Netflix's exact template
(`Title_S01E02_Type_10bit_HDR_ACES_…`) is far heavier than a one-person handoff zip
needs — that machinery exists for automated studio ingestion pipelines this product
will never talk to. The load-bearing, universally-cited principle underneath it is
much simpler and already matches what MASV/Frame.io recommend for smaller crews:
**the project's own name goes in the filename**, not only the folder, because
folders get discarded and files get forwarded individually. This product already
has the project name available (it names the top-level Hand off folder with it
today) and already has a safe ASCII-slugging routine (`zip.ts`'s slug function, used
for the folder and for `00-START-HERE.html`) — the only change is applying the same
slug as a filename **prefix** to the entry names that are currently generic.

**Smallest conventional design.** Prefix every generated filename inside the handoff
zip with the same project slug already computed for the top-level folder —
`{project-slug}-shot-list.csv` instead of `shot-list.csv`, `{project-slug}-
teleprompter.txt` instead of `teleprompter.txt` — reusing the existing slugify
function and the existing case-collision-aware leaf-filename logic ADR 0021's engine
already has, so no new naming machinery is introduced. `00-START-HERE.html` is
already correctly named (it is the one file meant to be found by its own name) and
does not need the prefix.

---

## R9 — What a Short carries at the writing/packaging stage

**What the product already holds per marked short.** `documentDeliverables.ts`'s
`ShortPlan` is `{ hook: string, caption: string }`, keyed by the section marked
`reel: true`. The Shorts CSV export (`deliverableExports.ts`) emits `#, Section,
Hook, Caption, Script` — i.e. today a marked short carries exactly two writer-
authored fields (hook, caption) plus its script text; nothing else is per-short.
Separately, **Packaging** (`packaging.ts`, ADR 0024) already holds `titles` and
`thumbnailTexts` candidate lists (three-to-start, one "Chosen" via radio semantics)
— but these are **document-level**, describing the whole video, not any one short.

**What YouTube Shorts conventionally carries, per official and creator-workflow
sources.**

- **Title**: creator-workflow guidance treats the title as load-bearing metadata
  distinct from any on-screen hook text — "use intriguing titles… keep title clean
  for click intent and readability," a separate field from YouTube's own Shorts
  description. [YouTube Shorts Best Practices —
  JoinBrands](https://joinbrands.com/blog/youtube-shorts-best-practices/)
- **Description/caption + hashtags**: "include one short context sentence on the
  first line of your description and place 3–5 relevant hashtags at the end… the
  first three description hashtags appear as clickable links above your Shorts
  title." `#Shorts` is conventionally always included. This guidance describes
  YouTube's UI behavior but is itself creator-workflow commentary, not a YouTube
  Help Center page. [YouTube Shorts Hashtags —
  hashtagtools.io](https://hashtagtools.io/blog/youtube-shorts-hashtags-title-vs-description-2026)
- **Cover frame (thumbnail)**: YouTube's own Help documents a **per-Short frame
  picker** — "you can choose a frame from your Short to be used as the thumbnail
  before and after you upload," via a frame-scrubber in the mobile app, plus a
  separate custom-image-upload path for verified channels on desktop Studio
  (recommended 9:16, ~1080×1920). This confirms cover selection is a genuinely
  per-short decision in the platform's own data model, not inherited from the
  parent video. [Create YouTube Shorts — YouTube
  Help](https://support.google.com/youtube/answer/10343433); [Add custom
  thumbnails on YouTube — YouTube
  Help](https://support.google.com/youtube/answer/72431)
- **Overlay/hook text (first-frame text)**: creator-workflow guidance across
  TikTok/Reels (directly comparable short-form conventions) treats this as
  essentially the same object this product already calls "hook" — "your most
  important text overlay must appear in the very first frame… bold, full-screen
  text in the first frame consistently drives the highest view counts." [Instagram
  Reels Text Overlay Best Practices —
  overlaytext.com](https://overlaytext.com/blog/instagram-reels-text-overlay-best-practices/)
- **TikTok/Reels comparison**: the same five things recur — caption (with hashtags
  folded in, unlike YouTube's separate field), cover-frame selection, and on-screen
  hook text as the load-bearing conventions across all three platforms; nothing
  additional and standard shows up that this product doesn't already have a home
  for once title and cover are added.

**What a creator might be skipping that is still standard practice.** Two items
recur across every cited source that are easy to skip and are not yet fields in this
product at the per-short level: (1) **a per-short title** distinct from the caption
(YouTube's title field is separate from the description/caption a creator writes,
and separate again from the parent video's Packaging title — nothing today
represents "this short's own title" anywhere); (2) **a chosen cover-frame
description** — not an image (this studio makes words/data, never a visual design,
per ADR 0025's own rule already governing Deliverables) but the *textual decision*
of which moment/line is the cover, the same words-not-pixels move Packaging already
makes for thumbnail text ("the words that go ON the image, not the image").

**Smallest conventional design.** Extend `ShortPlan` with two more plain per-short
fields, following the exact shape `hook`/`caption` already use (plain strings, keyed
by the marked section, blank = unset): a **short title** (distinct from the video's
own Packaging titles, the way YouTube's own data model keeps them distinct) and a
**cover-line** — a plain text description of which line/moment is the intended cover
frame (words only, per ADR 0025's no-visual-design rule; never an image or a frame
number tied to unrecorded footage). Add these to the existing Shorts CSV export as
two more columns. Do **not** add hashtags, tags, or a description as separate
per-short fields — caption already conventionally carries them inline on every
platform researched (YouTube's own guidance folds hashtags into the description
field, not a separate list), so a second hashtag field would duplicate what caption
already holds. A per-short estimated duration is not a new field — it is R6's
existing speaking-clock function run over the marked span, already covered there.

---

## R10 — Teleprompter PREVIEW conventions

**The gap named.** `toAutocue()` (`packages/core/src/export.ts`) already produces a
correct plain-text autocue file (R4), but a `.txt` file is blind: the writer cannot
see how much of it fills one screen, how many words sit on a line, or what the
presenter will actually be looking at. This section researches what a **read-only,
in-studio preview** of that same text should show, grounded in real prompter display
conventions — not a new invented view.

**1. Real teleprompter/autocue display conventions.**

- **Font size**: cited ranges cluster at **48–72pt**, with a narrower, more specific
  figure from broadcast/executive-prompting guidance — "48 to 60 point is a safe
  starting range on a 1080 canvas for an executive about five to eight feet from the
  lens" — and a lower prosumer floor around 36pt for close-range recording setups.
  [Teleprompter Best Practices for Executives —
  MeyerPro](https://meyerproinc.com/teleprompter-best-practices-for-executives/)
- **Characters/words per line**: sources cluster in two overlapping bands rather than
  one number — roughly **8–12 words** per line as the common target, with some
  guidance going as narrow as "3–4 words max" and others as loose as "15–20 words";
  translated to characters, "limit lines to 3–4 seconds of spoken words (about 30–45
  characters)." [How To Format A Teleprompter-Friendly Script —
  BeverlyBoy](https://beverlyboy.com/filmmaking/how-to-format-a-teleprompter-friendly-script/);
  [Teleprompter Best Practices — MeyerPro](https://meyerproinc.com/teleprompter-best-practices-for-executives/);
  [How to Write a Teleprompter Script — SyncedCue](https://syncedcue.com/blog/how-to-write-a-teleprompter-script/)
  — the honest reading of this evidence is a **band, not a single figure**: prompter
  software treats this as a user-adjustable "script width," not a fixed constant
  (see SlideModel below).
- **Lines visible at once**: prompter practice keeps the visible block narrow and
  near the top of frame — "keep the text area at the top of the screen and narrow
  the column width to two or three lines of visible text at a time," so the
  presenter's eyeline stays close to the lens. [How Teleprompters Work —
  Adorama](https://www.adorama.com/alc/how-teleprompters-work/)
- **Scroll speed tied to reading rate**: every cited tool sets speed **in words per
  minute**, not an arbitrary scroll-pixels-per-second — "speed is set in words per
  minute (WPM) — how people naturally think about reading pace," with defaults
  clustering at **~150 wpm** and a typical adjustable range of **120–180 wpm**. This
  is the same figure and the same unit R6 already grounds for the product's own
  speaking clock. [How Can I Control the Scrolling Speed —
  Teleprompter.com](https://www.teleprompter.com/faq/how-can-i-control-the-scrolling-speed-of-the-script-in-teleprompter);
  [How Does a Teleprompter Work — Teleprompter.com](https://www.teleprompter.com/blog/how-does-a-teleprompter-work)
- **Mirror mode**: exists specifically for physical beam-splitter hardware — "mirror
  mode pre-flips the text so it reads correctly in the reflection… essential when
  using professional teleprompter hardware with angled glass beam splitters." It is
  a hardware-output concern, not a reading-comprehension one. [Teleprompter Software
  Instructions — Teleprompter
  Mirror](https://telepromptermirror.com/teleprompter-software-instructions/)
- **Cue markers**: apps offer an on-screen position indicator — "arrow or line
  display to keep readers on track with customizable style, color, position and
  opacity" — a UI affordance for live reading, not a data object. [Settings —
  Teleprompter Pro User Guide](https://guide.teleprompterpro.com/teleprompter/settings/)
- **Autocue/Autoscript** (the professional broadcast reference point) confirms the
  underlying display parameters are treated as **adjustable, not fixed** even in
  professional hardware — "script width can be decreased for larger prompters in
  confined spaces; font size can be increased for smaller screens" — sized against
  one hard physical rule, "stand 1 foot away for every inch of screen." [What size
  of prompter do I need? —
  Autocue](https://www.autocue.com/education/tutorials/what-size-of-prompter-do-i-need/)

**2. How much text a presenter sees per "frame."** No cited source publishes a
single authoritative "N words per screen" figure — the honest finding is that the
trade treats this as a **derived quantity**, not a fixed spec: (line length in
words) × (lines visible) = words per frame, and every professional and prosumer tool
researched makes both of those two inputs user-adjustable rather than hardcoding
their product. Taking the convention bands above at their midpoints — roughly 8–12
words/line × 2–3 lines visible — yields a **rough working figure of 16–36 words
visible at once**, which at a 150 wpm scroll rate is on the order of **6–14 seconds
of reading** per screenful. This figure is a derived estimate from the ranges above,
not a cited constant, and should be labelled as such if used at all (ADR 0004: no
invented precision presented as measurement).

**3. Precedent: a writing tool previewing its own text as a prompter.** This is
real and well-established, not a novel pairing:

- **Descript** — a script-and-recording tool, not a dedicated prompter app — ships a
  **built-in teleprompter mode over the same text the writer already typed or
  pasted**: "type or paste your script, hit record, and read along while keeping
  your eyes on the camera… script first, record next, cleanup after, publish when
  ready — all from Descript." The teleprompter reads the writer's own script
  in-place; it is not a separate app or an export round-trip. [Record with
  Descript's built-in teleprompter — Descript
  Help](https://help.descript.com/hc/en-us/articles/35482375421581-Record-with-Descript-s-built-in-teleprompter);
  [Best Teleprompter Tools — Descript](https://www.descript.com/blog/article/best-teleprompter-tools)
- **SlideModel's free online teleprompter** makes the pairing explicit as a UI
  pattern: a **paste-your-script edit box** and an **"Edit ⇄ Present" mode toggle**
  that switches to a live, full-screen preview of the exact same text — settings
  (font size, line height, script width/column measure, WPM-calibrated speed,
  contrast theme, mirror mode for hardware) live beside the editable text, and "a
  read time estimate updates live as you type." This is a script-writing surface and
  a read-only-in-spirit prompter *preview* of its own live text, in one tool, with
  no export step between them. [Free Online Teleprompter —
  SlideModel](https://slidemodel.com/tools/teleprompter/)

Both examples confirm the same shape the owner is asking for: not a separate export
you have to open elsewhere to judge, but a **live view beside the writing surface**,
reading the current text as it stands.

**4. Grounding in this product.** The product already names this exact gap and
already has the mechanism to fill it without inventing a new one:

- **Roadmap, Phase 3** already names it as unbuilt: "**Read-aloud preview** (the
  'cold read') — stranger-voice; record-a-read for timing/pronunciation/captions **+
  ↩ recovered — typeset lenses** (paperback/phone previews) — hearing it *and*
  seeing it as a stranger are the two halves of the same instrument"
  (`docs/studio/roadmap.md`). A teleprompter preview is the "seeing it" half applied
  to the format this product already treats as its headline case (Video script,
  `editorSurface: 'teleprompter'`).
- **The idea atlas** already names the general capability and the specific surface:
  `LIVE-002`, **Real Output Theatre** — "Render the writing as Facebook, X,
  carousel, newsletter, **teleprompter**, YouTube captions, audio, print, or other
  actual destination surfaces" (`docs/studio/STUDIO-IDEA-ATLAS.md`). It is recorded
  as durable exploratory inventory, not build authority — this research does not
  authorize building it, only grounds what it would look like if authorized.
- **The product's own lens pattern is the exact right shape.** `ReelsLens.tsx`'s own
  header states the pattern precisely: "a derived read view over the one continuous
  page (ADR 0003), never a mode that gates editing"; it reads the live document
  straight off the session ("there is one copy of the truth") and reports word count
  and runtime "from the core's length engine — the same proxy, never a score (ADR
  0004)." Skim is its sibling read-only lens. A teleprompter lens is a third member
  of the same family: same non-modal rule, same "reads the live document, never a
  separate copy" rule, same refusal to invent a number the core doesn't already
  produce.
- **The speaking clock already exists and must not be reinvented.** ADR 0015's "Two
  Clocks" and `activeFormat.tempoWpm` (150 wpm for Video script, per R6) are already
  the product's one labelled estimate of speaking pace. A teleprompter preview's
  scroll rate is not a new number to invent — it is this same `tempoWpm`, the same
  value the status bar, the runtime target, and the chapters already read.
- **`toAutocue()` already supplies the correct source text** — plain, one sentence
  per line, Materials and comments excluded, held-beat cues appended as their own
  lines. A preview lens reads the same underlying text the export already produces;
  it does not need a second text-generation path.

**Ground rules from the research, applied to this product.** Two things the
convention evidence rules out for an honest preview: mirror mode is a
**beam-splitter hardware** concern (item 1 above) and has no meaning for a writer
reading their own laptop or tablet screen — including it would imply hardware the
studio does not know is attached, so it should not appear. And no "words per frame"
number should be presented as measured (item 2 above shows the trade itself treats
it as derived from two adjustable settings, not a spec) — any such figure the
preview shows must be visibly computed from the same font-size/column-width the
writer is looking at, not a hardcoded claim.

**Smallest conventional design.** A read-only **Teleprompter lens**, a fourth
sibling beside Skim and Reels, built on the exact pattern `ReelsLens.tsx` already
uses (derived read view over the live document via `useStudio()`, non-modal, no
export step, no second copy of the text): it renders `toAutocue()`'s own text —
large sans-serif type in the researched 48–72pt-equivalent band, a narrow
column measure around 8–12 words per line (the convention band from item 1, applied
as a CSS max-width on the lens, never as a rewrap of the writer's own stored text) —
and it scrolls, when played, at the format's own `tempoWpm` (ADR 0015's existing
labelled estimate, not a new number). No mirror mode (no beam-splitter hardware
exists here). No cue-marker/arrow object beyond what a scroll position already shows
implicitly. If a "words visible" or "seconds per screen" figure is shown at all, it
is computed live from the lens's own current font size and column width — stated as
a derived estimate the way the runtime target already labels its own figures, never
printed as a fixed spec.

---

## Summary of citations by topic

Full inline citations are given in each section above; this list is for orientation
only. R1: Scrivener, Ulysses, Microsoft Word, Final Draft, Highland. R2: Celtx/
StudioBinder AV-script format, Avid iNEWS, Wikipedia/Taja.AI on lower thirds, Cuez,
Rundown Studio, Fiveable on documentary titles/graphics, Citavi. R3: WriterDuet/
antonschettini.com on multi-cam format, journalism.university on TV news scripts,
Avid Interplay Script Editor. R4: PromptSmart, SyncedCue, Teleprompter Pro, Padcaster
— plus this product's own `export.ts`/`sentences.ts`. R5: Descript Help (×2),
Netflix Partner Help Center Timed Text Style Guide and Localization/Dubbing spec. R6:
VirtualSpeech, SlideModel, Baruch CUNY (English); Marie et al. 2026, *Journal of
Language Teaching and Research* (Arabic, peer-reviewed); Teleprompter.com/RemoteCue
script-timer tools. R7: Descript-vs-Opus-Clip comparisons. R8: Netflix Partner Help
Center delivery specs; MASV and Frame.io naming-convention guides. R9: JoinBrands/
hashtagtools.io on YouTube Shorts metadata; YouTube's own Help Center (`support.
google.com/youtube`) on Shorts creation and custom thumbnails; overlaytext.com on
Reels/TikTok text-overlay convention. R10: Autocue's own tutorial page; MeyerPro,
BeverlyBoy, SyncedCue and Teleprompter.com on display/scroll conventions; Adorama on
lines-visible practice; Teleprompter Pro's and Teleprompter Mirror's own user guides
on cue markers and mirror mode; Descript Help on its built-in teleprompter; SlideModel's
free online teleprompter as the concrete Edit⇄Present precedent — plus this product's
own `roadmap.md` (Phase 3), `STUDIO-IDEA-ATLAS.md` (LIVE-002), `ReelsLens.tsx`, ADR
0015, and `export.ts`'s `toAutocue()`.
