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
 * line in this file. Roadmap row 0 is that line: the CAMPAIGN brief below asks objective,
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
 * (`CAMPAIGN_BRIEF_PROFILE` below cites the source) — and typing one of those names
 * into a free box would be transcription, not a decision.
 *
 * A `choice` field is still OPTIONAL and still ungated, exactly like the other two:
 * nothing is chosen until the writer chooses it, the choice can be cleared, and nothing
 * anywhere reads it back to judge the writing (ADR 0004). What it may do is REORDER
 * what the studio offers — the craft drawer puts the sheets that suit the chosen stage
 * first — which is a different act from scoring.
 */
import type { PrepPart } from '@katib/core'
import { READER_AWARENESS_LADDER } from './ladders'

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

/**
 * The campaign brief (roadmap row 0, ADR 0158). Six lines, and the two extra ones are
 * exactly the omissions this file's own header recorded as decisions rather than gaps.
 *
 * The deck a campaign hands over opens on front matter recapping "the brief's objectives,
 * tone of voice and brand personality" before a line of copy is read
 * (`research/copywriting-deliverables-and-tools.md` §1, checked 2026-09-03). The header
 * above names OBJECTIVE, TONE OF VOICE and MANDATORIES as the canon's near-universal
 * fields the video brief left out — so the copywriting brief is where they arrive, from
 * the same canon, for the production kind that genuinely asks for them. Nothing was
 * invented to fill the gap and nothing about the video's four fields changes.
 *
 * MANDATORIES ARE TWO FIELDS, NOT ONE (ADR 0191). They shipped as a single box because
 * nothing read them; the copy checks read them now, and a check cannot tell a must-say
 * line from a must-not-say line inside one box without a syntax somebody invented. The
 * profile declares which field is which (`mustSayFieldId`, `mustNotSayFieldId`), so the
 * engine reads a brief field without knowing that any of this is called a brief.
 *
 * MANDATORIES LIVE HERE AND NOWHERE ELSE. The campaign's Message could plausibly carry
 * them too — part 1 lists them among what a Message holds — and it does not, because that
 * would be two places to keep one fact in step (ADR 0013). The brief is a fact about the
 * JOB, and every asset in the campaign reads the same one (ADR 0037 §1).
 *
 * THE READER'S TWO CLOSED CHOICES ARRIVED IN ADR 0192, and they are the eighth and ninth
 * lines. The header above records that six was already more than the four this file warns
 * about, so two more asks for its reason: they take one click each, and between them they
 * decide where the copy has to start — which is the one thing the client's brief never
 * says and the copywriter has to settle before the first sentence. The craft drawer reads
 * them: it puts the sheets the source says suit the chosen rung first. Nothing else
 * changes, and nothing reads them back against the writing (ADR 0004).
 *
 * A THIRD CLOSED CHOICE arrived with ADR 0226, and it is the FIRST line rather than a
 * late one: the objective, which was a text box from ADR 0155 until then. Its set is the
 * IPA's published three and its rule is that a brief carries one of them. So three of
 * eleven fields are chosen rather than written, and the first question the brief asks is
 * now a decision with a settled answer.
 *
 * Three of the video's four are asked again in the same words, so a writer who has
 * briefed a video reads the same questions here: `audience` and `call-to-action` carry
 * the identical `help` text, and `key-message` differs by one noun ("copy" for "video").
 * The ids are shared deliberately — a stored brief field is keyed by id, so a shared id
 * is what lets the two briefs mean the same thing.
 * `angle` is NOT here — the way you come at a subject is journalism's question, and a
 * campaign's equivalent question is the tone the client's brand speaks in.
 *
 * ELEVEN LINES ARE MORE THAN THE FOUR the header warns about ("a brief that asks for
 * seven things is a form to be cleared"), and that is a judgement about this production
 * kind rather than a drift: a copywriter's brief IS the client's brief, three of these
 * lines are the deck's own front matter, and every field here stays optional and is never
 * read back against the copy (ADR 0004). The count went six → seven (ADR 0191's split) →
 * nine (ADR 0192's two rungs) → eleven (ADR 0226's last-result line and read-back), and
 * this sentence is rewritten with it rather than left saying six.
 *
 * TWO OF THE ELEVEN ARE NOT THE CLIENT'S ANSWERS AT ALL, which is why they are last:
 * `last-result` is a fact the client said out loud and the writer had nowhere to put, and
 * `read-back` is the writer's own prose written FOR the client. Everything above them is a
 * question the brief asks.
 */
export const CAMPAIGN_BRIEF_PROFILE: BriefProfile = {
  id: 'brief.campaign',
  label: 'Brief',
  fields: [
    {
      id: 'objective',
      label: 'What this copy must do',
      // The IPA reports the objective as the element most marketers and agencies rank
      // critical — the header above records it as the canon field the video left out.
      help: 'The one aim this job is for. The trade calls this the objective, and a brief is allowed exactly one.',
      /*
       * A CLOSED choice since ADR 0226, and the closed set is not this studio's. The IPA
       * and BetterBriefs guide states the rule as "One brief = one strategy" and names
       * the three to choose between — acquire new customers, upsell existing ones,
       * increase purchase frequency — "never more than one"
       * (`research/real-briefs-and-hand-offs.md` D1, first-party from ipa.co.uk).
       *
       * It was a free text box from ADR 0155 until ADR 0226, which is a different
       * question: a box asks the writer to compose an aim, and the guide's point is that
       * there are three and a brief picks one. The rows below say the source's own
       * three, in the source's own order; the `help` on each says what that aim means in
       * the writer's terms and nothing more.
       *
       * The PLACEHOLDER is gone with the shape, and that is a contract, not a tidy-up:
       * a closed choice is never a text box, so it has no example text to show
       * (`readerAwareness.test.ts`).
       */
      shape: 'choice',
      choices: [
        {
          id: 'acquire',
          label: 'Acquire new customers',
          help: 'Reach people who do not buy from this client yet.',
        },
        {
          id: 'upsell',
          label: 'Upsell existing ones',
          help: 'Get people who already buy to buy more, or buy up.',
        },
        {
          id: 'purchase-frequency',
          label: 'Increase purchase frequency',
          help: 'Get people who already buy to come back sooner.',
        },
      ],
      // KEPT with the shape change (ADR 0182's importer leaves a choice field alone and
      // returns the sender's passage unplaced, so the writer reads their words and picks
      // a row). The headings still earn their place: they are what makes the passage come
      // back NAMED rather than silently dropped.
      aliases: ['objective', 'objectives', 'الهدف', 'الأهداف'],
    },
    {
      id: 'key-message',
      label: 'The one idea',
      // The video's own field, with "video" read as "campaign" — the same id, the same
      // question and the same cited source (`LONG_VIDEO_BRIEF_PROFILE` above). It is also
      // what the Message's own Proposition slot is written from, and what the promise
      // strip pins above the work.
      help:
        'One sentence: the single thing this campaign promises. Advertising calls it the single-minded proposition.',
      shape: 'block',
      aliases: ['key message', 'single-minded proposition', 'proposition', 'الرسالة الرئيسية', 'الرسالة الأساسية'],
      placeholder: 'The one thing a reader should come away with…',
    },
    {
      id: 'audience',
      label: 'Who it’s for',
      help: 'The one person you are talking to. The trade calls this the target audience.',
      shape: 'block',
      aliases: ['audience', 'target audience', 'الجمهور', 'الجمهور المستهدف', 'الشريحة المستهدفة', 'الفئة المستهدفة'],
      placeholder: 'Who is reading, and what they already know…',
    },
    {
      id: 'call-to-action',
      label: 'What they should do',
      help: 'What you are asking of them by the end: the call to action.',
      shape: 'line',
      aliases: ['call to action', 'cta', 'behavioural objective', 'الدعوة لاتخاذ إجراء'],
      placeholder: 'Book a call, start a trial, read the guide…',
    },
    {
      id: 'tone-of-voice',
      label: 'Tone of voice',
      // A plain-language statement, never a scored dimension (ADR 0004). The example
      // adjectives are the sources' own (research §1's tone-guidelines section).
      help: 'A few plain words for how it should sound: chatty, authoritative, formal.',
      shape: 'line',
      aliases: ['tone of voice', 'tone', 'نبرة الصوت'],
      placeholder: 'Chatty, authoritative, formal…',
    },
    {
      // The id does NOT move (this file's own rule: an id is the key the writer's text is
      // stored under, and is never renamed). It was one field asking both halves at once
      // until ADR 0191; what a writer already typed stays exactly where it is, under the
      // half that keeps the id, and the second field arrives empty beside it.
      id: 'mandatories',
      label: 'Must say',
      // The canon's own word for the pair, named so the borrowing is visible — the same
      // posture every field in this file takes.
      help: 'Words or claims that have to appear in the copy, one to a line. Agencies call these the mandatories.',
      shape: 'block',
      // ADR 0182's importer headings, kept on THIS half of the split: a sender's brief
      // file has one "Mandatories" section, and its id is here, so that is where the
      // passage lands. English only, on purpose — no Arabic trade term for the
      // mandatories could be sourced, and an invented one would ship a word no
      // practitioner uses.
      aliases: ['mandatories', 'mandatory'],
      placeholder: 'The legal line that must run…',
    },
    {
      /**
       * SPLIT OUT OF `mandatories` BY ADR 0191, and the reason is that something now
       * READS it. One box holding "the ones that have to appear and the ones that never
       * may" is a perfectly good note to yourself and an impossible thing to check: a
       * check reading it would have to guess which half a line belongs to, and the only
       * ways to guess are to invent a syntax the writer has to learn or to be wrong.
       *
       * SAID PLAINLY, because the grounding pass checked and the answer was no: the
       * TRADE bundles mandatories into one brief field, and no brief template found
       * publishes this split (`research/forbidden-and-required-terms-in-writing-tools.md`).
       * What IS published is the split on the CHECKING side — memoQ, Trados, Xbench and
       * Verifika all ship a forbidden-term pass separate from any required-term pass,
       * because a blacklist scan and an absence test are two different tests. So the two
       * fields are this studio's move, made to feed those two tests, and not a
       * transcription of anybody's brief.
       */
      id: 'must-not-say',
      label: 'Must not say',
      help: 'Words or claims that may never appear, one to a line.',
      shape: 'block',
      // NO import aliases, and that is a decision rather than an omission (ADR 0182's own
      // rule: an unsourced term is not added). The trade bundles mandatories into one
      // brief section, so no published heading names this half on its own — a sender's
      // "Mandatories" lands in Must say above, and the writer moves what belongs here.
      // Inventing a heading would place a passage into the field that forbids things,
      // which is the one field where a wrong guess reads as the opposite of the truth.
      placeholder: 'The claim you may not make…',
    },
    {
      id: 'reader-awareness',
      label: 'What the reader already knows',
      // Eugene Schwartz's five stages of awareness, published 1966. The count, the
      // order and the names are the most settled thing in this trade — every source
      // the 2026-09-04 research pass checked agrees on all three
      // (`research/copy-scaffolds-and-reader-awareness.md`). What the copy must DO at
      // each rung is craft, so it lives with the craft drawer, not here: this field
      // asks only where the reader is standing.
      help: 'Where the reader is standing before they read a word. Advertising calls these the stages of awareness.',
      shape: 'choice',
      // The rungs live in `ladders.ts` (ADR 0216) and are spread here rather than repeated,
      // so the brief's choice and the section's mark read one ladder (ADR 0013).
      choices: [...READER_AWARENESS_LADDER.rungs],
    },
    {
      id: 'market-sophistication',
      label: 'How worn the claims are',
      // Schwartz's five stages of market sophistication, from the same 1966 book and
      // the same research pass. He did NOT give these five one-word names the way he
      // named the awareness stages — the sources describe each by its situation — so
      // the labels below say the SITUATION, which is what the record attests, rather
      // than putting a coined noun in his mouth.
      help: 'How many times this market has heard a claim like yours. Advertising calls these the stages of sophistication.',
      shape: 'choice',
      choices: [
        {
          id: 'plain-claim',
          label: 'Nobody has said this here',
          help: 'The claim is new to this market.',
        },
        {
          id: 'bigger-claim',
          label: 'Others say it now',
          help: 'The same claim is being made by people who were not there before.',
        },
        {
          id: 'new-mechanism',
          label: 'The claim is worn out',
          help: 'Everyone says it and nobody is moved by it any more.',
        },
        {
          id: 'bigger-mechanism',
          label: 'How it works is worn out too',
          help: 'The explanation that was fresh last year is now everybody\u2019s.',
        },
        {
          id: 'identification',
          label: 'Nothing about the thing lands',
          help: 'No claim and no explanation is believed. What is left is who the reader is.',
        },
      ],
    },
    {
      /*
       * ADR 0223 §3 item 7, ruled in and built by ADR 0226. Clients hand a copywriter a
       * result from the last job ("the last subject line opened at 40%") and the writer
       * has nowhere to put it, so it lives in an email thread. It is held here the way
       * the mandatories are held: plain text, exactly as the client said it.
       *
       * It is NEVER parsed and never charted, and the field's shape is the guarantee —
       * a `line` of the writer's own text, with no number anywhere in the record. A
       * field the studio measured would be the fake measure ADR 0004 forbids, and the
       * one it would tempt is the worst kind: last quarter's figure read as this job's
       * target.
       */
      id: 'last-result',
      label: 'What happened last time',
      help: 'A result the client told you about earlier work, kept in their words. Nothing reads it.',
      shape: 'line',
      // NO import aliases (ADR 0182's rule: an unsourced term is not added). No brief
      // template found publishes a heading for this — it arrives in conversation, which
      // is exactly why the field exists.
      placeholder: 'The last subject line opened at 40%…',
    },
    {
      /*
       * THE READ-BACK (ADR 0226). The brief in the writer's own words, for the client to
       * confirm or correct before a word is drafted.
       *
       * It is LAST because it is written last: a restatement restates the lines above it.
       * It is the writer's own prose, not the client's, so it has no import alias and no
       * placeholder — an example here would be a sentence the writer could mistake for
       * something they wrote (this file's own rule on `placeholder`).
       *
       * The practice is `research/copywriting-discovery-client-side-edges-and-unbuilt.md`
       * F7, which also records that the read-back is verbal today and that no tool ships
       * it. The confirmed mark that goes with this field is NOT a field: a brief field is
       * text and a blank deletes it, so a date cannot live here. It is a second key on
       * the project (`packages/core/src/brief.ts`).
       */
      id: 'read-back',
      label: 'The brief in your own words',
      help: 'Write back what you understood, for the client to confirm or correct before you draft.',
      shape: 'block',
    },
  ],
  promiseFieldId: 'key-message',
  // The two the copy checks read (ADR 0191).
  mustSayFieldId: 'mandatories',
  mustNotSayFieldId: 'must-not-say',
  // The one aim the job is cut to, and the restatement the client confirms (ADR 0226).
  // Both are named here rather than known anywhere else, so the video brief — which
  // declares neither — pins nothing extra and shows no confirm control.
  strategyFieldId: 'objective',
  readBackFieldId: 'read-back',
  // No story spine: an angle is a story's way in, and a campaign tells no story
  // (`storySpineFieldId`'s own note — a brief with no such field traces nothing).
}

const PROFILES: Record<string, BriefProfile> = {
  [LONG_VIDEO_BRIEF_PROFILE.id]: LONG_VIDEO_BRIEF_PROFILE,
  [CAMPAIGN_BRIEF_PROFILE.id]: CAMPAIGN_BRIEF_PROFILE,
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
