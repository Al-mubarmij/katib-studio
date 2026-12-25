/**
 * Katib core — A DOCUMENT'S STRUCTURE IN THE PROJECT'S LANGUAGE (ADR 0243 §2).
 *
 * The owner's ruling, 2026-09-26, on the Arabic for the video script's sections: "don't
 * translate, think in arabic, what are these like in arabic, they need to be an integrated
 * solution". So a project in Arabic does not start from the English list of sections with
 * each word swapped for its Arabic. It starts from Arabic's own structure for the piece,
 * declared in the pack as data of its own (`Format.structureIn`), whose parts each carry
 * the role, the job, that the studio's features read. A language with no structure
 * declared starts from the pack's own, in English.
 *
 * Three readings, each from that one declaration:
 *  · `seedStructure`, the parts a new document starts with;
 *  · `roleWordIn`, a role's name on the page (the word beside a heading the writer has
 *    retitled), which is that part's name in the language's structure, and nothing for a
 *    role the structure names no part for: the language's parts are its whole vocabulary
 *    on the page, so an English role word never stands beside an Arabic heading;
 *  · `withStructureIn` (`documentInLanguage.ts`, its own file so it loads only when a
 *    writer sets a project's language), what that does to a document already open.
 *
 * The seeded words this file does not own: `SectionSlot.labels` is the delivery's
 * (ADR 0219), a role's word in the language a file is handed off in, and never seeds.
 *
 * PURE: no I/O, no clock; a new section's id comes from the caller's `mintId`.
 */
import type { Format, StructurePart } from './types'

/** What these readings need of a Format. */
export type FormatStructure = Pick<Format, 'structureTemplate' | 'structureIn' | 'starts'>

/**
 * The parts a new document of `format` starts with in `language`: that language's own
 * structure where the pack declares one, else the pack's own (`starts`, or every slot that
 * seeds once).
 */
export function seedStructure(format: FormatStructure, language: string | null | undefined): readonly StructurePart[] {
  const own = language ? format.structureIn?.[language] : undefined
  if (own) return own.filter((part) => part.seed !== false)
  if (format.starts) return format.starts
  return format.structureTemplate
    .filter((slot) => slot.seed !== false)
    .map((slot) => ({ role: slot.role, title: slot.label }))
}

/**
 * A role's name on the page in `language`. Where the language has a structure of its own,
 * it is the role's part's name there, and '' for a role that structure gives no named part
 * (a part the writer titles, or a job the language's piece has no part for): nothing is
 * shown, rather than the English word. Else it is the pack's own label for the role. Null
 * when the Format has no such role.
 */
export function roleWordIn(format: FormatStructure, role: string, language: string | null | undefined): string | null {
  const slot = format.structureTemplate.find((candidate) => candidate.role === role)
  if (!slot) return null
  const own = language ? format.structureIn?.[language] : undefined
  const part = own?.find((candidate) => candidate.role === role)
  if (own) return part?.word ?? part?.title ?? ''
  return slot.label
}
