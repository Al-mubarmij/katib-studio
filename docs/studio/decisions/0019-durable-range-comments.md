# 0019 — Durable range comments

**Status:** Accepted (2026-08-13)

## Context

Writers need to leave a note on exact manuscript words without changing those words. The record must remain useful after edits and across the existing local-first lifecycle, while avoiding the more consequential claims of collaboration, exact source attribution, or word-processor round-trip fidelity.

An anchor that stores only an editor position can silently point at the wrong words after editing. An anchor that stores editor implementation state would also couple the document model to ProseMirror. Arabic, emoji, and mixed-direction text require boundaries that do not split a grapheme even though persistence and browser selection use UTF-16 offsets.

## Decision

1. A range comment is document-owned. It has a stable comment ID, comment body, `open` or `resolved` state, created/updated timestamps, and one stable range-anchor ID.
2. The anchor targets one Section manuscript body only. It stores the Section ID, UTF-16 start/end offsets, exact quote, bounded prefix/suffix context, and `attached` or `detached` state. Titles, cross-Section selections, collapsed ranges, and non-grapheme boundaries are invalid.
3. Re-anchoring is deterministic and conservative: every matching quote occurrence, including one at the stored offset, must be corroborated by stored context. Accept only a uniquely strongest candidate with meaningful context evidence. Missing, context-free, zero-context, or tied candidates become visibly detached. An old position is never trusted merely because identical words still exist there, and ambiguity never silently retargets a comment.
4. Persistence stores domain data, not ProseMirror positions or prose marks. Attached open/resolved comments are canvas decorations; detached comments remain inspectable without a false highlight.
5. The command registry owns Add comment for menu, palette, and keyboard access. Pointer or keyboard body selection composes in Inspector. Inspector owns current-Section comment facts and mutations; Findings lists open comments and directly jumps to an attached range or its Section when detached.
6. Comment mutations use the provider undo seam. Save, History, crash restore, Cuts, Trash, and Move preserve the record. Duplicate and `.ktb` Add a Copy remint comment and anchor identities and remap Section ownership. `.ktb` validation and readback cover the complete record.
7. Ordinary content export deliberately omits comments. Comments are editorial metadata, not manuscript content.
8. This increment does not add replies, collaboration, flags, exact Material-passage links, DOCX round-trip, AI behavior, or Production Packet content.

## Consequences

- Exact Material-passage↔manuscript-range linking may reuse the range substrate, but remains a separate unshipped capability with its own source-side identity, attribution, and lifecycle decisions.
- Detached comments are an expected honest state and remain visible for manual action; there is no automatic guess when evidence is ambiguous.
- UTF-16 offsets align with browser selection and persistence while grapheme validation protects Arabic combining sequences and emoji clusters.
- Current acceptance is automated. A fresh-browser interaction and visual pass is still required before making a browser-acceptance claim.
