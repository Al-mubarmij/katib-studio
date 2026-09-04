# Roadmap archive — shipped sequence moved out during 2026-09

> Moved VERBATIM from [`../roadmap.md`](../roadmap.md) in the commit that landed each row,
> under ADR 0109's addendum: the live roadmap owns LIVE sequence only, and a row whose work
> has shipped moves here rather than being thinned or deleted. Nothing here is authority —
> shipped work's record is its ADR in [`../decisions/`](../decisions/README.md), and the live
> sequence is [`../roadmap.md`](../roadmap.md). Read this as provenance, never as a plan.
>
> This is the second such file; the 2026-08-24 rebuild's move is
> [`roadmap-archive-2026-08.md`](roadmap-archive-2026-08.md).

## From "Phase 3/4 rows never built" — the DOCX round trip, moved 2026-09-04

_Moved when its import half landed (ADR 0179), leaving only the row's other, still-open
half — cross-panel drag-to-link — live in `../roadmap.md`._

- [ ] **DOCX round-trip — BOTH HALVES SHIPPED** (export 2026-08-27, ADR 0143; import
  2026-09-04, ADR 0179). `File > Export` offers **PDF (.pdf)** and **Microsoft Word
  (.docx)** on the two video Formats, as pack data; `File > Import older writing` now
  takes `.docx` beside `.txt` and `.md` and lands it as a DOCUMENT in the project and
  Format the writer picks — headings become sections, all six marks come across, and
  whatever had no home is named on the file's own line rather than lost. The import
  needed no library: `DecompressionStream` and `DOMParser` are already in the browser.
  A test packs a real file with the shipped encoder and reads it back, so "round trip"
  is a fact about the manuscript rather than a hope. **What remains on this row: +
  cross-panel drag-to-link** (drag a source onto a line to link it,
  no mode switch — the still-open half of the where-each-fact-came-from row).
