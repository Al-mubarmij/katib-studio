/**
 * SEQUENCE profiles (DATA, ADR 0002; the mechanism is `sequence.ts`, ADR 0205).
 *
 * Some of a job's documents are meant to be read one after another, spaced apart — an
 * email series is the first of them. WHICH documents those are is DATA and not a rule
 * in a component, for the reason CLAUDE.md states plainly: a capability that belongs to
 * some project types and not others is declared in the pack data that says which types
 * carry it. A project type with no `sequenceProfileId` has no Sequence node, no step
 * fields and no way to reach either — exactly as an undeclared destination has no
 * Packaging.
 *
 * WHAT A SEQUENCE IS NOT: a schedule. There is no date in this file, no time, no time
 * zone and no send. The studio's place is before the work goes out; the spacing a
 * writer sets here is the plan they hand over, and whatever sends the emails is
 * somebody else's software (`sequence.ts`'s header, and the `campaign` row in
 * `vocabulary.test.ts` that already forbade the studio meaning a calendar).
 */

/** What one step is called, so a surface can count them in the writer's own noun. */
export interface SequenceStepNoun {
  one: string
  many: string
}

export interface SequenceProfile {
  /** Stable id a project type names. Never renamed (ADR 0023 §2). */
  id: string
  /**
   * The Formats whose documents ARE steps in this sequence, by Format id. A document
   * of any other Format sits in the same job and is simply not a step: an article in a
   * campaign is not part of its email series.
   */
  stepFormatIds: readonly string[]
  /** The writer's word for one step and for several. */
  stepNoun: SequenceStepNoun
}

/**
 * THE EMAIL SEQUENCE — a campaign's welcome, nurture or launch series.
 *
 * Its steps are Newsletter documents, and that is a decision rather than a shortcut
 * (ADR 0205): the studio's email surface already exists and already belongs to two job
 * kinds. `NEWSLETTER_FORMAT` opens on a `subject` slot and a `dek` the Format's own
 * comment names as the preheader, it ships through `export.email-html` and
 * `export.plaintext`, and it declares BOTH `publish.long-video` and `publish.campaign`
 * (formats.ts). A second email Format beside it would give one writer-facing word two
 * meanings, which `vocabulary.test.ts` exists to fail. One email surface, and a
 * sequence is several of them in an order.
 */
export const EMAIL_SEQUENCE_PROFILE: SequenceProfile = {
  id: 'sequence.email',
  stepFormatIds: ['format.newsletter'],
  stepNoun: { one: 'email', many: 'emails' },
}

const PROFILES: Record<string, SequenceProfile> = {
  [EMAIL_SEQUENCE_PROFILE.id]: EMAIL_SEQUENCE_PROFILE,
}

/** Every registered sequence profile, in registration order. */
export function sequenceProfiles(): SequenceProfile[] {
  return Object.values(PROFILES)
}

/**
 * The profile a project type names, or null when it names none (or names one that does
 * not exist). Null means this project has no Sequence node — the same rule every other
 * profile follows.
 */
export function sequenceProfileFor(id: string | undefined): SequenceProfile | null {
  if (!id) return null
  return PROFILES[id] ?? null
}
