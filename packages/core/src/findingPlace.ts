/**
 * WHERE A FINDING STANDS: its id read back to the words it names, and a fix written there.
 *
 * Out of `checks.ts` so that the checks themselves come when they are run (ADR 0129): a finding the
 * writer dismissed is read against these words, and a fix is pressed, without them. Pure.
 */
import type { CheckFinding } from './checks'
import { updateSection, type StudioDocument } from './document'
import { packagingOf, setPackagingText, updatePackagingOption, type Packaging } from './packaging'

/**
 * The writer-typed text Packaging holds, each field with the pseudo-section id and label a
 * finding names it by. Extracted so the two checks that run over Packaging walk ONE list:
 * a field added to Packaging and forgotten in a second copy of this walk is exactly the
 * gap ROOM-007 found in the first place.
 */
export function packagingTextFields(
  packaging: Packaging,
): { id: string; label: string; text: string }[] {
  return [
    { id: 'packaging:description', label: 'Description', text: packaging.description },
    { id: 'packaging:tags', label: 'Tags', text: packaging.tags },
    ...packaging.titles.map((option, index) => ({
      id: `packaging:title:${option.id}`,
      label: `Title ${index + 1}`,
      text: option.text,
    })),
    ...packaging.thumbnailTexts.map((option, index) => ({
      id: `packaging:thumbnailText:${option.id}`,
      label: `Thumbnail text ${index + 1}`,
      text: option.text,
    })),
  ]
}

/**
 * WHERE A FINDING LIVES, AND HOW ITS FIX IS WRITTEN.
 *
 * A finding names its place with a `sectionId`, and that id is two different things: a
 * real `Section`, or one of the PSEUDO-SECTIONS the Packaging checks mint
 * (`packagingTextFields` above) so a finding in a title or a description can still say
 * where it is. Both are writer-typed text this engine judges, so both have to be
 * fixable — leaving Packaging out is the exact gap ROOM-007 found the first time these
 * checks were pointed at it.
 *
 * That resolution belongs HERE, beside the function that mints the ids, and nowhere
 * else. A caller that had to parse `packaging:title:<id>` for itself would be a second
 * place the id format is known, and the next field added to Packaging would silently
 * become unfixable in one of them.
 *
 * Returns the document unchanged when there is nothing to do: no fix on the finding, no
 * place named, a span outside the text it points at, or text that has moved on since the
 * checks ran. That last one is the real hazard and the reason `fix.was` exists —
 * findings are a snapshot, the writer keeps typing, and an offset that meant one thing
 * when the check ran can mean another by the time the button is pressed. So the span's
 * CURRENT text is compared against what the check saw, and a fix over changed words is
 * refused rather than applied to the wrong ones.
 */
export function applyFindingFix(doc: StudioDocument, finding: CheckFinding): StudioDocument {
  const { at, fix, sectionId } = finding
  if (!at || !fix) return doc
  if (at.end < at.start) return doc

  const text = findingPlaceText(doc, sectionId)
  if (text === null) return doc
  if (at.end > text.length) return doc
  if (text.slice(at.start, at.end) !== fix.was) return doc
  const rewritten = text.slice(0, at.start) + fix.replacement + text.slice(at.end)

  if (!sectionId.startsWith(PACKAGING_ID_PREFIX)) {
    // Through `updateSection`, never around it: it is the one funnel that re-anchors
    // comments, source links, screen notes, shot rows, do-not-translate marks and
    // pronunciation terms and remaps formatting, breath marks and paragraph directions
    // (ADR 0139, ADR 0175). A fix is a small contiguous edit, which is exactly the shape
    // it was built for.
    return updateSection(doc, sectionId, { body: rewritten })
  }

  const packaging = packagingOf(doc)
  const next = writePackagingField(packaging, sectionId, rewritten)
  return next === packaging ? doc : { ...doc, packaging: next }
}

/**
 * THE TEXT A FINDING'S `sectionId` NAMES — a real section's body, or the Packaging
 * pseudo-field's own text, or `null` when the id names neither (the section was cut, a
 * candidate was removed).
 *
 * Split out of `applyFindingFix` above so the one place that knows how to turn a
 * finding's id back into writer-typed text stays one place. `findingDismissals.ts` needs
 * exactly the same resolution to read the words a writer judged, and a second copy of
 * this branch is how the next field added to Packaging becomes invisible to one of them.
 */
export function findingPlaceText(doc: StudioDocument, sectionId: string): string | null {
  if (!sectionId.startsWith(PACKAGING_ID_PREFIX)) {
    return doc.sections.find((candidate) => candidate.id === sectionId)?.body ?? null
  }
  const field = packagingTextFields(packagingOf(doc)).find((candidate) => candidate.id === sectionId)
  return field ? field.text : null
}

/** The prefix every Packaging pseudo-section id carries — see `packagingTextFields`. */
const PACKAGING_ID_PREFIX = 'packaging:'

/**
 * Write one Packaging field back, by the same id `packagingTextFields` minted. The two
 * plain fields go through `setPackagingText` and the two candidate lists through
 * `updatePackagingOption`; an id naming neither is refused rather than guessed at.
 */
function writePackagingField(packaging: Packaging, id: string, text: string): Packaging {
  if (id === 'packaging:description') return setPackagingText(packaging, 'description', text)
  if (id === 'packaging:tags') return setPackagingText(packaging, 'tags', text)
  const title = id.startsWith('packaging:title:') ? id.slice('packaging:title:'.length) : null
  if (title !== null) return updatePackagingOption(packaging, 'title', title, text)
  const thumbnail = id.startsWith('packaging:thumbnailText:')
    ? id.slice('packaging:thumbnailText:'.length)
    : null
  if (thumbnail !== null) return updatePackagingOption(packaging, 'thumbnailText', thumbnail, text)
  return packaging
}
