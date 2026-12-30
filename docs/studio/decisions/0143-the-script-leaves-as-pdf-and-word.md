# ADR 0143 — The script leaves as PDF and Word

> **Addendum (2026-08-28) — the Word file defines its typography instead of leaving
> it to the reader (register row 63).** The owner opened the exported `.docx` and
> judged it plainly: "word export looks terrible… the text formatting needs to follow
> the standards for both langauges and not just some made up shit." (The PDF is
> accepted and untouched.) The re-grounding pass
> ([`research/docx-export-typography-standards.md`](../research/docx-export-typography-standards.md))
> generated a real file from the shipped code and read its XML: `docDefaults` was
> completely EMPTY, no `Normal` style existed, and not one `w:rFonts` appeared
> anywhere — the code asked for style NAMES (`Title`, `Heading1`) and never said what
> any style looks like, so every visual property was silently supplied by whatever
> copy of Word, Google Docs, or LibreOffice opened the file. That reader-dependent
> default IS the "terrible" formatting.
>
> **What ships now, every value transcribed from the standard, none invented:** a
> `styles` option on the `Document` (the package's own documented `DocumentDefaults`
> API — an unconfigured library, not an incapable one). Body: **Aptos 11pt** —
> Microsoft 365's own current default face at the one body size every source agrees
> on — with **Sakkal Majalla** in the complex-script slot (`w:cs`), Microsoft's own
> named body face for long Arabic documents, sized deliberately via `w:szCs` at the
> same 11pt (the corpus records the Arabic-reads-smaller nuance as modest and
> face-dependent, prescribing no bump — that dial waits for a native-speaker look).
> Rhythm: **1.08 line spacing, 8pt space after** (`w:line="259"`, `w:after="160"`) —
> modern Word's own defaults, the single feature most responsible for paragraphs not
> reading jammed together. A real **`Normal` style** is defined and every body
> paragraph names it (`w:pStyle`), so no reader falls back to its own idea of a
> default. **Title 28pt / Heading 1 16pt in `2E74B5` wear Aptos Display** — the
> sizes and accent are Word's own built-in values the library already emitted (the
> overrides restate them because a passed `run` replaces the library's default run
> wholesale); Heading 1 gains Word's built-in **12pt space before**, matching the
> corpus's "headings carry space above them". Page geometry (A4, 1in margins) stays
> exactly as it was, now DELIBERATE and test-pinned: A4 is the regionally-correct
> default for most of this studio's own audience including the Arab world (corpus
> §4).
>
> **Guards:** `exportDocx.test.ts` +5, red first (4 failed against HEAD for the
> right reasons; the geometry pin was green by design) — the tests unzip the real
> file and read `word/styles.xml` block-scoped, the same bytes-first discipline the
> Arabic tests set. **Honest limits:** a reader without Aptos or Sakkal Majalla
> installed substitutes silently — OOXML names one face per slot with no fallback
> chain; both faces ship with current Microsoft Office, which is the audience of a
> `.docx`. The Arabic file has still not been opened in real Microsoft Word (the
> standing look, unchanged below). And the Heading-1 12pt-before figure is
> transcribed from Word's own built-in style — the corpus attests the direction
> ("headings carry space above"), Word itself the number.

- **Status:** Accepted
- **Date:** 2026-08-27
- **Authority:** owner live review 2026-08-27, issue 19 of
  [`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md)
  — "and why don't we have export to pdf and word for the script" — plus the same
  message's goal directives. Built to the pass's stated rules: roots not patches, no
  invented implementations, conventional form only.
- **Grounding:** the discovery pass
  [`reference/owner-feedback-grounding-2026-08-27.md`](../reference/owner-feedback-grounding-2026-08-27.md)
  §T7, the binding build spec
  [`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
  §G6, and the corpus entry both rest on,
  [`research/script-export-pdf-word.md`](../research/script-export-pdf-word.md) (two
  passes, both 2026-08-27), with
  [`research/code-splitting-and-bundle-budgets.md`](../research/code-splitting-and-bundle-budgets.md)
  and [`research/shot-lists-av-scripts-and-paper-edits.md`](../research/shot-lists-av-scripts-and-paper-edits.md)
  reused rather than re-derived.
- **Builds on:** ADR 0002 (packs/formats are data), ADR 0035 §6 (formatting marks),
  ADR 0027 (the studio defers at the hand-off boundary), ADR 0128 (a failed act says
  so), ADR 0129 (the bundle budget in the gate — amended below), ADR 0130 (the lazy
  seam this reuses). **Amends** ADR 0129's `all JS` row; reverses nothing.

## Context

The studio could hand a writer a `.txt`, a `.md`, an email `.html`, a teleprompter
`.txt` and a whole `.ktb` project — and not one file the rest of the world opens
without being told what it is. PDF is a universal expectation across every script and
writing tool the corpus surveyed, with no exception found; a Word-compatible file is
just as universal. A script that cannot leave in either is a script the person who has
to read it aloud, or mark it up, or sign it off cannot receive.

The roadmap already carried "DOCX round-trip (the adoption wedge)" as an unscheduled
row. The owner pulled that thread forward and widened it to PDF.

## Decision

**Two new export presets, `export.pdf` and `export.docx`, as DATA at the seam every
other export already goes through** — `ExportPresetId`, the `EXPORT_PRESETS` registry
and a Format's own `shipPresets` (`packages/core/src/export.ts`,
`packages/packs/src/formats.ts`). No new architecture, and no capability that appears
for a project type nobody declared it for.

### 1. PDF ships as a print stylesheet, not a library

`File > Export > PDF (.pdf)` renders the manuscript into one element on the page and
calls `window.print()`. The browser's own print driver makes the PDF; the writer picks
"Save as PDF" in their own dialog.

**Why, with the numbers.** Every real client-side PDF library the corpus checked is
heavy enough to be a named complaint in its own community. jsPDF's own min+gzip size is
reported as ~95 kB by one source and 229.8 kB by another (the discrepancy is kept
honestly rather than resolved) — **either figure is a serious fraction of this studio's
whole 195 kB gzip entry budget on its own**. pdfmake carries a real, dated GitHub issue
titled "pdfmake makes my bundle size huge". pdf-lib is built for editing existing PDFs,
not composing new ones. html2pdf.js is flagged by its own comparison source as
unreliable for long documents — exactly the shape a multi-page script is. The
print-stylesheet route is the only zero-cost mechanism found: it is a CSS file, not a
library.

**What it costs, stated plainly.** The studio does not own the final step. "Save as
PDF" is a print-driver feature the browser exposes, not something a page controls, and
the page cannot know what the writer chose — so it claims nothing. That is the same
boundary the studio already keeps at every other hand-off (ADR 0027), not a new
compromise. Mobile browsers are weaker here too, which the corpus records.

**What the page does control, it does.** It prints the MANUSCRIPT, not whichever lens
happens to be open. Every block states its own direction. `document.title` is swapped
for the script's slug while printing, because Chrome, Edge and Safari all offer it as
the suggested filename — then put back on `afterprint`. And `print-color-adjust: exact`
keeps the writer's own highlight colours, which browsers strip by default.

**The named precedent is MDN's own Printing guide** (`@media print`, `@page`,
`print-color-adjust`). The corpus is honest that it could NOT confirm whether Notion's
or Obsidian's PDF export is print-driven or library-driven; neither is claimed as a
precedent here. What is claimed is the mechanism itself, which every browser ships.

### 2. Word ships as real OOXML, behind the lazy seam

`File > Export > Microsoft Word (.docx)` builds a real `.docx` with the `docx` npm
package (v9.7.1, actively maintained, works in the browser by its own account) —
reached through a dynamic `import()` inside the export handler, which is **ADR 0130's
already-shipped code-split seam pointed at a library instead of a screen**.

**The measurement §G6 required before this was scoped as safe, taken:** the encoder
chunk is **99.59 kB gzip (344 kB raw)**, in its own `exportDocx-*.js` chunk. The
always-loaded entry grew by **0.92 kB gzip** (176.57 → 177.49 kB against a 195 kB
limit) — the print route's own cost, nothing else. The package's widely-quoted 4.7 MB
figure is unpacked INSTALL size and, as the corpus predicted, has nothing to do with
what a bundler ships.

**The loading line** follows the studio's own delay-before-spinner precedent
(Excalidraw's 300 ms constant, already cited in the code-splitting entry): a warm cache
finishes well inside it and the writer sees nothing, which is right; a cold first click
over a slow connection gets an honest line instead of a menu row that appears dead. A
failure — a fetch that never arrives, an encoder that throws — becomes a notice the
writer must see (ADR 0128), never silence.

### 3. The shape is the manuscript form. The AV variant is deferred, on purpose

Both new destinations render one shared model, `manuscriptBlocks(doc)` (core, pure):
the document title, each section title, each body paragraph with the writer's marks,
and the held-beat cues — the single-column read-through `toPlainText` has always
printed.

The trade's OTHER real shape is the two-column AV script (video/visual beside
audio/narration, one row per synchronized moment — Celtx's own words, already in the
corpus). **It is a real, later, separate variant and is NOT built here.** §G6 warned
this fork must be decided deliberately rather than by accident of which serializer got
extended first; this is the deliberate decision, named so nobody re-discovers it
mid-build. Whoever builds it should treat it as a destination OPTION, not a replacement.

### 4. Arabic — the part that was checked, not assumed

The manuscript is bidi by construction, so an export that cannot carry direction is not
a smaller version of this feature, it is an unusable one for half the studio's content.

**Direction is decided per BLOCK, not per document.** A block whose letters are
predominantly Arabic is right-to-left; an English quote inside an Arabic script stays
left-to-right; a block with no letters at all (a year, a timecode) inherits the
document's own direction rather than guessing. One detector does this — the same
Arabic-share reading `documentIsPredominantlyArabic` and the Findings bidi check
already use, not a second one.

**For PDF**, each block carries an explicit `dir`, and the browser's own bidi algorithm
plus the studio's already-verified logical CSS do the rest. Stating the direction beats
`dir="auto"` where it is known — W3C's own recommendation — because a paragraph opening
on a digit or a Latin brand name would otherwise be typed LTR inside an Arabic script.

**For Word**, a right-to-left paragraph carries `ParagraphOptions.bidirectional`, which writes
the `w:bidi` Word itself writes, every run in it carries `rightToLeft` (`w:rtl`), and it says
nothing of its alignment. Word reads the alignment (`w:jc`) from the paragraph's own start, so a
paragraph that names none stands at its start, which in Arabic is the right. Microsoft's own words
([[MS-OE376] 2.3.1.13](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oe376/26ecf09a-0f0b-4574-9907-ebd1ddf3015f),
read 2026-12-30): "Left is the right side of a right-to-left paragraph, and right is the left side
of a right-to-left paragraph."

Until 2026-12-30 every such paragraph also carried `alignment: RIGHT`, the way round a report on
the package (`dolanmiu/docx#3419`) that nobody had tried against Word. That right is the left of
the page: every Arabic line of the script, the hand-off's Word file, the prep sheet and the guest's
sheet stood at the left, in Word, Pages and LibreOffice alike. The tables never had it. The library
says the same since `dolanmiu/docx#3587`.

A test unzips a real export and reads `word/document.xml`: every Arabic paragraph has `w:bidi`, and
the file has no `w:jc` at all.

### 5. Formatting, colours and filenames reuse what already ships

Bold, italic, underline and strikethrough become Word's own run properties. A highlight
becomes SHADING at the studio's exact tint rather than Word's fixed sixteen-colour
highlight palette, which has no teal and no purple — two of the studio's six swatches
would otherwise be snapped to something they are not. Both palettes are now exported
from one place in core (`MARK_HIGHLIGHT_HEX` / `MARK_TEXT_COLOR_HEX`) and read by the
email export, the print sheet and the Word encoder, so "Yellow" cannot come to mean
three things. `emphasis` stays unstyled everywhere, as it always has: it means vocal
stress, and neither paper nor Word has such a thing.

Filenames reuse `slugify()` untouched — `.pdf` and `.docx` are named exactly as `.txt`
and `.md` already are. ADR 0107's bilingual Arabic naming governs entry names INSIDE a
Hand-off ZIP, a different container with a different problem; changing what a
single-file download is called is a sweep across all seven presets, not something one
new preset decides on its own.

### 6. Which Formats get them — data, not a default

`LONG_VIDEO_FORMAT` and `SHORT_VIDEO_FORMAT` declare both ids: they are the two Formats
with a spoken, handed-off use for a printable script, which is what the owner asked
about. Newsletter, Thread and Article deliberately do NOT — not because they should
never have them, but because "add it everywhere because the studio only really has one
project type today" is exactly the hardcoding ADR 0002 and the
feature-availability-is-data rule exist to stop. Adding them later is one id in one
array, no code.

Both rows sit ahead of the greyed "Captions (.srt)" row, so the runnable rows read as a
block.

## What changed in the code

- `packages/core/src/export.ts` — two new `ExportPresetId` members and their registry
  rows; a declared `ExportRoute` (`text` | `print` | `docx`) with `exportPresetFacts`,
  `exportFilename` and the narrowing `isTextExportPreset`; `manuscriptBlocks` and
  `manuscriptPrintHtml`; the two mark palettes exported and the email export re-pointed
  at them (byte-identical output).
- `exportDocument()` now takes `TextExportPresetId`, not `ExportPresetId` — a caller
  that forgets PDF or Word fails to COMPILE rather than at a writer.
- `packages/packs/src/formats.ts` — the two ids on the two video Formats.
- `apps/studio/src/shared/printSheet.css` + `printScript.ts` — the PDF route.
- `apps/studio/src/shared/exportDocx.ts` — the Word encoder, the only module that
  imports `docx`, reached only by dynamic import.
- `apps/studio/src/features/session/StudioProvider.tsx` — `exportActiveDocument`,
  which now owns all three routes. It moved here from `AppShell` because two of the
  three are async and one can fail, and the notice slot lives here.

## Guards

- **Core**, `export.test.ts` (+19): block order and kinds, empty-block skipping, marks
  as runs, the four direction cases, the print HTML's element/class/dir per kind, its
  escaping, and the preset registry's own facts including the compile-time split.
- **Studio**, `shared/exportDocx.test.ts` (10): a real `.docx`, unzipped by hand from
  the ZIP central directory, read as `word/document.xml` — order, heading styles, every
  mark, and the Arabic cases, a `w:bidi` and no `w:jc` among them.
- **Studio**, `shared/printScript.test.ts` (10): one sheet as a direct child of
  `<body>`, per-block direction, the title swap and its restore, cleanup, no duplicate
  sheet — plus the stylesheet read as text (jsdom applies no stylesheet, so a rendered
  assertion about `@media print` is unavailable at any price).
- **Studio**, `app/scriptExportRoutes.test.ts` (10): the pack data really gates it, the
  File-menu rows run their presets and grey with the honest sentence, the budget config
  is coupled to the real chunk name, and **the only static `docx` importer is the lazy
  module itself** — the assertion that stops someone silently undoing the split.
- **Real browser**, `e2e/scriptExport.spec.ts` (2 × 3 engines, all green): the `.docx`
  really downloads and `ditto` extracts a real Word file containing the typed words;
  the encoder is absent from the page's resource timings before the click and present
  after; and with the engine emulating print media the app's `#root` computes to
  `display: none` while the sheet computes to `display: block`.
- **The bundle gate** (see the amendment below).

## The ADR 0129 amendment

ADR 0129's `all JS (gzip)` row summed every chunk, deliberately, so "a lazy chunk
growing without bound would still trip the total". The Word encoder breaks that row's
assumption: unlike `EditorPage`, which every writer loads, it is downloaded only by a
writer who exports Word, and charging 100 kB of optional encoder against the budget for
what a writer loads by USING the studio would make the number mean nothing.

So the row is **renamed to `all JS a writer loads (gzip)`** — same 385 kB limit, one
exclusion — and the encoder gets **its own row, `Word export chunk (gzip, on demand)`,
at 110 kB** against a measured 99.59 kB. Excluded is not unwatched: the chunk is still
gated, just against its own honest budget. `scriptExportRoutes.test.ts` pins the two
globs to each other and to the real module name, so a rename cannot leave the on-demand
row silently measuring nothing.

At this commit: entry 177.49 kB / 195 · all-JS-a-writer-loads 357.24 kB / 385 · Word
chunk 99.59 kB / 110 · CSS 28.54 kB / 30.

## Honest limits

- **The print dialog cannot be automated, by anything, anywhere.** It belongs to the
  operating system; Playwright cannot open or read it. Everything up to the call is
  proven in three real engines; the printed page itself is a human look. Recorded here
  rather than covered with a weaker assertion.
- **No Arabic `.docx` has been opened in real Microsoft Word.** The XML is asserted to
  carry exactly what Word writes for an RTL paragraph, and that is a strong check, but
  it is not the same as a person opening the file. Worth one look.
- **Mobile PDF is weaker**, per the corpus: several mobile browsers have no print-to-PDF
  sheet without extra steps. Not solved, not hidden.
- **The two-column AV script is not built** (§3 above).
- **DOCX IMPORT is a separate, later row** and is deliberately not folded in here.
  Every source the corpus found addresses GENERATING `.docx`; none addresses parsing an
  arbitrary incoming one back into editable structure, and no browser-side library
  surfaced that claims to solve it robustly. Export is bounded and shipped; import is a
  materially larger problem the roadmap is right to keep distinct.
- **The first Word click is slow on a cold cache** — a few hundred kilobytes fetched
  and parsed, once. That is the honest cost of not putting the encoder in the entry
  bundle, and the loading line is the answer to it, not a fix for it.
