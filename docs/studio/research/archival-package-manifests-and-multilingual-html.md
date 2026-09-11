# Archival package manifests, and `lang`/`dir` for a multi-language file

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P8. Package manifest/index conventions (BagIt, RO-Crate), multilingual HTML `lang`/`dir` (W3C), YouTube chapters-in-description, BBC/Netflix caption headers, InDesign Preflight, and film turnover practice. Checked 2026-08-22.

Checked for **Phase 8 grounding** (Hand off completeness — `../../_archive/2026-09-11/p8-grounding-2026-08-22.md`):
two questions the F9/Theme-6/Batch-B triage raised that had no prior corpus entry — whether a
packaging standard describes a file crossing a boundary the way this studio's own
`00-START-HERE.html`/hand-off packet does (a plain-text preview page beside a checksum
manifest, honest about what was held back), and what an HTML page whose content mixes
languages should declare for `lang`. Checked 2026-08-22.

## Archival/interchange package manifests

**BagIt — IETF RFC 8493, "The BagIt File Packaging Format."**
<https://datatracker.ietf.org/doc/html/rfc8493>. A "bag" is a folder holding a `data/`
directory (the payload) plus a small set of tag files at its root: `bagit.txt` (version
declaration), `bag-info.txt` (a human-readable metadata block — source organisation, contact,
date), and one or more `manifest-<algorithm>.txt` files listing every payload file's relative
path and checksum, one per line. The manifest is a flat CHECKSUM list; the human-readable
context lives in the separate `bag-info.txt`. Widely used by libraries, archives and
research-data repositories (Library of Congress, DuraSpace/DSpace, many university archives) as
the standard shape for "a folder of files, verifiable, headed for somewhere else."

**RO-Crate — Research Object Crate.** <https://www.researchobject.org/ro-crate/>. A
research-data packaging convention built on JSON-LD: `ro-crate-metadata.json` at the package
root describes every file and directory in the crate as its own entity (`@id`, `name`,
`description`, `contentSize`, etc.) — critically, **the description is a property of each
individual file entity, not a caption shared across a group of files.** RO-Crate also
recommends (though does not mandate) an `ro-crate-preview.html` — a plain, human-readable page
summarising the crate's contents, generated from the same metadata, for someone who opens the
folder without RO-Crate tooling.

**Verdict: CONFIRMED, both halves.** (1) The "one preview page a human opens, describing what
is here and what is not, sitting beside a machine checksum manifest" shape this studio's
`00-START-HERE.html` already follows is a real, named convention (BagIt's split between
`bag-info.txt`+manifest, RO-Crate's preview+metadata split) — not invented for this project.
`publish.ts`'s own head comment (`packages/core/src/publish.ts:612-623`) already cites this
correctly. (2) Per-FILE descriptions, not per-GROUP, are the convention's own norm — this is
the direct citation behind Phase 8's C-083.14 fix (a `PublishFile.note` field, falling back to
today's per-item note).

**Neither standard says anything about a packaging system stating what was deliberately held
back** — that half (the studio's "Not in this folder" section, `publish.ts:674-682`) is this
project's own honesty extension (ADR 0027), not something borrowed from BagIt/RO-Crate, and is
recorded here as an "own extension, no external precedent" fact rather than mis-cited as one.

## `lang`/`dir` for a page whose content mixes languages

**W3C Internationalization, "Declaring language in HTML."**
<https://www.w3.org/International/questions/qa-html-language-declarations>. The `lang`
attribute should reflect the actual primary language of the enclosing element's TEXT content;
where content within a page differs in language from its surroundings, the INNER element (not
the page root) should carry its own `lang` (and `dir` where direction differs). The guidance
explicitly covers the mixed-content case: a page whose overall chrome is English but which
quotes or embeds foreign-language content should mark the embedded spans, not necessarily flip
the document-level `lang`.

**W3C Internationalization, "Structural markup and right-to-left text in HTML."** (Companion
guidance, same working group.) `dir="rtl"` should accompany `lang="ar"` (or another RTL
language code) wherever that content sits; a `dir="auto"` heuristic (first-strong-character
detection) is an acceptable substitute when the content's language varies per element and
per-element marking would be excessive — which is exactly this studio's own already-shipped
choice for section titles, project titles and quoted material (`dir="auto"` throughout
`publish.ts`/`deliverableExports.ts`, plus `<bdi>` isolation for inline runs).

**Verdict: CONFIRMED, and it corroborates rather than overturns the studio's current choice.**
A page whose STRUCTURAL prose (folder labels, the SHA-256 footer sentence, "Not in this
folder") is genuinely English, with Arabic content correctly isolated per-element via
`dir="auto"`/`<bdi>` (already shipped, `publish.ts:706,711`), is a legitimate application of
this exact guidance — the top-level `lang="en"` may already be defensible AS SHIPPED, which is
why Phase 8's C-083.12 item is flagged "verify, not build" pending a look at how the page
actually reads for a predominantly-Arabic project. Switching the top-level `lang` based on a
computed dominant-script share (reusing `arabicScriptShare`, already shipped for COMIC-010) is
the documented alternative if verification finds the current shape insufficient.

## Found along the way

- BagIt's `bag-info.txt` supports a `Bag-Size` and `Payload-Oxum` (octet count + file count)
  field — a cheap, standard "how big is this, how many files" summary line neither this
  studio's index page nor its preflight report currently states. Not scoped into Phase 8 (no
  defect names it), but a cheap addition if a future pass wants one more honest fact on the
  index page.
- RO-Crate's metadata file is machine-readable JSON-LD FIRST, with the HTML preview generated
  FROM it — the reverse of this studio's shape, where `publishIndexHtml` is the only artifact
  (no separate machine-readable manifest beyond the packet engine's own internal SHA-256 list,
  which is not written to disk as its own file). Worth noting for anyone who later wants a
  machine-parseable packet manifest (e.g. for automated ingestion by an editor's own tooling) —
  out of scope for Phase 8, which only ships human-readable files.
