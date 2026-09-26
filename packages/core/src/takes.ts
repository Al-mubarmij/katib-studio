/**
 * Katib core — TAKES: stacked alternate versions of a section, and the choose-the-
 * live-one model around them (surface brief 001; roadmap Phase 2; ADR 0008/0011;
 * stable-slot rebuild ADR 0140 addendum, register row 47).
 *
 * The pro analog is Final Draft's own Alternate Dialogue: one section holds several
 * attempts in a fixed order, exactly ONE of them is live in the piece, and Previous/
 * Next step between them in place without disturbing anything else.
 *
 * The model in one paragraph:
 *  - A section's alternates are one ordered array of stable version SLOTS (`Take`
 *    objects, creation order, ids that never change) plus the anchor's own `currentId`
 *    pointer, naming which slot is presently embedded in the section's own `body`.
 *  - Stepping (`chooseTakeForSection`) moves `currentId` only. If the live body has
 *    been edited since it was chosen, those edits are written BACK into the slot being
 *    LEFT — same id, same position — before the pointer moves, so nothing typed is
 *    lost without minting a new slot or reordering the ones that already exist.
 *  - "Add take" (`addTakeForSection`) is unchanged in what a writer sees: it files the
 *    current text as a new, separate slot and leaves the writer typing in the one they
 *    were already in.
 *  - Removing a take does not delete it: it is flagged `cut` and kept, the same promise
 *    the Cuts tray makes for removed sections.
 *
 * WHY AN ANCHOR AND NOT A SECTION ID (the one-way door, ADR 0011). A take is filed
 * against a `TakeAnchor`, not directly against `section.id`. The anchor remembers the
 * section's text as of the last time it was pinned, so the takes can be FOUND AGAIN
 * when the id alone is not enough — a document duplicated or imported with fresh ids,
 * a section rebuilt from a restored version, a crash-recovered draft. `reanchorTakes`
 * runs the whole re-pinning pass and reports, out loud, anything it could not place.
 * `currentId` sits one level below what `reanchorTakes` decides (which SECTION an
 * anchor points at) and is untouched by it — the pass only carries the field through.
 *
 * PURE: no clock, no storage, no DOM. Timestamps and ids are injected, so every rule
 * below is deterministic and unit-testable; the app layer (`takesStore.ts`) owns the
 * localStorage side, and the provider owns when the pass — and `migrateDocTakes`,
 * below — runs.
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
  /**
   * The writer's own name for this option, free text, `''` when they have not given one
   * (ADR 0194). Ditto's Variants ship exactly this — `variant_name` beside
   * `variant_description`, both writer-authored free text — and Scrivener's snapshots
   * the same shape one step looser (a timestamp with an OPTIONAL title). It is a NAME
   * and not a kind: across ad/CRO experimentation, UX-copy, design and screenwriting
   * tools, no product was found that offers a closed list of "kinds" to tag an
   * alternate with (research/copywriting-studio-features.md, addendum 2026-09-04), so
   * the studio does not invent one.
   */
  name: string
  /**
   * Why this option exists, or why it was set aside — free text, `''` by default
   * (ADR 0194). Ditto's `variant_description`; and the reason a copy deck can print
   * "Option A: … — [rationale]" at all, which is named trade practice
   * (research/copywriting-studio-features.md, addendum §3, Belinda Weaver).
   *
   * A note is also the OPT-IN: a take that carries neither a name nor a note is
   * working history and stays out of the packet, exactly as `CAMPAIGN_PUBLISH_RECIPE`
   * has always promised of Cuts. Saying why is what puts an option in the deck.
   */
  note: string
  createdAt: string // ISO
  state: TakeState
}

/**
 * A section's identity for the takes filed against it. `sectionId` is where it points
 * RIGHT NOW (null once the section it pointed at is gone), and `text` is that section's
 * heading-plus-prose as of the last successful pin — the needle the matcher searches
 * with when the id is no longer enough.
 *
 * `currentId` is the stable-slot pointer (ADR 0140 addendum): the id of the `Take` in
 * `DocTakes.takes` presently embedded in the section's own body, or `null` when nothing
 * has ever been filed against this anchor yet — there is no slot to point at. It is set
 * the first time a step (`chooseTakeForSection`) happens and, once set, is never null
 * again while the anchor holds at least one kept take (`migrateDocTakes` restores this
 * for data written before the rebuild).
 */
export interface TakeAnchor {
  id: string
  sectionId: string | null
  text: string
  currentId: string | null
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

/**
 * Every stable slot filed under one anchor, in stored (creation) order — the array
 * Previous/Next step through and the ordinal "x of y" counts against. INCLUDES the
 * slot presently embedded in the section body, when there is one (`anchor.currentId`).
 */
export function orderedTakesFor(takes: DocTakes, anchorId: string): Take[] {
  return takes.takes.filter((t) => t.anchorId === anchorId && t.state === 'kept')
}

/**
 * The alternates for one anchor, in stored order — EXCLUDING whichever slot is
 * presently embedded in the section body (`anchor.currentId`). This is the "other
 * versions" list the switcher's menu and the manuscript's own take count read; when
 * nothing has ever been filed against this anchor (`currentId` is null), nothing is
 * excluded, since there is no slot yet to be the live one.
 */
export function keptTakesFor(takes: DocTakes, anchorId: string): Take[] {
  const currentId = takes.anchors.find((a) => a.id === anchorId)?.currentId ?? null
  return orderedTakesFor(takes, anchorId).filter((t) => t.id !== currentId)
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
  const anchor: TakeAnchor = { id: mint(), sectionId: section.id, text, currentId: null }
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
 * ADD TAKE — file the section's CURRENT body as a new stable slot, appended after
 * whatever is already filed, and leave the live one alone, so the writer keeps typing
 * where they were. Writer-visible behaviour is unchanged from before the stable-slot
 * rebuild (ADR 0140 addendum): it still just "keeps a version and carries on typing" —
 * only the mechanics underneath changed, from unshifting a recency-ordered entry to
 * appending a positionally-stable one, so an EXISTING slot's own ordinal never shifts
 * when a new one is added. Two no-ops (both return the same `takes` object, so neither
 * lands an undo step or a store write):
 *  - a blank body: there is nothing to keep;
 *  - a body identical to a slot already filed here: it is already kept.
 */
export function addTakeForSection(
  takes: DocTakes,
  section: Section,
  stamp: TakeStamp,
): DocTakes {
  const text = section.body
  if (text.trim().length === 0) return takes
  const { next, anchorId } = ensureAnchor(takes, section, stamp.mint)
  if (orderedTakesFor(next, anchorId).some((t) => t.text === text)) return takes
  const take: Take = {
    id: stamp.mint(),
    anchorId,
    text,
    preview: takePreview(text),
    name: '',
    note: '',
    createdAt: stamp.now,
    state: 'kept',
  }
  return { anchors: next.anchors, takes: [...next.takes, take] }
}

/**
 * USE THIS TAKE — the step/swap (Final Draft's Previous/Next AND its "choose from the
 * menu" both resolve to this one function; a step is simply a choice of the adjacent
 * slot). STABLE SLOTS (ADR 0140 addendum): moving to `takeId` changes `currentId`
 * only — the chosen slot is never re-minted, and no other slot's id or position moves.
 * Returns the new body for the caller to write into the document (this file never
 * touches the document itself), or null when the take is unknown.
 *
 * What happens to the slot being LEFT depends on whether one exists yet:
 *  - **`currentId` already points at a real slot** (the ordinary case, after at least
 *    one earlier step): the writer may have kept typing since it was chosen, so the
 *    outgoing body is written BACK into that same slot, in place — same id, same
 *    position — before the pointer moves. This is the fix: nothing is re-filed, so an
 *    ordinal never stops meaning the same version.
 *  - **`currentId` is null** (nothing has ever been left from this anchor before): the
 *    outgoing body is filed as a brand-new slot at the FRONT of this anchor's order —
 *    exactly what the very first swap always did — so the version that was live keeps
 *    the position right next to wherever the writer steps from it.
 *  - **the outgoing body is blank:** nothing is filed either way (write-back removes
 *    the vacated slot instead of leaving an empty version) — an empty section loses
 *    nothing by being written over, same promise as before the rebuild.
 *
 * A chosen take may belong to a DIFFERENT anchor than the section it is being used in
 * (the lost-take recovery case: a take whose section is gone, used in the section
 * currently selected). It is moved under THIS section's own anchor rather than left
 * arguing with a different one over the same piece of prose; the anchor it is LEAVING,
 * if it can no longer claim it as current, is pointed at one of its own remaining
 * slots instead of a dangling id.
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
  const currentId = withAnchor.anchors.find((a) => a.id === anchorId)?.currentId ?? null
  const outgoing = section.body
  const fromAnchorId = target.anchorId

  let allTakes = withAnchor.takes
  if (currentId !== null && currentId !== takeId) {
    allTakes =
      outgoing.trim().length === 0
        ? allTakes.filter((t) => t.id !== currentId)
        : allTakes.map((t) =>
            t.id === currentId
              ? { ...t, text: outgoing, preview: takePreview(outgoing), createdAt: stamp.now }
              : t,
          )
  } else if (currentId === null && outgoing.trim().length > 0) {
    allTakes = [
      {
        id: stamp.mint(),
        anchorId,
        text: outgoing,
        preview: takePreview(outgoing),
        name: '',
        note: '',
        createdAt: stamp.now,
        state: 'kept',
      },
      ...allTakes,
    ]
  }

  // The chosen take may belong to a DIFFERENT anchor (a lost take recovered into a
  // section it never belonged to) — bring it under THIS section's own anchor.
  if (fromAnchorId !== anchorId) {
    allTakes = allTakes.map((t) => (t.id === takeId ? { ...t, anchorId } : t))
  }

  // The section's text has just changed wholesale, so re-point its needle at what is
  // live NOW. Without this, the next re-pinning pass would compare the OLD body against
  // the new one and could call a section it is sitting on "lost".
  const text = sectionAnchorText({ title: section.title, body: target.text })
  const anchors = withAnchor.anchors.map((a) => {
    if (a.id === anchorId) return { ...a, currentId: takeId, sectionId: section.id, text }
    // The anchor the take is LEAVING can no longer claim it as current — point it at
    // one of its own remaining slots, or null if it now has none. Never a dangling id.
    if (fromAnchorId !== anchorId && a.id === fromAnchorId && a.currentId === takeId) {
      const remaining = allTakes.filter((t) => t.anchorId === fromAnchorId && t.state === 'kept')
      return { ...a, currentId: remaining[0]?.id ?? null }
    }
    return a
  })

  return { next: { anchors, takes: allTakes }, body: target.text }
}

/**
 * REMOVE A TAKE — flag it `cut`. It leaves the list and keeps its words, exactly like a
 * removed section in the Cuts tray. Same object back when the id is unknown OR when the
 * take is the one its own anchor's `currentId` presently points at — the slot embedded
 * in the live document is never one a writer can cut from underneath themselves; Final
 * Draft's own "−" only ever removes an ALTERNATE, never the shown one, and this studio
 * does not build "remove what's live" (flagged, not adopted, in the corpus entry).
 */
export function cutTake(takes: DocTakes, takeId: string): DocTakes {
  const found = takes.takes.find((t) => t.id === takeId && t.state === 'kept')
  if (!found) return takes
  const anchor = takes.anchors.find((a) => a.id === found.anchorId)
  if (anchor?.currentId === takeId) return takes
  return {
    anchors: takes.anchors,
    takes: takes.takes.map((t) => (t.id === takeId ? { ...t, state: 'cut' } : t)),
  }
}

/**
 * NAME A TAKE, OR SAY WHY IT EXISTS (ADR 0194). Both halves are free text and both are
 * optional; passing only one leaves the other alone. Trimmed on the way in, because a
 * name of three spaces is not a name.
 *
 * The same object back — so the caller lands no undo step and writes nothing — when the
 * id is unknown, or when neither half actually changes. A `cut` take can be named too:
 * a killed line is exactly the one whose reason a writer loses (pain 6), so the reason
 * has to be writable after the line is gone.
 */
export function labelTake(
  takes: DocTakes,
  takeId: string,
  patch: { name?: string; note?: string },
): DocTakes {
  const found = takes.takes.find((t) => t.id === takeId)
  if (!found) return takes
  const name = patch.name === undefined ? found.name : patch.name.trim()
  const note = patch.note === undefined ? found.note : patch.note.trim()
  if (name === found.name && note === found.note) return takes
  return {
    anchors: takes.anchors,
    takes: takes.takes.map((t) => (t.id === takeId ? { ...t, name, note } : t)),
  }
}

/** A take that says something about itself, and is therefore the writer's to hand over. */
export function isLabelledTake(take: Take): boolean {
  return take.name.length > 0 || take.note.length > 0
}

/** One section's options: the line that is in it now, and everything else written for it. */
export interface SectionOptions {
  anchorId: string
  sectionId: string | null
  /** The slot's own name — the section's title, or the anchor's first pinned line. */
  slot: string
  /** The take presently embedded in the section, when one has ever been stepped from. */
  current: Take | null
  /**
   * Every other version filed here, kept and cut together, in creation order — the road
   * not taken. Cut ones are included on purpose: pain 6 is that the KILLED lines vanish.
   */
  alsoConsidered: Take[]
}

/**
 * OPTIONS PER SECTION, in document order (ADR 0194) — what the deck prints and what the
 * slot-scoped memory draws from. A section with nothing filed against it is absent
 * rather than present and empty, so a caller can ask `length === 0` and mean it.
 */
export function sectionOptions(takes: DocTakes, sections: Section[]): SectionOptions[] {
  const order = new Map(sections.map((s, i) => [s.id, i]))
  const last = Number.MAX_SAFE_INTEGER
  const rank = (a: TakeAnchor): number =>
    a.sectionId === null ? last : (order.get(a.sectionId) ?? last)
  const anchors = [...takes.anchors].sort((a, b) => rank(a) - rank(b))
  const out: SectionOptions[] = []
  for (const anchor of anchors) {
    const own = takes.takes.filter((t) => t.anchorId === anchor.id)
    if (own.length === 0) continue
    const section = anchor.sectionId ? order.has(anchor.sectionId) : false
    const title = section
      ? (sections.find((s) => s.id === anchor.sectionId)?.title ?? '')
      : (anchor.text.split('\n')[0] ?? '')
    out.push({
      anchorId: anchor.id,
      sectionId: anchor.sectionId,
      slot: title.trim(),
      current: own.find((t) => t.id === anchor.currentId) ?? null,
      alsoConsidered: own.filter((t) => t.id !== anchor.currentId),
    })
  }
  return out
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

/**
 * FILE A JOINED SECTION'S TAKES UNDER IT (ADR 0242 §4). A join carries the second
 * section into the first, and the second's id is gone; without this its takes stay filed
 * under that id, found by nothing (`anchorForSection` looks by id). They move under the
 * joined section instead, the way its Held Beats do, kept and cut alike, so every version
 * the writer filed for either part is listed on the one section that now holds both.
 *
 *  - **The joined section already has an anchor:** the second's takes move under it and
 *    the second's anchor goes. The joined anchor's live slot (`currentId`) stands.
 *  - **It has none:** the second's anchor now points at the joined section. Its
 *    `currentId` is cleared, since no slot holds the joined body; the next step files
 *    the joined body as a slot of its own first, so nothing typed is lost.
 *
 * Either way the needle is re-pinned to the joined text. The SAME object comes back when
 * nothing was filed under the second section, so a join of a split lands no takes change.
 */
export function refileJoinedTakes(takes: DocTakes, joined: Section, secondId: string): DocTakes {
  const second = anchorForSection(takes, secondId)
  if (!second) return takes
  const text = sectionAnchorText(joined)
  const first = anchorForSection(takes, joined.id)
  if (!first) {
    return {
      anchors: takes.anchors.map((a) =>
        a.id === second.id ? { ...a, sectionId: joined.id, text, currentId: null } : a,
      ),
      takes: takes.takes,
    }
  }
  return {
    anchors: takes.anchors
      .filter((a) => a.id !== second.id)
      .map((a) => (a.id === first.id ? { ...a, text } : a)),
    takes: takes.takes.map((t) => (t.anchorId === second.id ? { ...t, anchorId: first.id } : t)),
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

  // (1) IDENTITY. Spreads the original anchor so any field this pass does not decide —
  // `currentId`, the stable-slot pointer — survives the round trip untouched; it is
  // decided one level below (which SLOT is current), never by which section an anchor
  // points at.
  for (const anchor of takes.anchors) {
    if (anchor.sectionId === null) continue
    const section = byId.get(anchor.sectionId)
    if (!section || usedSectionIds.has(section.id)) continue
    usedSectionIds.add(section.id)
    bound.set(anchor.id, { ...anchor, sectionId: section.id, text: sectionAnchorText(section) })
  }
  const kept = bound.size

  // (2)–(4) The matcher, over the anchors that lost their id and the sections nothing
  // has claimed. One shared implementation with the paragraph-level re-anchoring.
  const looseAnchors = takes.anchors.filter((a) => !bound.has(a.id))
  const looseById = new Map(looseAnchors.map((a) => [a.id, a]))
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
    const original = looseById.get(block.id)
    if (!original) return
    bound.set(block.id, { ...original, sectionId: section.id, text: block.text })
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

/**
 * MIGRATE a pre-rebuild stored `DocTakes` forward to the stable-slot model (ADR 0140
 * addendum, register row 47). Before this rebuild `currentId` did not exist — the live
 * body was never stored as a `Take` at all — so data read back from before it shipped
 * has anchors that may already hold kept takes but no pointer at all. This repairs
 * exactly that ONE invariant the new model depends on (every anchor with at least one
 * kept take has a non-null `currentId`) and touches nothing else:
 *
 *  - When `sections` still has the anchor's own section, a slot is minted holding
 *    THAT section's own current body — the live text — inserted at the FRONT of this
 *    anchor's order (the same position the very first step-away always uses, so
 *    stepping stays adjacent immediately after migrating) and `currentId` points at it.
 *    Nothing already filed moves, is renumbered, or is duplicated.
 *  - When the section cannot be found (the anchor was already orphaned before this
 *    ever ran, so there is no live body to snapshot), `currentId` points at whichever
 *    kept take was filed first under the OLD order instead of inventing text that was
 *    never there.
 *
 * IDEMPOTENT and lazy, by design: an anchor whose invariant already holds — `currentId`
 * is already set, or it has no kept takes at all — is returned completely untouched, so
 * this is safe to call on every open (`settleTakes`, before `reanchorTakes`) rather than
 * needing a one-shot "have I migrated yet" flag anywhere.
 */
export function migrateDocTakes(takes: DocTakes, sections: Section[], stamp: TakeStamp): DocTakes {
  const byId = new Map(sections.map((s) => [s.id, s]))
  let allTakes = takes.takes
  let anchors = takes.anchors
  let touched = false

  // A take written before ADR 0194 carries neither a name nor a note. Read them forward
  // here — the same lazy, idempotent posture `currentId` gets below — so every reader
  // downstream can treat both as plain strings instead of guarding for `undefined`.
  if (allTakes.some((t) => t.name === undefined || t.note === undefined)) {
    allTakes = allTakes.map((t) =>
      t.name !== undefined && t.note !== undefined ? t : { ...t, name: t.name ?? '', note: t.note ?? '' },
    )
    touched = true
  }

  for (const anchor of takes.anchors) {
    if (anchor.currentId !== null && anchor.currentId !== undefined) continue
    const own = allTakes.filter((t) => t.anchorId === anchor.id && t.state === 'kept')
    if (own.length === 0) continue
    touched = true
    const section = anchor.sectionId ? byId.get(anchor.sectionId) : undefined
    if (section) {
      const live: Take = {
        id: stamp.mint(),
        anchorId: anchor.id,
        text: section.body,
        preview: takePreview(section.body),
        name: '',
        note: '',
        createdAt: stamp.now,
        state: 'kept',
      }
      allTakes = [live, ...allTakes]
      anchors = anchors.map((a) => (a.id === anchor.id ? { ...a, currentId: live.id } : a))
    } else {
      const first = own[0]
      if (first) anchors = anchors.map((a) => (a.id === anchor.id ? { ...a, currentId: first.id } : a))
    }
  }

  return touched ? { anchors, takes: allTakes } : takes
}
