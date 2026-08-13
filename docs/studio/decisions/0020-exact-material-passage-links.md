# 0020 — Exact Material-passage links

**Status:** Accepted (2026-08-13)

## Context

The existing Material↔Section lineage says which source broadly feeds a Section. It cannot say which exact source words support which exact manuscript words, and its one-link-per-pair rule cannot represent several distinct passages. Durable manuscript comments established a conservative, grapheme-safe range substrate, but exact attribution needs two independently durable endpoints and must not be confused with a comment or a fact-check.

## Decision

1. Exact attribution is a separate document-owned `MaterialPassageLink`, not an extension of coarse `Lineage`. It owns a stable link ID, creation timestamp, one Material-body anchor, and one manuscript Section-body anchor.
2. Both endpoints use owner-neutral durable ranges: stable anchor ID, UTF-16 offsets, exact quote, bounded grapheme-safe context, and `attached`/`detached` state. Each endpoint re-anchors independently and conservatively; ambiguity, missing text, or absent contextual evidence detaches rather than guesses. Manual reattachment is restricted to the original owner and preserves the anchor ID.
3. Multiple distinct exact passages may link one Material/Section pair. Repeating the identical pair of captured passages is a no-op.
4. The interaction is non-modal and explicit. A valid manuscript body selection starts “Link source passage” through the command registry and opens Materials with a persistent target preview. A valid selection in one Material Notes field completes the link. Pointer and keyboard selection use the same route. No drag-and-drop or paste inference is required for this bounded path.
5. Materials and the selected Section’s Inspector show the two quotes, factual endpoint attachment states, jump, same-owner reattach, and unlink actions. Attached manuscript endpoints receive a distinct quiet canvas decoration. Detached exact links appear in Findings as “Source links”; this is repair visibility, not a quality verdict.
6. Coverage unions coarse links with exact links only while both exact endpoints are attached, de-duplicated by Material/Section. It remains presence-only and non-scored. Existing cautious paste attribution continues to create coarse links only.
7. Exact and coarse Section-owned links move atomically into Cuts and restore conflict-safely with stable identities. Material removal is refused while either kind of live/Cut-capable relationship remains linked; the writer must unlink first.
8. Save, History, crash backup, Trash, and Move preserve exact links. Duplicate and `.ktb` Add a Copy remint link and both anchor identities and remap both owners consistently across live state, History, and Cuts. Conflicting stable ownership is rejected before writes.
9. Ordinary manuscript exports omit exact-link metadata. Script + sources remains unchanged. A recorded link is attribution supplied by the writer, never evidence that the source or claim was checked.

## Consequences

- Exact pointer behavior is available without widening source schemas, introducing a fact-checking system, or coupling domain data to ProseMirror.
- Source and manuscript edits can detach independently; the surviving endpoint remains useful for navigation and repair.
- Section removal now resolves the earlier coarse-lineage archive contradiction by moving coarse Section links into Cuts rather than leaving an archive-invalid dangling live link.
- DOCX, cross-panel drag, cross-document/project-shared exact links, automatic paste exactness, AI, citation formatting, comments/replies, Production Packet, and factual verification remain out of scope.
- Acceptance is automated only. No fresh-browser acceptance is claimed.
