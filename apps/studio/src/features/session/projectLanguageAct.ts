/**
 * WHAT SETTING THE PROJECT'S LANGUAGE DOES TO THE DOCUMENT OPEN IN IT (ADR 0243 §2).
 *
 * A script still exactly as the studio seeded it takes the chosen language's own structure
 * whole, the parts that language builds the piece from (core's `withStructureIn`); in a
 * script the writer has begun, only a section still under the studio's name for its role
 * changes. The document's name follows where it is still the seed's («النص» for "Script").
 * Automatic and both languages name no one language, so they take the pack's own words.
 *
 * It loads when a writer sets a language, not at the start (ADR 0129's method, the seam
 * ADR 0130 cut): `StudioProvider`'s `setProjectLanguage` imports it then.
 */
import {
  isStudioWord,
  projectTypeIdOf,
  withStructureIn,
  wordInLanguage,
  type Project,
  type StudioDocument,
} from '@katib/core'
import { formatFor, projectTypeFor } from '@katib/packs'

/** The open document as it reads in `language`, or the same document when nothing moves. */
export function documentInProjectLanguage(
  doc: StudioDocument,
  project: Project,
  language: string | null,
): StudioDocument {
  let next = withStructureIn(doc, formatFor(doc.formatId), language, () => crypto.randomUUID())
  const seed = projectTypeFor(projectTypeIdOf(project)).documents.find((candidate) => candidate.formatId === doc.formatId)
  const seedWord = seed ? { label: seed.title, labels: seed.titleLabels } : null
  if (seedWord && isStudioWord(next.title, seedWord)) {
    const title = wordInLanguage(seedWord, language)
    if (title !== next.title) next = { ...next, title }
  }
  return next
}
