/**
 * Katib core — TAKES: stacked alternate versions of a section, and the choose-the-
 * live-one model around them (surface brief 001; roadmap Phase 2; ADR 0008/0011).
 *
 * The pro analog is a Logic Pro take folder / Final Cut Audition: one section holds
 * several recorded attempts, exactly ONE of them is live in the piece, and the others
 * stay stacked underneath. Flip through them in place and pick.
 *
 * The model in one paragraph:
 *  - The LIVE take is simply the section's own `body`. It is never stored here — there
 *    is one copy of the live text and it is the manuscript's.
 *  - Every other take is a stored ALTERNATE: a piece of text plus the anchor it belongs
 *    to. "Add take" files the current body as an alternate and leaves the writer typing
 *    in the live one; picking an alternate swaps the two, so the count never drops and
 *    nothing is ever lost.
 *  - Removing a take does not delete it: it is flagged `cut` and kept, the same promise
 *    the Cuts tray makes for removed sections.
 *
 * WHY AN ANCHOR AND NOT A SECTION ID (the one-way door, ADR 0011). A take is filed
 * against a `TakeAnchor`, not directly against `section.id`. The anchor remembers the
 * section's text as of the last time it was pinned, so the takes can be FOUND AGAIN
 * when the id alone is not enough — a document duplicated or imported with fresh ids,
 * a section rebuilt from a restored version, a crash-recovered draft. `reanchorTakes`
 * runs the whole re-pinning pass and reports, out loud, anything it could not place.
 *
 * PURE: no clock, no storage, no DOM. Timestamps and ids are injected, so every rule
 * below is deterministic and unit-testable; the app layer (`takesStore.ts`) owns the
 * localStorage side, and the provider owns when the pass runs.
 */
import { type AnchorBlock } from './anchor'
import { type Section } from './document'
import { reanchorTexts } from './matcher'

/**
 * `kept` — an alternate the writer can switch to. `cut` — removed from the list but
 * NOT deleted: it is parked so it can be listed under Cuts and put back later.
 */
export type TakeState = 'kept' | 'cut'

/** One stored alternate body for a section. */
export interface Take {
  id: string
  /** The anchor (i.e. the section) this take belongs to. */
  anchorId: string
  /** The alternate's full text — what goes into the section when it is chosen. */
  text: string
  /** The take's first line, capped — the list preview, pre-computed so lists are cheap. */
  preview: string
  createdAt: string // ISO
  state: TakeState
}

/**
 * A section's identity for the takes filed against it. `sectionId` is where it points
 * RIGHT NOW (null once the section it pointed at is gone), and `text` is that section's
 * heading-plus-prose as of the last successful pin — the needle the matcher searches
 * with when the id is no longer enough.
 */
export interface TakeAnchor {
  id: string
  sectionId: string | null
  text: string
}

/** Everything filed under one document: its anchors and its stored takes. */
export interface DocTakes {
  anchors: TakeAnchor[]
  takes: Take[]
}

/** How much of a take's first line the preview keeps. */
const PREVIEW_MAX = 90

/** A document with nothing filed against it yet. */
export function emptyTakes(): DocTakes {
  return { anchors: [], takes: [] }
}

/**
 * A take's list preview: its FIRST non-blank line, whitespace collapsed and capped.
 * (The first line is what a writer recognises a version by — the same reason a take
 * folder shows the take's head, not its middle.)
 */
export function takePreview(text: string): string {
  const line =
    text
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .find((l) => l.length > 0) ?? ''
  return line.length > PREVIEW_MAX ? `${line.slice(0, PREVIEW_MAX)}…` : line
}

/**
 * What the matcher matches a section ON: its heading and its prose together. The
 * heading is included so a section with an empty body — a brand-new "Hook" — still has
 * something to be recognised by, and so two blank sections of a fresh document do not
 * look identical to each other.
 */
export function sectionAnchorText(section: Pick<Section, 'title' | 'body'>): string {
  return `${section.title}\n\n${section.body}`.trim()
}

/** The anchor currently pointing at `sectionId`, if there is one. */
export function anchorForSection(takes: DocTakes, sectionId: string): TakeAnchor | undefined {
  return takes.anchors.find((a) => a.sectionId === sectionId)
}

/** The alternates for one anchor, newest first. The live body is NOT among them. */
export function keptTakesFor(takes: DocTakes, anchorId: string): Take[] {
  return takes.takes.filter((t) => t.anchorId === anchorId && t.state === 'kept')
}

/** The removed takes for one anchor, newest first — kept, never deleted. */
export function cutTakesFor(takes: DocTakes, anchorId: string): Take[] {
  return takes.takes.filter((t) => t.anchorId === anchorId && t.state === 'cut')
}

/**
 * Every alternate whose section is gone — the ones the re-pinning pass could not place.
 * They stay listed (flagged) so their words are still reachable: nothing is lost.
 */
export function lostTakes(takes: DocTakes): Take[] {
  const placed = new Set(
    takes.anchors.filter((a) => a.sectionId !== null).map((a) => a.id),
  )
  return takes.takes.filter((t) => t.state === 'kept' && !placed.has(t.anchorId))
}

/**
 * Make sure `section` has an anchor, and that the anchor's needle is current. Returns
 * the same `takes` object when nothing had to change (the app layer's no-op contract:
 * an unchanged object is dropped instead of landing a hollow undo step).
 */
export function ensureAnchor(
  takes: DocTakes,
  section: Section,
  mint: () => string,
): { next: DocTakes; anchorId: string } {
  const text = sectionAnchorText(section)
  const existing = anchorForSection(takes, section.id)
  if (existing) {
    if (existing.text === text) return { next: takes, anchorId: existing.id }
    return {
      next: {
        anchors: takes.anchors.map((a) => (a.id === existing.id ? { ...a, text } : a)),
        takes: takes.takes,
      },
      anchorId: existing.id,
    }
  }
  const anchor: TakeAnchor = { id: mint(), sectionId: section.id, text }
  return {
    next: { anchors: [...takes.anchors, anchor], takes: takes.takes },
    anchorId: anchor.id,
  }
}

/** Injected id + clock for the operations that create a take. */
export interface TakeStamp {
  /** ISO timestamp for the new take. */
  now: string
  /** Fresh ids (take ids, and an anchor id the first time a section is used). */
  mint: () => string
}

/**
 * ADD TAKE — file the section's CURRENT body as an alternate and leave the live one
 * alone, so the writer keeps typing where they were. Two no-ops (both return the same
 * `takes` object, so neither lands an undo step or a store write):
 *  - a blank body: there is nothing to keep;
 *  - a body identical to an alternate already filed here: it is already kept.
 */
export function addTakeForSection(
  takes: DocTakes,
  section: Section,
  stamp: TakeStamp,
): DocTakes {
  const text = section.body
  if (text.trim().length === 0) return takes
  const { next, anchorId } = ensureAnchor(takes, section, stamp.mint)
  if (keptTakesFor(next, anchorId).some((t) => t.text === text)) return takes
  const take: Take = {
    id: stamp.mint(),
    anchorId,
    text,
    preview: takePreview(text),
    createdAt: stamp.now,
    state: 'kept',
  }
  return { anchors: next.anchors, takes: [take, ...next.takes] }
}

/**
 * USE THIS TAKE — the swap. The chosen alternate becomes the section's body, and the
 * body it replaces is filed in its place as an alternate, so the stack keeps every
 * version the writer has made. Returns the new body for the caller to write into the
 * document (this file never touches the document itself), or null when the take is
 * unknown.
 *
 * The outgoing body is filed under the SECTION'S OWN anchor, whichever take was
 * chosen. Normally that is the take's own anchor and nothing else moves. It matters
 * for the recovery case: a take whose section is gone can be used in a different
 * section, and it lands properly under that section instead of leaving two anchors
 * arguing over one piece of prose.
 *
 * The one thing that is NOT filed is a blank outgoing body: an empty section loses
 * nothing by being written over.
 */
export function chooseTakeForSection(
  takes: DocTakes,
  takeId: string,
  section: Section,
  stamp: TakeStamp,
): { next: DocTakes; body: string } | null {
  const target = takes.takes.find((t) => t.id === takeId && t.state === 'kept')
  if (!target) return null
  const { next: withAnchor, anchorId } = ensureAnchor(takes, section, stamp.mint)
  const outgoing = section.body
  const remaining = withAnchor.takes.filter((t) => t.id !== takeId)
  const parked: Take[] =
    outgoing.trim().length === 0
      ? []
      : [
          {
            id: stamp.mint(),
            anchorId,
            text: outgoing,
            preview: takePreview(outgoing),
            createdAt: stamp.now,
            state: 'kept',
          },
        ]
  // The section's text has just changed wholesale, so re-point its needle at what is
  // live NOW. Without this, the next re-pinning pass would compare the OLD body against
  // the new one and could call a section it is sitting on "lost".
  const text = sectionAnchorText({ title: section.title, body: target.text })
  const anchors = withAnchor.anchors.map((a) =>
    a.id === anchorId ? { ...a, sectionId: section.id, text } : a,
  )
  return { next: { anchors, takes: [...parked, ...remaining] }, body: target.text }
}

/**
 * REMOVE A TAKE — flag it `cut`. It leaves the list and keeps its words, exactly like a
 * removed section in the Cuts tray. Same object back when the id is unknown.
 */
export function cutTake(takes: DocTakes, takeId: string): DocTakes {
  const found = takes.takes.find((t) => t.id === takeId && t.state === 'kept')
  if (!found) return takes
  return {
    anchors: takes.anchors,
    takes: takes.takes.map((t) => (t.id === takeId ? { ...t, state: 'cut' } : t)),
  }
}

/** PUT A REMOVED TAKE BACK into its section's list. The mirror of `cutTake`. */
export function restoreTake(takes: DocTakes, takeId: string): DocTakes {
  const found = takes.takes.find((t) => t.id === takeId && t.state === 'cut')
  if (!found) return takes
  return {
    anchors: takes.anchors,
    takes: takes.takes.map((t) => (t.id === takeId ? { ...t, state: 'kept' } : t)),
  }
}

/** What one re-pinning pass did — the honest report the caller must act on. */
export interface TakeReanchorResult {
  /** The takes after the pass. The SAME object when nothing moved. */
  next: DocTakes
  /** Anchors whose section was still there by id — the ordinary case. */
  kept: number
  /** Anchors the matcher had to FIND again by text (a re-pin that worked). */
  rebound: number
  /** Sections with no anchor at all: a fresh id was minted, then dropped (see below). */
  minted: number
  /** Every anchor now without a section — their takes stay listed and flagged. */
  lost: TakeAnchor[]
  /** The ones that lost their section IN THIS PASS — what the loud notice is about. */
  newlyLost: TakeAnchor[]
  /** How many alternates just lost their place — the number the notice reports. */
  lostTakeCount: number
}

/**
 * RE-PIN every take to a section — run on document OPEN and on SAVE (ADR 0011, the
 * one-way door). Four tiers, in order, each consuming the sections it has used:
 *
 *  1. IDENTITY — the anchor's section is still here by id. The ordinary case, and the
 *     reason rewriting a section never disturbs its takes: identity beats text.
 *  2. EXACT TEXT — for what is left, a section whose text is identical to the anchor's
 *     needle (`matcher.ts` tier a). This is what carries takes across a duplicated or
 *     imported document, where every section id is new.
 *  3. SIMILARITY — otherwise the closest section above the matcher's threshold, so a
 *     light rewrite between saves still keeps its takes (`matcher.ts` tier b).
 *  4. MINT — a section that matched nothing is genuinely new. It is given a fresh id
 *     which is then DROPPED: an anchor is only worth storing once a take is filed
 *     against it (`ensureAnchor` mints one at that moment). `minted` reports the count.
 *
 * NEVER SILENT: an anchor that reaches the end unmatched is `lost`. Its takes are kept
 * and stay listed, flagged, and the ones that went lost in THIS pass are counted in
 * `lostTakeCount` so the caller can say so out loud. Lost anchors are NOT thrown away —
 * they keep their last needle, so restoring the section later re-pins them.
 *
 * PURE and deterministic; `mint` is injected.
 */
export function reanchorTakes(
  takes: DocTakes,
  sections: Section[],
  mint: () => string,
): TakeReanchorResult {
  const byId = new Map(sections.map((s) => [s.id, s]))
  const usedSectionIds = new Set<string>()
  const bound = new Map<string, TakeAnchor>()

  // (1) IDENTITY.
  for (const anchor of takes.anchors) {
    if (anchor.sectionId === null) continue
    const section = byId.get(anchor.sectionId)
    if (!section || usedSectionIds.has(section.id)) continue
    usedSectionIds.add(section.id)
    bound.set(anchor.id, { id: anchor.id, sectionId: section.id, text: sectionAnchorText(section) })
  }
  const kept = bound.size

  // (2)–(4) The matcher, over the anchors that lost their id and the sections nothing
  // has claimed. One shared implementation with the paragraph-level re-anchoring.
  const looseAnchors = takes.anchors.filter((a) => !bound.has(a.id))
  const looseSections = sections.filter((s) => !usedSectionIds.has(s.id))
  const previous: AnchorBlock[] = looseAnchors.map((a) => ({ id: a.id, text: a.text }))
  const { blocks } = reanchorTexts(previous, looseSections.map(sectionAnchorText), mint)
  const looseIds = new Set(looseAnchors.map((a) => a.id))
  let minted = 0
  blocks.forEach((block, i) => {
    const section = looseSections[i]
    if (!section) return
    if (!looseIds.has(block.id)) {
      // A brand-new section. Its minted anchor is dropped — nothing is filed here yet.
      minted += 1
      return
    }
    bound.set(block.id, { id: block.id, sectionId: section.id, text: block.text })
  })
  const rebound = bound.size - kept

  const anchors = takes.anchors.map((a) => bound.get(a.id) ?? { ...a, sectionId: null })
  const lost = anchors.filter((a) => a.sectionId === null)
  const wasPlaced = new Set(
    takes.anchors.filter((a) => a.sectionId !== null).map((a) => a.id),
  )
  const newlyLost = lost.filter((a) => wasPlaced.has(a.id))
  const newlyLostIds = new Set(newlyLost.map((a) => a.id))
  const lostTakeCount = takes.takes.filter(
    (t) => t.state === 'kept' && newlyLostIds.has(t.anchorId),
  ).length

  // Hand back the SAME object when the pass moved nothing, so an open or a save that
  // changes nothing writes nothing.
  const changed = anchors.some((a, i) => {
    const before = takes.anchors[i]
    return !before || before.sectionId !== a.sectionId || before.text !== a.text
  })
  const next: DocTakes = changed ? { anchors, takes: takes.takes } : takes

  return { next, kept, rebound, minted, lost, newlyLost, lostTakeCount }
}
