/**
 * Katib core — dividing ONE section into two at a position, and putting two back
 * together (ADR 0166).
 *
 * THE GESTURE THIS IS. A writer reads down a long section, decides a new section should
 * start after the tenth line, and wants exactly that: the ten lines become a section,
 * what follows becomes the next one, and nothing they had marked, commented, sourced or
 * timed is disturbed. Before this the studio could add an EMPTY section after another
 * (`insertSectionAt`, `edit.addSection`) and remove a whole one (`removeSection`), so
 * the only route was to cut the text out by hand, add a section, and paste it back —
 * which drops every anchored record on the moved words, because they were never moved,
 * they were deleted and retyped.
 *
 * TWO OPERATIONS, AND THEY ARE EACH OTHER'S INVERSE.
 *
 *  · `splitSectionAt(doc, sectionId, at, stamp)` divides the section's body at `at`.
 *    The FIRST half keeps the section's identity — its id, and therefore every record
 *    in the document that names that id. The SECOND half is a new section inserted
 *    immediately after it.
 *  · `joinSectionWithNext(doc, sectionId, options)` puts a section back together with
 *    the one that follows it. Two halves of a split join with NOTHING between them,
 *    which is what makes `join(split(doc, at))` byte-identical to `doc` — a writer can
 *    undo the decision in place, not only through the undo history. Two bodies that were
 *    WRITTEN APART (`options.writtenApart`) join with a blank line between them, so the
 *    first's last paragraph and the second's first stay two paragraphs (ADR 0242 §4).
 *
 * WHERE EVERY ANCHORED THING GOES. A range anchor (`RangeAnchor`) is placed by the text
 * it holds, never by a guess:
 *
 *  · ending at or before the cut  → stays on the first half, its context re-captured
 *    against the shorter body.
 *  · starting at or after the cut → moves to the new section, offsets shifted by `at`,
 *    its context re-captured against the new body.
 *  · STRADDLING the cut          → stays on the first half and goes `detached`. Its
 *    quote no longer exists in either half, and `detached` is the studio's own honest
 *    word for exactly that (ADR 0079, `textRange.ts`). Truncating it to the half it
 *    starts in would silently change what the writer's comment points at.
 *  · already detached            → stays on the first half, untouched. Its offsets say
 *    nothing about where it was, so nothing can place it anywhere else.
 *
 * A JOIN then re-matches every detached anchor against the joined body, the way every
 * other edit already does, so putting the two halves back together re-attaches what the
 * cut had to let go. `join(split(doc, at))` is `doc` exactly, for every record the split
 * did not detach; a record that was ALREADY detached before the split gets that same
 * re-match, which can find words the join has put back within reach of each other.
 *
 * That covers all six range families in one rule: range comments, Material passage
 * links (their manuscript end), on-screen text and quote cards, shot rows, do-not-
 * translate marks, and a pronunciation term's first-mention anchor.
 *
 * A BREATH MARK IS A POINT, not a range (`breathMarks.ts`), so it is placed by its
 * offset: strictly after the cut it moves and shifts, at or before the cut it stays —
 * a mark exactly ON the cut sits at the very end of the first half, where the writer
 * put it, after the words it follows.
 *
 * FORMATTING MARKS ARE THE TEXT'S OWN (ADR 0035), not records pointing at it, so they
 * follow the characters: a bold run crossing the cut becomes a bold run to the end of
 * the first half and a bold run from the start of the second. `normaliseTextMarks`
 * does the clamping, which is why both halves are just a shift away. A paragraph's
 * direction (ADR 0175) is the same kind of thing: a paragraph the writer set right to
 * left stays right to left in whichever half holds it, and a paragraph the cut divides
 * keeps the direction in both.
 *
 * WHAT DOES NOT MOVE, and why. Everything the document holds ABOUT A WHOLE SECTION
 * rather than about a passage stays with the half that keeps the identity: the held
 * beats, the promises' setup/payoff marks, the Short mark and its plan, the scene
 * card's intention and obstacle, the translations and the translator's note, the
 * derived section's birth record. None of them names a position, so nothing about them
 * says which half they belong to, and inventing an answer would be the one thing this
 * studio never does (ADR 0004). Two exceptions, both because they describe the WORDS
 * rather than the section:
 *
 *  · **The Format role**, **the lanes** (`Section.threads`) and **the Material links**
 *    (`lineage.ts`) are COPIED onto the new section — the links with fresh ids and the
 *    writer's original `createdAt`. All three CLASSIFY the writing rather than describe
 *    the section, and after the cut both halves are that writing: a lane would otherwise
 *    lose half of itself when soloed, and a dropped link would invent a coverage gap in
 *    `coverageForDocument` over words that are sourced. The one role NOT copied is one
 *    whose Format slot allows a single section (`SectionSlot.max === 1`, a video's hook
 *    or its call to action): a copy would make the document break its own Format, so
 *    the new part gets no role (ADR 0242 §4; the slots come in on the stamp).
 *
 * That three-way division is transcribed, not invented. Literature & Latte state
 * Scrivener's own rule for a split document in the same shape: "Any synopsis or notes
 * will remain with the first text, snapshots will remain, and all other metadata will be
 * duplicated in the second text" — the authored prose ABOUT the unit and its history stay
 * with the first half, the classifying metadata is copied to both
 * (`research/splitting-and-joining-text-units.md` §2). The studio's one deliberate
 * departure is the **Short mark** and its plan: Scrivener's rule would copy it, but a
 * Short is one named moment with its own title, hook and caption keyed to one section,
 * which makes it authored content rather than a classification, so it stays on the first
 * half.
 *
 * A TRANSLATION GOES STALE ON PURPOSE, and the second half starts empty — memoQ's own
 * rule for splitting a translated segment, verbatim: "The target text will remain in the
 * first segment. The newly created segment will be empty" (§4 of the same entry). It
 * refuses to guess which half of a translation belongs to which half of the source, and
 * so does this. The section's translated text and its
 * `reviewedSource` fingerprint both stay on the first half, whose body is now shorter,
 * so `translationStaleness` reads it as "the source changed since this was confirmed"
 * (LEX-035) — which is exactly true, and is what asks the writer to re-cut the
 * translation to match the new shape. The new section is simply untranslated.
 *
 * PURE: no clock, no ids of its own. The one id a split mints is injected
 * (`SectionSplitStamp.mintId`), the same contract `promoteShortToDocument` uses, so a
 * test gets the same document twice. Both functions return the SAME document reference
 * when they refuse, which is the `applyEdit` contract the app layer relies on to drop a
 * no-op instead of landing an empty undo step.
 */
import {
  withDeliverables,
  withTranslations,
  withTranslatorNotes,
  type HeldBeat,
  type RangeAnchor,
  type Section,
  type StudioDocument,
} from './document'
import { deliverablesOf, type Deliverables } from './documentDeliverables'
import { type BreathMark } from './breathMarks'
import { documentLinks, type Lineage } from './lineage'
import {
  paragraphDirectionsOf,
  readParagraphDirections,
  type ParagraphDirectionSpan,
} from './paragraphDirection'
import { marksOf, normaliseTextMarks, type TextMark } from './textMarks'
import { translationsOf, type Translation } from './translations'
import { translatorNotesOf, type TranslatorNotes } from './translatorNotes'
import { joinNotes } from './partNotes'
import { joinedLength } from './plannedLength'
import { joinedRead } from './sectionRead'
import { pinAt, placePins, type Pin } from './pins'
import { type SectionSlot } from './types'
import {
  captureDurableTextRange,
  graphemeBoundaries,
  hasGraphemeBoundary,
  reanchorDurableTextRange,
} from './textRange'

/** The one injected id a split needs — the new section's. The caller mints it. */
export interface SectionSplitStamp {
  /** Called once for the new section, and once per Material link carried onto it. */
  mintId: () => string
  /**
   * The document's Format slots (`Format.structureTemplate`), so a role whose slot
   * allows one section is not copied onto the new part. Absent copies every role.
   */
  slots?: readonly SectionSlot[]
}

/** How the caller says what a join is joining (ADR 0242 §4). */
export interface SectionJoinOptions {
  /**
   * True when the two bodies were written as separate sections, not left by a split: a
   * blank line then stands between them. Absent or false joins with nothing between,
   * the exact inverse of `splitSectionAt`. Only the caller can know which it is.
   */
  writtenApart?: boolean
}

/** The canvas's paragraph break (`canvasSchema.ts`'s `PARAGRAPH_BREAK`): one blank line. */
const BLANK_LINE = '\n\n'

/**
 * What stands between two joined texts: a blank line when they were written apart,
 * unless one of them is empty or a blank line already stands at the seam. The writer's
 * own characters are never changed; the seam is only ever added.
 */
function seamBetween(before: string, after: string, writtenApart: boolean): string {
  if (!writtenApart || before === '' || after === '') return ''
  if (before.endsWith(BLANK_LINE) || after.startsWith(BLANK_LINE)) return ''
  return BLANK_LINE
}

/** Does this role's Format slot allow one section only? */
function isSingleSectionRole(slots: readonly SectionSlot[] | undefined, role: string): boolean {
  return slots?.find((slot) => slot.role === role)?.max === 1
}

/** Store a section's direction spans the residue-free way: absent when there are none. */
function withDirections(section: Section, spans: readonly ParagraphDirectionSpan[]): void {
  const read = readParagraphDirections(spans, section.body)
  if (read.length > 0) section.paragraphDirections = read
  else delete section.paragraphDirections
}

/**
 * Is `at` a place this body can actually be divided? An integer inside the body, and a
 * GRAPHEME boundary — cutting inside a cluster would break an Arabic letter away from
 * its diacritic, or an emoji away from its modifier, which is the one thing a text
 * operation in this studio may never do (`textRange.ts`, `countGraphemes`).
 *
 * Both ends are allowed. `at === 0` leaves the first half empty; `at === body.length`
 * leaves the second half empty, which is the same outcome as "add a section after this
 * one". Neither is refused here: the command layer decides what to offer, and a core
 * operation that silently did nothing at an end would be the harder thing to test.
 */
export function isSplittableOffset(body: string, at: number): boolean {
  return (
    Number.isInteger(at) && at >= 0 && at <= body.length &&
    hasGraphemeBoundary(graphemeBoundaries(body), at)
  )
}

/** Can this document be split at this place? The gate the command's `enabled` reads. */
export function canSplitSectionAt(doc: StudioDocument, sectionId: string, at: number): boolean {
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  return section !== undefined && isSplittableOffset(section.body, at)
}

/** Is there a section after this one to join it with? */
export function canJoinSectionWithNext(doc: StudioDocument, sectionId: string): boolean {
  const index = doc.sections.findIndex((candidate) => candidate.id === sectionId)
  return index >= 0 && index < doc.sections.length - 1
}

/* ---- placing one range anchor ---------------------------------------------- */

/**
 * Re-capture an anchor's quote at a known place in a known body, so its `prefix` and
 * `suffix` describe the text it now sits in rather than the text it used to. Falls back
 * to `detached` when the place is not capturable — which cannot happen for a cut made
 * at a grapheme boundary, and is handled anyway rather than trusted.
 */
function recaptureAnchor(
  anchor: RangeAnchor,
  sectionId: string,
  body: string,
  start: number,
  end: number,
): RangeAnchor {
  const captured = captureDurableTextRange(body, start, end, anchor.id)
  if (!captured || captured.quote !== anchor.quote) {
    return { ...anchor, sectionId, state: 'detached' }
  }
  return { ...captured, sectionId }
}

/**
 * Place one anchor across a split, by the text it holds (see the header). The section
 * it lands on is carried on the returned anchor's own `sectionId`.
 */
function placeAnchor(
  anchor: RangeAnchor,
  newSectionId: string,
  at: number,
  firstBody: string,
  secondBody: string,
): RangeAnchor {
  if (anchor.state !== 'attached') return anchor
  if (anchor.end <= at) {
    return recaptureAnchor(anchor, anchor.sectionId, firstBody, anchor.start, anchor.end)
  }
  if (anchor.start >= at) {
    return recaptureAnchor(anchor, newSectionId, secondBody, anchor.start - at, anchor.end - at)
  }
  // Straddles the cut: the quote it holds no longer exists in either half.
  return { ...anchor, state: 'detached' }
}

/**
 * Carry one anchor onto the joined section, `shift` characters further along.
 *
 * A DETACHED anchor gets the ordinary quote re-match against the joined body
 * (`reanchorDurableTextRange`) rather than being carried across untouched, because that
 * is what `updateSection` already gives every anchor on every edit: when the words come
 * back, the record finds them again. It is what makes a join undo the detach a split
 * caused, and it still refuses to place an anchor whose words are genuinely gone or
 * whose quote now reads in two places.
 */
function carryAnchorIntoJoin(
  anchor: RangeAnchor,
  sectionId: string,
  shift: number,
  mergedBody: string,
): RangeAnchor {
  if (anchor.state !== 'attached') {
    return { ...reanchorDurableTextRange(anchor, mergedBody), sectionId }
  }
  return recaptureAnchor(anchor, sectionId, mergedBody, anchor.start + shift, anchor.end + shift)
}

/* ---- the split -------------------------------------------------------------- */

/**
 * Divide the section at `at` into two, the new one immediately after it. Returns the
 * SAME document when there is nothing to split or the place is not a real one.
 */
export function splitSectionAt(
  doc: StudioDocument,
  sectionId: string,
  at: number,
  stamp: SectionSplitStamp,
): StudioDocument {
  const index = doc.sections.findIndex((candidate) => candidate.id === sectionId)
  if (index < 0) return doc
  const section = doc.sections[index]!
  if (!isSplittableOffset(section.body, at)) return doc
  const newSectionId = stamp.mintId()
  if (!newSectionId.trim() || doc.sections.some((candidate) => candidate.id === newSectionId)) return doc

  const firstBody = section.body.slice(0, at)
  const secondBody = section.body.slice(at)
  const place = (anchor: RangeAnchor): RangeAnchor =>
    placeAnchor(anchor, newSectionId, at, firstBody, secondBody)

  /* --- the two sections themselves --- */
  const marks = marksOf(section)
  const shifted: TextMark[] = marks.map((mark) => ({
    ...mark,
    start: mark.start - at,
    end: mark.end - at,
  }))
  const first: Section = { ...section, body: firstBody }
  const firstMarks = normaliseTextMarks(marks, firstBody)
  if (firstMarks.length > 0) first.marks = firstMarks
  else delete first.marks

  // The new section is UNTITLED: the writer names it, which is why Scrivener ships a
  // second "with Selection as Title" command beside its plain split at all.
  const second: Section = { id: newSectionId, title: '', body: secondBody }
  if (section.role !== undefined && !isSingleSectionRole(stamp.slots, section.role)) {
    second.role = section.role
  }
  const lanes = section.threads ?? []
  if (lanes.length > 0) second.threads = [...lanes]
  // How the words are said is of the words, so both parts have it; the time is the first's.
  if (section.spoken !== undefined) second.spoken = section.spoken
  // What the guest is not told of stays so in both parts (ADR 0238).
  if (section.offSheet) second.offSheet = true
  const secondMarks = normaliseTextMarks(shifted, secondBody)
  if (secondMarks.length > 0) second.marks = secondMarks

  // A paragraph's direction goes with the paragraph: one that begins before the cut is
  // the first half's, one that ends after it is the second's, and one the cut divides is
  // both halves'.
  if (section.paragraphDirections !== undefined) {
    const directions = paragraphDirectionsOf(section)
    withDirections(first, directions.filter((span) => span.start < at))
    withDirections(
      second,
      directions
        .filter((span) => span.end > at)
        .map((span) => ({ ...span, start: Math.max(0, span.start - at), end: span.end - at })),
    )
  }

  // Words that still need a source, and a question from the show's, go with the half that holds
  // more of them, and the mark keeps to that half's (ADR 0257 VD-15). Marks whose words are gone
  // stay with the first.
  const inSecond = ({ state, start, end }: Pin) => state === 'attached' && start + end >= 2 * at
  const sections = [...doc.sections]
  sections.splice(
    index,
    1,
    placePins(first, (pin) => (inSecond(pin) ? null : pin.state === 'attached' ? pinAt(pin, firstBody, pin.start, Math.min(pin.end, at)) : pin)),
    placePins(section, (pin) => (inSecond(pin) ? pinAt(pin, secondBody, Math.max(0, pin.start - at), pin.end - at) : null), second),
  )
  let next: StudioDocument = { ...doc, sections }

  /* --- range comments --- */
  if (doc.comments !== undefined) {
    next = {
      ...next,
      comments: doc.comments.map((comment) =>
        comment.anchor.sectionId === sectionId
          ? { ...comment, anchor: place(comment.anchor) }
          : comment,
      ),
    }
  }

  /* --- Material passage links (the manuscript end only) --- */
  if (doc.passageLinks !== undefined) {
    next = {
      ...next,
      passageLinks: doc.passageLinks.map((link) =>
        link.manuscript.sectionId === sectionId
          ? { ...link, manuscript: place(link.manuscript) }
          : link,
      ),
    }
  }

  /* --- breath marks: a point, placed by its offset --- */
  if (doc.breathMarks !== undefined) {
    next = {
      ...next,
      breathMarks: doc.breathMarks.map((mark): BreathMark =>
        mark.sectionId === sectionId && mark.position > at
          ? { ...mark, sectionId: newSectionId, position: mark.position - at }
          : mark,
      ),
    }
  }

  /* --- the four anchored deliverable families --- */
  if (doc.deliverables !== undefined) {
    const current = deliverablesOf(doc)
    const divided: Deliverables = { ...current }
    if (current.shots) {
      divided.shots = current.shots.map((row) =>
        row.anchor.sectionId === sectionId ? { ...row, anchor: place(row.anchor) } : row,
      )
    }
    if (current.screenNotes) {
      divided.screenNotes = current.screenNotes.map((note) =>
        note.anchor.sectionId === sectionId ? { ...note, anchor: place(note.anchor) } : note,
      )
    }
    if (current.doNotTranslate) {
      divided.doNotTranslate = current.doNotTranslate.map((mark) =>
        mark.anchor.sectionId === sectionId ? { ...mark, anchor: place(mark.anchor) } : mark,
      )
    }
    if (current.terms) {
      divided.terms = current.terms.map((term) =>
        term.anchor?.sectionId === sectionId ? { ...term, anchor: place(term.anchor) } : term,
      )
    }
    next = withDeliverables(next, divided)
  }

  /* --- Material links: the same claim, over both halves of the same writing --- */
  const links = documentLinks(doc)
  const carried = links
    .filter((link) => link.sectionId === sectionId)
    .map((link): Lineage => ({ ...link, id: stamp.mintId(), sectionId: newSectionId }))
  if (carried.length > 0) next = { ...next, links: [...links, ...carried] }

  return next
}

/* ---- the join --------------------------------------------------------------- */

/** Keep the first value when it says something, otherwise take the second's. */
function firstWritten(first: string | undefined, second: string | undefined): string | undefined {
  if (first !== undefined && first.trim() !== '') return first
  if (second !== undefined && second.trim() !== '') return second
  return first ?? second
}

/**
 * Put the section back together with the one after it, and return the SAME document
 * when there is no section after it. Two halves of a split join with nothing between
 * them, so this is the exact inverse of `splitSectionAt`; two bodies written apart join
 * with a blank line between them (`SectionJoinOptions.writtenApart`), and everything
 * anchored in the second body moves along by that line too.
 *
 * JOINING DOWNWARD, with no second thing to pick, is memoQ's own default: "If you do not
 * select the segments, memoQ will join the current segment with the next"
 * (`research/splitting-and-joining-text-units.md` §4). Its translated text joins the same
 * way — "if there is text in the target cells, they are also joined" — which is what the
 * translations and the translator's note do below.
 *
 * Where BOTH sections carry the same single-valued fact — a title, a Format role, a
 * scene-card note, a Short plan, a birth record — the FIRST section's wins and the
 * second's is dropped, which is Scrivener's own rule for a merge ("the next text uses the
 * data of the topmost item", §2). The alternative would be to invent a merged value out
 * of two the writer authored separately. The command layer names both sections in its label, so
 * which text survives is never a surprise, and the whole join is one undo step.
 *
 * The TITLE and the ROLE are the first section's even when it has none: the one rule the
 * command's help states (ADR 0242 §4). An untitled first section shows the untitled
 * placeholder on its heading before the join, so what stands is on the page. The scene
 * card's intention and obstacle keep ADR 0166's first-written rule, since no heading shows
 * them.
 */
export function joinSectionWithNext(
  doc: StudioDocument,
  sectionId: string,
  options: SectionJoinOptions = {},
): StudioDocument {
  const index = doc.sections.findIndex((candidate) => candidate.id === sectionId)
  if (index < 0 || index >= doc.sections.length - 1) return doc
  const first = doc.sections[index]!
  const secondSection = doc.sections[index + 1]!
  const secondId = secondSection.id
  const writtenApart = options.writtenApart === true
  const seam = seamBetween(first.body, secondSection.body, writtenApart)
  const shift = first.body.length + seam.length
  const mergedBody = first.body + seam + secondSection.body

  /* --- the merged section: the first's title and role stand, as they are --- */
  const merged: Section = { ...first, body: mergedBody }
  const intention = firstWritten(first.intention, secondSection.intention)
  if (intention !== undefined) merged.intention = intention
  else delete merged.intention
  const obstacle = firstWritten(first.obstacle, secondSection.obstacle)
  if (obstacle !== undefined) merged.obstacle = obstacle
  else delete merged.obstacle
  if (first.reel === true || secondSection.reel === true) merged.reel = true
  else delete merged.reel
  const lanes = [...(first.threads ?? [])]
  for (const lane of secondSection.threads ?? []) if (!lanes.includes(lane)) lanes.push(lane)
  if (lanes.length > 0) merged.threads = lanes
  else delete merged.threads
  const mergedMarks = normaliseTextMarks(
    [
      ...marksOf(first),
      ...marksOf(secondSection).map((mark) => ({
        ...mark,
        start: mark.start + shift,
        end: mark.end + shift,
      })),
    ],
    mergedBody,
  )
  if (mergedMarks.length > 0) merged.marks = mergedMarks
  else delete merged.marks
  const read = joinedRead(first, secondSection)
  if (read) merged.read = read
  const planned = joinedLength(first, secondSection)
  if (planned !== undefined) merged.plannedSeconds = planned
  joinNotes(first, secondSection, merged)
  if (first.paragraphDirections !== undefined || secondSection.paragraphDirections !== undefined) {
    withDirections(merged, [
      ...paragraphDirectionsOf(first),
      ...paragraphDirectionsOf(secondSection).map((span) => ({
        ...span,
        start: span.start + shift,
        end: span.end + shift,
      })),
    ])
  }

  // What each section keeps on its words, on the same words in the joined text.
  const moved = (by: number) => <P extends Pin>(pin: P) => (pin.state === 'attached' ? pinAt(pin, mergedBody, pin.start + by, pin.end + by) : pin)

  const sections = [...doc.sections]
  sections.splice(index, 2, placePins(secondSection, moved(shift), placePins(first, moved(0), merged)))
  let next: StudioDocument = { ...doc, sections }

  const carry = (anchor: RangeAnchor): RangeAnchor =>
    carryAnchorIntoJoin(anchor, sectionId, anchor.sectionId === sectionId ? 0 : shift, mergedBody)
  const mine = (anchor: RangeAnchor): boolean =>
    anchor.sectionId === sectionId || anchor.sectionId === secondId

  /* --- range comments --- */
  if (doc.comments !== undefined) {
    next = {
      ...next,
      comments: doc.comments.map((comment) =>
        mine(comment.anchor) ? { ...comment, anchor: carry(comment.anchor) } : comment,
      ),
    }
  }

  /* --- Material passage links --- */
  if (doc.passageLinks !== undefined) {
    next = {
      ...next,
      passageLinks: doc.passageLinks.map((link) =>
        mine(link.manuscript) ? { ...link, manuscript: carry(link.manuscript) } : link,
      ),
    }
  }

  /* --- breath marks --- */
  if (doc.breathMarks !== undefined) {
    next = {
      ...next,
      breathMarks: doc.breathMarks.map((mark): BreathMark =>
        mark.sectionId === secondId ? { ...mark, sectionId, position: mark.position + shift } : mark,
      ),
    }
  }

  /* --- the four anchored deliverable families, plus the per-Short plan --- */
  if (doc.deliverables !== undefined) {
    const current = deliverablesOf(doc)
    const joined: Deliverables = { ...current }
    if (current.shots) {
      joined.shots = current.shots.map((row) =>
        mine(row.anchor) ? { ...row, anchor: carry(row.anchor) } : row,
      )
    }
    if (current.screenNotes) {
      joined.screenNotes = current.screenNotes.map((note) =>
        mine(note.anchor) ? { ...note, anchor: carry(note.anchor) } : note,
      )
    }
    if (current.doNotTranslate) {
      joined.doNotTranslate = current.doNotTranslate.map((mark) =>
        mine(mark.anchor) ? { ...mark, anchor: carry(mark.anchor) } : mark,
      )
    }
    if (current.terms) {
      joined.terms = current.terms.map((term) =>
        term.anchor && mine(term.anchor) ? { ...term, anchor: carry(term.anchor) } : term,
      )
    }
    if (current.shorts && secondId in current.shorts) {
      const plans = { ...current.shorts }
      const carriedPlan = plans[secondId]!
      delete plans[secondId]
      if (!(sectionId in plans)) plans[sectionId] = carriedPlan
      if (Object.keys(plans).length > 0) joined.shorts = plans
      else delete joined.shorts
    }
    next = withDeliverables(next, joined)
  }

  /* --- held beats: the second section's, after the first's, in their own order --- */
  if (doc.heldBeats !== undefined && doc.heldBeats.some((beat) => beat.sectionId === secondId)) {
    const onFirst = doc.heldBeats.filter((beat) => beat.sectionId === sectionId)
    const onSecond = doc.heldBeats
      .filter((beat) => beat.sectionId === secondId)
      .map((beat): HeldBeat => ({ ...beat, sectionId }))
    const rest = doc.heldBeats.filter(
      (beat) => beat.sectionId !== sectionId && beat.sectionId !== secondId,
    )
    // The two sections' beats land where the first of them already sat, so the beats of
    // every OTHER section keep their place in the document's own order too.
    const at = doc.heldBeats.findIndex(
      (beat) => beat.sectionId === sectionId || beat.sectionId === secondId,
    )
    next = {
      ...next,
      heldBeats: [...rest.slice(0, at), ...onFirst, ...onSecond, ...rest.slice(at)],
    }
  }

  /* --- promises: a setup or payoff marked on the second section is now on this one --- */
  if (doc.promises !== undefined) {
    next = {
      ...next,
      promises: doc.promises.map((promise) => {
        if (promise.setupSectionId !== secondId && promise.payoffSectionId !== secondId) return promise
        const moved = { ...promise }
        if (moved.setupSectionId === secondId) moved.setupSectionId = sectionId
        if (moved.payoffSectionId === secondId) moved.payoffSectionId = sectionId
        return moved
      }),
    }
  }

  /* --- Material links: the second section's, unless the pair is already linked --- */
  const links = documentLinks(doc)
  if (links.some((link) => link.sectionId === secondId)) {
    const kept: Lineage[] = []
    const pairs = new Set(
      links
        .filter((link) => link.sectionId !== secondId)
        .map((link) => `${link.materialId} ${link.sectionId}`),
    )
    for (const link of links) {
      if (link.sectionId !== secondId) {
        kept.push(link)
        continue
      }
      const pair = `${link.materialId} ${sectionId}`
      if (pairs.has(pair)) continue
      pairs.add(pair)
      kept.push({ ...link, sectionId })
    }
    if (kept.length > 0) next = { ...next, links: kept }
    else {
      const cleared = { ...next }
      delete cleared.links
      next = cleared
    }
  }

  /* --- the birth record of a derived section (ADR 0149) --- */
  const sectionLinks = doc.sectionLinks
  if (sectionLinks !== undefined && secondId in sectionLinks) {
    const map = { ...sectionLinks }
    const carriedLink = map[secondId]!
    delete map[secondId]
    if (!(sectionId in map)) map[sectionId] = carriedLink
    if (Object.keys(map).length > 0) next = { ...next, sectionLinks: map }
    else {
      const cleared = { ...next }
      delete cleared.sectionLinks
      next = cleared
    }
  }

  /* --- translations: the two texts join, and so do their fingerprints --- */
  if (doc.translations !== undefined) {
    const joined = translationsOf(doc).map((translation): Translation => {
      const firstText = translation.sections[sectionId] ?? ''
      const secondText = translation.sections[secondId] ?? ''
      const text = firstText + seamBetween(firstText, secondText, writtenApart) + secondText
      const sectionTexts = { ...translation.sections }
      delete sectionTexts[secondId]
      if (text) sectionTexts[sectionId] = text
      else delete sectionTexts[sectionId]
      const result: Translation = { ...translation, sections: sectionTexts }
      const fingerprints = translation.reviewedSource
      if (fingerprints !== undefined) {
        const parts = [fingerprints[sectionId], fingerprints[secondId]].filter(
          (part): part is string => part !== undefined,
        )
        const map = { ...fingerprints }
        delete map[secondId]
        // Only one half confirmed means the joined source is longer than what was
        // confirmed, so the fingerprint cannot match and the section reads STALE —
        // the true answer (LEX-035), not a missing key's "not stale". Both confirmed join
        // with the body's own seam, so they still match the joined source.
        if (parts.length > 0) map[sectionId] = parts.join(seam)
        else delete map[sectionId]
        if (Object.keys(map).length > 0) result.reviewedSource = map
        else delete result.reviewedSource
      }
      // The transcreation notes join the way the translator's notes below do — both
      // sentences kept, blank-line separated, because each was written about a decision
      // that is still in the joined text (ADR 0203; "nothing is lost", the Charter).
      const languageNotes = translation.notes
      if (languageNotes !== undefined) {
        const map = { ...languageNotes }
        delete map[secondId]
        const both = [languageNotes[sectionId], languageNotes[secondId]].filter(
          (part): part is string => part !== undefined && part.trim() !== '',
        )
        if (both.length > 0) map[sectionId] = both.join('\n\n')
        else delete map[sectionId]
        if (Object.keys(map).length > 0) result.notes = map
        else delete result.notes
      }
      return result
    })
    next = withTranslations(next, joined)
  }

  /* --- the translator's note: both, when both were written --- */
  if (doc.translatorNotes !== undefined) {
    const notes = translatorNotesOf(doc)
    if (sectionId in notes || secondId in notes) {
      const map: TranslatorNotes = { ...notes }
      delete map[secondId]
      const both = [notes[sectionId], notes[secondId]].filter(
        (part): part is string => part !== undefined && part.trim() !== '',
      )
      if (both.length > 0) map[sectionId] = both.join('\n\n')
      else delete map[sectionId]
      next = withTranslatorNotes(next, map)
    }
  }

  return next
}
