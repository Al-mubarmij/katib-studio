/**
 * Katib core — WHAT SETTING A PROJECT'S LANGUAGE DOES TO THE DOCUMENT OPEN IN IT (ADR 0243 §2).
 *
 * A document still exactly as the studio seeded it takes the new language's own structure
 * whole (`Format.structureIn`, read through `structureInLanguage.ts`), each part keeping
 * the id of the section that did the same job. In any other document, a section still
 * titled with the studio's name for its role, its word or a heading a part of it starts
 * with, takes that role's word in the new language, or waits, empty, for the writer's title
 * where the language has no word for it. The writer's own titles, an empty title, and any
 * section holding anything, are never touched.
 *
 * Its own file, apart from the readings every new document needs, because only the act of
 * setting a language uses it: the studio loads it then, and the start does not carry it
 * (ADR 0129's method).
 *
 * PURE: no I/O, no clock; a new section's id comes from the caller's `mintId`.
 */
import type { Section } from './document'
import { roleWordIn, seedStructure, type FormatStructure } from './structureInLanguage'
import type { StructurePart } from './types'

/** The languages a Format's structure is declared in, the pack's own (null) first. */
function structureLanguages(format: FormatStructure): (string | null)[] {
  return [null, ...Object.keys(format.structureIn ?? {})]
}

function sameParts(sections: readonly Section[], parts: readonly StructurePart[]): boolean {
  return (
    sections.length === parts.length &&
    sections.every((section, index) => {
      const part = parts[index]!
      return (section.role ?? null) === (part.role ?? null) && section.title === part.title
    })
  )
}

/** Every name the studio gives a role in one language: its word, and what its parts start titled. */
const namesOf = (format: FormatStructure, role: string, language: string | null | undefined): (string | null)[] => [
  roleWordIn(format, role, language),
  ...(format.structureIn?.[language!] ?? []).filter((part) => part.role === role).map((part) => part.title),
]

const SEEDED_KEYS = new Set(['id', 'role', 'title', 'body'])

/**
 * Is this document still exactly as the studio seeded it, in one of the Format's
 * languages? Every section holds nothing but its seeded title (no body, no mark, no note),
 * the sections are one language's structure in order, and nothing else in the document
 * names any of them, so replacing them leaves nothing pointing at a section that is gone.
 */
function untouchedSeed(doc: { sections: readonly Section[] }, format: FormatStructure): boolean {
  const bare = doc.sections.every(
    (section) => section.body === '' && Object.keys(section).every((key) => SEEDED_KEYS.has(key)),
  )
  if (!bare) return false
  if (!structureLanguages(format).some((language) => sameParts(doc.sections, seedStructure(format, language)))) {
    return false
  }
  const rest = JSON.stringify({ ...doc, sections: [] })
  return !doc.sections.some((section) => rest.includes(section.id))
}

/**
 * The document in `language`'s structure (ADR 0243 §2). See the file comment for the
 * rule. The same document comes back when nothing changes.
 */
export function withStructureIn<D extends { sections: Section[] }>(
  doc: D,
  format: FormatStructure,
  language: string | null | undefined,
  mintId: () => string,
): D {
  const target = seedStructure(format, language)
  if (untouchedSeed(doc, format)) {
    if (sameParts(doc.sections, target)) return doc
    // Each part keeps the id of a section that did the same job, so a caret or a panel
    // that was on the hook is still on the hook.
    const unused = [...doc.sections]
    const sections = target.map((part): Section => {
      const at = unused.findIndex((section) => (section.role ?? null) === (part.role ?? null))
      const id = at >= 0 ? unused.splice(at, 1)[0]!.id : mintId()
      return { id, ...(part.role === undefined ? {} : { role: part.role }), title: part.title, body: '' }
    })
    return { ...doc, sections }
  }
  const languages = structureLanguages(format)
  let changed = false
  const sections = doc.sections.map((section) => {
    const role = section.role
    const title = section.title.trim()
    // An empty title is the writer's to fill, and a language change never fills it.
    if (role === undefined || title === '' || namesOf(format, role, language).includes(title)) return section
    const next = roleWordIn(format, role, language)
    if (next === null || !languages.some((from) => namesOf(format, role, from).includes(title))) return section
    changed = true
    return { ...section, title: next }
  })
  return changed ? { ...doc, sections } : doc
}
