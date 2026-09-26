# ADR 0179 — A Word file comes back in as a document

- **Status:** Accepted; §1 superseded in part by ADR 0244 point 1 (2026-09-26): a file brought in as a material is kept as well as read
- **Date:** 2026-09-04
- **Numbering:** 0174 and 0175 are already claimed on unpushed sibling branches, so this
  unit takes **0179** rather than 0176 — deliberately not `max + 1`, which is the one
  choice two parallel threads are guaranteed to make at the same moment. 0176, 0177 and
  0178 are left for the three units scanning alongside this one. Verified by
  `git ls-tree` over every remote ref immediately before committing and again before
  pushing.
- **Authority:** the owner, 2026-09-04, twice in the same hour: "we can't wait for one
  thing just to finish, the studio needs to be consistently being enhanced", and then
  the question this ADR answers in §1 — "where does the word file import, as a script or
  a material". Adopted from `roadmap.md`'s live row, "DOCX round-trip — the EXPORT half
  SHIPPED 2026-08-27 (ADR 0143); the IMPORT half stays live and unscheduled."
- **Grounding:** [`research/docx-import-what-comes-across.md`](../research/docx-import-what-comes-across.md)
  (2026-09-04), reusing [`research/script-export-pdf-word.md`](../research/script-export-pdf-word.md)
  and [`research/docx-export-typography-standards.md`](../research/docx-export-typography-standards.md)
  rather than re-deriving them.
- **Builds on:** ADR 0143 (the Word export, whose own Honest limits named this row), ADR
  0130 (the code-split seam), ADR 0129 (the bundle budget), ADR 0013 (one fact, one
  home), ADR 0014 (the single continuous canvas), ADR 0004 (no invented value), ADR 0128
  (a failed act says so), ADR 0012 (`.ktb` is what carries a whole document). Reverses
  nothing.

## The three questions this was decided against

The owner set them on 2026-09-04, for everything: **does it augment the writer · does it
follow the studio's soul and purpose · is it verified and grounded.** They are answered
here in that order, because they decided the shape rather than describing it afterwards.

**Does it augment the writer?** A writer arrives with work already written. Until today
this studio could hand them a `.docx` and could not take one back, so the only way in
for a Word draft was to select it in Word and paste it — losing every heading and every
mark, one document at a time. The gain is not "a supported file type": it is that the
thing a writer already has stops being the thing they have to retype.

**Does it follow the studio's soul and purpose?** Two of the studio's own laws decided
the design and one of them narrowed it. There is exactly ONE way into this studio for a
file that is not a project (`File ▸ Import older writing`), so Word joins that route
rather than getting a second door (ADR 0013). And the canvas is one continuous page (ADR
0014), so a `.docx`'s page furniture — a running head, a footnote pinned to the bottom of
a page — has no place to be, which is a real answer and not a shortfall.

**Is it verified and grounded?** Every mapping below comes from a source named in the
corpus entry or from bytes this repository can read back, and the round trip is a test
over a real `.docx` this studio's own encoder produced, not an assertion about objects.

## 1. It lands as a DOCUMENT, and the model settles it

The owner asked whether a Word file arrives as a script or as a material. **A document.**
Not a preference — there is no other honest answer in the model as it stands:

- **Materials hold typed text, never files.** `MaterialItem` is `{ id, title, sources,
  body }` (`packages/core/src/document.ts`) — `sources` are free-text citations
  (`MaterialSource.text`, ADR 0170) and `body` is "a quote, an excerpt, or a note".
  Nothing anywhere in the document model stores a file, an attachment or a byte. Putting
  a whole Word document into `body` would be putting a manuscript into a field built for
  one passage.
- **Materials are excluded from every manuscript export by design** — `manuscriptBlocks`
  says so in its own comment. A Word file imported as a material could never be exported
  again, so "round trip" would be false the moment it was written down.
- **The one file route already produces documents.** `prepareBackCatalogueFile` turns a
  `.txt` or `.md` file into a `StudioDocument` in the project and Format the writer picks
  (`packages/core/src/backCatalogueImport.ts`); its own test asserted that `archive.docx`
  was rejected as `unsupported-file`. That rejection is what this unit removes.

So a Word file becomes a document in the project and Format chosen in the same panel,
which is also why this needs no per-project-type wiring: the Format list on that panel is
pack data already (ADR 0002), so a Campaign takes a Word file exactly as a video project
does, with no id hardcoded anywhere.

**No new surface, and no drop target on the canvas.** The change to what a writer sees is
three things: the command reads `Import older writing (.txt, .md, .docx)…`, the file
picker accepts `.docx`, and a file that left something behind says what. A drop target on
the editor was considered and refused: the canvas is an editable ProseMirror document, so
a file dropped on it means "insert here" as readily as "open this", and a second entrance
to one act is what ADR 0013 exists to prevent.

## 2. What comes across, and what does not

The reader is the exact mirror of the encoder ADR 0143 shipped. `Title` is the document's
title; every `Heading 1`–`Heading 9` opens a section; every other paragraph is a body
paragraph of the section it falls in; paragraphs before the first heading open a section
of their own, which is the same "prelude" rule the Markdown branch has always used, so a
headingless Word file and a headingless Markdown file land identically. All six marks —
bold, italic, underline, strikethrough, highlight, colour — come across as `TextMark`
spans, and neighbouring runs carrying the same mark are merged, because Word routinely
cuts one bold sentence into a dozen runs.

**Headings are matched by what a style is NAMED, not by its id.** OOXML keeps the
built-in English name (`heading 1`, `Title`) in `w:name` whatever the localised style id
is, so `word/styles.xml` is read and the id is only a fallback. A reader matching
`Heading1` directly loses every heading in a file written in a localised Word.

**Direction is not read from the file, on purpose.** This studio decides direction from
the words themselves (`documentIsPredominantlyArabic`, ADR 0143 §4), so an Arabic
paragraph comes back right-to-left because it is still Arabic — not because the `.docx`
said `w:bidi`. That is why the round-trip test asserts codepoints, diacritics included,
and does not assert a direction flag. What the reader DOES take from the file is the
complex-script property pair OOXML keeps beside the Latin one — `w:bCs`, `w:iCs` — which
the corpus entry names as the thing a naive mapper half-implements: read `w:b` alone and
Arabic bold arrives as plain text.

**Two decisions where the honest answer was not the obvious one.**

- **Tracked changes are taken as ACCEPTED, and the panel says so.** This is Pandoc's own
  default (`--track-changes=accept`) and what Word shows a reader who has not turned
  markup on. It had to be an explicit policy: the corpus entry records a real, documented
  defect in another reader whose "just read the text" path silently TRUNCATES prose under
  an unaccepted revision. A silent guess here corrupts the writing.
- **A colour this studio does not have is reported, never snapped.** Word's `cyan` is not
  this studio's `teal` and its `magenta` is not `purple`; mapping them would put a value
  on the page the writer never chose (ADR 0004). Only the four highlight names that are
  literally the same word are taken.

**Footnotes are demoted, not dropped.** A footnote is page-bound and the canvas has no
pages, so the notes are collected into a final section titled `Footnotes`, in the file's
own order. The named precedent is Google Docs' own pageless mode, which does exactly
this in its Help Centre's own words; headers and footers it calls structurally
impossible, which is why those are the one thing here that is genuinely reported as lost
rather than moved. **A table's words come across as paragraphs** and only its grid is
lost — losing a writer's sentences because they sat in a two-column layout is the wrong
trade for a writing studio.

**Nothing is lost silently.** Whatever had no home is named on that file's own line in
the results list, in plain words: `Not brought across: table layout (the words in the
cells came across); pictures.` A writer who is not told cannot go back and get it.

## 3. The round-trip contract, and what it does NOT cover

**Export a document to `.docx`, import that file, and the manuscript is the same
manuscript** — title, section titles, body paragraphs, and every mark on the same words,
in English and in Arabic. `apps/studio/src/shared/docxRoundTrip.test.ts` proves it by
packing a real file with the shipped encoder and reading it back with the shipped reader:
no stubs, no object-model assertions, actual ZIP entries inflated and actual XML parsed.
A fixture carries all six marks, an Arabic paragraph with diacritics, and a
mixed-direction line with a Latin brand name and a date inside Arabic.

It covers the MANUSCRIPT, which is all it could: that is what the export writes. Materials,
comments, promises, breath marks and held beats never enter a `.docx`, so they cannot come
back out of one — `.ktb` is the file that carries a whole document, and always was (ADR
0012). Stated rather than implied, so "round trip" cannot be read wider than it is.

## 4. It costs no library and almost no bundle

A `.docx` is a ZIP of XML and both halves are already in every browser this studio
supports: `DecompressionStream('deflate-raw')` inflates the entries and `DOMParser` reads
them. **No dependency was added**, so there is no licence to clear and no supply chain to
inherit — the same reasoning ADR 0143 used to send PDF through the browser's own print
driver rather than buy a 100 kB encoder. The forty lines of ZIP central-directory reading
are the ones `packages/core/src/zip.ts` already writes archives with.

Measured, both ways, because the entry budget is this studio's tightest. Imported
statically the reader put **2.68 kB gzip into the entry** (191.30 → 193.98 kB against a
195 kB limit), leaving one kilobyte of headroom for everything after it. So it is reached
through ADR 0130's dynamic-import seam, exactly as the Word encoder is: **entry 192.00 kB
(+0.70), all-JS-a-writer-loads 381.92 kB (+3.15), its own chunk 5,861 bytes raw.** ~~No new
`.size-limit.json` row: unlike the 100 kB encoder, this chunk is small enough that the
general row is the honest place to watch it.~~ **Wrong, corrected the same day** — a chunk
a writer loads only on demand does not belong in the total a writer loads, whatever its
size, and leaving it there is what put this unit over once `main`'s Arabic work met it.
It has a row of its own; the addendum at the end of this file has the numbers, and
[ADR 0182](0182-a-brief-usually-arrives-as-a-file.md) §5 measures what the brief's own
file import added on top of it.

## What changed in the code

- `packages/core/src/backCatalogueImport.ts` — `ImportedBlock`; `sectionsFromBlocks`, the
  inverse of `manuscriptBlocks`; `prepareBackCatalogueWordFile`; `docx` in
  `BackCatalogueSourceFormat` and in the one unsupported-file sentence; the document
  shape both branches now build through one function.
- `packages/core/src/document.ts`, `ktb.ts` — `importRecord.sourceFormat` takes `'docx'`,
  and the `.ktb` reader accepts it, so an imported Word file survives a project archive.
- `apps/studio/src/shared/importDocx.ts` — the reader: ZIP, XML, styles, runs, marks,
  footnotes, and the list of what was left behind. The only new module.
- `apps/studio/src/features/session/StudioProvider.tsx` — the `.docx` branch of
  `importBackCatalogue`, behind a dynamic import; `left` on `BackCatalogueFileResult`.
- `apps/studio/src/app/commands.ts`, `pages/library/LibraryPage.tsx`,
  `pages/library/BackCatalogueImport.tsx` + `library.css` — the label, the `accept` list,
  and the line naming what did not come across.

## Guards

- **Core**, `backCatalogueImport.test.ts` (+9): the Title/Heading/prelude mapping, the
  filename fallback, mark offsets over a joined body, the merge of Word's split runs, the
  `importRecord`, and the three refusals.
- **Studio**, `shared/importDocx.test.ts` (15): a localised-style file, deep headings,
  the ISO 29500 **Strict** namespace as well as Transitional, `w:bCs`/`w:iCs`, the
  refusal to invent a swatch, a table, a tracked change, a hyperlink, a footnote with
  Word's own separator skipped, a list, a picture, a running head, tabs and breaks, and
  four unreadable files. Fixtures are built with core's own `zipArchive`, which writes
  STORED entries — so the reader is proved on method 0 here and on method 8 by the round
  trip.
- **Studio**, `shared/docxRoundTrip.test.ts` (5): §3's contract on real bytes, including
  the empty "nothing was left behind" list for a file this studio wrote itself.

## Honest limits

- **No imported file has been opened from a real Microsoft Word, Google Docs or Pages
  export.** The fixtures are OOXML this repository writes and reads; the reader is built
  to a specification and to a research pass, and every mapping is tested — but the first
  file a writer brings will be the first file from a foreign writer. Worth one look, and
  it is the same limit ADR 0143 recorded on the export side, which is still open.
- **A file with no `Title` style takes its title from the filename**, even when it opens
  with a Heading 1 that is plainly the title. The rule was chosen because it never breaks
  the round trip; a writer renames the document in one click.
- **Images, headers and footers do not come across at all** — reported, not carried.
  There is no image in this studio's document model to carry them into.
- **A ZIP64 package is refused** rather than read. `.docx` files at the size a writer
  produces are not ZIP64; a file that is says so plainly instead of failing strangely.
- **The export's own soft line break is unchanged and remains a known asymmetry**: a
  single newline inside a paragraph is written into `w:t` rather than as `w:br`, so it
  survives this round trip but Word itself renders it as a space. It is an export defect,
  not an import one; recorded in `open-questions/B-left-open-on-purpose.md` rather than
  fixed inside an import unit.

## Addendum, 2026-09-04 — what the merge from `main` cost, and where it was paid

Merging `main` (the four Arabic units and the dependency-config unit) into this branch put
the bundle over on both rows the studio watches. Measured, not guessed: `main` at
`8b60984` builds an entry of **194.3 kB** and **384.24 kB** of all-JS; this branch merged
on top built **195.05** and **387.5**, against budgets of 195 and 385 (ADR 0129). The
budgets were not raised — the rule is that a number is only moved by an ADR that argues
for it, and nothing here argues for one. Two cause-level cuts brought it back:

- **The reader wears its own on-demand row.** `importDocx.ts` was already reached only
  through `import()`, but it was still counted inside "all JS a writer loads", so a
  chunk nobody loads until they open a Word file was charged to every writer. It now has
  a `Word import chunk (gzip, on demand)` row of its own (2.59 kB against 10 kB) and an
  exclusion, exactly as the encoder and the Arabic stem list do. `scriptExportRoutes.test.ts`
  holds the row, its glob, and the requirement that the provider reaches it dynamically
  and statically imports nothing from it.
- **The Word conversion moved into a module of its own**, `packages/core/src/backCatalogueWordImport.ts`
  (`sectionsFromBlocks`, its two helpers, `prepareBackCatalogueWordFile`, and the
  `ImportedBlock` types). This is the cut that actually mattered, and the first attempt —
  just moving the `prepareBackCatalogueWordFile` CALL behind the dynamic import — recovered
  only 23 bytes, which is what proved the cause: Rollup assigns a whole MODULE to the entry
  chunk once anything in the entry reaches it, and the text half of the same file is entry
  code. Splitting the module is what moves the code. Entry: **194.6 kB**, all-JS **384.54 kB**,
  both green, and this unit's true entry cost over `main` is ~300 bytes rather than ~750.

The same merge put `docs/studio/roadmap.md` 196 bytes over its 48,000-byte record budget,
and that half was answered in the branch's own history by the archive move at `3df08ef`:
the shipped rows of the native mobile shell and the public website moved VERBATIM to
[`../reference/roadmap-archive-2026-09.md`](../reference/roadmap-archive-2026-09.md),
leaving the file at 42,167 bytes. Nothing was thinned and that budget was not raised
either. This unit's own DOCX row stays live because half of it — cross-panel drag-to-link
— has not shipped.
