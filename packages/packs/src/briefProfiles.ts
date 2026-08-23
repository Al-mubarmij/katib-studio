/**
 * BRIEF profiles (DATA, ADR 0002; contract in ADR 0026).
 *
 * The few plain lines a production is decided by before a word of it is written. Which
 * lines they are is DATA for the same reason a Format's structure or a packaging
 * profile is: a different kind of production briefs itself differently, and that is a
 * change to this file and to no component.
 *
 * WHERE THE FIELDS COME FROM. They are not invented. The creative brief has a settled
 * canon — the IPA's "The Best Way for a Client to Brief an Agency", the Young & Rubicam
 * Creative Work Plan, and the Saatchi & Saatchi "single-minded proposition" — and the
 * fields below are four of its recurring ones, in plain writer's English, each carrying
 * the trade's own name for it so the borrowing is visible rather than hidden.
 *
 * WHAT IS DELIBERATELY NOT HERE. The same canon has three more near-universal fields —
 * OBJECTIVE (the IPA reports it as the element most marketers and agencies rank
 * critical), TONE OF VOICE and MANDATORIES. They are left out on purpose: this phase
 * ships the four the build plan names, and a brief that asks for seven things is a form
 * to be cleared rather than a note to yourself. They are recorded here so the omission
 * is a decision on the record and not a gap — adding one later is a line in this file.
 *
 * Nothing here is ever required, and nothing reads a brief back to judge the script
 * against it (ADR 0004; ADR 0024 refused the same thing for titles).
 */

/** How much room a field's answer needs. Both are plain text; neither is formatted. */
export type BriefFieldShape = 'line' | 'block'

export interface BriefField {
  /** Stable id — the key the writer's text is stored under. Never renamed. */
  id: string
  /** Plain writer's English. What the field is asking, in the fewest words. */
  label: string
  /**
   * One sentence of help, naming the trade's own word for this field where there is
   * one, so the borrowing is visible. Shown quietly beneath the label, never as a
   * tooltip only.
   */
  help: string
  shape: BriefFieldShape
  /** The quiet example in an empty field. Never text that could be mistaken for theirs. */
  placeholder?: string
}

export interface BriefProfile {
  /** Stable id, named by a project type. Never renamed. */
  id: string
  /** What this brief is called in the tree and at the top of its page. */
  label: string
  /** The fields, in the order they are asked. */
  fields: readonly BriefField[]
  /**
   * Which field is the PROMISE — the one line that pins to the promise strip beside the
   * chosen title while the writer works (ADR 0024's strip, filled from a second
   * source). Optional: a brief with no single-message field pins nothing.
   */
  promiseFieldId?: string
  /**
   * Which field is the STORY SPINE — the one line traced through every downstream
   * surface a Packaging page can read (PUB-017, `reference/p6-grounding-2026-08-22.md`
   * §3). The SAME seam `promiseFieldId` already uses, so a second production kind with
   * no equivalent field, or a different name for it, simply names a different field id
   * — or none — here, rather than the trace hardcoding `'angle'` in core. Optional: a
   * brief with no such field traces nothing but still shows the downstream rows.
   */
  storySpineFieldId?: string
}

/**
 * The long-video brief. Four optional lines, in the order a writer actually decides
 * them: what it says, who to, what they should do, and how it comes at the subject.
 */
export const LONG_VIDEO_BRIEF_PROFILE: BriefProfile = {
  id: 'brief.long-video',
  label: 'Brief',
  // Shortened in N6: the sentence that says what this IS stays on the view; the
  // paragraph about what it is NOT (never required, never read back against the script,
  // three fields deliberately left out) is a Help page. The rule it protects is
  // unchanged — nothing here gates anything, and nothing reads a brief back.
  // The one-sentence blurb this profile used to carry was DELETED with its last
  // consumer (the Brief header's standing paragraph, ADR 0056) — dead pack data is the
  // shortFrame.blurb lesson (the census found that field feeding nothing while a
  // drifted hardcoded twin rendered instead). Its substance lives on the brief Help page.
  fields: [
    {
      id: 'key-message',
      label: 'The one idea',
      // Saatchi & Saatchi's "single-minded proposition"; the IPA states the rule
      // plainly — a single-minded brief contains only ONE key message, and that
      // message is not a tagline.
      help:
        'One sentence, and only one. The trade calls it the single-minded proposition — the single thing this video promises. It is not the title and not a tagline.',
      shape: 'block',
      placeholder: 'The one thing a viewer should come away with…',
    },
    {
      id: 'audience',
      label: 'Who it’s for',
      help: 'The target audience — the one person you are talking to, in your own words.',
      shape: 'block',
      placeholder: 'Who is watching, and what they already know…',
    },
    {
      id: 'call-to-action',
      label: 'What they should do',
      // Wikipedia's canon and HubSpot call it the call to action; the IPA calls the
      // same thing the behavioural objective; Google's own ABCD guidance calls it
      // "Direction — ask them to take action".
      help: 'The call to action — what you are asking of them by the end.',
      shape: 'line',
      placeholder: 'Subscribe, read the report, change their mind…',
    },
    {
      id: 'angle',
      label: 'The angle',
      // Journalism's word (Poynter: the perspective or viewpoint chosen to present the
      // story), used deliberately. A creative brief's nearest field is "insight", which
      // is a different question — the audience truth rather than the way in — so the
      // two are not conflated here.
      help:
        'How you are coming at it. Journalism’s word for the way in — the perspective this telling takes, not the subject itself.',
      shape: 'block',
      placeholder: 'The way in that makes this telling different…',
    },
  ],
  promiseFieldId: 'key-message',
  storySpineFieldId: 'angle',
}

const PROFILES: Record<string, BriefProfile> = {
  [LONG_VIDEO_BRIEF_PROFILE.id]: LONG_VIDEO_BRIEF_PROFILE,
}

/** Every registered brief profile, in registration order. */
export function briefProfiles(): BriefProfile[] {
  return Object.values(PROFILES)
}

/**
 * The profile a project type names, or null when it names none (or names one that does
 * not exist). Null means this project has no Brief node — the same rule an undeclared
 * packaging destination or deliverables profile follows.
 */
export function briefProfileFor(id: string | undefined): BriefProfile | null {
  if (!id) return null
  return PROFILES[id] ?? null
}

/** One field by id, or undefined. */
export function briefFieldFor(profile: BriefProfile, fieldId: string): BriefField | undefined {
  return profile.fields.find((field) => field.id === fieldId)
}
