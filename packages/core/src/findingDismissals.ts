/**
 * Katib core — the findings a writer has already judged (ADR 0177).
 *
 * The Findings panel recomputes its whole list from nothing every time Run is pressed
 * (`runChecks` is a pure function of the document). That is what makes it honest, and it
 * is also what made it forgetful: a writer who has read a row and decided *"this 'just'
 * stays"* or *"these Arabic-Indic digits are the point"* was shown the same row again on
 * the next run, and on every run after that, for the life of the piece.
 *
 * This file is the place a judgement lives. It holds no opinion about writing: a
 * dismissal never edits a word, never suppresses a check, and never crosses from one
 * document to another. It only remembers that a person looked.
 *
 * PURE, like the rest of core: no clock, no I/O, no randomness.
 *
 * ── WHAT A DISMISSAL IS KEYED ON, AND WHY IT IS NOT AN OFFSET ──────────────────
 *
 * A finding names its place with a `sectionId` and a UTF-16 `at` span. Keying a
 * dismissal on that span is the obvious move and it is wrong, in a way that is worse
 * than merely forgetting. Offsets are positions, not identities: type one sentence at
 * the top of a section and every offset below it shifts by that sentence's length. A
 * dismissal stored as `{ section, 412, 416 }` then names four characters it has never
 * been shown — so the row the writer judged comes back, AND some other row silently
 * disappears. A forgetful panel annoys; a panel that hides a finding nobody judged is
 * lying, and lying is the one thing the findings list is built not to do (ADR 0004).
 *
 * So a dismissal is keyed on CONTENT: the check that produced it, the exact words it
 * matched, and — for the narrow grain — where those words sit, given as the text either
 * side of them rather than as a number. That key is re-derived from the document at the
 * same moment the findings are, so the two share one lifecycle and there is nothing to
 * keep in step between runs. Text inserted or deleted ANYWHERE outside the window either
 * side leaves the key untouched, which is exactly the case an offset fails.
 *
 * The window is `TEXT_RANGE_CONTEXT` — the studio's one number for "the words around a
 * place", already carried by every durable comment, source link, screen note and shot
 * row. STATED LIMIT: an edit INSIDE that window — rewriting the words immediately before
 * or after the dismissed ones — does change the key, so the finding returns and asks to
 * be judged again. That is the honest outcome rather than a defect: the sentence the
 * writer approved is not the sentence standing there now.
 *
 * ── AND WHY IT IS NOT A DURABLE ANCHOR EITHER ─────────────────────────────────
 *
 * The studio already has a mechanism for surviving edits — `DurableTextRange`, re-anchored
 * through `updateSection` on every keystroke, which is what keeps comments and screen
 * notes attached. A dismissal is deliberately NOT one, for two reasons that are facts
 * about this code rather than preferences. First, that machinery buys a `'detached'`
 * state, and a detached comment is something a writer can see and act on, while a
 * "detached dismissal" is a ghost nobody can do anything about. Second, the checks also
 * run over PACKAGING pseudo-sections (`packaging:title:<id>` and friends, minted in
 * `checks.ts`), and those are not sections, so `updateSection` never touches them — an
 * anchor-based dismissal would leave every title, description and tag finding
 * undismissable. A content key works identically in both places.
 */
import type { CheckFinding } from './checks'
import { findingPlaceText } from './findingPlace'
import { type StudioDocument } from './document'
// The id set lives in `types.ts`, beside `Format.checkIds` — a Format DECLARES which of
// these run over it (ADR 0191), so the vocabulary has to be readable without importing
// the engine that runs them.
import { type CheckId } from './types'
import { TEXT_RANGE_CONTEXT } from './textRange'

/**
 * The two grains a judgement can have. They are two different sentences, which is why
 * they are two records and not one with a flag:
 *
 *  · `instance` — "these words, here, stay." The narrow one.
 *  · `class` — "these words, wherever this check finds them in THIS document, stay."
 *
 * The fork is transcribed, not invented: Word's spelling dialog has shipped **Ignore
 * Once** beside **Ignore All** ("this word everywhere in this document") since long
 * before this studio existed, its Editor pane ships the same fork as "Ignore once" /
 * "Stop checking for this", and Google Docs pairs Ignore with Ignore all
 * (`research/fix-from-a-findings-list.md`, "Ignore/dismiss vocabulary" — the one
 * structurally interesting fork that pass found).
 */
export type FindingDismissalGrain = 'instance' | 'class'

/**
 * One judgement, stored on the document. Small on purpose: everything here is copied
 * from what the check itself saw, so nothing has to be recomputed to compare two.
 */
export interface FindingDismissal {
  grain: FindingDismissalGrain
  /** Which check produced the finding. A judgement never crosses checks. */
  check: CheckId
  /**
   * The words the check matched, EXACTLY as they stood — never folded, never trimmed.
   * These are the words a person read before deciding, so they are the words compared.
   * Empty for a finding that names no span at all (Coverage speaks about a whole
   * section), which is also why such a finding has no `class` grain.
   */
  text: string
  /** `instance` only: which section, or which Packaging field, the words sit in. */
  sectionId?: string
  /**
   * `instance` only: the text immediately before and after the words, bounded at
   * `TEXT_RANGE_CONTEXT` and whitespace-folded — what tells one "just" from the other
   * "just" in the same paragraph. Folded because re-flowing a line is not a change to
   * the writing; bounded because the whole section would make every edit anywhere reset
   * every judgement in it.
   */
  before?: string
  after?: string
  /** The fact a place says as it was, on purpose (`ignoredPlaces.ts`): the judgement is about that fact alone. */
  fact?: string
}

/** Line breaks and runs of spaces are one space: re-flowing prose changes no words. */
const foldContext = (text: string): string => text.replace(/\s+/g, ' ')

/**
 * The comparable form of a dismissal.
 *
 * The parts are joined by U+001F INFORMATION SEPARATOR ONE — a control character no
 * keyboard produces and no check ever matches — and NOT by a space, which would let two
 * genuinely different judgements collide by one part ending where the next begins: the
 * words "a b" preceded by "c" and the words "b" preceded by "c a" are not the same
 * judgement, and with a space between them they would key alike.
 */
const UNIT_SEPARATOR = '\u001f'

export function dismissalKey(dismissal: FindingDismissal): string {
  const { grain, check, text } = dismissal
  if (grain === 'class') return ['class', check, text].join(UNIT_SEPARATOR)
  return [
    'instance',
    check,
    dismissal.sectionId ?? '',
    dismissal.before ?? '',
    text,
    dismissal.after ?? '',
    ...(dismissal.fact === undefined ? [] : [dismissal.fact]),
  ].join(UNIT_SEPARATOR)
}

/**
 * The judgement a writer would be recording if they dismissed `finding` at `grain`,
 * derived from the document as it stands. `null` when there is nothing to record: the
 * place has gone, the span reaches past the text it names (a stale finding from before
 * an edit), or a whole-section finding was asked for its `class` grain, which it has
 * none of — an empty `text` at that grain would mean "every finding of this check that
 * names no words", which is not a thing anyone chose.
 */
export function describeDismissal(
  doc: StudioDocument,
  finding: CheckFinding,
  grain: FindingDismissalGrain,
): FindingDismissal | null {
  const text = findingPlaceText(doc, finding.sectionId)
  if (text === null) return null
  return describeDismissalIn(text, finding, grain)
}

/** The same derivation, over text already resolved. Internal — see `describeDismissal`. */
function describeDismissalIn(
  text: string,
  finding: CheckFinding,
  grain: FindingDismissalGrain,
): FindingDismissal | null {
  const { at, check, ignoredAs } = finding
  // A name in two forms is judged as those forms, wherever they stand (ADR 0257 VD-4); Ignore all on
  // a use of a motif is the motif, in whatever form it stands (VD-16).
  if (ignoredAs && (!at || grain === 'class')) return { grain: 'class', check, text: ignoredAs }
  if (at && (at.start < 0 || at.end < at.start || at.end > text.length)) return null
  const words = at ? text.slice(at.start, at.end) : ''
  if (grain === 'class') return words === '' ? null : { grain, check, text: words }
  // A finding with no span IS its section — its key is the section and nothing else, so
  // that editing the section's first words does not un-judge an observation about the
  // whole of it.
  if (!at) return { grain, check, text: '', sectionId: finding.sectionId, before: '', after: '' }
  return {
    grain,
    check,
    text: words,
    sectionId: finding.sectionId,
    before: foldContext(text.slice(Math.max(0, at.start - TEXT_RANGE_CONTEXT), at.start)),
    after: foldContext(text.slice(at.end, at.end + TEXT_RANGE_CONTEXT)),
  }
}

/** Every judgement stored on `doc`. A document nobody has judged anything in has none. */
export function dismissalsOf(doc: StudioDocument): readonly FindingDismissal[] {
  return doc.dismissedFindings ?? []
}

/**
 * Record a judgement. Returns the document unchanged when there is nothing to record
 * (see `describeDismissal`) or when the same judgement is already stored — pressing
 * Ignore twice on two rows that mean the same thing writes one record, not two.
 */
export function dismissFinding(
  doc: StudioDocument,
  finding: CheckFinding,
  grain: FindingDismissalGrain,
): StudioDocument {
  const dismissal = describeDismissal(doc, finding, grain)
  if (!dismissal) return doc
  const stored = dismissalsOf(doc)
  const key = dismissalKey(dismissal)
  if (stored.some((existing) => dismissalKey(existing) === key)) return doc
  return { ...doc, dismissedFindings: [...stored, dismissal] }
}

/**
 * Take back ONE judgement, named by its key (`dismissalKey`). The narrow half of
 * restoring, and the one that makes the stored list a real list rather than an
 * all-or-nothing switch: the research pass on what happens to a set-aside finding
 * afterwards found that every product where a dismissal is trusted also lets a person
 * VISIT it and undo it one at a time — GitHub's closed-alerts list with its Reopen,
 * Snyk's `.snyk` file readable in git blame, Google's personal dictionary with a Delete
 * beside each word — and that the one surveyed product with no such list (Word's
 * session-scoped Ignore) is also the one whose own support forum carries users unable to
 * say what they had ignored (`research/dismissed-findings-after-the-dismissal.md`).
 *
 * Returns the document unchanged when no stored judgement has that key.
 */
export function removeDismissal(doc: StudioDocument, key: string): StudioDocument {
  const stored = dismissalsOf(doc)
  const left = stored.filter((dismissal) => dismissalKey(dismissal) !== key)
  if (left.length === stored.length) return doc
  if (left.length === 0) return restoreDismissedFindings(doc)
  return { ...doc, dismissedFindings: left }
}

/**
 * Un-judge everything: every ignored finding comes back at the next run. The key is
 * DELETED rather than set to `[]`, the residue-free posture every optional field on the
 * document follows (`Section.reel`, `projectId`, `beatSheet`) — a document whose
 * judgements have all been taken back is byte-identical to one that never had any.
 */
export function restoreDismissedFindings(doc: StudioDocument): StudioDocument {
  if (dismissalsOf(doc).length === 0) return doc
  const { dismissedFindings: _restored, ...rest } = doc
  return rest
}

/**
 * Split `findings` into the ones still asking to be looked at and the ones already
 * judged. The caller keeps BOTH: a panel that simply dropped the judged ones would be
 * the second silent list this file exists to prevent — the writer has to be able to see
 * that something was set aside, and to take it back.
 *
 * Both grains are checked for every finding, so an `instance` judgement and a `class`
 * judgement that cover the same row cost one pass, not two.
 */
export function partitionDismissedFindings(
  doc: StudioDocument,
  findings: readonly CheckFinding[],
): { kept: CheckFinding[]; dismissed: CheckFinding[] } {
  const stored = dismissalsOf(doc)
  if (stored.length === 0) return { kept: [...findings], dismissed: [] }

  const keys = new Set(stored.map(dismissalKey))
  // One resolution per PLACE, not per finding: `findingPlaceText` walks the section list
  // (and rebuilds Packaging's pseudo-fields) each time it is asked, and a long piece
  // hands this function hundreds of findings over a few dozen places.
  const placeText = new Map<string, string | null>()
  const textFor = (sectionId: string): string | null => {
    if (!placeText.has(sectionId)) placeText.set(sectionId, findingPlaceText(doc, sectionId))
    return placeText.get(sectionId) ?? null
  }

  const kept: CheckFinding[] = []
  const dismissed: CheckFinding[] = []
  for (const finding of findings) {
    const text = textFor(finding.sectionId)
    const judged =
      text !== null &&
      (['instance', 'class'] as const).some((grain) => {
        const dismissal = describeDismissalIn(text, finding, grain)
        return dismissal !== null && keys.has(dismissalKey(dismissal))
      })
    ;(judged ? dismissed : kept).push(finding)
  }
  return { kept, dismissed }
}
