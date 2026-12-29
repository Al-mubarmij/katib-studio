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
 * critical), TONE OF VOICE and MANDATORIES. They are left out of the VIDEO brief on
 * purpose: that phase ships the four the build plan names, and a brief that asks for
 * seven things is a form to be cleared rather than a note to yourself. They are recorded
 * here so the omission is a decision on the record and not a gap — adding one later is a
 * line in this file. Roadmap row 0 is that line: the CAMPAIGN brief (`campaign.ts`) asks objective,
 * tone of voice and mandatories, because the deck a campaign hands over recaps exactly
 * those three in its front matter (ADR 0158). The video's four are untouched.
 *
 * Nothing here is ever required, and nothing reads a brief back to judge the script
 * against it (ADR 0004; ADR 0024 refused the same thing for titles).
 */

/**
 * What kind of answer a field takes.
 *
 * `line` and `block` are plain text and differ only in how much room the answer needs.
 * `choice` is the third and it is a different kind of question: the answer is one of a
 * SETTLED, PUBLISHED set, so the field offers that set rather than an empty box. It
 * exists because two of the trade's own fields genuinely are closed — a reader is at
 * one of five stages of awareness, a market at one of five stages of sophistication
 * (`CAMPAIGN_BRIEF_PROFILE` in `campaign.ts` cites the source) — and typing one of those names
 * into a free box would be transcription, not a decision.
 *
 * A `choice` field is still OPTIONAL and still ungated, exactly like the other two:
 * nothing is chosen until the writer chooses it, the choice can be cleared, and nothing
 * anywhere reads it back to judge the writing (ADR 0004). What it may do is REORDER
 * what the studio offers — the craft drawer puts the sheets that suit the chosen stage
 * first — which is a different act from scoring.
 */
import type { PieceKind, PrepPart } from '@katib/core'
import { arrivedTypes } from './lateTypes'

export type BriefFieldShape = 'line' | 'block' | 'choice'

/**
 * One of a `choice` field's answers. The stored value is the `id`, so the words a
 * writer reads can be corrected without a stored brief changing meaning — the same
 * id-not-label rule every pack record here follows.
 */
export interface BriefChoice {
  /** Stable id — what the brief stores. Never renamed. */
  id: string
  /** The plain name of this answer, as the writer reads it. */
  label: string
  /** One line: what this answer means, in the writer's own terms. */
  help: string
}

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
  /**
   * The settled set this field's answer comes from, in the published order. Required
   * for `shape: 'choice'` and forbidden for the other two — the app's
   * `apps/studio/src/app/readerAwareness.test.ts` holds both halves, so a choice field
   * can never ship with nothing to choose and a text field can never carry a list
   * nothing reads. (This line named `briefProfiles.test.ts` until 2026-09-11. No such
   * file has ever existed anywhere in the repository; ADR 0226 corrected it to the
   * guard that does.)
   */
  choices?: readonly BriefChoice[]
  /**
   * What a SENDER might head this section in a brief file, beyond this field's own
   * label — the trade's own words, which are already named in each field's `help` and
   * are repeated here as matchable data (ADR 0182). The importer matches a heading
   * against these, folded through the studio's own Arabic-aware normaliser; it never
   * places a passage by position or by elimination, so a name that is not here simply
   * leaves that passage unplaced and shown, rather than guessed into a field.
   *
   * Every term here is one this file already cites a source for. An unsourced term —
   * especially an unsourced ARABIC one — is not added: it would ship a word no
   * practitioner uses into a bilingual product.
   */
  aliases?: readonly string[]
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
   * The short name that line is pinned under, where it is not a promise: a podcast's says what
   * the show is. A line with its own name pins alone, since the title and the hook beside a
   * promise are how one piece keeps it. Left out, the strip says Promise.
   */
  promiseLabel?: string
  /**
   * Which field is the STORY SPINE — the one line traced through every downstream
   * surface a Packaging page can read (PUB-017, `reference/p6-grounding-2026-08-22.md`
   * §3). The SAME seam `promiseFieldId` already uses, so a second production kind with
   * no equivalent field, or a different name for it, simply names a different field id
   * — or none — here, rather than the trace hardcoding `'angle'` in core. Optional: a
   * brief with no such field traces nothing but still shows the downstream rows.
   */
  storySpineFieldId?: string
  /**
   * Which field holds the terms the copy MUST carry — the client's must-say lines, one
   * per line (ADR 0191). The same seam `promiseFieldId` and `storySpineFieldId` above
   * use, for the same reason: the checks engine needs to read a brief field, and which
   * field that is belongs to the profile, never to the engine or to a component. A brief
   * with no such field declares none, and the check is silent for that project type
   * rather than reading a field that means something else.
   */
  mustSayFieldId?: string
  /** The kinds of piece a line of it is asked of, each line by its own ticks (`owes.ts`). Absent asks every
   *  page for every line. */
  mustSayKinds?: readonly PieceKind[]
  /** Which field holds the terms the copy must NEVER carry. The mirror of the line above. */
  mustNotSayFieldId?: string
  /**
   * Which CHOICE field holds the one aim this job is cut to — the aim that pins above
   * every document in it beside the promise (ADR 0226). The same seam `promiseFieldId`
   * above uses, and for the same reason: the strip reads a brief field, and which field
   * that is belongs to the profile. A brief with no such field pins nothing extra, which
   * is what the video brief does.
   */
  strategyFieldId?: string
  /**
   * Which field holds the brief written back in the writer's own words, for the client
   * to confirm or correct before any drafting (ADR 0226). Naming it here is what puts
   * the confirm control beside that one field and nowhere else. A brief with no such
   * field shows no confirm control at all.
   */
  readBackFieldId?: string
  /**
   * The parts of the prep sheet made from this job (ADR 0257 VD-20), in the order it has them; a
   * profile with none has no sheet. Their words are `prepSheetWords.ts`'s.
   */
  prepSheet?: readonly PrepPart[]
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
        'One sentence: the single thing this video promises. Advertising calls it the single-minded proposition.',
      shape: 'block',
      // The IPA's and Saatchi's own words, cited in `help` above. The two Arabic forms
      // are the ones found in real Arabic marketing writing; NO Arabic term for
      // "single-minded proposition" could be sourced, so none is invented here
      // (`research/brief-fields-and-document-to-form-import.md`).
      aliases: ['key message', 'single-minded proposition', 'proposition', 'الرسالة الرئيسية', 'الرسالة الأساسية'],
      placeholder: 'The one thing a viewer should come away with…',
    },
    {
      id: 'audience',
      label: 'Who it’s for',
      help: 'The one person you are talking to. The trade calls this the target audience.',
      shape: 'block',
      // Three real Arabic forms, all attested; a sender uses whichever their agency does.
      aliases: ['audience', 'target audience', 'الجمهور', 'الجمهور المستهدف', 'الشريحة المستهدفة', 'الفئة المستهدفة'],
      placeholder: 'Who is watching, and what they already know…',
    },
    {
      id: 'call-to-action',
      label: 'What they should do',
      // Wikipedia's canon and HubSpot call it the call to action; the IPA calls the
      // same thing the behavioural objective; Google's own ABCD guidance calls it
      // "Direction — ask them to take action".
      help: 'What you are asking of them by the end: the call to action.',
      shape: 'line',
      // The IPA's "behavioural objective" is the same field under another name, cited
      // above. The Arabic form is the one three independent first-party sources write.
      aliases: ['call to action', 'cta', 'behavioural objective', 'الدعوة لاتخاذ إجراء'],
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
        'The way you come at the subject. The word is journalism’s.',
      shape: 'block',
      // Poynter's own definition, cited above: the perspective or viewpoint chosen.
      aliases: ['angle', 'perspective', 'viewpoint'],
      placeholder: 'The way in that makes this telling different…',
    },
  ],
  promiseFieldId: 'key-message',
  storySpineFieldId: 'angle',
  prepSheet: ['brief', 'materials', 'names', 'keywords', 'said'],
}

const PROFILES: Record<string, BriefProfile> = {
  [LONG_VIDEO_BRIEF_PROFILE.id]: LONG_VIDEO_BRIEF_PROFILE,
}

/** Every registered brief profile, in registration order. */
export function briefProfiles(): BriefProfile[] {
  return [...Object.values(PROFILES), ...arrivedTypes().flatMap(({ brief }) => brief ?? [])]
}

/**
 * The profile a project type names, or null when it names none (or names one that does
 * not exist). Null means this project has no Brief node — the same rule an undeclared
 * packaging destination or deliverables profile follows.
 */
export function briefProfileFor(id: string | undefined): BriefProfile | null {
  if (!id) return null
  return PROFILES[id] ?? arrivedTypes().find(({ brief }) => brief?.id === id)?.brief ?? null
}

/** One field by id, or undefined. */
export function briefFieldFor(profile: BriefProfile, fieldId: string): BriefField | undefined {
  return profile.fields.find((field) => field.id === fieldId)
}

/**
 * One of a choice field's answers by id, or null.
 *
 * Null for an id the field does not offer, which is the honest reading of a brief
 * written by an older build (or a hand-edited file): the stored word names nothing this
 * build knows, so nothing is chosen — never a crash and never an invented row.
 */
export function briefChoiceFor(field: BriefField, choiceId: string): BriefChoice | null {
  return field.choices?.find((choice) => choice.id === choiceId) ?? null
}
