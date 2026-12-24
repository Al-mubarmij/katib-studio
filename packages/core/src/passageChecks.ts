/**
 * Katib core: WHAT THE CHECKS ASK OF EACH PASSAGE (ADR 0257 VD-18).
 *
 * Every check runs over the document as it always did, and what it found is then read against what
 * the writer said of the passage it stands in:
 *
 *  · "Do not check": nothing found there is kept, and nothing found elsewhere because of what stands
 *    there. The checks are run a second time without those paragraphs, and a finding is kept when
 *    both runs have it. So a word is no echo of one in an unchecked passage, and an unchecked first
 *    paragraph does not turn the second into the opening.
 *  · A dialect: what assumes Modern Standard is not asked there. That is the word list the spelling
 *    is read against, the phrases an Arabic style guide calls حشو, the openings one warns of, and the
 *    function words an echo leaves out, all of which are lists of the standard (`arabicText.ts`).
 *    Tatweel, spacing, punctuation, digits and direction are the same in every Arabic, and are asked.
 *
 * What is about the document and not a place in it stays: a must-say line nobody wrote, a name in two
 * forms (whose reading leaves these passages out by itself, `writtenForms.ts`), and a section that is
 * short beside the rest, unless all that is written in it is not to be checked.
 *
 * Fetched when the checks run over a document that says one of the two, never at the start (ADR
 * 0129). Pure.
 */
import type { CheckFinding } from './checks'
import type { StudioDocument } from './document'
import { bodyParagraphRanges, paragraphDirectionsOf, paragraphSpanAt } from './paragraphDirection'
import { dialectOf } from './passageVariety'
import { ARABIC_SCRIPT } from './searchNormalization'

/** The document with its unchecked paragraphs blank: every other character stands where it stood. */
function withoutUnchecked(doc: StudioDocument): StudioDocument {
  return {
    ...doc,
    sections: doc.sections.map((section) => {
      const { body } = section
      const blank = paragraphDirectionsOf(section).filter(({ unchecked }) => unchecked)
      return blank.length === 0
        ? section
        : { ...section, body: blank.reduce((text, { start, end }) => text.slice(0, start) + ' '.repeat(end - start) + text.slice(end), body) }
    }),
  }
}

/** One finding is another when it says the same of the same place. */
const same = (a: CheckFinding, b: CheckFinding) =>
  a.check === b.check && a.sectionId === b.sectionId && a.message === b.message && a.at?.start === b.at?.start

/** What `found` holds less what the passages are not asked. `run` is the checks themselves. */
export function asEachPassageAsks(
  doc: StudioDocument,
  found: readonly CheckFinding[],
  script: string | undefined,
  run: (doc: StudioDocument) => readonly CheckFinding[],
): CheckFinding[] {
  const sections = new Map(doc.sections.map((section) => [section.id, { ...section, spans: paragraphDirectionsOf(section) }]))

  const assumesTheStandard = ({ check, sectionId, at, unknownWord }: CheckFinding): boolean => {
    const section = sections.get(sectionId)
    if (!section || !at || !dialectOf(paragraphSpanAt(section.spans, at.start), script)) return false
    if (check === 'arabic') return unknownWord !== undefined
    return ['filler', 'weak-opening', 'echo'].includes(check) && ARABIC_SCRIPT.test(section.body.slice(at.start, at.end))
  }
  const asked = found.filter((finding) => !assumesTheStandard(finding))
  if (![...sections.values()].some(({ spans }) => spans.some(({ unchecked }) => unchecked))) return asked

  const quiet = [...run(withoutUnchecked(doc))]
  /** Whether the second run has it too, each finding there answering for one here. */
  const heard = (finding: CheckFinding, exact: boolean): boolean => {
    const at = quiet.findIndex((other) => same(finding, other) && (!exact || finding.snippet === other.snippet))
    if (at >= 0) quiet.splice(at, 1)
    return at >= 0
  }
  const nothingToCheck = ({ sectionId }: CheckFinding): boolean => {
    const { body = '', spans = [] } = sections.get(sectionId) ?? {}
    const written = bodyParagraphRanges(body).filter(({ start, end }) => body.slice(start, end).trim())
    return written.length > 0 && written.every(({ start }) => paragraphSpanAt(spans, start)?.unchecked)
  }
  // The words round a finding can reach into a passage the second run did not read, so the ones that
  // match to the letter are paired first.
  const paired = new Set(asked.filter((finding) => heard(finding, true)))
  return asked.filter((finding) => {
    const { check, sectionId, at } = finding
    if (check === 'must-say' || check === 'consistency') return true
    if (check === 'coverage') return !nothingToCheck(finding)
    if (check === 'quote') return !at || !paragraphSpanAt(sections.get(sectionId)?.spans ?? [], at.start)?.unchecked
    return paired.has(finding) || heard(finding, false)
  })
}
