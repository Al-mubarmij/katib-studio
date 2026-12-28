/**
 * Two sections put back together: the join of `sectionSplit.ts`, whose head says what becomes of
 * everything a section holds. Apart from the split so it is fetched when a writer joins (ADR 0129).
 */
import { withDeliverables, withTranslations, withTranslatorNotes, type HeldBeat, type RangeAnchor, type Section, type StudioDocument } from './document'
import { deliverablesOf, type Deliverables } from './documentDeliverables'
import { type BreathMark } from './breathMarks'
import { documentLinks, type Lineage } from './lineage'
import { paragraphDirectionsOf } from './paragraphDirection'
import { marksOf, normaliseTextMarks } from './textMarks'
import { translationsOf, type Translation } from './translations'
import { translatorNotesOf, type TranslatorNotes } from './translatorNotes'
import { joinNotes } from './partNotes'
import { joinedLength } from './plannedLength'
import { joinedRead } from './sectionRead'
import { pinAt, placePins, type Pin } from './pins'
import { recaptureAnchor, withDirections } from './sectionSplit'
import { reanchorDurableTextRange } from './textRange'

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
  const picture = first.picture ?? secondSection.picture
  if (picture !== undefined) merged.picture = picture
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
