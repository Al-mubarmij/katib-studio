/**
 * THE CAMPAIGN'S RECORDS, whole: its project type, brief, deliverables and hand-off, beside its
 * Formats (`campaignFormats.ts`). They arrive with a Campaign project and never at the start
 * (`lateTypes.ts`), so nothing the start holds may import this file.
 */
import type { PublishRecipe } from '@katib/core'
import type { BriefProfile } from './briefProfiles'
import {
  GOOGLE_SEARCH_AD_FORMAT,
  LANDING_PAGE_FORMAT,
  LINE_SHEET_FORMAT,
  MESSAGE_FORMAT,
  META_AD_FORMAT,
  MICROCOPY_FORMAT,
  MICROSOFT_SEARCH_AD_FORMAT,
  NAMING_FORMAT,
  SALES_PAGE_FORMAT,
  WEB_PAGE_FORMAT,
} from './campaignFormats'
import { ARABIC_REGISTERS, CALENDARS, NUMERAL_SYSTEMS, SCRIPT_NUMERALS, WRITTEN_LANGUAGES, type DeliverablesProfile } from './deliverableSpecs'
import { READER_AWARENESS_LADDER } from './ladders'
import { PAGES_ITEM } from './folderItems'
import type { TypeData } from './lateTypes'
import { CALENDAR_ITEM, CALENDAR_NODE, CAMPAIGN_FRAMES, CAMPAIGN_PAGES, CAMPAIGN_WORDS, CREATOR_ITEM, FILMS_ITEM, POST_FORMATS, POSTING_ITEM, REPLIES_ITEM, SLIDES_ITEM } from './posts'
import type { ProjectDocumentsNode, ProjectType } from './projectTypes'

export * from './campaignFormats'

const ADS_NODE: ProjectDocumentsNode = { id: 'ads', label: 'Ads', formatIds: [], reads: [META_AD_FORMAT.id, GOOGLE_SEARCH_AD_FORMAT.id, MICROSOFT_SEARCH_AD_FORMAT.id], view: { id: 'type.ads', all: 'Ads' } }

/**
 * THE CAMPAIGN — the first project type that is not a video (roadmap row 0, ADR 0158).
 *
 * A copywriter's unit of work is not a document. It is ONE IDEA that has to become thirty
 * assets, on several platforms, in two languages, approved by a client and built by a
 * designer — and the pain no tool solves is that those assets drift apart from the idea
 * and from each other (`reference/copywriting-studio/01-pains-and-answers.md` §1). So a
 * Campaign project is not a folder of copy: it is one **Message** and the assets cut from
 * it, each keeping the birth record of the sentence it came from (ADR 0149 phases 1–2).
 *
 * That is why the Message is the landing seed and the only document capped at one. Assets
 * are deliberately NOT capped: a campaign has as many as the work needs, which is the
 * difference between this type and the video's one-script rule (ADR 0029).
 *
 * WHAT IT DELIBERATELY DOES NOT DECLARE, each an absence with a reason:
 *  · NO `packagingProfileId`. YouTube's published limits are a fact about YouTube. A
 *    campaign's destinations — the search-ad card, the result row, the inbox row — are
 *    real and are the next unit's, each a profile of its own that declares its own
 *    fields, caps and postures (part 2 §5's first new seam). Borrowing the video's would
 *    be exactly the assumption this type exists to break.
 *  · NO spoken anything. No teleprompter, no shot list, no captions, no Shorts, no spoken
 *    clock — and none of that is written as a rule about campaigns. Every one of those
 *    instruments already follows the FORMAT's own surface and declared capabilities
 *    (ADR 0081, ADR 0149 phase 2b), so they gate themselves off.
 *  · It DOES declare a `deliverablesProfileId` since ADR 0213, and that line is the
 *    correction of an absence this ADR originally recorded on purpose. The reason given
 *    then was that the designer's per-asset notes were a unit of their own; they shipped
 *    as a section field declared by the publish recipe (ADR 0195), not as a deliverable
 *    node, so nothing was waiting on them. What the absence cost meanwhile was the
 *    Arabic: with no profile there is no Deliverables view, and a copywriter could not
 *    write a campaign's second language anywhere in the app.
 */
export const CAMPAIGN_PROJECT_TYPE: ProjectType = {
  id: 'project.campaign',
  partsId: 'campaign',
  label: 'Campaign',
  blurb: 'One message, and every asset cut from it, handed over as one deck.',
  documents: [{ title: 'Message', titleLabels: { ar: 'الرسالة' }, formatId: 'format.message', landing: true }],
  // NO `singleDocumentFormatIds`, and the line that used to sit here said "One Message
  // per campaign … a second message is a second campaign" (ADR 0158). That is no longer
  // true and is amended rather than softened (ADR 0231): a copywriter writes two or three
  // whole alternatives from the same brief and culls to the one the client sees — "never
  // send one" (`research/copywriting-discovery-client-side-edges-and-unbuilt.md` F5) — so
  // the job holds every one of them. What the cap was really carrying is below: exactly
  // one Message is live, and the assets are read against that one.
  liveDocumentFormatId: 'format.message',
  // The campaign's from-scratch documents (ADR 0207, ADR 0212, ADR 0231): a naming sheet
  // and a product-strings sheet are both written FOR the message rather than cut from its
  // prose, which is the Short's relation to an episode one medium over. The MESSAGE joins
  // them because a second Message is a whole alternative written from the same brief, not
  // a document cut from the first — the same "related by production, not derivation" the
  // Short's own declaration rests on. Uncapped, like every other asset.
  // The pages beside the posts are theirs too (ADR 0258): a bio is written for an account.
  standaloneFormatIds: ['format.message', 'format.naming', 'format.microcopy', ...CAMPAIGN_PAGES.map(({ id }) => id), 'format.count'],
  // `terms` is declared here for the same reason every other shipped type declares it
  // (ADR 0186): a campaign carries the brand's own names, a coined product name and the
  // spelling this campaign has settled on, and none of those is a word any dictionary
  // holds. The guard in `namesAndTerms.test.ts` makes a new type decide rather than
  // inherit; this type decides yes.
  rootNodes: [
    'brief',
    'documents',
    // The posts stand under the month they go out in, and no other page does (ADR 0258).
    CALENDAR_NODE,
    // An ad stands where its writer put it, in a folder or not, and is read with the others here (ADR 0259).
    ADS_NODE,
    'sequence',
    'materials',
    'facts',
    'terms',
    'keywords',
  ],
  documentNodes: ['deliverables'],
  // All three, because all three are the campaign's own pain (ADR 0193): the pillars the
  // Message declares and an asset does not carry, a promise made in one document that no
  // other keeps, and a proof nothing draws on. The Message's `laneRole` and `proofRole`
  // are the other half of the declaration (`formats.ts`).
  jobObservations: ['pillar', 'payoff', 'proof'],
  /*
   * ONE WORDING RULE TO START WITH: the certainty words (ADR 0227, ruling the A24 line
   * ADR 0223 §3 item 4 made). A campaign's copy reaches for a word that promises a
   * result, and the rule says beside it that a certainty word needs a proof. The studio
   * never judges whether the proof is there or whether it holds — the finding says the
   * word is here and the reason the writer's brand gave, and stops (ADR 0004).
   *
   * WHY THESE WORDS AND NOT THE OBVIOUS ONES. "Best", "leading", "premier", "best
   * selling", "no 1" and "number one" are already the superlative check's, from the one
   * regulator that publishes an enumeration (`checks.ts`, `research/superlative-and-
   * unsupported-claims.md`). Restating them here would report one word twice on one
   * span, so the list holds the certainty words no published list holds — which is
   * exactly why they are the WRITER's rule rather than the studio's check.
   *
   * THE ARABIC IS NOT A TRANSLATION OF THE ENGLISH, and it carries الأفضل where the
   * English does not. `ARABIC_SUPERLATIVES` is empty on purpose, because no regulator in
   * the region publishes a list and `checks.ts` refuses to invent one; a writer's own
   * rule is the studio's answer to that silence, and it is the writer's to edit.
   */
  constraints: [
    {
      id: 'say-instead',
      rules: [
        {
          avoid: ['guaranteed', 'always', 'proven', 'risk free', 'مضمون', 'دائما', 'الأفضل'],
          reason: 'A certainty word needs a proof beside it.',
        },
      ],
    },
  ],
  // Empty on purpose, exactly as the video type's is — see the field's own note. The set
  // is declared by each Format, and the recipe is named by `publishRecipeId` below.
  deliverableSetIds: [],
  // The client's brief, in the six lines a copy deck's own front matter recaps (ADR 0026,
  // ADR 0158): what the copy must do, the one idea, who it is for, what they should do,
  // the tone of voice, and what must and must not be said.
  briefProfileId: 'brief.campaign',
  // A campaign's emails are written to be read one after another, so the job carries
  // the order, the spacing and the reason for each step (ADR 0205). The video type
  // declares none: a Short and a newsletter cut from one script are alternatives, not
  // a series.
  sequenceProfileId: 'sequence.email',
  // What a campaign hands over that is DERIVED from the copy: the other languages it
  // runs in, and nothing else (ADR 0213). The profile declares one node and declines
  // every video-shaped field, which is what made it a pack-contract change rather than
  // one line: the shot columns, footage vocabulary, caption norms, short columns and
  // frame are optional now, so a kind that is never shot declares none of them.
  deliverablesProfileId: 'deliverables.campaign',
  // What a hand-off folder for a campaign holds: the deck — the Message and every asset,
  // each in its own folder — and the writer's own material named and left behind
  // (ADR 0027).
  // The published copy structures, ordered by the two closed choices on the brief
  // (ADR 0192). The story-structure methods are NOT offered here: an act ruler measures
  // a drama in acts and the fifteen-step sheet is a story's, and a campaign tells no
  // story — the same reason this type's brief declares no story spine. Offering them
  // anyway is one word in this field.
  craftProfileId: 'craft.copy-structure',
  publishRecipeId: 'publish.campaign',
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
  // A page is read whole and alone. The others are short or one of several, and owe what is ticked for them.
  mustSayKinds: [
    { id: 'pages', label: 'Pages', owes: true },
    { id: 'emails', label: 'Emails' },
    { id: 'ads', label: 'Ads' },
    { id: 'posts', label: 'Posts' },
    { id: 'messages', label: 'Phone messages' },
  ],
  mustNotSayFieldId: 'must-not-say',
  // The one aim the job is cut to, and the restatement the client confirms (ADR 0226).
  // Both are named here rather than known anywhere else, so the video brief — which
  // declares neither — pins nothing extra and shows no confirm control.
  strategyFieldId: 'objective',
  readBackFieldId: 'read-back',
  // No story spine: an angle is a story's way in, and a campaign tells no story
  // (`storySpineFieldId`'s own note — a brief with no such field traces nothing).
}

/**
 * THE CAMPAIGN's deliverable set (ADR 0213) — what a copy job hands over that is derived
 * from the Message, and nothing else.
 *
 * ADR 0158 declared no profile at all for this type, on the stated ground that the
 * designer's per-asset notes did not exist yet. Those notes shipped as a section field
 * declared by the publish RECIPE (`PublishRecipe.sectionNote`, ADR 0195), written in the
 * Inspector beside the section they belong to, so they are not a node here and this
 * profile does not carry a second copy of them. What the absent profile actually cost was
 * something else: with no profile, a Campaign has no Deliverables view, so the Arabic of
 * a copy job could not be written anywhere in the app, and File ▸ Publish offered no
 * language to hand the deck over in.
 *
 * ONE node, and the absences are the design:
 *  · NO shot list, on-screen text, quote cards, caption draft, pronunciation guide,
 *    shorts export or teaser post. Every one of those is paperwork for a shoot.
 *  · NO editor handoff node. A campaign's hand off is the deck — one folder per document,
 *    declared by `publish.campaign` (ADR 0158) — and a second read-only page beside it
 *    would be a second home for one fact (ADR 0013).
 *  · NO footage vocabulary, delivery marks, screen notes, caption norms, shot columns,
 *    short columns or frame. The fields are optional above precisely so that this profile
 *    can decline them rather than declare a video's words it will never print.
 */
export const CAMPAIGN_DELIVERABLES_PROFILE = {
  id: 'deliverables.campaign',
  label: 'Campaign',
  nodes: [
    {
      id: 'deliverable.translations',
      label: 'Translations',
      blurb:
        'The copy in other languages, section by section. Type or paste each one — the studio never translates.',
      // No `requires`: every document in a campaign is written words, and every one of
      // them is handed over in whichever languages the campaign runs in. The Message and
      // each asset cut from it carry this node alike.
    },
  ],
  languages: WRITTEN_LANGUAGES,
  arabicRegisters: ARABIC_REGISTERS,
  numeralSystems: NUMERAL_SYSTEMS,
  scriptNumerals: SCRIPT_NUMERALS,
  calendars: CALENDARS,
} satisfies DeliverablesProfile

/**
 * The campaign recipe — THE COPY DECK (roadmap row 0, ADR 0158). The first hand off in
 * this file that is not a video's, and the proof that the folder is really data.
 *
 * A copywriter hands over ONE document, and the whole engagement is that document: a copy
 * deck, holding every piece of copy for one client project, laid out so the client can
 * approve it and the designer can build from it
 * (`research/copywriting-deliverables-and-tools.md` §1, three practitioner sources
 * agreeing; the chapter is `reference/copywriting-studio/03-copy-deck-and-hand-off.md`).
 *
 * THE DECK IS NOT A NEW SERIALIZER. A campaign is a JOB of several documents — the
 * Message and every asset cut from it — and the packet engine already gives a job's hand
 * off one folder per document (ADR 0037 §3). So the deck IS that folder: the Message
 * first, then each asset, each as its own document to read. What still has to be built
 * for the deck to be the trade's deck is named and not pretended at: the title page with
 * its version panel, the front matter from the brief, and the per-asset notes column for
 * the designer. Each is its own unit.
 *
 * ONE FOLDER (ADR 0259 point 9), in the shape of what each person is sent: the pages as one page to read, a
 * sheet for each kind of piece that is put somewhere, and the pictures. The writer's own material has a folder
 * of its own, present and named and OFF.
 *
 * WHAT IS NOT IN THE FOLDER, and why each is a decision:
 *  · A file for each page. `pages.html` has the same words in the project's own order, and one page alone is
 *    File ▸ Export, in Word, PDF, text or Markdown (ADR 0143).
 *  · A file of strings for each language. `strings.json` has every language under one key, as Apple's String
 *    Catalog does, so two files can never disagree about a key.
 *  · The one-page hand off (`publish.deliverables.handoff`), a video's page (ADR 0158).
 */
export const CAMPAIGN_PUBLISH_RECIPE: PublishRecipe = {
  id: 'publish.campaign',
  label: 'Copy deck',
  blurb: 'Every piece of copy for this campaign, ready to approve and to build from.',
  oneFolder: true,
  folders: [
    { name: '', label: '' },
    { name: 'pictures', label: 'The pictures' },
    { name: 'designer', label: 'For the designer' },
    { name: 'creators', label: 'The creators’ pages' },
    { name: 'working-notes', label: 'The writer’s own material' },
  ],
  // Which pages each sheet has (ADR 0259 point 9). The Message, the names, a creator's page and a profile are
  // built into nothing, so no part of them is a string.
  sheets: {
    ads: { pieces: ['ads'] },
    emails: { pieces: ['emails'] },
    messages: { pieces: ['messages'] },
    calendar: { pieces: ['posts'], formats: ['format.profile'] },
    posting: { pieces: ['posts'], formats: ['format.profile'] },
    films: { pieces: ['posts'] },
    replies: { formats: ['format.replies'] },
    strings: { others: ['format.message', 'format.naming', 'format.creator'] },
  },
  inbox: { subject: 'subject', second: 'dek' },
  items: [
    // The deck, as one page (ADR 0259 point 9): the message and everything cut from it.
    PAGES_ITEM,
    {
      id: 'options',
      label: 'Options considered',
      note: 'The other lines written for a place, beside the one that is in the pages, with the reason for each.',
      folder: '',
      // A copy deck that presents more than one option says why each was written
      // (research/copywriting-studio-features.md, addendum §3), and the client's pack ticks it for that. The
      // reasons are the writer's own remarks, kept for themselves as often, so it goes only when it is ticked.
      // It writes nothing until a version carries a name or a reason (ADR 0194).
      nature: 'internal',
      scope: 'job',
      files: [{ artifactId: 'publish.campaign.options', filename: 'options-considered.txt', joined: 'text' }],
    },
    {
      id: 'strings',
      label: 'Strings',
      note: 'Each part of the pages with a name of its own, in every language, for whoever puts it into the site. A name does not change once it has gone out.',
      folder: '',
      nature: 'out',
      scope: 'job',
      // A DIFFERENT FORM of the same words, not a second version of them (ADR 0195), transcribed from
      // Ditto's shipped Dev IDs — a stable key per string, exported for engineering
      // (`research/copywriting-deliverables-and-tools.md` §2.3). CSV for the person reading it and JSON for the
      // site; one reading of the pages (`outPages.ts`), so the two can never disagree.
      files: [
        { artifactId: 'publish.strings-csv', filename: 'strings.csv', note: 'The strings as a spreadsheet, a row for each.', made: true },
        { artifactId: 'publish.strings-json', filename: 'strings.json', note: 'The strings for a site to load.', made: true },
      ],
    },
    {
      id: 'emails',
      label: 'Emails',
      note: 'A row for each email: its subject, its second line, its words, its day and hour, and who gets it.',
      folder: '',
      nature: 'out',
      scope: 'job',
      files: [{ artifactId: 'publish.emails', filename: 'emails.csv', made: true }],
    },
    {
      id: 'messages',
      label: 'Phone messages',
      note: 'A row for each message: its words, its day and hour, and who gets it.',
      folder: '',
      nature: 'out',
      scope: 'job',
      files: [{ artifactId: 'publish.messages', filename: 'messages.csv', made: true }],
    },
    {
      id: 'ads',
      label: 'Ads',
      note: 'A row for each ad: its name, each text with its length, and the address it leads to. The name does not change once it has gone out.',
      folder: '',
      nature: 'out',
      scope: 'job',
      files: [{ artifactId: 'publish.ads', filename: 'ads.csv', made: true }],
    },
    CALENDAR_ITEM,
    FILMS_ITEM,
    POSTING_ITEM,
    REPLIES_ITEM,
    // Its files are the project's own, one for each picture a page has.
    { id: 'pictures', label: 'Pictures', note: 'The picture of each part, at its own size.', folder: 'pictures', nature: 'out', scope: 'job', files: [{ artifactId: 'publish.pictures', filename: '', made: true }] },
    SLIDES_ITEM,
    CREATOR_ITEM,
    // ---- the writer's own material. Declared, named, and OFF. -----------------
    {
      id: 'brief',
      label: 'Brief',
      note: 'What the copy must do, the one idea, who it is for, what they should do, the tone of voice, and what must and must not be said.',
      folder: 'working-notes',
      nature: 'internal',
      // The JOB'S brief, exactly as the video's is (ADR 0037 §1): one brief for the
      // campaign, not one per asset — which is the whole point of a campaign.
      scope: 'job',
      files: [{ artifactId: 'publish.internal.brief', filename: 'brief.txt' }],
    },
    {
      id: 'research',
      label: 'Research',
      note: 'The sources, and the notes kept about them.',
      folder: 'working-notes',
      nature: 'internal',
      scope: 'job',
      files: [{ artifactId: 'publish.internal.research', filename: 'research.txt', joined: 'text' }],
    },
    {
      id: 'comments',
      label: 'Comments',
      note: 'The comments on the copy, open and resolved.',
      folder: 'working-notes',
      nature: 'internal',
      scope: 'job',
      files: [{ artifactId: 'publish.internal.comments', filename: 'comments.csv', joined: 'csv' }],
    },
  ],
  /**
   * THE NOTE THAT GOES OUT WITH EACH SECTION (ADR 0195) — the copy deck's own notes
   * column, which all three practitioner sources call the deck's most load-bearing
   * convention and none of them puts in a document of its own: the SAME deck serves the
   * client approving the words and the person building from them
   * (`research/copywriting-deliverables-and-tools.md` §1). So it travels inside
   * `pages.html`, beside the section it belongs to, and never as a file beside it.
   */
  sectionNote: {
    label: 'Notes',
    labels: { ar: 'ملاحظات' },
    blurb: 'What the next person needs to build this. It goes out with the deck.',
    hint: 'Where this sits, what the link points at, what the picture shows',
  },
  /**
   * WHAT A DECK ASKS TO BE LOOKED AT BEFORE IT GOES (ADR 0195, roadmap M12, pain 12).
   * Five plain facts, each read off something the writer already made. None of them
   * blocks anything, and a missing NOTE is deliberately not among them: the note is
   * optional by design, and a line for every section without one would bury the five
   * that mean something.
   */
  handoffChecks: [
    { id: 'empty-section' },
    // "Which claims lack proof", said the only way the studio honestly can: the Message
    // declares a Proof part, and this deck has no section for it. Nothing here reads a
    // sentence and decides it is a claim.
    { id: 'missing-part', roleIds: ['proof'] },
    // A post whose picture is said and has no alt text, where the platform takes one.
    { id: 'missing-part', roleIds: ['alt-text'], beside: 'picture' },
    // The three lines the deck's front matter recaps (research §1). The other three
    // brief lines are the writer's own working ground and are not named here.
    { id: 'empty-brief-field', fieldIds: ['objective', 'tone-of-voice', 'mandatories'] },
    { id: 'open-promise' },
    { id: 'in-brackets' },
    { id: 'over-room' },
  ],
  /**
   * PER-RECIPIENT PACKAGES (ADR 0103, FILM-009) — the same deck, three named subsets.
   * A copy deck goes to a client to approve, to a designer to lay out and to a developer
   * to implement (research §1), and each preset is what that person needs and nothing
   * else. They differ in FILES, never in words: the notes are inside the deck for all
   * three, because that is where the trade keeps them.
   */
  turnoverPresets: [
    // The words, and the lines set aside with the reason for each, which is what a client chooses
    // between. The Brief is the writer's own page and goes only when they tick it: in the coffee
    // campaign it said which of the client's people had been overruled.
    { id: 'client', label: 'For the client', itemIds: ['pages', 'options'] },
    // The words with their notes. Nothing of the writer's own.
    { id: 'designer', label: 'For the designer', itemIds: ['pages', 'slides', 'pictures'] },
    { id: 'developer', label: 'For the developer', itemIds: ['pages', 'strings', 'pictures'] },
    { id: 'ads', label: 'For whoever buys the ads', itemIds: ['ads', 'pictures'] },
    { id: 'emails', label: 'For whoever sends the emails', itemIds: ['emails', 'messages'] },
  ],
  // The same two the video states, for the same two reasons — a campaign's cuts and saved
  // versions are its own working history, and a copy of the project is what carries them.
  neverIncluded: [
    {
      label: 'Cuts',
      reason:
        'Removed sections and takes are the document’s working history. They are kept so you can bring them back. The one exception is a version you named or gave a reason to: that is an option rather than history, and it goes out under Options considered.',
    },
    {
      label: 'Versions',
      reason:
        'Saved versions are the document’s own history. A copy of the whole project (File > Download a copy) is what carries them. Under each page’s title stands the version it is at, and what you wrote about it.',
    },
  ],
  // THE VERSION PANEL (ADR 0198). Declared here and nowhere else: a client reads a copy
  // deck as one of several rounds and asks which round this is; a video packet goes to a
  // crew who shoot what is in front of them, so it declares none.
  versionPanel: true,
}

export const TYPE_DATA: TypeData = {
  type: CAMPAIGN_PROJECT_TYPE,
  // In the order they are listed.
  formats: [
    MESSAGE_FORMAT,
    GOOGLE_SEARCH_AD_FORMAT,
    MICROSOFT_SEARCH_AD_FORMAT,
    META_AD_FORMAT,
    NAMING_FORMAT,
    LINE_SHEET_FORMAT,
    LANDING_PAGE_FORMAT,
    WEB_PAGE_FORMAT,
    MICROCOPY_FORMAT,
    SALES_PAGE_FORMAT,
    ...CAMPAIGN_PAGES,
    ...POST_FORMATS,
  ],
  brief: CAMPAIGN_BRIEF_PROFILE,
  deliverables: CAMPAIGN_DELIVERABLES_PROFILE,
  recipe: CAMPAIGN_PUBLISH_RECIPE,
  ...CAMPAIGN_WORDS,
  frames: CAMPAIGN_FRAMES,
}
