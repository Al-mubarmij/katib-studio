/**
 * Katib core — the re-anchoring matcher (roadmap Phase 2, ADR 0011 — the HEART of the
 * one-way door). This is what keeps a block's stable id (and therefore the Take, Cut,
 * reel marker, or future range-level lineage link pinned to it) attached to the right
 * paragraph after the body has been edited.
 *
 * Given the PREVIOUS blocks (each with its id) and the NEW body text, decide which new
 * paragraph inherits which old id:
 *   (a) EXACT     — a new paragraph whose text is identical to an unused old block reuses
 *                   that block's id.
 *   (b) SIMILARITY — otherwise, the best fuzzy match among the still-unused old blocks,
 *                   above a threshold, reuses that block's id (this is what survives a
 *                   typo fix or a light rewrite).
 *   (c) MINT      — otherwise a fresh id is minted (a genuinely new paragraph).
 * Each old id is reused at most once. The pairing is GREEDY, best-match-first.
 *
 * NEVER SILENT: any previous block whose id was NOT reused is returned in `lost`. Its
 * attached data (a Take / Cut / marker) has been detached and needs a **re-pin prompt** —
 * the caller must surface it, not swallow it (roadmap Phase 2: "a loud, never-silent
 * re-pin when a match fails").
 *
 * Similarity metric — Sørensen–Dice coefficient over CHARACTER bigrams:
 *     sim = 2·|bigrams(a) ∩ bigrams(b)| / (|bigrams(a)| + |bigrams(b)|)   ∈ [0,1]
 * computed on NORMALIZED text (lowercased, whitespace collapsed to single spaces,
 * trimmed), so scoring shrugs off case and spacing noise. Bigrams keep local character
 * order, so it rewards genuinely similar prose and is cheap and dependency-free.
 * THRESHOLD = 0.6 — a light edit stays well above it; a wholesale rewrite falls below.
 * (Exact matching in step (a) is on the raw trimmed paragraph text, not the normalized
 * form — an id is only silently kept when the paragraph is byte-identical.)
 *
 * PURE: no clock, DOM, fs, persistence, or new dependency; `mint` is injected.
 */
import { type AnchorBlock, splitBlocks } from './anchor'

/** Above this Dice score, a new paragraph inherits an old block's id. */
export const SIMILARITY_THRESHOLD = 0.6

/** Lowercase, collapse whitespace runs to a single space, trim — the scoring form. */
function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim()
}

/** Multiset of adjacent character bigrams of `s`, as bigram → count. */
function bigramCounts(s: string): Map<string, number> {
  const counts = new Map<string, number>()
  for (let i = 0; i < s.length - 1; i += 1) {
    const bg = s.slice(i, i + 2)
    counts.set(bg, (counts.get(bg) ?? 0) + 1)
  }
  return counts
}

/**
 * Sørensen–Dice similarity of two paragraph texts in [0,1] (see file header). Equal
 * normalized texts score 1; a text too short to have a bigram (< 2 chars) scores 1 only
 * against an equal one, else 0.
 */
export function similarity(a: string, b: string): number {
  const na = normalize(a)
  const nb = normalize(b)
  if (na === nb) return 1
  if (na.length < 2 || nb.length < 2) return na === nb ? 1 : 0
  const A = bigramCounts(na)
  const B = bigramCounts(nb)
  let overlap = 0
  for (const [bg, ca] of A) {
    const cb = B.get(bg)
    if (cb !== undefined) overlap += Math.min(ca, cb)
  }
  // Total bigram counts are (length - 1) each.
  return (2 * overlap) / (na.length - 1 + (nb.length - 1))
}

/** A candidate id-reuse pairing, scored, for the greedy similarity pass. */
interface Candidate {
  nextIdx: number
  prevIdx: number
  score: number
}

export interface ReanchorResult {
  /** The new body's blocks, in order — ids reused where a paragraph survived, minted where new. */
  blocks: AnchorBlock[]
  /** Previous blocks whose id was NOT reused — detached; the caller must prompt a re-pin. */
  lost: AnchorBlock[]
}

/**
 * Re-anchor `previous` blocks onto the paragraphs of `nextBody` (see file header for the
 * exact → similarity → mint rule and the never-silent `lost` contract). PURE; `mint` is
 * injected. Deterministic: the same inputs (and the same `mint` sequence) always produce
 * the same result — the greedy similarity pass breaks ties by higher score, then earlier
 * new-paragraph index, then earlier previous index, and fresh ids are minted in reading
 * order.
 */
export function reanchorBlocks(
  previous: AnchorBlock[],
  nextBody: string,
  mint: () => string,
): ReanchorResult {
  return reanchorTexts(previous, splitBlocks(nextBody), mint)
}

/**
 * The same matcher, over an ALREADY-SPLIT list of texts — the entry point for callers
 * whose "blocks" are not paragraphs of one body. Takes (surface brief 001) pin to whole
 * SECTIONS, so they hand in one text per section instead of one body to split; the rule
 * (exact → similarity → mint) and the never-silent `lost` contract are identical, which
 * is exactly why they share this one implementation. `reanchorBlocks` is the paragraph
 * flavour: split the body, then call this.
 */
export function reanchorTexts(
  previous: AnchorBlock[],
  nextTexts: string[],
  mint: () => string,
): ReanchorResult {
  const assignedId: (string | null)[] = nextTexts.map(() => null)
  const prevUsed: boolean[] = previous.map(() => false)

  // (a) EXACT — reuse an unused previous block with byte-identical text. First-come by
  // reading order keeps duplicates paired one-to-one and the result deterministic.
  nextTexts.forEach((text, nextIdx) => {
    const prevIdx = previous.findIndex((p, i) => !prevUsed[i] && p.text === text)
    if (prevIdx !== -1) {
      const prev = previous[prevIdx]
      if (prev) {
        assignedId[nextIdx] = prev.id
        prevUsed[prevIdx] = true
      }
    }
  })

  // (b) SIMILARITY — among still-unassigned new paragraphs and still-unused previous
  // blocks, score every pair, keep those at/above threshold, and assign greedily from the
  // best pair down. Each side is consumed once (so a split gives its id to the closer half
  // and the other half falls through to mint; a merge leaves the losing old block `lost`).
  const candidates: Candidate[] = []
  nextTexts.forEach((text, nextIdx) => {
    if (assignedId[nextIdx] !== null) return
    previous.forEach((prev, prevIdx) => {
      if (prevUsed[prevIdx]) return
      const score = similarity(prev.text, text)
      if (score >= SIMILARITY_THRESHOLD) candidates.push({ nextIdx, prevIdx, score })
    })
  })
  candidates.sort(
    (x, y) => y.score - x.score || x.nextIdx - y.nextIdx || x.prevIdx - y.prevIdx,
  )
  for (const { nextIdx, prevIdx } of candidates) {
    if (assignedId[nextIdx] !== null || prevUsed[prevIdx]) continue
    const prev = previous[prevIdx]
    if (!prev) continue
    assignedId[nextIdx] = prev.id
    prevUsed[prevIdx] = true
  }

  // (c) MINT — a fresh id for every new paragraph still unassigned, in reading order.
  const blocks: AnchorBlock[] = nextTexts.map((text, nextIdx) => ({
    id: assignedId[nextIdx] ?? mint(),
    text,
  }))

  // Never silent: previous blocks whose id was not reused are detached — report them.
  const lost = previous.filter((_, i) => !prevUsed[i])

  return { blocks, lost }
}
