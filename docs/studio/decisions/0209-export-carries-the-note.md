# ADR 0209 — The note goes out in the Word file and the PDF too

- **Status:** Accepted. Built, gated, and exported from a real Campaign in Chromium, with
  the `.docx` and the PDF read back out of their own bytes. Amended by ADR 0243 §7 (2026-12-30):
  the label is in the language of the writing, «ملاحظات» on an Arabic page.
- **Date:** 2026-09-05
- **Numbering:** 0209, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it. It is the highest plus one at the moment of
  the claim, which is what the ledger hands out; the numbers below it that no file carries
  are other branches' live claims, not free.
- **Authority:** ADR 0195's own list of what it did not do, first bullet — *"It does not
  put the notes in File ▸ Export ▸ Word or PDF. The trade hands over a Word file, so this
  is a real gap, not a completed thought: the seam is `export.ts`'s shared block model,
  which both the `.docx` and the PDF build from, and it is its own unit."* This is that
  unit. `NOW.md` §3 carried the same sentence as unowned work.
- **Grounding:** [`research/copywriting-deliverables-and-tools.md`](../research/copywriting-deliverables-and-tools.md)
  §1 — the copy deck is a word-processor document with a notes column beside the copy, and
  the same deck serves the client and the builder — and
  [`research/script-export-pdf-word.md`](../research/script-export-pdf-word.md) §b and §c,
  which are why the two destinations are a print stylesheet and the `docx` package rather
  than a PDF library. No new web research: the corpus already held every fact this unit
  needed, which is what the research-first rule is for.
- **Builds on:** ADR 0195 (the note, and where it is declared), ADR 0143 (one block model,
  two destinations), ADR 0002 (packs and formats are DATA), ADR 0027 (the hand-off recipe),
  ADR 0035 §6 (the writer's formatting runs), ADR 0129 (the bundle budget), ADR 0130 (the
  lazy encoder seam), FR-U216 (chrome is English).

## The three questions, answered before anything was built

**Does it augment the writer?** Yes, and it closes a gap the writer meets on the first
hand-off. The deck a copywriter sends is a Word document — that is the trade's own
convention, from all three practitioner sources — and until now the note beside a section
reached a recipient only through the hand-off folder or the hand-off page. A writer who
took the other route, `File ▸ Export ▸ Microsoft Word` or `▸ PDF`, handed over the copy
with the notes stripped out of it, and either re-typed them into Word by hand or sent the
designer a covering email: exactly the two habits pain 12 exists to remove. Nothing new is
asked of the writer here. The note they already wrote now travels in every file the studio
writes.

**Does it follow the studio's soul and purpose?** Yes. The note is the writer's own words,
printed where they put them, and nothing is derived, scored or invented. The CAPABILITY is
pack data, at the seam ADR 0195 already chose: `PublishRecipe.sectionNote`, read through
the project's own type, so a production kind whose recipe declares no note exports byte for
byte what it always exported — proved rather than asserted, three times over (below). And
it is one shape, not two serializers: the note is a fifth `ManuscriptBlockKind`, so the
Word encoder and the print sheet cannot disagree about it any more than they can disagree
about a paragraph (ADR 0143).

**Is it verified and grounded?** Yes. The seam was read on the branch before anything was
written (`packages/core/src/export.ts`'s `manuscriptBlocks`, consumed by
`manuscriptPrintHtml` for the PDF and `apps/studio/src/shared/exportDocx.ts` for Word); the
wording is the deck's own line, not a new one; the bold label is the convention the
hand-off page already uses for this exact label; and the whole thing was then run in
Chromium against a real Campaign, both files opened, and the paragraphs read back out of
`word/document.xml` and out of the PDF's own text layer.

## What shipped

### One new block kind, and one option that turns it on

`ManuscriptBlockKind` gains `'note'`, and `manuscriptBlocks(doc, options?)` takes
`ManuscriptNoteOptions` — one field, `sectionNote: { label }`. The note is **passed in,
never read off the document unasked**, which is the same posture `toMarkdown` already takes
for the deck (ADR 0195). Absent the option, a document full of notes produces the blocks it
has always produced.

`manuscriptPrintHtml`, `scriptDocument`, `scriptDocxBytes` and `printScript` each take the
same option and hand it straight down. Nothing else in either destination changed.

**Where the note goes:** after the copy it belongs to — after the section's paragraphs and
its held-beat cues, the last thing in its section. That is the position `markdownSectionBlock`
already uses for the deck and the position `editorHandoffHtml` already uses for the page,
so a reader who has seen one has seen all three.

**What it says:** `Notes: <the writer's note>` — byte for byte the line the deck's own
`copy.md` prints, so the Word file and the deck cannot read differently. The label wears a
**bold** mark rather than a paragraph style of its own: the hand-off page already draws this
exact distinction with `<strong>`, both destinations render marks already (ADR 0035 §6), and
in a flowing Word paragraph nothing else would keep the recipe's word from reading as the
writer's prose. On paper it takes `.pr-note` — the smaller UI face `.pr-cue` already uses
for a line that is *about* the work rather than part of it.

**Where the declaration comes from:** the project's TYPE names a hand-off recipe, and the
recipe either declares the note or does not — `findPublishRecipe(type.publishRecipeId)?.sectionNote`,
resolved in `StudioProvider`'s `exportActiveDocument` beside the two routes that use it.
No second idea of which kinds carry a note was created.

### The Arabic

The direction of the note block is read off **the writer's own words**, not off the English
label in front of them: an Arabic note prints right-to-left in both files even inside an
otherwise English document, and the label lands where a right-to-left paragraph starts. In
the `.docx` that is `w:bidi` on the paragraph and `w:rtl` on the runs (ADR 0143 §4), and on paper it is `dir="rtl"` on
the block, which is the whole RTL story for the print route.

The label itself is the recipe's OWN word, not its Arabic overlay, and that is a decision
rather than an oversight: `File ▸ Export` has no packet-language chooser to pick an overlay
with — the Hand off view is the surface that does (`publishRecipeFor`, ADR 0101/0102) — and
the studio's chrome is English (FR-U216). The writer's note is untouched in whichever
language they wrote it.

## What this does NOT do, and why

- **A note that goes out in a `.docx` comes back in as an ordinary paragraph.** ADR 0174's
  round trip reads what the encoder wrote, and Word has no field for "this paragraph is a
  note" that the studio could write and read back. So a Campaign exported to Word and
  re-imported (ADR 0179) returns the note as body text under its section. Named here rather
  than papered over; the `.ktb` project file is, as always, the thing that carries a whole
  document (ADR 0012). Closing it would mean inventing a private convention in somebody
  else's file format, which is not a trade this unit is willing to make for a route a
  writer takes rarely and knowingly.
- **It does not translate the label per export.** Reasons above; it is one line of data
  away the day `File ▸ Export` grows a language choice.
- **It still does not own the print dialog.** ADR 0143's limit stands: the studio renders
  the sheet and calls `window.print()`; the writer picks "Save as PDF" in their own dialog,
  and the page cannot know what they chose.
- **It adds no findings, no checks and no gate.** A section without a note is an ordinary
  section, exactly as ADR 0195 left it.

## Guards this unit answered

- **Vocabulary (ADR 0039).** No new reserved word. "Notes" is the label ADR 0195 already
  declared on the campaign's recipe; this unit prints it in two more places and coins
  nothing.
- **Precedents (ADR 0046 addendum).** No new surface file: `.pr-note` is a rule in the
  print sheet whose head comment already cites `research/script-export-pdf-word.md`, and
  the note's form is the deck's own notes column (research §1), which ADR 0195 cited when
  it built the same line for the deck and the page.
- **Availability is data per project type.** The capability is read from
  `PublishRecipe.sectionNote` through the project's type — the same seam the Inspector card
  and the deck read — so a second project type gets this right by declaring it, and a type
  that declares nothing gets exactly the export it had.
- **Size (ADR 0129).** No new dependency and no new module: a block kind, one option
  threaded through four functions, and one CSS rule. `.size-limit.json` untouched; the
  measured numbers are in the walkthrough below.
- **New tests.** `packages/core/src/export.test.ts` — the note absent without the option,
  the blocks and the print HTML byte-identical to a document with no notes at all, the
  position after the cues, the bold label, whitespace skipped, the direction read off the
  note, the Arabic paragraph, the escaping. `apps/studio/src/shared/exportDocx.test.ts` —
  `word/document.xml` byte-identical without the option, the bold label present with it,
  and one right-to-left paragraph for an Arabic note in an English script.
  `apps/studio/src/app/exportCarriesTheNote.test.ts` — the declaration read through the
  REAL project types, and the video project's sheet byte-identical to the sheet it always
  was.

## The browser walkthrough

Chromium at `/opt/pw-browsers/chromium`, a fresh Campaign at `localhost:4300`, 2026-09-05.
Written up in [`reference/export-notes-walkthrough-2026-09-05.md`](../reference/export-notes-walkthrough-2026-09-05.md),
which carries the paragraphs read back out of both files, the video project's own export,
and the two honest limits of the run.
