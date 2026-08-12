/**
 * Katib core — the block/anchor model (roadmap Phase 2, ADR 0011).
 *
 * A section's `body` is one continuous piece of prose. For anchoring, we look at it
 * as an ordered list of **blocks**, where a block = a paragraph. This is the substrate
 * that every future anchor-attached feature (Takes, Cuts, reel markers, range-level
 * lineage) will pin to: each block carries a **stable id** so the thing attached to it
 * survives edits, reorders, and saves (ADR 0011 — the "one-way door").
 *
 * This file is PURE LOGIC only (ADR 0008 — the id scheme is minted here, and the
 * re-anchoring matcher that keeps ids attached across edits lives in `matcher.ts`).
 * No persistence, no DOM, no clock, no document-model change: those integrations ship
 * later, WITH the first feature that uses anchors.
 *
 * Paragraph rule: blocks are separated by a **blank line** — a run of one-or-more
 * newlines optionally holding only whitespace (`\n\n+`, or `\n   \n`). A single line
 * break inside a paragraph is a soft break, NOT a block boundary. Each block's text is
 * trimmed, and empty blocks (all-whitespace) are dropped.
 */

/**
 * A paragraph of a section body, with a stable id its attached data pins to.
 *
 * Named `AnchorBlock` (not `Block`) on purpose: `@katib/core` already has a different
 * `Block` in `types.ts` — a paragraph carrying a `kind`/`dir` for the length/runtime
 * proxy. This one is the anchoring unit: just an id + its text.
 */
export interface AnchorBlock {
  id: string
  text: string
}

/** A blank-line boundary: a newline, then any whitespace (incl. more newlines), then a newline. */
const PARAGRAPH_BREAK = /\n\s*\n/

/**
 * Split a section body into paragraph texts, in order. Line endings are normalized
 * (CRLF / CR → LF) first so the same prose splits identically whatever typed it; each
 * paragraph is trimmed; empty (all-whitespace) paragraphs are dropped. No ids are
 * minted here — this is the pure text step, shared by `blocksWithIds` and the matcher.
 */
export function splitBlocks(body: string): string[] {
  const normalized = body.replace(/\r\n?/g, '\n')
  return normalized
    .split(PARAGRAPH_BREAK)
    .map((p) => p.trim())
    .filter((p) => p.length > 0)
}

/**
 * Turn a section body into blocks, minting a fresh id per paragraph — used the FIRST
 * time a body is anchored (nothing to re-anchor to yet). `mint` is injected so tests
 * can pass a deterministic counter; the app will pass `crypto.randomUUID`. Ids follow
 * paragraph order (left to right), so a deterministic `mint` yields deterministic ids.
 *
 * After the first time, use `reanchorBlocks` (matcher.ts) instead: it reuses ids for
 * paragraphs that survived an edit and only mints for genuinely new ones.
 */
export function blocksWithIds(body: string, mint: () => string): AnchorBlock[] {
  return splitBlocks(body).map((text) => ({ id: mint(), text }))
}
