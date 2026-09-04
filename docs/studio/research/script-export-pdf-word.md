# Script export to PDF and Word — the real landscape, and the honest browser cost

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY + implementation-landscape pass. **CONFIRMED PDF is a universal expectation** across every script tool checked (Final Draft, Scrivener, Docs, Word); Word-compatibility is universal too but the mechanism splits — Final Draft exports RTF (not native `.docx`), Scrivener's Compile targets native `.docx` directly, both real precedents. **The print-stylesheet/`window.print()` route is the only zero-bundle-cost PDF mechanism** (MDN's own `@media print`/`@page`/`print-color-adjust: exact`); every real client-side PDF library found (jsPDF, pdfmake, pdf-lib, html2pdf.js) carries a genuine, named community cost complaint, and jsPDF's own reported min+gzip size (~95–230 kB depending on source, both kept as an honest discrepancy) alone threatens this studio's 195 kB/400 kB bundle budget — resolved by ADR 0130's own already-shipped lazy-load seam (load the library only on the Export ▸ PDF click), not by avoiding the feature. The `docx` npm package is the dominant, actively-maintained DOCX-generation option, but its bundle weight (distinct from its 4.7 MB unpacked INSTALL size, which is not the same number) could not be confirmed and is flagged for direct measurement. **Round-trip DOCX import is confirmed a separately, much bigger problem** with no library found addressing it — correctly left unscheduled by the roadmap. The exact data seam: `packages/core/src/export.ts`'s `ExportPresetId`/`EXPORT_PRESETS` registry and `Format.shipPresets` pack data. Checked 2026-08-27. **Second pass, 2026-08-27 (build-wave grounding):** the `docx` package's own real RTL API, `ParagraphOptions.bidirectional: boolean` (confirmed against its own source), CONFIRMED alongside a real, dated, currently-open bug (`dolanmiu/docx#3419`) that `bidirectional` alone leaves text left-aligned — the evidenced mitigation is pairing it with an explicit `alignment: AlignmentType.RIGHT`, a real testable gate obligation for an Arabic-script export, not an assumption.

**Date checked: 2026-08-27. DISCOVERY + implementation-landscape pass** — grounds
`reference/owner-feedback-2026-08-27.md` item 19: "why don't we have export to pdf and
word for the script." The roadmap already carries an unscheduled "DOCX round-trip (the
adoption wedge)" row; this pass widens it to PDF and reports the real landscape rather
than assuming PDF+DOCX is the answer. Reuses rather than repeats
[Shot lists, AV scripts, and paper edits](shot-lists-av-scripts-and-paper-edits.md) (AV
script anatomy) and
[Code-splitting, bundle budgets, and loading states](code-splitting-and-bundle-budgets.md)
(the lazy-load seam and the studio's own hard budget numbers).

---

## (a) What real script/writing tools export, and whether PDF+DOCX is the standard pair

**CONFIRMED, PDF is universal; DOCX/Word-compatible is near-universal but often via RTF,
not native `.docx`.**

| Tool | PDF? | Word-compatible? | Source |
|---|---|---|---|
| **Final Draft** | Yes — direct PDF export | **RTF**, not native `.docx` — Final Draft's own KB states export produces `.rtf`, openable in Word or any RTF-aware processor | Final Draft's own knowledge base, "How can I export my script to Microsoft Word or other word processors?", fetched 2026-08-27 |
| **Scrivener** | Yes — Compile ▸ PDF | **Native `.docx`** — Compile ▸ "Microsoft Word (.docx)" is a real, direct target, not RTF | Literature & Latte's own blog, "Scrivener and Microsoft Word: Importing & Exporting," fetched 2026-08-27 |
| **Google Docs** | Yes — File ▸ Download ▸ PDF | Yes — File ▸ Download ▸ Microsoft Word (.docx), native | general knowledge, corroborated by the corpus's own `export-destinations-and-primary-actions.md` |
| **Word** | Yes | Native (it IS the format) | — |
| **Notion, Ulysses** | Yes (PDF export exists in both) | Ulysses exports RTF/Word-compatible via its own export panel; not independently re-verified this pass | search-aggregated |

**Verdict: PDF is a universal expectation across every script/writing tool surveyed with
no exception found.** Word-compatibility is ALSO universal, but the MECHANISM splits:
some tools (Scrivener) generate native `.docx`; others (Final Draft) generate RTF and
rely on Word's own long-standing RTF support rather than writing the OOXML format
directly — **RTF-as-the-Word-compatible-format is itself a real, legitimate, lower-effort
precedent**, worth weighing against native `.docx` generation (§c) rather than assuming
`.docx` is the only way to satisfy "opens in Word."

## (b) How local-first browser apps ship PDF export in practice — real named examples and honest cost

**Two real mechanisms found, with a third (server-side) explicitly out of scope for a
local-first, no-backend studio:**

1. **The print-stylesheet / browser-print route** (`window.print()` + `@media print`
   CSS). Real, standard, ships in every browser with zero added JS: `@page` controls page
   size/margins, `@media print` hides chrome and reflows content for paper, and modern
   Chrome/Edge support `print-color-adjust: exact` to keep intentional colour (MDN's own
   "Printing" guide, fetched 2026-08-27). **Cost: effectively zero bundle weight** — it
   is a CSS file, not a library. **Real limitation, stated by multiple sources
   independently**: "this will not work" the same way on mobile browsers (no native
   print-to-PDF sheet on most mobile OSes without extra steps), and the OUTPUT is
   whatever the user's own OS print dialog produces ("Save as PDF" is a print-DRIVER
   feature the browser exposes, not something the web page controls directly) — so the
   page can steer LAYOUT precisely but not force a specific save-as-PDF UX; a user must
   still choose "Save as PDF" in their own OS print dialog.
2. **A client-side PDF-generation library**, several real, named, actively-discussed
   options:
   - **jsPDF** (`parallax/jsPDF`) — the most commonly cited "pragmatic browser choice."
     Size claims found this pass DIVERGE by source, an honest discrepancy kept rather
     than silently resolved: one 2026 comparison piece states jsPDF is "**~150 KB
     minified, ~95 KB minzipped**" (a GitHub PR discussion thread, `parallax/jsPDF#3054`,
     fetched 2026-08-27); a separate aggregated comparison (Nutrient's own 2026 blog,
     fetched 2026-08-27) states "**jsPDF achieves a gzip bundle size of 229.8 kB**." Both
     numbers could not be independently confirmed against Bundlephobia's own live page
     this pass (it is a JS single-page app; a direct fetch returned no numeric data) —
     kept as an honest gap. **Either number is a serious fraction of this studio's own
     hard 195 kB gzip ENTRY budget and a meaningful fraction of its 400 kB all-JS
     budget** (ADR 0129) — the order of magnitude, not the exact figure, is what
     matters for the budget decision.
   - **pdfmake** — built on the PDFKit engine, a declarative JSON document description.
     A real, dated GitHub issue titled literally "pdfmake makes my bundle size huge"
     (`bpampuch/pdfmake#1181`) — a genuine, named, community-reported cost complaint, not
     a inferred risk.
   - **pdf-lib** — positioned by multiple sources as the lighter-weight option, with "no
     external dependencies" cited as its own selling point — but its own stated primary
     use case is EDITING/MERGING existing PDFs, not composing a new richly-laid-out
     document from scratch (Joyfill's 2025 open-source-PDF-library comparison, fetched
     2026-08-27) — a real, better-fit-for-a-different-job caveat, not a straightforward
     smaller substitute for jsPDF's job here.
   - **html2pdf.js** — renders HTML to a canvas then to PDF; the same source flags it as
     unreliable for long documents ("long pages can slow down the browser or fail to
     render because it uses a large canvas") — a real, named risk for a multi-page
     script, which is exactly the shape of document this feature would export.
3. **Server-side PDF generation** — out of scope by construction: this studio is
   local-first with no backend (`local-first-data-safety.md`), so any server-rendered
   route is a different product shape, not a variant of this feature.

**The honest cost, stated plainly**: EVERY real client-side PDF library found this pass
is heavy enough to be a genuine, named concern in its own community, and the two most
commonly cited figures for the most commonly recommended one (jsPDF) both meaningfully
threaten this studio's own bundle budget on their own. **The print-stylesheet route is
the only zero-cost mechanism found** — its tradeoff is control (the user's OS produces
the final file, not the studio's own code) and mobile support, not bundle weight.

## (c) DOCX in the browser — real libraries, sizes, maintenance, and the import-is-a-different-problem finding

**CONFIRMED, one clearly dominant, actively-maintained named library, with a real
maintenance-status caveat and — separately — a confirmed, larger scope gap for
round-trip import:**

- **`docx`** (the npm package literally named `docx`) — the dominant, most-discussed
  option for GENERATING `.docx` files from JS/TS, explicitly "works for Node and on the
  Browser" (its own npm page, fetched 2026-08-27). **Actively maintained**: version 9.7.1
  published within the last three months of this check, 752 dependent projects on npm at
  time of check. **Size, an honest and important distinction**: npm reports its
  **unpacked install size as 4.7 MB** — this is NOT the same number as a minified+gzipped
  BROWSER bundle size (the install-size figure counts source, types, docs and
  node_modules-adjacent artifacts that a bundler tree-shakes away); this pass could not
  independently confirm `docx`'s actual min+gzip bundle contribution via Bundlephobia
  (same JS-SPA fetch limitation as jsPDF above) — **flagged as a real unknown a build
  brief must measure directly** (e.g. `pnpm --filter @katib/studio run size` after a
  trial lazy import) before committing to it, rather than assumed safe or assumed too
  heavy from the install-size figure alone.
- **`docxtemplater`** — a real, longer-maintained (8+ years, per its own site)
  alternative, but its own model is TEMPLATE-FILLING (start from an existing `.docx`
  template, substitute placeholders) rather than composing a document's full structure
  from scratch — a different fit than this feature's need (compose a fresh script
  document with sections/headings), noted as a real option but not the closer match.
- **Round-trip IMPORT is a separately, much bigger problem — CONFIRMED, not assumed.**
  Every source and library found this pass addresses GENERATING `.docx` output; none
  addresses PARSING an arbitrary incoming `.docx` back into editable structured content
  in the browser (the roadmap's own "DOCX round-trip" framing already anticipates this,
  and this pass's search found nothing that closes the gap) — reading OOXML's own
  complex zipped-XML format faithfully (styles, track changes, nested structures) is
  widely understood in the trade as substantially harder than writing a simple one, and
  no browser-side library surfaced this pass claims to solve it robustly. **This pass's
  own honest scope note**: export-only (write a `.docx` from the studio's own known,
  simple document model) is a bounded, real, achievably-scoped feature; round-trip
  import is a materially larger, separately-scoped one the roadmap is already right to
  keep unscheduled and distinct.

## (d) What a handed-off video-script document conventionally looks like in PDF/Word

**Reused, not re-researched — already settled by this corpus.**
`shot-lists-av-scripts-and-paper-edits.md` already establishes the AV script's real
anatomy: **a two-column table** (video/visual on one side, audio/narration on the other),
one row per SYNCHRONIZED MOMENT/BEAT (Celtx's own words, already quoted in that entry) —
distinct from a plain manuscript-style single-column export. A PDF/DOCX export of a
**Video script** Format would plausibly want to offer the two-column AV-script LAYOUT as
one destination option (reusing the already-derived shot/delivery data this studio
tracks per section) alongside a plain single-column "script as written" layout (the
manuscript shape `toPlainText`/`toMarkdown` already produce, §e below) — a data/format
decision for a build brief, not resolved here; flagged so the export feature is not
designed assuming only one script SHAPE exists.

## (e) The studio's own existing seam, and the lazy-loading answer to the honest cost

**The exact shipped extension point**: `packages/core/src/export.ts`'s `ExportPresetId`
union, the `EXPORT_PRESETS` registry (`export.ts:605-636`), and `Format.shipPresets`
(pack DATA naming which presets a Format offers, ADR 0002) are the one seam every export
format already goes through — `.txt`/`.md`/`.html`(email)/the autocue `.txt` are all
already serializers registered exactly this way, format-aware and format-declared, never
hardcoded per project type. A `.pdf`/`.docx` addition is DATA at this same seam: a new
`ExportPresetId`, a new `EXPORT_PRESETS` row, and the Video Script Format's own
`shipPresets` array gaining the new ids — the same shape as every existing row, no new
architecture.

**The honest-cost answer this studio already has, and already cited as a candidate
for exactly this kind of feature**: `code-splitting-and-bundle-budgets.md` (already in
this corpus, ADR 0130's own basis) establishes the code-split seam is real and already
shipped (`EditorPage`/`LibraryPage`'s `React.lazy` boundary) — **a heavy export library
CAN load ONLY when the writer actually clicks "Export ▸ PDF" or "Export ▸ Word,"** via a
dynamic `import()` inside the export command's own `run` handler, never touching the
195 kB entry budget or the always-loaded 400 kB all-JS figure at all. This is the
mechanism that makes jsPDF's or `docx`'s real weight (§b, §c) a NON-blocking cost rather
than a disqualifying one — the same reasoning ADR 0130 already used for its own
code-split unit. The remaining honest question for a build brief is the ONE-TIME
download-and-parse delay a writer feels the first time they click Export ▸ PDF (a
several-hundred-KB fetch + parse, once, on demand) — not a bundle-budget violation, but a
real, felt latency the studio's own loading-state conventions
(`code-splitting-and-bundle-budgets.md`'s "300ms delay-before-spinner" precedent, already
cited there from Excalidraw's own shipped code) should cover.

## Found along the way

- **`print-color-adjust: exact`** (formerly `-webkit-print-color-adjust`) is the real,
  named CSS property that stops a browser silently stripping the studio's own theme
  colours/backgrounds from a printed/PDF-saved page — relevant to ANY future print
  stylesheet work in this app, not just this feature, kept here so it is not
  re-discovered later.
- **Chrome DevTools' "Emulate CSS media type: print"** (in the Rendering panel) is the
  real, standard way to preview print/PDF layout without actually printing — a
  development-workflow fact worth keeping for whoever builds this.
- **A two-column AV-script PDF/DOCX layout and a plain single-column manuscript layout
  are genuinely different SHAPES of the same script** (§d) — this is a real, own-corpus-
  confirmed fork a build brief should decide on purpose, not by accident of which
  serializer happened to be extended first.

Checked 2026-08-27.

---

## Second pass, 2026-08-27 — the build-spec verification: the `docx` package's own RTL
## API, named and checked for a real, dated gap

Grounds `reference/build-wave-grounding-2026-08-27.md` §G6's Arabic/RTL obligation —
this studio's manuscript is bidi by construction (ADR 0053 and the whole RTL corpus),
so an export feature that cannot carry direction correctly is not a smaller version of
the feature, it is a different, unusable one for half the studio's own content.

**CONFIRMED, the real, named API — `ParagraphOptions.bidirectional: boolean`** (the
`docx` package, `dolanmiu/docx`, checked directly against its own GitHub source and
docs, 2026-08-27): setting `bidirectional: true` on a paragraph is the package's own
documented mechanism for a right-to-left paragraph, matching the same `w:bidi` OOXML
property Word itself writes for an RTL paragraph.

**CONFIRMED, a real, dated, currently-open gap the build must plan around, not
discover later**: a live GitHub issue on the same repository, **`dolanmiu/docx#3419`**,
"[Bug] RTL text alignment not applied correctly in generated documents" (fetched
2026-08-27), reports that setting `bidirectional: true` alone switches the paragraph's
DIRECTION correctly but leaves the text LEFT-aligned rather than right-aligned — the
reporter's own words. **The evidenced mitigation, until upstream fixes it**: pair
`bidirectional: true` with an explicit `alignment: AlignmentType.RIGHT` on the same
paragraph, rather than relying on `bidirectional` to imply alignment. This is a real,
citable, testable obligation for the export feature's own test suite — an Arabic-script
`.docx` export must be opened (or its XML inspected for `w:bidi` AND `w:jc
w:val="right"` together) and checked, not assumed correct because `bidirectional` was
set.

**For PDF**, the print-stylesheet route (§b, first pass) inherits whatever `dir`/CSS the
studio's own screen already gets right for RTL (the RTL corpus's own already-confirmed
`>`-mirrors-automatically and logical-CSS findings apply unchanged to `@media print`);
a client-side PDF library route would need the SAME kind of direct verification this
pass just did for `docx` — not assumed from the library's English-first examples — if
that route is ever chosen over print-stylesheet.

Checked 2026-08-27.
