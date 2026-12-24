/**
 * THE LANGUAGES A PROJECT CAN BE SET TO (ADR 0243 §1) — File ▸ Language's rows, and the
 * status bar's word for the one in force.
 *
 * Automatic is the default and stores nothing: the writing decides, as it always has.
 * Then Arabic, with its optional variety, English, or both. The names are the pack's own,
 * never new ones: "Automatic" is ADR 0243's word; "Arabic" and "English" are the written
 * languages' labels (`WRITTEN_LANGUAGES`); a variety's is the register list's
 * (`ARABIC_REGISTERS`, the four the register entry settles, `research/register-and-
 * language-variety.md`), set after the language the way Word lists "Arabic (Egypt)"
 * (`reference/patterns/a-documents-language-and-direction.md`, element 6). Modern
 * Standard is `ar` itself, so it is the plain "Arabic" row.
 *
 * WHAT A CHOICE DRIVES is its `language`: the one language the studio's own words in the
 * project take (the seeded section titles, the role word beside a heading, the
 * deliverables' column heads) and the one the hand-off starts on. Every Arabic variety
 * takes `ar`, the key the pack's words are declared under. Automatic and both take none:
 * the words stay as they are today and the hand-off reads the writing. The variety itself
 * says which Arabic the script is in (`scriptVarietyOf`, ADR 0257 VD-18): to the checks, to
 * every file and to Read Aloud.
 */
import { projectLanguagesOf, type ProjectLanguageCarrier } from '@katib/core'
import { ARABIC_REGISTERS, WRITTEN_LANGUAGES } from './deliverableSpecs'

export interface ProjectLanguageChoice {
  /** Stable id: `automatic`, or the stored codes joined by a space. */
  id: string
  /** The row's words and the status bar's. */
  label: string
  /** What the project stores; null for Automatic, which stores nothing. */
  codes: readonly string[] | null
  /**
   * The one language this choice names, as the key the pack's words are declared under
   * (`ar` for every Arabic variety); null for Automatic and for both.
   */
  language: string | null
}

function writtenLabel(code: string): string {
  const found = WRITTEN_LANGUAGES.find((option) => option.code === code)
  if (!found) throw new Error(`No written language "${code}" to name a project language after`)
  return found.label
}

const ARABIC = writtenLabel('ar')
const ENGLISH = writtenLabel('en')

/** Automatic: nothing stored, the writing decides. The default, and the first row. */
export const AUTOMATIC_PROJECT_LANGUAGE: ProjectLanguageChoice = {
  id: 'automatic',
  label: 'Automatic',
  codes: null,
  language: null,
}

/** Every row of File ▸ Language, in the order the menu shows them. */
export const PROJECT_LANGUAGE_CHOICES: readonly ProjectLanguageChoice[] = [
  AUTOMATIC_PROJECT_LANGUAGE,
  { id: 'ar', label: ARABIC, codes: ['ar'], language: 'ar' },
  // The four varieties, in the register list's own order. `ar` there is Modern Standard,
  // which is the plain row above.
  ...ARABIC_REGISTERS.filter((register) => register.id !== 'ar').map(
    (register): ProjectLanguageChoice => ({
      id: register.id,
      label: `${ARABIC} (${register.label})`,
      codes: [register.id],
      language: 'ar',
    }),
  ),
  { id: 'en', label: ENGLISH, codes: ['en'], language: 'en' },
  // Both languages: neither is the original (ADR 0183), so the order of the two codes
  // means nothing, and the choice names no one language.
  { id: 'ar en', label: `${ARABIC} and ${ENGLISH}`, codes: ['ar', 'en'], language: null },
]

/**
 * The choice a project's stored codes name (`projectLanguagesOf` in core), in any order.
 * No project, nothing stored, or codes no row holds (written by a later studio), read as
 * Automatic.
 */
export function projectLanguageChoiceFor(project: ProjectLanguageCarrier | null | undefined): ProjectLanguageChoice {
  const codes = project ? projectLanguagesOf(project) : null
  if (codes === null || codes.length === 0) return AUTOMATIC_PROJECT_LANGUAGE
  const held = new Set(codes)
  return (
    PROJECT_LANGUAGE_CHOICES.find(
      (choice) =>
        choice.codes !== null && choice.codes.length === held.size && choice.codes.every((code) => held.has(code)),
    ) ?? AUTOMATIC_PROJECT_LANGUAGE
  )
}

/** Which Arabic a project set to this choice has its script in, a BCP 47 tag (ADR 0257 VD-18), or
 *  none said. */
export const scriptVarietyOf = ({ id, language }: ProjectLanguageChoice): string | undefined => (language === 'ar' ? id : undefined)

/** The choice with this id, or undefined when no row has it. */
export function projectLanguageChoiceById(id: string): ProjectLanguageChoice | undefined {
  return PROJECT_LANGUAGE_CHOICES.find((choice) => choice.id === id)
}

/**
 * THE LANGUAGE A NEW PROJECT STARTS IN, the New project window's Language when it opens (the
 * owner's ruling of 2026-09-26: the language is chosen when the project is made, as Pages
 * chooses it in its template chooser). The one the writer chose last, when a row still holds
 * it. Before any choice, the device's language, as Pages takes the system's: Arabic when the
 * device's first language is Arabic (`ar`, `ar-EG`, …), English otherwise.
 */
export function newProjectLanguageChoice(
  remembered: string | null | undefined,
  deviceLanguages: readonly string[],
): ProjectLanguageChoice {
  const chosen = remembered ? projectLanguageChoiceById(remembered) : undefined
  if (chosen) return chosen
  const primary = (deviceLanguages[0] ?? '').trim().toLowerCase().split('-')[0]
  const device = projectLanguageChoiceById(primary === 'ar' ? 'ar' : 'en')
  if (!device) throw new Error('the language choices have no Arabic or English row')
  return device
}
