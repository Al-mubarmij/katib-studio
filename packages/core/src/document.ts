/**
 * Katib core — the document model + pure operations (walking skeleton, ADR 0005).
 *
 * A document is one continuous piece made of ordered Sections (ADR 0003 — the Page
 * is one continuous editable document; the section list is a derived navigation
 * view over it, never a mode). IDs are stable from birth and survive edits/reorder
 * (ADR 0011 — the "one-way door"). Status is a plainly-labeled value, never a
 * colored score (ADR 0004).
 *
 * The functions below are PURE (no I/O, no clock unless a timestamp is passed in),
 * so they are trivially unit-testable and the state layer stays thin.
 */
// Same shape of edge as `packaging.ts` below: this module's TYPES only travel the
// other way, so the cycle disappears at compile time.
import {
  addAnchoredPronunciationTerm,
  addDoNotTranslate,
  addScreenNote,
  addShotRow,
  clearPronunciationAnchor,
  deliverablesOf,
  isDeliverablesEmpty,
  makeAnchoredPronunciationTerm,
  makeDoNotTranslate,
  makeScreenNote,
  makeShotRow,
  reanchorDoNotTranslate,
  reanchorPronunciationTerms,
  reanchorScreenNotes,
  reanchorShotRows,
  removeDoNotTranslate,
  removeDoNotTranslateForSection,
  removePronunciationTermsForSection,
  removeScreenNote,
  removeScreenNotesForSection,
  removeSectionKeyedDeliverables,
  removeShotRow,
  removeShotRowsForSection,
  restoreDeliverablesForSection,
  sliceDeliverablesForSection,
  screenNoteSourcePull,
  quoteSourceLookup,
  setScreenNoteField,
  setScreenNoteHold,
  setShotRowField,
  type Deliverables,
  type DoNotTranslateStamp,
  type PronunciationAnchorStamp,
  type ScreenNoteKind,
  type ScreenNoteStamp,
  type ShotRowField,
  type ShotRowStamp,
} from './documentDeliverables'
import { type Lineage } from './lineage'
import { remapDeliverables, remapLineage, remapPackaging } from './newIds'
// `packaging.ts` imports this module's TYPES only, so that edge disappears at compile
// time and this value import is not a run-time cycle.
import { packagingOf, type Packaging } from './packaging'
// TYPE only, in the same shape as the `packaging.ts` edge above: `targets.ts` imports
// this module's values, this module imports only its type, so the cycle disappears at
// compile time.
import { type RuntimeTarget } from './targets'
// TYPE only again, the same edge shape: `brief.ts` is pure and imports nothing from
// here, so this cannot be a run-time cycle.
import { briefOf, type Brief } from './brief'
// Types only, so the cycle disappears at compile time — the same edge as `packaging.ts`.
import { type ActiveConstraint, type Spark, type Worry } from './craftInstruments'
import { type SequenceStep } from './sequence'
import { countWords, DEFAULT_WPM, frontTimes, runtimeMinutesForText, formatMinutes } from './runtime'
// The writer's own studio-wide pace (N6). Pure data plus two constants; no cycle.
import { ARABIC_SPEAKING_BAND, normalisePaceDefaults, type PaceDefaults } from './pace'
// The Arabic-script mechanical fact (ADR 0042 §2). Pure text function, no cycle.
import { arabicLetterCounts } from './searchNormalization'
import {
  captureDurableTextRange,
  countGraphemes,
  durableTextRangeIntegrity,
  reanchorDurableTextRange,
  reanchorDurableTextRangeAfterEdit,
  reattachDurableTextRange,
  type DurableTextRange,
  type DurableTextRangeState,
  type UnresolvedState,
} from './textRange'
import {
  marksOf,
  normaliseTextMarks,
  remapTextMarks,
  type TextMark,
} from './textMarks'
import {
  paragraphDirectionsOf,
  readParagraphDirections,
  remapParagraphDirections,
  type ParagraphDirectionSpan,
} from './paragraphDirection'
import {
  breathMarkPositionIssues,
  captureBreathMark,
  remapBreathMarks,
  type BreathMark,
  type BreathMarkIntegrityIssue,
} from './breathMarks'
// TYPE plus a pure reader; `translations.ts` imports nothing from here, so no cycle.
import { isTranslationsEmpty, translationsOf, type Translation } from './translations'
// Same posture, for the translator's note per section (LEX-036).
import { isTranslatorNotesEmpty, type TranslatorNotes } from './translatorNotes'
// TYPE only, and the edge runs one way at runtime: `findingDismissals.ts` reads this
// module's document, never the reverse (ADR 0177).
import { type FindingDismissal } from './findingDismissals'
import { isSpokenSurface, type Format, type Said } from './types'
import { partLength, plansLengths } from './plannedLength'
import { type SectionRead } from './sectionRead'
import type { AskedQuestion } from './askedQuestions'
import type { Counted, Pile } from './count'
import { pinAfterEdit, placePins } from './pins'
import { withoutSourceNeeds, type SourceNeed } from './sourceNeeds'
import { seedStructure } from './structureInLanguage'

/** A plainly-labeled status. The label IS the signal; rendering never carries meaning by colour alone (ADR 0004). */
export type DocStatus = 'draft' | 'revised' | 'final'

/**
 * One derived section's BIRTH RECORD (register row 50, ADR 0149): which script section
 * it was cut from, and the exact words it was cut from — the fingerprint every honest
 * comparison hangs off. `sourceTitle` is kept so the card still reads after the source
 * section is deleted; `linkedAt` moves only when the writer catches the link up.
 */
export interface SectionLink {
  sourceSectionId: string
  sourceTitle: string
  sourceText: string
  linkedAt: string
}

export const DOC_STATUSES: DocStatus[] = ['draft', 'revised', 'final']

/**
 * One thing an answer was given for, as it read then (ADR 0259 point 3): a section's heading and
 * words, or a picture's name and its file's key. A post is its sections; a fact or a hand-over
 * goes in the same way, by its own id.
 */
export interface Covered {
  id: string
  title: string
  body: string
}

/** A yes, or a request for a change, on a comment (`RangeComment.verdict`). Never edited: another
 *  answer is another comment. */
export interface Verdict {
  said: 'approved' | 'change'
  /** The page was answered whole, not one part of it. */
  whole?: true
  covers: Covered[]
  /** The pictures there were then (`pictures.ts`), each by where it stood and its file. Absent on one given
   *  with no picture in sight. */
  pictures?: SeenPicture[]
}
/** `on` is a part's id, or `''` for the page's own. */
export interface SeenPicture {
  on: string
  key: string
}

export interface Section {
  id: string
  /** The Format structure-slot this section came from, e.g. 'hook' | 'cta'. Optional. */
  role?: string
  title: string
  /** The section's prose — one continuous editable field. */
  body: string
  /**
   * Named threads this section belongs to — a POV, a motif, a storyline. Each is a
   * plain label the writer can later "solo" to read just that lane. Optional so
   * documents saved before this field load fine; treat a missing value as `[]`
   * everywhere it is read (`section.threads ?? []`). Section-level only, and never a
   * scored or colour-coded tag — just a label (ADR 0004).
   */
  threads?: string[]
  /**
   * Marked for a reel — "this moment could stand on its own" (surface brief 002). It
   * is DOCUMENT DATA, not a view setting, so it survives save, export/import and
   * version restore; it is what the Clips list and the Reels lens read.
   *
   * Optional so documents saved before this field load fine, and only ever written as
   * `true`: un-marking DELETES the key rather than storing `false`, so an unmarked
   * section carries no residue. Read it as `section.reel === true` everywhere. Like a
   * thread it is a plain mark, never a score or a colour (ADR 0004).
   */
  reel?: boolean
  /**
   * The scene card's two optional notes (craft drawer, `craft.ts`): who wants what,
   * and what stands in the way. Plain writer's notes — never scored, never required,
   * and never shown until the writer opens that template (Charter: craft is pull-only).
   *
   * Optional so documents saved before these fields load fine, and written with the
   * same residue-free posture as `reel`: blanking a field DELETES the key rather than
   * storing an empty string. Read them through `sceneCard(section)`.
   */
  intention?: string
  obstacle?: string
  /**
   * THE NOTE THAT GOES OUT WITH THIS SECTION (ADR 0195) — what the next person needs to
   * know to build this piece of copy: where it sits, what the link points at, what the
   * picture beside it shows. A copy deck's own most load-bearing convention is a notes
   * column beside each page or asset, and it is read by the designer and the developer,
   * not kept by the writer (`research/copywriting-deliverables-and-tools.md` §1).
   *
   * So it is NOT a comment. `comments` are the writer's own margin notes and are held
   * back by default (ADR 0027); this is part of the hand-off and is written to be read
   * by somebody else. It is also not `intention`/`obstacle` above, which are the craft
   * drawer's scene card and stay behind.
   *
   * Whether a section can carry one at all is DATA: the project's hand-off recipe
   * declares `sectionNote` or it does not (`PublishRecipe.sectionNote`), so a kind of
   * production with no deck shows no such field. Its absence never blocks a hand-off.
   *
   * Optional and residue-free, the same posture as `intention`: blanking it DELETES the
   * key rather than storing an empty string. Read it through `handoffNoteOf`.
   */
  handoffNote?: string
  /**
   * WHICH READER THIS BLOCK IS WRITTEN FOR — one rung of the ladder the Format declares
   * (`Format.sectionLadderId`, ADR 0216), stored as the rung's own id.
   *
   * It is the mark a long persuasive page is ordered by: a page climbs from the reader
   * who does not yet know they have the problem to the one who only wants the terms, and
   * which block is written for which rung is the writer's decision and nobody else's.
   * Sibling of `role` two fields up, and the difference is worth stating — `role` says
   * what part of the page a block IS (its headline, its offer), `stage` says who it is
   * addressed to. They answer different questions and a page needs both.
   *
   * A plain string, never an enum, for `role`'s own reason: core knows nothing about any
   * pack's vocabulary, so a rung id it has never heard of is kept exactly where it is
   * rather than being rewritten or dropped.
   *
   * Optional and residue-free, the posture `reel` and `handoffNote` already take:
   * clearing the mark DELETES the key rather than storing an empty string, so a document
   * marked and unmarked again is byte-identical to one that never was. Nothing reads it
   * back against the writing, nothing counts which rungs are present, and no rung is
   * inferred from a word (ADR 0004).
   */
  stage?: string
  /**
   * The writer's own formatting — bold, italic, underline, highlight and text colour —
   * as SPANS over `body`, never as characters in it (ADR 0035).
   *
   * Offsets are UTF-16 indices into this section's own `body`, the same coordinate
   * space comments and exact Material-passage links already use, which is exactly why
   * Find, Replace, the Arabic-correct concordance, the word count and both clocks did
   * not have to change: they still read one plain, undecorated string.
   *
   * Optional and residue-free, the same posture as `reel`: a section nobody has
   * formatted carries no key, unmarking the last span DELETES the array, and every
   * reader goes through `marksOf(section)` in `textMarks.ts`, which reads a missing or
   * damaged value as `[]`.
   */
  marks?: TextMark[]
  /**
   * The paragraphs whose text DIRECTION the writer set by hand, as spans over `body`
   * (ADR 0175). Absent, and absent from a paragraph, means auto — the browser's
   * first-strong-character rule, which is the right default and the wrong answer often
   * enough to need an override.
   *
   * Optional and residue-free, the same posture as `marks` and `reel`: a document nobody
   * has set a direction in carries no key, clearing the last one DELETES the array, and
   * every reader goes through `paragraphDirectionsOf(section)`, which reads a missing or
   * damaged value as `[]` and snaps every surviving span to a real paragraph.
   */
  paragraphDirections?: ParagraphDirectionSpan[]
  /** How long it took read aloud, kept from a rehearsal (ADR 0257 VD-8). Optional and
   *  residue-free; read through `sectionReadOf` (`sectionRead.ts`). */
  read?: SectionRead
  /** How this part is said, kept only where it is other than its Format says (ADR 0238). Read it
   *  through `saidOf`. */
  spoken?: Said
  /** The time the writer gives this part, in whole seconds (ADR 0238). Read it through
   *  `plannedSecondsOf`. */
  plannedSeconds?: number
  /** What a sponsor asked to have said in this read, one to a line (ADR 0238). Read it through
   *  `mustSayOf`. */
  mustSay?: string
  /** What is heard as this part starts (ADR 0238). Read it through `soundCueOf`. */
  soundCue?: string
  /** What its words say, for a person who does not read their language (ADR 0258). Read it through
   *  `meaningOf`. */
  meaning?: string
  /** Who says its words (ADR 0258). Read it through `saidBy` (`tableRows.ts`). */
  speaker?: string
  /** The picture it is seen with, a material's id (ADR 0258). Read it through `pictureIn` (`pictures.ts`). */
  picture?: string
  /** The day its words are used from, a bio's that takes another's place (ADR 0258). Read it through
   *  `fromOf` (`posts.ts`). */
  from?: string
  /** Its place among the parts that go first when an episode is too long (ADR 0238). Read it
   *  through `cutFirst` (`runOfShow.ts`). */
  cutRank?: number
  /** This topic is not named on the sheet the guest is sent (ADR 0238). Read it through `onSheet`
   *  (`guestSheet.ts`). */
  offSheet?: true
  /** Words of it that still need a source (ADR 0257 VD-15), a property a mark, by the mark's id. */
  [need: `need:${string}`]: SourceNeed
  /** Its questions that came from the show's (ADR 0238), the same way (`askedQuestions.ts`). */
  [asked: `asked:${string}`]: AskedQuestion
}

/**
 * ONE PLACE a Material came from — a citation, a URL, an interview, a page reference,
 * in the writer's own words. Never fetched, never checked, never resolved: this is a
 * line the writer typed (ADR 0004).
 *
 * It carries a stable `id` from birth (ADR 0011) for one concrete reason: the writer
 * can add, remove and REORDER these rows, and two rows may legitimately hold the same
 * text (the same archive cited twice at different pages). An index is not an identity
 * under reorder — the row being edited would change under the caret — so the row owns
 * one. The id is never referenced from anywhere else in the document, which is why it
 * is not part of the archive-wide id claim (`ktb.ts`): its only job is to be this row.
 */
export interface MaterialSource {
  id: string
  /** Where it came from — a citation or a URL. Free text; the studio never reads it. */
  text: string
}

/**
 * A file a material keeps as it was received (ADR 0244 §1): its own name, its type and
 * size, and the key its bytes are kept under. The bytes are not in the document. The
 * studio keeps them beside it on the writer's device, and a `.ktb` carries them
 * (`KtbBundle.materialFiles`). A key never names other bytes, so a copy of the document,
 * a History version or an older version kept as its own material can point at the same
 * file, and removing a material never has to decide whether another still needs them.
 */
export interface MaterialFile {
  /** The file's own name, as it was on the writer's computer. */
  name: string
  /** Its media type as the browser gave it; empty when the browser gave none. */
  type: string
  /** Its size in bytes. */
  size: number
  key: string
}

/**
 * Every file the materials of these documents keep, each key once, in the order first met:
 * what a copy of the documents needs beside them (a `.ktb`, a project moved to the account,
 * a duplicate). A History version's snapshot is a document too.
 */
export function materialFilesOf(documents: Iterable<{ readonly materials?: readonly MaterialItem[] }>): MaterialFile[] {
  const files = new Map<string, MaterialFile>()
  for (const document of documents) {
    for (const material of document.materials ?? []) if (material.file && !files.has(material.file.key)) files.set(material.file.key, material.file)
  }
  return [...files.values()]
}

/**
 * One piece of research/reference kept alongside the draft — a source, a quote, an
 * excerpt, a link. Materials are a first-class LINKED sibling of the manuscript
 * (roadmap Phase 1), NOT a generic notes bin: each carries a stable `id` so the
 * current lineage record can link it to a section. Exact source spans and written
 * ranges are a later Phase 3 extension.
 * They are deliberately NOT the manuscript — excluded from the word count, the
 * runtime readout, export, and the back-catalogue search.
 */
export interface MaterialItem {
  id: string
  title: string
  /**
   * EVERY place this material came from, in the writer's own order — as many as the
   * work rests on, not one (ADR 0170). A material that has recorded none carries an
   * empty array, never a blank row.
   *
   * This replaced a single `source: string`. A document written before that carries
   * the old key, and `migrateLegacyMaterial` below folds it in on open — the same
   * read-time rule `migrateLegacyNotes` and the default project already use, so
   * nothing on disk is rewritten and nothing can be half-migrated.
   */
  sources: MaterialSource[]
  /** The material's text: a quote, an excerpt, or a note. */
  body: string
  /**
   * The file it was made from, kept as received (ADR 0244 §1). A material with a file is
   * not edited: its text is what the studio read from the file (a Word, text or Markdown
   * file), or none for a kind the studio cannot read (a PDF, an image).
   */
  file?: MaterialFile
  /**
   * A material added from a web address keeps the address as a link (ADR 0244 §2), opened
   * in a new tab; present, even empty, on every such material and on no other. A browser
   * page cannot read another site's text, so its `body` is what the writer pastes from
   * the page, if anything. The address is where it came from, so it is the first of the
   * sources every credit reads (`materialSourceTexts`).
   */
  address?: string
  /** What kind of source it is, where the writer says (ADR 0257 VD-15): an id of the pack's list
   *  (`materialKinds.ts`), never a judgment of it. */
  kind?: string
  /** A count written out, on the day it went into the piece (ADR 0261): what each line of its `body`
   *  is, one letter a line (`countProof.ts`). Its text is not edited. */
  proof?: string
}

/**
 * The shape a Material had before ADR 0170 — one `source` line and the six Sourcing/
 * Rights facts ADR 0080 added. Nothing WRITES these any more; they exist so a document
 * saved before the change can be read forward without losing a word the writer typed.
 * `migrateLegacyMaterial` is the one place that reads them.
 */
export interface LegacyMaterialFields {
  source?: string
  acquisition?: string
  accessLimits?: string
  unknowns?: string
  licenceSource?: string
  licenceNote?: string
  expiresOn?: string
}

/**
 * A PROMISE the piece makes and later keeps — "the gun on the mantel" in plain
 * writer language (ADR 0015). The writer marks a section as the SETUP; later they
 * mark another section as its PAYOFF. Until they do, the promise is OPEN, and an
 * open promise is a jumpable row in Findings.
 *
 * It is a plain marker system — the same shape as the reel marks and Takes. Nothing
 * here is scored, inferred or judged: the app only counts what the writer marked
 * (ADR 0004). No trademarked craft-framework name appears in the model or the UI.
 *
 * NAMED `StoryPromise`, not `Promise`, on purpose: `@katib/core` re-exports every
 * name from this file, so an interface called `Promise` would shadow the JavaScript
 * built-in in every file that imports from the package.
 */
export interface StoryPromise {
  id: string
  /** The section where the setup was marked. */
  setupSectionId: string
  /**
   * A short, plain copy of the setup's own words, taken when the mark was made — so
   * the list can still SAY what was promised after the section has been rewritten,
   * and can still name it if the section is later removed. Never re-derived, so it
   * reads as the writer's own line at the moment they marked it.
   */
  setupText: string
  /** The section marked as the payoff. Absent while the promise is still OPEN. */
  payoffSectionId?: string
  createdAt: string // ISO
}

/**
 * A phrase the writer repeats on purpose (ADR 0257 VD-16). It is the phrase alone: where it is used
 * is found each time (`motifs.ts`), never kept. The two rules are the writer's own, and with neither
 * nothing is said of it.
 */
export interface StoryMotif {
  id: string
  /** The words as they were marked. */
  phrase: string
  /** At least this many seconds between one use and the next. */
  restSeconds?: number
  /** At most this many uses. */
  most?: number
  createdAt: string // ISO
}

/**
 * A promise made in ANOTHER document of the same job, and the section HERE that keeps it
 * (ADR 0193, roadmap M2).
 *
 * WHY IT IS NOT A FIELD ON `StoryPromise`. A promise's payoff has always been a section
 * of the promise's own document, and for a script that is the whole truth. A campaign's
 * is not: the ad promises and the landing page pays off
 * (`reference/copywriting-studio/01-pains-and-answers.md` section 2). The obvious change
 * - a `payoffDocumentId` beside `payoffSectionId` - would put the record on the document
 * that made the promise, which is the one document the writer is NOT in when they mark
 * it. That is a write into a document nobody has open: outside the single edit door, so
 * outside undo (ADR 0003's direct-manipulation rule), and a mark the writer could not
 * take back with one keystroke.
 *
 * So the KEEPING is a fact about the document that keeps it, and it is written where the
 * writer is standing. One fact, one home (ADR 0013): `StoryPromise.payoffSectionId` still
 * means "the payoff is a section of mine", and this means "a section of mine keeps one
 * made next door". Neither can say what the other says.
 *
 * `setupText` and `sourceTitle` are copies taken at the moment of the mark, for the same
 * reason `SectionLink.sourceTitle` is one: the row still reads after the other document
 * is renamed, and still names what was promised after it is deleted.
 */
export interface KeptPromise {
  id: string
  /** The document the promise was set up in. */
  sourceDocumentId: string
  /** That document's title when the mark was made. */
  sourceTitle: string
  /** The promise's own id inside that document. */
  promiseId: string
  /** The setup in the writer's own words, as it read when the mark was made. */
  setupText: string
  /** The section in THIS document that keeps it. */
  payoffSectionId: string
  createdAt: string // ISO
}

/**
 * An explicit, writer-authored measured silence associated with one Section.
 *
 * A Held Beat deliberately does NOT claim a sentence, paragraph, or inline editor
 * position. `sectionId` says only which Section holds it; records for one Section keep
 * their order in `StudioDocument.heldBeats`. The exact duration is authored data, not
 * an inferred craft score or a word-derived proxy.
 */
export interface HeldBeat {
  id: string
  sectionId: string
  durationSeconds: number
  intention?: string
  createdAt: string // ISO
}

export type RangeAnchorState = DurableTextRangeState

/** A durable body-only text range. Offsets are UTF-16, matching DOM/ProseMirror text offsets. */
export interface RangeAnchor extends DurableTextRange {
  sectionId: string
}

/** Who wrote a comment in a shared project: their account's id and the name it showed then.
 *  A person a comment mentions (S-9) is named the same way. */
export interface CommentAuthor {
  id: string
  name: string
}

/**
 * One reply under a comment (S-9; ADR 0236 §1.10): Google Docs' comments are threads, and
 * this is the rest of one. Its text, its author when there is one (a shared project), its
 * time, and the people it mentions. Replies are added in order and resolving the comment
 * closes it to new ones; a person may change only their own, as with comments.
 */
export interface CommentReply {
  id: string
  body: string
  createdAt: string
  updatedAt: string
  author?: CommentAuthor
  /** The members of a shared project this reply mentions by name (`@Name`), in order. */
  mentions?: CommentAuthor[]
}

export interface RangeComment {
  id: string
  anchor: RangeAnchor
  body: string
  state: 'open' | 'resolved'
  createdAt: string
  updatedAt: string
  /**
   * Who wrote it (S-6b; ADR 0236 §1.8): a comment carries its author as Google Docs' does,
   * and in a shared project a commenter may change only their own. Absent on a comment
   * written signed out; when the project is first shared, such a comment is given the
   * sharer's name (`fillCommentAuthors`).
   */
  author?: CommentAuthor
  /** The members of a shared project this comment mentions by name (S-9), in order. */
  mentions?: CommentAuthor[]
  /** The replies under it, oldest first (S-9). Absent until the first one. */
  replies?: CommentReply[]
  /**
   * The page it was left on, when a reader left it on a page sent from Hand off (ADR 0235
   * L-3): the page's id on the server and who it was sent to. Its author is then the name the
   * reader typed (`pageCommentsOntoDocument`, `pageComments.ts`).
   */
  fromSentPage?: { id: string; forWhom: string }
  /**
   * The suggestion this is the thread of (S-17): its first message, under the suggestion's card,
   * with the replies after it. Its words are the suggestion's own, quoted on a detached anchor,
   * since a suggestion's words are not in the writing.
   */
  suggestion?: string
  /** The answer this comment is, and the words it was given for (ADR 0259 point 3). */
  verdict?: Verdict
  /** An answer to the page whole by somebody who may not change its stage, a commenter's: it waits for
   *  the studio of somebody who may, which moves the stage and takes this away in one change (ADR 0258
   *  point 15). Absent on every answer given before a stage moved by one, so none of those moves it. */
  awaitsStage?: true
  /** The picture the answer is on, by its material. The answer goes with a material deleted for
   *  good (`deleteForGood.ts`). */
  material?: { materialId: string }
  /**
   * WHO IS ASKED, AND BY WHEN (ADR 0259 point 7). A comment with either is a question, and waits in
   * Catch up until it is resolved (`catchUp.ts`). Each is a field of its own, so one person who
   * gives it another day and one who gives it to somebody else both keep what they did.
   *
   * `for` is a member of a shared project by account and name; somebody who is not one is a name
   * alone.
   */
  for?: AskedPerson
  /** The day it is wanted by, `YYYY-MM-DD`. */
  by?: string
  /** The pages that cannot be finished without the answer, by their ids. */
  holds?: string[]
}

/** Whom a question is for (`RangeComment.for`). */
export interface AskedPerson {
  id?: string
  name: string
}

export interface MaterialRangeAnchor extends DurableTextRange {
  materialId: string
}

/** One explicit source passage linked to one explicit manuscript body range. */
export interface MaterialPassageLink {
  id: string
  material: MaterialRangeAnchor
  manuscript: RangeAnchor
  createdAt: string // ISO
  /**
   * An exact quote (ADR 0257 VD-5): the page holds the source's words letter for letter, and is
   * told when it stops. The words put in from a source are one from the start; any other link is
   * one when the writer says so. Absent on every link made before the mark existed, which is not
   * one: a link says where words came from, and never said they were the same.
   *
   * What is known ABOUT A QUOTE goes beside this, a flat field of its own, so two people's
   * changes to one link in a shared project do not overwrite each other (its record merges by
   * field).
   */
  exact?: true
  /** The page's words the writer meant to differ from the source, at Mark as edited. */
  edited?: string
  /**
   * The quote in another language (ADR 0257 VD-6), a field a language, by its BCP 47 code:
   * `translation:en`. Two people who write two languages keep both, and so do one who writes and
   * one who attests, because what was attested is a field of its own beside it.
   */
  [translation: `translation:${string}`]: string
  /** The words that were attested, and by whom: `attested:en`. A translation is attested while it is
   *  still those words of that original, and is a draft otherwise (`quoteTranslations.ts`). */
  [attested: `attested:${string}`]: QuoteAttestation
}

/** What a person signed for: these words, as a translation of these. */
export interface QuoteAttestation {
  words: string
  of: string
  by: string
  /** ISO. */
  on: string
}

/**
 * ONE PASSAGE OF A MATERIAL, MARKED WITH KEYWORDS (ADR 0228).
 *
 * A separate record from `MaterialPassageLink` above, and the reason is the order the
 * work happens in: the writer reads the interviews and marks the recurring phrases
 * BEFORE a draft exists, so a mark cannot require a manuscript range. Making the link's
 * `manuscript` optional instead was weighed and refused — it is read at about eighty-five
 * places across seventeen files, and three of them are guards whose whole job is to prove
 * both halves are there (`materialPassageLinkIntegrity` below, the archive parser's
 * `parsePassageLinks`, and the archive's identity ledger, which keys a link by its
 * manuscript anchor id and its section id). ADR 0228's Decision holds the count.
 *
 * The keywords are the SAME vocabulary `Section.threads` carries, which the Inspector
 * calls Keywords: a passage keyword and a section keyword are one word in one job, read
 * together by `documentKeywords` below. `keywords` is never empty — the last keyword off
 * a passage takes the record with it, because a mark with no keyword says nothing.
 */
export interface MarkedPassage {
  id: string
  material: MaterialRangeAnchor
  keywords: readonly string[]
  createdAt: string // ISO
}

/** Where a document came from, when it came from another one. See `StudioDocument.ancestry`. */
export type DocumentAncestry =
  | {
      kind: 'duplicate'
      sourceDocumentId: string
      sourceTitle: string
      duplicatedAt: string
    }
  | {
      kind: 'short'
      sourceDocumentId: string
      sourceTitle: string
      /** The marked section this short was cut from. */
      sourceSectionId: string
      promotedAt: string
    }
  /**
   * THE LINEAGE STAMP (ADR 0038) — the first document-to-document record that carries a
   * point in the source's HISTORY, not only its identity.
   *
   * It is a ONE-TIME FACT and never a live link: nothing reads it to rewrite this
   * document, and editing the source cannot change a character here. Its whole job is to
   * let the derived document say two true sentences — where its first draft came from,
   * and whether the source has been saved since. See `derivedDocument.ts`.
   */
  | {
      kind: 'derived'
      sourceDocumentId: string
      sourceTitle: string
      /**
       * The source's saved version this was copied from, when the source had one. A
       * source that had never been saved has no version to name, so this is absent and
       * the stamp still records the moment (`derivedAt`) and the words it copied.
       *
       * The id is the durable identity; the two fields beside it are what a person
       * reads, and they are stored rather than looked up because history is capped at
       * 50 saves per document (`versionsStore.ts`) — the version this names can fall
       * out of the store, and the sentence must stay true when it does.
       */
      sourceVersionId?: string
      /** The version's own label at copy time — a milestone name, or its timestamp. */
      sourceVersionLabel?: string
      /** When that version was saved (ISO). The durable half of the comparison. */
      sourceVersionSavedAt?: string
      /** When the copy was made (ISO). */
      derivedAt: string
    }

export interface StudioDocument {
  id: string
  title: string
  /** References a Format.id (resolved via @katib/packs). */
  formatId: string
  status: DocStatus
  /** The words the page was set to Final with (`statusOf`), or a post to a stage that rests on a yes
   *  (`episodes.ts`), by their mark. */
  finalFor?: string
  sections: Section[]
  /**
   * The setup/payoff marks the writer has made (see `StoryPromise`). Optional so
   * documents saved before this field load fine; treat a missing value as `[]`
   * everywhere it is read (`doc.promises ?? []`). Document DATA, not a view setting,
   * so it travels with save, export/import and version restore.
   */
  promises?: StoryPromise[]
  /** The phrases the writer repeats on purpose (ADR 0257 VD-16). Missing means none. */
  motifs?: StoryMotif[]
  /**
   * Promises made in OTHER documents of the same job that a section here pays off (see
   * `KeptPromise`, ADR 0193). Optional and residue-free, the same posture as `promises`
   * above: a document that keeps none carries no key, and dropping the last one DELETES
   * the array.
   */
  keptPromises?: KeptPromise[]
  /** Ordered measured silences associated with Sections. Missing means none. */
  heldBeats?: HeldBeat[]
  /** Writer-authored comments attached to durable manuscript body ranges. */
  comments?: RangeComment[]
  /**
   * Breath/pause marks over the manuscript (ADR 0091, piece 2 of 3) — "take a breath
   * here." A POINT, not a range: unlike `comments` above, each mark is a plain offset
   * into its section's body, not a `RangeAnchor` (see `breathMarks.ts` for why a point
   * cannot be one). Optional and residue-free, the same posture as `comments`; read
   * through `breathMarksForSection`.
   */
  breathMarks?: BreathMark[]
  /** Explicit passage-to-passage source pointers; separate from coarse Section lineage. */
  passageLinks?: MaterialPassageLink[]
  /** Passages of this document's Materials marked with keywords, draft or no draft (ADR 0228). */
  markedPassages?: MarkedPassage[]
  /**
   * @deprecated Superseded by `materials` (a first-class linked sibling, not a
   * generic bin). Kept for lossless loading of older documents; `migrateLegacyNotes`
   * folds any non-empty value into a single Material on open. Do not write to it.
   */
  notes?: string
  /**
   * Research/reference kept alongside the draft. The current lineage record links each
   * Material to Sections, not to exact source spans or written ranges. NOT the manuscript:
   * excluded from the word count, the runtime
   * readout, export, and the back-catalogue search — those read only section
   * title/body. Optional so documents saved before this field load fine; treat a
   * missing value as `[]` everywhere it is read (`doc.materials ?? []`).
   */
  materials?: MaterialItem[]
  /**
   * Which material feeds which section — the Material↔Section links (see `lineage.ts`).
   * They live ON the document because both of their ends do, so a link travels with
   * the writing through save, version restore, `.ktb` export/import and duplication.
   *
   * Optional so documents saved before this field load fine; treat a missing value as
   * `[]` everywhere it is read (`doc.links ?? []`). Only ever written once a link
   * exists — a document nobody has linked anything in carries no residue (the same
   * posture as `Section.reel` and `projectId`).
   */
  links?: Lineage[]
  /**
   * Which project this document is filed under (ADR 0012 — projects group the
   * library one level above documents, never nested). Optional on purpose: a
   * document saved before projects existed simply has no value, and every reader
   * treats that as "the default project" (`projectIdOf` in project.ts). That is the
   * whole migration — nothing is ever rewritten, so it is lossless and reversible.
   *
   * Only ever written for a NON-default project: filing a document back under the
   * default DELETES the key rather than storing the default id, so an unfiled
   * document carries no residue (the same posture as `Section.reel`).
   */
  projectId?: string
  /**
   * PER-SECTION BIRTH RECORDS on a DERIVED document (register row 50, ADR 0149) —
   * keyed by this document's OWN section ids. Written once as each section is copied
   * from the script (`deriveDocumentFromSource`, `promoteShortToDocument`), read by
   * pure comparison (`linkedSectionState`), and updated only by the writer's own
   * reconcile gestures. The source DOCUMENT id is deliberately not repeated here —
   * `ancestry` already names it, and one fact has one home.
   *
   * Optional and residue-free like every optional record: a document with no links
   * carries no key; removing the last link deletes the key (`removeSectionLink`).
   * Nothing in it is a new kind of thing — it is the translations feature's own
   * `reviewedSource` fingerprint plus the correspondence derivation always computed
   * and used to throw away.
   */
  sectionLinks?: Record<string, SectionLink>
  /**
   * Where this document came from, when it came from another one. Two kinds, and they
   * are different acts rather than two names for one:
   *
   *  · `duplicate` — the whole document copied, with reminted identities and a fresh
   *    History line (ADR 0016).
   *  · `short` — one marked short cut out into its own Short document (ADR 0037 §4).
   *    It names the SECTION as well as the document, which is what lets the studio say
   *    "already made" beside a short that has one without storing anything on the script.
   *
   * Optional, and read tolerantly: a document written before either existed has no key.
   */
  ancestry?: DocumentAncestry
  /**
   * The limited fact recorded for writing brought in from an older local archive.
   * It deliberately says nothing about authorship, dates, sources, or provenance:
   * the original file name is all the studio knows.
   */
  importRecord?: {
    kind: 'back-catalogue'
    // CORE-014's canonical word (ADR 0079) — the same 'unknown' `textRange.ts` names,
    // reused rather than a second word for the same "never resolved" fact.
    sourceTrail: Extract<UnresolvedState, 'unknown'>
    originalFilename: string
    // 'docx' joined the pair when the Word round trip closed (ADR 0174).
    sourceFormat: 'txt' | 'markdown' | 'docx'
    importedAt: string
  }
  /**
   * The findings this writer has already judged and set aside (ADR 0177). Document DATA,
   * not a view setting: a judgement is about THESE words in THIS piece, so it travels
   * with the writing through save, `.ktb` export/import, duplication and version restore,
   * and never leaks into another document.
   *
   * Optional and residue-free like every optional record here — a document nobody has
   * ignored anything in carries no key, and taking the last judgement back DELETES the
   * key rather than storing `[]`. Read it through `dismissalsOf` in
   * `findingDismissals.ts`, which is also where the whole reasoning lives.
   */
  dismissedFindings?: FindingDismissal[]
  /**
   * The beats ticked off on the craft drawer's 15-beat sheet (`craft.ts`), in sheet
   * order. A checklist the writer keeps, nothing more: no score is derived from it and
   * nothing is ever rewritten because of it (ADR 0004).
   *
   * Optional, and written the same residue-free way as `Section.reel`: unticking the
   * last beat DELETES the key rather than storing an empty array. Read a missing value
   * as `[]` (`doc.beatSheet ?? []`).
   */
  beatSheet?: string[]
  /**
   * The steps ticked off on the craft drawer's copy scaffolds (`copyScaffolds.ts`,
   * ADR 0192), keyed by the scaffold's id and stored in that sheet's own order. A
   * writer can keep more than one sheet on one piece, so this is a bag rather than a
   * list — the same reason `Packaging.chapterLabels` is one.
   *
   * The same checklist `beatSheet` above is, for a catalogue with more than one sheet
   * in it, and under the same rule: no score is derived from it and nothing is ever
   * rewritten because of it (ADR 0004).
   *
   * Optional and residue-free in both directions: unticking a sheet's last step drops
   * the sheet, and dropping the last sheet DELETES the key. Read a missing value as
   * `{}` (`doc.scaffoldSheets ?? {}`).
   */
  scaffoldSheets?: Record<string, string[]>
  /**
   * THE FOUR RECLAIMED CRAFT INSTRUMENTS (`craftInstruments.ts`, ADR 0187) — four small
   * records of the writer's OWN words, kept beside the piece and read back later: the
   * founding note, the worries parked while drafting, the obvious takes ruled out
   * before it, and the constraints being written under.
   *
   * They sit here for `beatSheet`'s own reason one field up: the writer types into
   * them, so ⌘Z has to undo THAT. Every one is optional and residue-free — removing the
   * last thing DELETES the key — so a document nobody used them on is byte-identical to
   * one written before they existed. Read them through `craftInstruments.ts`'s
   * tolerant readers (`sparkOf`, `worriesOf`, `obviousTakesOf`, `constraintsOf`), never
   * directly, so a damaged value can never be the reason a document will not open.
   *
   * None of the four leaves the studio: they are the writer's working record, not
   * anything the next person needs, so no export, packet or hand-off carries them
   * (ADR 0187's own refusal).
   */
  /**
   * WHERE THIS DOCUMENT SITS IN ITS JOB'S SEQUENCE (ADR 0205) — how many days after the
   * one before it, and why it is there, both in the writer's own hand. The ORDER is not
   * here: it is the project's own document order (`project.ts`), so there is only ever
   * one of it.
   *
   * Optional and residue-free like every optional record above: clearing the last of
   * the two DELETES the key, so a document nobody sequenced is byte-identical to one
   * written before this existed. Read it through `sequenceStepOf` (`sequence.ts`), never
   * directly, so a damaged value can never be the reason a document will not open.
   */
  sequenceStep?: SequenceStep
  /**
   * AN EPISODE'S PLACE IN ITS SHOW (ADR 0238), read through `episodes.ts`, never directly. How
   * far along it is, by its Format's own `stages`; the season it is in, the first where none is
   * said; its number, only where it was typed or kept when it was published; and what it is
   * where it is not a full episode.
   */
  episodeStage?: string
  season?: number
  episodeNumber?: number
  episodeType?: 'trailer' | 'bonus'
  /**
   * A POST'S PLACE IN ITS MONTH (ADR 0258), read through `posts.ts`, never directly: the day and the
   * hour in the project's own time, who makes its picture or films it, whether it is pinned, and the
   * creator whose account it goes out on: the id of their page in the project, and absent where it goes
   * on the project's own. An id whose page is in the Trash stays, so Restore brings it back. Its
   * stage is `episodeStage`, by its Format's own `stages`, as an episode's is.
   */
  day?: string
  hour?: string
  makes?: string
  pinned?: true
  creator?: string
  /** The picture the page itself is seen with, a post's or a film's cover: the id of one of its own
   *  `materials`. One whose material is gone stays, so Undo and Restore bring it back. Read it through
   *  `pictureIn` (`pictures.ts`). */
  picture?: string
  /**
   * The idea an episode was started from: a section's id, in the show's Ideas. The idea is told
   * its episode by this and holds nothing itself, so an episode moved to the Trash leaves the
   * idea unused again. A copy of the episode does not carry it.
   */
  fromIdea?: string
  /**
   * WHO IS ON THE EPISODE (ADR 0238): the documents of its guests, in the order they were chosen.
   * Read it through `guestIdsOf` (`guests.ts`). An id whose page is in the Trash stays, so Restore
   * brings the guest back to the episode.
   */
  guestIds?: string[]
  spark?: Spark
  worries?: Worry[]
  obviousTakes?: string[]
  constraints?: ActiveConstraint[]
  /**
   * THE PILES OF A COUNT AND THE EXAMPLES IN THEM (`count.ts`, ADR 0261). Each example is a record of
   * its own, so its answer is one small value: two people answering two examples both keep theirs.
   * Read them through `pilesOf` and `countedOf`. Absent on every document that counts nothing.
   */
  piles?: Pile[]
  counted?: Counted[]
  /**
   * The words this piece is met by before anyone reads or watches it: title and
   * thumbnail-text candidates, the description, chapter labels, tags and the pinned
   * comment (`packaging.ts`, ADR 0024).
   *
   * It lives on the DOCUMENT, beside the writing it packages, because that is what
   * gives it every guarantee the studio already keeps without inventing a second
   * one: one undo route, explicit Save and History, crash restore, Cuts,
   * Duplicate/Trash/Move and `.ktb` remint all work on a document already.
   *
   * Optional and residue-free, the same posture as every field above: a document
   * nobody has packaged carries no key, and every reader goes through
   * `packagingOf(doc)`, which reads a missing or damaged value as an empty record.
   * Ordinary content exports never include it — a description is not the manuscript.
   */
  packaging?: Packaging
  /**
   * What the edit needs, derived from this script: the shot rows, the on-screen text
   * and quote cards anchored to their lines, the pronunciation list, and the hook and
   * caption for each marked short (`documentDeliverables.ts`, ADR 0025).
   *
   * Document-owned for exactly the reasons `packaging` is, and it is not a second
   * decision — it is the same one applied again. Every one of these hangs off the
   * script's own sections and ranges, so putting it anywhere else would mean a
   * separate persistence model and a separate undo route for records that cannot
   * outlive the writing they point into.
   *
   * Optional and residue-free: a document nobody has opened Deliverables on carries
   * no key, and every reader goes through `deliverablesOf(doc)`, which reads a missing
   * or damaged value as an empty record. Ordinary content exports never include it.
   */
  deliverables?: Deliverables
  /**
   * The runtime this script is aiming at, and the pace it is counted at (`targets.ts`).
   * Two numbers, one of them optional — it is the smallest record in the document.
   *
   * Document-owned for the same reason `packaging` and `deliverables` are, and it is
   * not a third decision: the writer types the goal into a field, so ⌘Z in that field
   * has to undo THAT and not an unrelated manuscript edit. Being on the document buys
   * the one undo route, the dirty mark, crash backup, explicit Save, History,
   * Duplicate/Trash/Move and `.ktb` with no second persistence model.
   *
   * Optional and residue-free: a script with no goal carries no key, every reader goes
   * through `runtimeTargetOf`, and clearing a goal DELETES the field rather than
   * storing a zero — "no target" is an absent record, never a goal of nothing. It
   * never gates writing and never appears in a content export.
   */
  target?: RuntimeTarget
  /**
   * The few plain lines this piece is decided by — the one idea, who it is for, what
   * they should do, the angle (`brief.ts`). Which fields exist is pack DATA; the record
   * is a bag of text keyed by field id.
   *
   * Document-owned for the third time and for the same reason as `packaging`,
   * `deliverables` and `target`: the writer types into these fields, so ⌘Z in one has
   * to undo THAT. Optional, residue-free, read through `briefOf`, never required, never
   * a gate, and never part of a content export.
   */
  brief?: Brief
  /**
   * The script's words in other languages, aligned by section (`translations.ts`,
   * de-personalization #6, superseding ADR 0036 §3's transcripts). N languages, the
   * writer's own, typed or pasted — never generated, never machine-translated.
   *
   * Document-owned for the same one reason as `packaging`, `deliverables`, `target` and
   * `brief`: the writer types into these, so ⌘Z in one has to undo THAT. Optional,
   * residue-free, read through `translationsOf`, never counted, never timed, never
   * merged back into the manuscript, and never part of an ordinary content export.
   */
  translations?: Translation[]
  /**
   * A short note the writer leaves the TRANSLATOR, keyed by section id (`translatorNotes.ts`,
   * LEX-036, ADR 0071). Guidance about the SOURCE — how a name is said, a joke that
   * will not survive translation — so it belongs to the section's own English, not to
   * any one language, and shows beside the pair for every language the Translations
   * grid switches to. Whole-section grain (owner decision), residue-free, read through
   * `translatorNotesOf`; core never reads the text it stores.
   */
  translatorNotes?: TranslatorNotes
  createdAt: string // ISO
  updatedAt: string // ISO
}

/** Collision-resistant id. `crypto.randomUUID` exists in browsers and Node ≥ 16. */
function newId(): string {
  return crypto.randomUUID()
}

/**
 * Real content a new document may be born holding (N6, ADR 0034).
 *
 * Added for the tutorial project — Scrivener's pattern, where the way a writer learns
 * the app is by opening a real project that is already filled in and poking at it. The
 * only honest way to build that is for the seeded project to be an ORDINARY project: no
 * special mode, no read-only flag, nothing anywhere that knows it is a tutorial. It is
 * made of exactly the same records as one the writer makes, which is what lets them
 * change it, break it and throw it away.
 *
 * Every field is optional and every field is DATA supplied by a pack, so core still
 * knows nothing about what any particular tutorial says.
 */
export interface DocumentSeedContent {
  /** Sections in order. Given, these REPLACE the Format's empty structure template. */
  sections?: readonly {
    title: string
    body: string
    /** One of the Format's own role ids, or absent. */
    role?: string
    /** Marked to become a Short, so a seeded project's Shorts list is not empty. */
    reel?: boolean
  }[]
  materials?: readonly {
    title: string
    /** Where each came from, as plain lines — `createDocument` mints each row's id. */
    sources?: readonly string[]
    body: string
  }[]
  /** Brief field values, keyed by the brief profile's own field ids. */
  brief?: Readonly<Record<string, string>>
}

export interface CreateDocumentOptions {
  /** ISO timestamp; defaults to now. Passed in so the function stays deterministic for tests. */
  now?: string
  title?: string
  id?: string
  /** What this document starts out holding. Absent means the usual empty structure. */
  content?: DocumentSeedContent
  /**
   * The project's language (ADR 0243 §2): the document starts from the Format's own
   * structure in it (`seedStructure`), where the pack declares one. Absent or null,
   * Automatic or both, or a language with no structure of its own: the pack's own.
   */
  language?: string | null
}

/**
 * Mint a blank document from a Format — one empty Section per structure-template
 * slot (ADR 0007: any format is a first-class starting point, no "source" piece
 * required). Every id is stable from birth (ADR 0011).
 */
export function createDocument(format: Format, opts: CreateDocumentOptions = {}): StudioDocument {
  const now = opts.now ?? new Date().toISOString()
  // A slot marked `seed: false` is a role this Format KNOWS but does not start you
  // with — a sponsor read is one. Every slot written before that field is seeded, so
  // nothing about an existing Format changes here.
  const seeded = opts.content?.sections
  // Seeded sections REPLACE the template rather than joining it: a project that teaches
  // by being read must not open on four empty beats followed by the lesson.
  const sections: Section[] = seeded
    ? seeded.map((section) => ({
        id: newId(),
        ...(section.role === undefined ? {} : { role: section.role }),
        title: section.title,
        body: section.body,
        ...(section.reel === true ? { reel: true as const } : {}),
      }))
    : seedStructure(format, opts.language).map((part) => ({
        id: newId(),
        ...(part.role === undefined ? {} : { role: part.role }),
        title: part.title,
        body: '',
      }))
  const materials: MaterialItem[] = (opts.content?.materials ?? []).map((material) => ({
    id: newId(),
    title: material.title,
    sources: (material.sources ?? []).map((text) => ({ id: newId(), text })),
    body: material.body,
  }))
  const brief = opts.content?.brief
  return {
    id: opts.id ?? newId(),
    title: opts.title ?? (format.ownPage || format.drawnBy ? '' : `Untitled ${format.label}`),
    formatId: format.id,
    status: 'draft',
    sections,
    notes: '',
    materials,
    // Absent rather than empty when nothing was seeded, so a plain new document has
    // exactly the shape it has always had — the residue-free rule every optional
    // document record here follows.
    ...(brief && Object.keys(brief).length > 0 ? { brief: { fields: { ...brief } } } : {}),
    createdAt: now,
    updatedAt: now,
  }
}

/**
 * Give a fresh document title a numeral suffix when it would collide with a sibling's —
 * "Short 2" for the second same-type document created before either is renamed (G14,
 * build-wave grounding 2026-08-27, corpus `startup-and-project-models.md`).
 *
 * No tool the corpus surveyed silently allows two identically-titled sibling items with
 * no disambiguator; Scrivener numbers a duplicate title exactly this way. Only the
 * COLLIDING candidate is touched — the document that already holds that title keeps it
 * untouched, and a title that does not collide is returned exactly as given, so this is
 * a no-op for the overwhelming common case (a project's one Script, or any document
 * whose name the writer has already made distinct).
 *
 * PURE: reads the candidate and the sibling titles already in the project, decides, and
 * returns a string — it writes nothing and mints no id.
 */
export function disambiguateDocumentTitle(
  candidate: string,
  formatLabel: string,
  siblingTitles: readonly string[],
): string {
  if (!siblingTitles.includes(candidate)) return candidate
  let n = 2
  while (siblingTitles.includes(`${formatLabel} ${n}`)) n += 1
  return `${formatLabel} ${n}`
}

export interface DuplicateDocumentOptions {
  /** ISO timestamp for the copy's createdAt/updatedAt. Injected so the function stays deterministic for tests. */
  now: string
  /** The copy's fresh top-level id. Injected (mirrors how `createDocument` injects `now`). */
  id: string
  /** Mints a fresh id for each copied section — every id is new (ADR 0011: a copy never shares ids with its source). */
  sectionId: () => string
  /**
   * Mints a fresh id for each copied Material↔Section link. Optional only so existing
   * callers keep working: left out, ids come from the same generator the rest of this
   * file uses. Pass one to keep a test deterministic.
   */
  linkId?: (oldId: string) => string
  /** Mints fresh ids for copied Materials and Promises. */
  ownedId?: () => string
  /** Remints a Held Beat id. Receives the old id so side records can share the map. */
  heldBeatId?: (oldId: string) => string
  /** Remints comment and range-anchor identities. */
  commentId?: (oldId: string) => string
  rangeAnchorId?: (oldId: string) => string
  passageLinkId?: (oldId: string) => string
  passageMaterialAnchorId?: (oldId: string) => string
  passageManuscriptAnchorId?: (oldId: string) => string
  /** Remints a marked passage and its anchor (ADR 0228), the same shape as the link's pair. */
  markedPassageId?: (oldId: string) => string
  markedPassageAnchorId?: (oldId: string) => string
  /** Remints a breath mark's id (ADR 0091 piece 2). Receives the old id, like `heldBeatId`. */
  breathMarkId?: (oldId: string) => string
}

/**
 * Make a copy of a document — the familiar Finder / Word / Google Drive "Duplicate".
 * Returns a NEW document with brand-new ids (top-level AND every section, since ids
 * are stable from birth and must be unique — ADR 0011), its title suffixed "(copy)",
 * and everything else (formatId, status, notes, materials, promises, section
 * title/body/role) carried over — nothing is lost.
 *
 * Every promise's setup/payoff pointer AND every Material↔Section link is re-pointed through
 * the SAME old-id → new-id map the sections were copied with, so a copy's promises and
 * links point at the copy's own sections instead of at the original's (which would leave
 * every one of them reading as "the section is gone").
 *
 * PURE: deep-copies `sections`, `materials` and `promises` (new arrays + new objects)
 * and never mutates the input, so the source document is untouched.
 */
export function duplicateDocument(doc: StudioDocument, opts: DuplicateDocumentOptions): StudioDocument {
  const mintOwnedId = opts.ownedId ?? newId
  const idMap = new Map<string, string>()
  const sections: Section[] = doc.sections.map((s) => {
    const id = opts.sectionId()
    idMap.set(s.id, id)
    return { ...s, id }
  })
  const materialIdMap = new Map<string, string>()
  const materials: MaterialItem[] = (doc.materials ?? []).map((m) => {
    const id = mintOwnedId()
    materialIdMap.set(m.id, id)
    return { ...m, id }
  })
  for (const section of sections) if (section.picture !== undefined) section.picture = materialIdMap.get(section.picture) ?? section.picture
  const promises: StoryPromise[] = (doc.promises ?? []).map((p) => {
    const next: StoryPromise = {
      ...p,
      id: mintOwnedId(),
      setupSectionId: idMap.get(p.setupSectionId) ?? p.setupSectionId,
    }
    if (p.payoffSectionId !== undefined) {
      next.payoffSectionId = idMap.get(p.payoffSectionId) ?? p.payoffSectionId
    }
    return next
  })
  // The foreign promises this document keeps travel with the copy, re-pointed at the
  // copy's own sections and with fresh ids, exactly as `promises` above: the copy is a
  // real document of the job, and a payoff it keeps is a payoff it keeps.
  const keptPromises: KeptPromise[] = (doc.keptPromises ?? []).map((row) => ({
    ...row,
    id: mintOwnedId(),
    payoffSectionId: idMap.get(row.payoffSectionId) ?? row.payoffSectionId,
  }))
  const heldBeats: HeldBeat[] = (doc.heldBeats ?? []).map((beat) => ({
    ...beat,
    id: opts.heldBeatId?.(beat.id) ?? mintOwnedId(),
    sectionId: idMap.get(beat.sectionId) ?? beat.sectionId,
  }))
  const comments: RangeComment[] = (doc.comments ?? []).map((comment) => ({
    ...answerMovedTo(structuredClone(comment), (id) => (comment.material ? materialIdMap : idMap).get(id) ?? id),
    id: opts.commentId?.(comment.id) ?? mintOwnedId(),
    anchor: {
      ...comment.anchor,
      id: opts.rangeAnchorId?.(comment.anchor.id) ?? mintOwnedId(),
      sectionId: idMap.get(comment.anchor.sectionId) ?? comment.anchor.sectionId,
    },
  }))
  const breathMarks: BreathMark[] = (doc.breathMarks ?? []).map((mark) => ({
    ...mark,
    id: opts.breathMarkId?.(mark.id) ?? mintOwnedId(),
    sectionId: idMap.get(mark.sectionId) ?? mark.sectionId,
  }))
  const passageLinks: MaterialPassageLink[] = (doc.passageLinks ?? []).map((link) => ({
    ...structuredClone(link),
    id: opts.passageLinkId?.(link.id) ?? mintOwnedId(),
    material: {
      ...link.material,
      id: opts.passageMaterialAnchorId?.(link.material.id) ?? mintOwnedId(),
      materialId: materialIdMap.get(link.material.materialId) ?? link.material.materialId,
    },
    manuscript: {
      ...link.manuscript,
      id: opts.passageManuscriptAnchorId?.(link.manuscript.id) ?? mintOwnedId(),
      sectionId: idMap.get(link.manuscript.sectionId) ?? link.manuscript.sectionId,
    },
  }))
  // The marks travel with the copy the links do, and for the same reason: the copy holds
  // its own Materials, so the reading a writer did of them is the copy's reading too
  // (ADR 0228). Fresh ids on both the record and its anchor — two documents must never
  // hold one mark's identity.
  const markedPassages: MarkedPassage[] = (doc.markedPassages ?? []).map((passage) => ({
    ...structuredClone(passage),
    id: opts.markedPassageId?.(passage.id) ?? mintOwnedId(),
    material: {
      ...passage.material,
      id: opts.markedPassageAnchorId?.(passage.material.id) ?? mintOwnedId(),
      materialId: materialIdMap.get(passage.material.materialId) ?? passage.material.materialId,
    },
  }))
  // The Material↔Section links move the same way the promises above do: each one keeps the
  // material it points at (materials are copied with their own ids) and is re-pointed at
  // the COPY's section through the same map. Fresh link ids, because a copy shares no id
  // with its source; each old link is visited once, so a plain generator is enough.
  const mintLinkId = opts.linkId ?? newId
  const links = remapLineage(
    doc.links ?? [],
    (id) => idMap.get(id) ?? id,
    (oldId) => mintLinkId(oldId),
  ).map((link) => ({ ...link, materialId: materialIdMap.get(link.materialId) ?? link.materialId }))
  const title = doc.title ? `${doc.title} (copy)` : 'Untitled (copy)'
  const copy: StudioDocument = {
    id: opts.id,
    title,
    formatId: doc.formatId,
    status: doc.status,
    sections,
    notes: doc.notes,
    materials,
    promises,
    ancestry: {
      kind: 'duplicate',
      sourceDocumentId: doc.id,
      sourceTitle: doc.title,
      duplicatedAt: opts.now,
    },
    createdAt: opts.now,
    updatedAt: opts.now,
  }
  if (doc.projectId !== undefined) copy.projectId = doc.projectId
  if (doc.finalFor !== undefined) copy.finalFor = doc.finalFor
  // The copy of an episode is a new one: in its season, and at no stage and with no number yet.
  if (doc.season !== undefined) copy.season = doc.season
  if (doc.picture !== undefined) copy.picture = materialIdMap.get(doc.picture) ?? doc.picture
  if (doc.episodeType !== undefined) copy.episodeType = doc.episodeType
  if (doc.guestIds !== undefined) copy.guestIds = [...doc.guestIds]
  if (doc.importRecord !== undefined) copy.importRecord = structuredClone(doc.importRecord)
  if (doc.beatSheet !== undefined) copy.beatSheet = [...doc.beatSheet]
  if (doc.scaffoldSheets !== undefined) copy.scaffoldSheets = structuredClone(doc.scaffoldSheets)
  // The four craft instruments travel with the copy (ADR 0187): a duplicate of a piece
  // was started by the same spark, under the same constraints, against the same obvious
  // takes, and carries the worries the writer had not settled yet. The worries own ids,
  // so they are reminted — two documents must never hold one worry's identity.
  if (doc.spark !== undefined) copy.spark = { ...doc.spark }
  if (doc.worries !== undefined) {
    // Worries own ids, so they are reminted through the same injected minter materials
    // and takes use — two documents must never hold one worry's identity.
    copy.worries = doc.worries.map((worry) => ({ ...worry, id: mintOwnedId() }))
  }
  if (doc.obviousTakes !== undefined) copy.obviousTakes = [...doc.obviousTakes]
  if (doc.constraints !== undefined) copy.constraints = structuredClone(doc.constraints)
  // A count's piles and examples travel whole, answers and all, pointing at the copy's own.
  if (doc.piles !== undefined || doc.counted !== undefined) {
    const ids = new Map<string, string>()
    const fresh = (old: string) => ids.get(old) ?? ids.set(old, mintOwnedId()).get(old)!
    copy.piles = (doc.piles ?? []).map((pile) => ({ ...pile, id: fresh(pile.id), ...(pile.follows === undefined ? {} : { follows: fresh(pile.follows) }) }))
    copy.counted = (doc.counted ?? []).map((one) => ({ ...one, id: fresh(one.id), pile: fresh(one.pile), ...(one.sameAs && { sameAs: fresh(one.sameAs) }), ...(one.apart && { apart: one.apart.map(fresh) }) }))
  }
  // The goal travels with the copy: a duplicate of an eight-minute script is still
  // aiming at eight minutes. It owns no ids, so there is nothing to remint.
  if (doc.target !== undefined) copy.target = { ...doc.target }
  // The brief travels with the copy: a duplicate of a script is still about the same
  // idea, for the same people. It owns no ids either.
  if (doc.brief !== undefined) copy.brief = { fields: { ...briefOf(doc).fields } }
  if (keptPromises.length > 0) copy.keptPromises = keptPromises
  if (doc.motifs?.length) copy.motifs = doc.motifs.map((motif) => ({ ...motif, id: mintOwnedId() }))
  if (heldBeats.length > 0) copy.heldBeats = heldBeats
  if (comments.length > 0) copy.comments = comments
  if (breathMarks.length > 0) copy.breathMarks = breathMarks
  if (passageLinks.length > 0) copy.passageLinks = passageLinks
  if (markedPassages.length > 0) copy.markedPassages = markedPassages
  // Nothing linked, no key — a copy of an unlinked document is byte-identical to one
  // made before links existed (the same no-residue rule the field itself carries).
  if (links.length > 0) copy.links = links
  // Packaging travels with the writing it packages. Its option ids are reminted like
  // every other owned id (a copy shares none with its source), the PRIMARY marks are
  // re-pointed at the copy's own options, and the chapter labels move through the SAME
  // section map the promises and links use — otherwise every label would read as
  // belonging to a section that is not in this document.
  if (doc.packaging !== undefined) {
    copy.packaging = remapPackaging(
      packagingOf(doc),
      () => mintOwnedId(),
      (id) => idMap.get(id) ?? id,
    )
  }
  // The deliverables record travels for the same reason and through the same two maps:
  // its screen-note and anchor and term ids are reminted, and every section-keyed row —
  // the shot rows, the short plans, each screen note's anchor — is re-pointed at the
  // copy's own sections.
  if (doc.deliverables !== undefined) {
    copy.deliverables = remapDeliverables(
      deliverablesOf(doc),
      () => mintOwnedId(),
      (id) => idMap.get(id) ?? id,
    )
  }
  // The per-section birth records (ADR 0149) ride the SAME section map: each key moves to
  // the copy's own section, so a copy's links point at the copy's own sections. The source
  // pointer inside each record names the SCRIPT's section, and the duplicate descends from
  // the same script, so it carries unchanged. Residue-free: no links, no key.
  if (doc.sectionLinks !== undefined) {
    const remapped: Record<string, SectionLink> = {}
    for (const [sectionId, link] of Object.entries(doc.sectionLinks)) {
      remapped[idMap.get(sectionId) ?? sectionId] = { ...link }
    }
    if (Object.keys(remapped).length > 0) copy.sectionLinks = remapped
  }
  return copy
}

/**
 * Move section `fromId` to sit at `toId`'s position. Returns the SAME doc reference
 * (no-op) if either id is missing or they are equal — so a caller can skip a write.
 * Pure: does not touch `updatedAt` (the state layer stamps that on apply).
 */
export function reorderSections(doc: StudioDocument, fromId: string, toId: string): StudioDocument {
  if (fromId === toId) return doc
  const from = doc.sections.findIndex((s) => s.id === fromId)
  const to = doc.sections.findIndex((s) => s.id === toId)
  if (from === -1 || to === -1) return doc
  const sections = [...doc.sections]
  const [moved] = sections.splice(from, 1)
  if (!moved) return doc
  sections.splice(to, 0, moved)
  return { ...doc, sections }
}

export interface RangeCommentStamp {
  commentId: string
  anchorId: string
  now: string
  /** The signed-in person, in a shared project (`RangeComment.author`). */
  author?: CommentAuthor
  /** The members the text mentions (`RangeComment.mentions`, S-9); none is left out. */
  mentions?: readonly CommentAuthor[]
  /** Whom it is asked of, by when and what it holds up (ADR 0259 point 7). */
  asked?: Pick<RangeComment, 'for' | 'by' | 'holds'>
}

export interface RangeCommentIntegrityIssue {
  index: number
  reason: 'duplicate-comment-id' | 'duplicate-anchor-id' | 'owner' | 'range' | 'quote' | 'context' | 'body' | 'state' | 'timestamp' | 'reply'
}

/** Only the people named, each once, as `{ id, name }`; `undefined` for none. */
function mentionList(mentions: readonly CommentAuthor[] | undefined): CommentAuthor[] | undefined {
  if (!mentions || mentions.length === 0) return undefined
  const seen = new Set<string>()
  const out: CommentAuthor[] = []
  for (const person of mentions) {
    if (seen.has(person.id)) continue
    seen.add(person.id)
    out.push({ id: person.id, name: person.name })
  }
  return out
}

/** Create one body-range comment. Invalid, collapsed, and non-grapheme ranges are rejected. */
export function addRangeComment(
  doc: StudioDocument,
  sectionId: string,
  start: number,
  end: number,
  body: string,
  stamp: RangeCommentStamp,
): StudioDocument {
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  const captured = section ? captureDurableTextRange(section.body, start, end, stamp.anchorId) : null
  if (
    !section || !captured || body.trim().length === 0 || !isValidIsoTimestamp(stamp.now) ||
    !stamp.commentId.trim() || !stamp.anchorId.trim() ||
    (doc.comments ?? []).some((comment) => comment.id === stamp.commentId || comment.anchor.id === stamp.anchorId)
  ) return doc
  const comment: RangeComment = {
    id: stamp.commentId,
    anchor: {
      ...captured,
      sectionId,
    },
    body: body.trim(),
    state: 'open',
    createdAt: stamp.now,
    updatedAt: stamp.now,
    ...(stamp.author ? { author: { id: stamp.author.id, name: stamp.author.name } } : {}),
    ...stamp.asked,
  }
  const mentions = mentionList(stamp.mentions)
  if (mentions) comment.mentions = mentions
  return { ...doc, comments: [...(doc.comments ?? []), comment] }
}

export interface CommentReplyStamp {
  replyId: string
  now: string
  /** The signed-in person, in a shared project (`CommentReply.author`). */
  author?: CommentAuthor
  /** The members the reply mentions (`CommentReply.mentions`). */
  mentions?: readonly CommentAuthor[]
}

/** Only the one comment changed by `change`; the same document when nothing changed. */
function changeComment(doc: StudioDocument, commentId: string, change: (comment: RangeComment) => RangeComment): StudioDocument {
  let changed = false
  const comments = (doc.comments ?? []).map((comment) => {
    if (comment.id !== commentId) return comment
    const next = change(comment)
    if (next !== comment) changed = true
    return next
  })
  return changed ? { ...doc, comments } : doc
}

/**
 * Add a reply under a comment (S-9). Refused for a blank text, a bad time, a reply id the
 * comment already has, a comment that does not exist, and a resolved comment: resolving
 * closes it to replies, as in Google Docs, until it is reopened. The comment's own fields,
 * its time among them, are left as they are: a reply is the replier's, not the comment's.
 */
export function addCommentReply(doc: StudioDocument, commentId: string, body: string, stamp: CommentReplyStamp): StudioDocument {
  if (!body.trim() || !isValidIsoTimestamp(stamp.now) || !stamp.replyId.trim()) return doc
  return changeComment(doc, commentId, (comment) => {
    if (comment.state !== 'open' || (comment.replies ?? []).some((reply) => reply.id === stamp.replyId)) return comment
    const reply: CommentReply = {
      id: stamp.replyId,
      body: body.trim(),
      createdAt: stamp.now,
      updatedAt: stamp.now,
      ...(stamp.author ? { author: { id: stamp.author.id, name: stamp.author.name } } : {}),
    }
    const mentions = mentionList(stamp.mentions)
    if (mentions) reply.mentions = mentions
    return { ...comment, replies: [...(comment.replies ?? []), reply] }
  })
}

/** Change one reply's text. A blank text or an unchanged one changes nothing. */
/**
 * Every comment and reply with no author is given this one, the sharer's, once, when their own
 * project is first shared (`moveProjectToServer.ts`): in a shared project each comment says who
 * wrote it, and what was written signed out was the writer's. The same document when nothing
 * lacked an author.
 */
export function fillCommentAuthors(doc: StudioDocument, author: CommentAuthor): StudioDocument {
  const named = { id: author.id, name: author.name }
  let changed = false
  const comments = (doc.comments ?? []).map((comment) => {
    let repliesChanged = false
    const replies = comment.replies?.map((reply) => {
      if (reply.author) return reply
      repliesChanged = true
      return { ...reply, author: named }
    })
    if (comment.author && !repliesChanged) return comment
    changed = true
    return { ...comment, ...(comment.author ? {} : { author: named }), ...(replies ? { replies } : {}) }
  })
  return changed ? { ...doc, comments } : doc
}

export function updateCommentReply(doc: StudioDocument, commentId: string, replyId: string, body: string, now: string): StudioDocument {
  if (!body.trim() || !isValidIsoTimestamp(now)) return doc
  return changeComment(doc, commentId, (comment) => {
    let changed = false
    const replies = (comment.replies ?? []).map((reply) => {
      if (reply.id !== replyId || reply.body === body.trim()) return reply
      changed = true
      return { ...reply, body: body.trim(), updatedAt: now }
    })
    return changed ? { ...comment, replies } : comment
  })
}

/** Remove one reply; the comment and every other reply stay. */
export function removeCommentReply(doc: StudioDocument, commentId: string, replyId: string): StudioDocument {
  return changeComment(doc, commentId, (comment) => {
    if (!(comment.replies ?? []).some((reply) => reply.id === replyId)) return comment
    const replies = (comment.replies ?? []).filter((reply) => reply.id !== replyId)
    if (replies.length > 0) return { ...comment, replies }
    const copy = { ...comment }
    delete copy.replies
    return copy
  })
}

/** Whether a comment's replies are whole: each with its own id, a text and two good times. */
function repliesAreWhole(replies: unknown): boolean {
  if (replies === undefined) return true
  if (!Array.isArray(replies)) return false
  const ids = new Set<string>()
  for (const reply of replies as CommentReply[]) {
    if (typeof reply?.id !== 'string' || !reply.id.trim() || ids.has(reply.id)) return false
    ids.add(reply.id)
    if (typeof reply.body !== 'string' || !reply.body.trim()) return false
    if (!isValidIsoTimestamp(reply.createdAt) || !isValidIsoTimestamp(reply.updatedAt)) return false
  }
  return true
}

export function updateRangeComment(doc: StudioDocument, id: string, body: string, now: string): StudioDocument {
  if (!body.trim() || !isValidIsoTimestamp(now)) return doc
  let changed = false
  const comments = (doc.comments ?? []).map((comment) => {
    if (comment.id !== id || comment.body === body.trim()) return comment
    changed = true
    return { ...comment, body: body.trim(), updatedAt: now }
  })
  return changed ? { ...doc, comments } : doc
}

function setRangeCommentState(doc: StudioDocument, id: string, state: RangeComment['state'], now: string): StudioDocument {
  if (!isValidIsoTimestamp(now)) return doc
  let changed = false
  const comments = (doc.comments ?? []).map((comment) => {
    if (comment.id !== id || comment.state === state) return comment
    changed = true
    return { ...comment, state, updatedAt: now }
  })
  return changed ? { ...doc, comments } : doc
}

export const resolveRangeComment = (doc: StudioDocument, id: string, now: string): StudioDocument =>
  setRangeCommentState(doc, id, 'resolved', now)

export const reopenRangeComment = (doc: StudioDocument, id: string, now: string): StudioDocument =>
  setRangeCommentState(doc, id, 'open', now)

export function removeRangeComment(doc: StudioDocument, id: string): StudioDocument {
  if (!(doc.comments ?? []).some((comment) => comment.id === id)) return doc
  const comments = (doc.comments ?? []).filter((comment) => comment.id !== id)
  if (comments.length === 0) {
    const copy = { ...doc }
    delete copy.comments
    return copy
  }
  return { ...doc, comments }
}

/** A yes stands on the words it holds, not on a place in the page: it is never re-anchored, and a
 *  section removed or cut does not take it along. */
export const isYes = (comment: RangeComment): boolean => comment.verdict?.said === 'approved'

export const rangeCommentsForSection = (doc: StudioDocument, sectionId: string): RangeComment[] =>
  (doc.comments ?? []).filter((comment) => comment.anchor.sectionId === sectionId && !isYes(comment))

export const openRangeComments = (doc: StudioDocument): RangeComment[] =>
  (doc.comments ?? []).filter((comment) => comment.state === 'open')

/** Re-anchor every comment in one Section; ambiguous/missing matches detach and retain their quote.
 *  With `previousBody` (the `updateSection` funnel), text typed at an anchor's edge stays outside
 *  it (ADR 0245 §2) and an edit inside remaps it (ADR 0139 addendum). */
export function reanchorCommentsForSection(doc: StudioDocument, sectionId: string, nextBody: string, previousBody?: string): StudioDocument {
  let changed = false
  const comments = (doc.comments ?? []).map((comment) => {
    if (comment.anchor.sectionId !== sectionId || isYes(comment)) return comment
    const anchor = { ...reanchorDurableTextRangeAfterEdit(comment.anchor, previousBody, nextBody), sectionId }
    if (JSON.stringify(anchor) === JSON.stringify(comment.anchor)) return comment
    changed = true
    return { ...comment, anchor }
  })
  return changed ? { ...doc, comments } : doc
}

/** An answer on a copy of its page: the parts and the picture it covers, by the copy's ids. */
export function answerMovedTo(comment: RangeComment, idOf: (id: string) => string): RangeComment {
  const { verdict, material } = comment
  return {
    ...comment,
    ...(verdict && { verdict: { ...verdict, covers: verdict.covers.map((one) => ({ ...one, id: idOf(one.id) })), ...(verdict.pictures && { pictures: verdict.pictures.map((one) => ({ ...one, on: one.on && idOf(one.on) })) }) } }),
    ...(material && { material: { materialId: idOf(material.materialId) } }),
  }
}

/** An earlier version put back, with the answers as they are now: one given since stays, and one
 *  taken back stays taken back. */
export function withAnswersOf(now: StudioDocument, earlier: StudioDocument): StudioDocument {
  const answers = now.comments?.filter(({ verdict }) => verdict) ?? []
  const [home] = earlier.sections
  if (!home || (answers.length === 0 && !earlier.comments?.some(({ verdict }) => verdict))) return earlier
  const kept = answers.map((comment) =>
    earlier.sections.some(({ id }) => id === comment.anchor.sectionId) ? comment : { ...comment, anchor: { ...comment.anchor, sectionId: home.id, state: 'detached' as const } },
  )
  return { ...earlier, comments: [...(earlier.comments ?? []).filter(({ verdict }) => !verdict), ...kept] }
}

const read = (part: Pick<Covered, 'title' | 'body'>): string => `${part.title.trim()}\n${part.body.trim()}`
/** Whether two readings of one part say the same. Its marks and the space round it do not count. */
export const sameWords = (a: Pick<Covered, 'title' | 'body'>, b: Pick<Covered, 'title' | 'body'>): boolean => read(a) === read(b)
/** The parts of a page there is something to answer in. */
export const writtenSections = (doc: StudioDocument): Section[] => doc.sections.filter((section) => section.body.trim() !== '')

/** Where one person's answer stands on one part, by the words it was given for. */
export interface Standing {
  comment: RangeComment
  was: Covered
  /** `lapsed`: a yes to other words than these. */
  is: 'approved' | 'change' | 'lapsed'
}

/** Whose answer it is: a name typed on a sent page is one person, whichever page it was. */
export const answererOf = ({ author, fromSentPage }: RangeComment): string => (fromSentPage ? `page ${author?.name}` : (author?.id ?? ''))

/** The file of the picture a part is seen with, or the page itself with `''` (`pictures.ts`). */
export const pictureKeyOf = (doc: StudioDocument, on: string): string | undefined => {
  const id = on === '' ? doc.picture : doc.sections.find((section) => section.id === on)?.picture
  return id === undefined ? id : doc.materials?.find((material) => material.id === id)?.file?.key
}

/**
 * Each person's answer to one part, by person (ADR 0259 point 3). The last answer to these very
 * words, seen with this very picture, decides, so words put back have their yes again; failing one, a yes to other words lapsed.
 */
export function answersTo(doc: StudioDocument, part: Covered): Map<string, Standing> {
  const people = new Map<string, Standing>()
  const seen = pictureKeyOf(doc, part.id)
  for (const comment of [...(doc.comments ?? [])].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    const was = comment.verdict?.covers.find((one) => one.id === part.id)
    if (!comment.verdict || !was) continue
    const who = answererOf(comment)
    if (sameWords(was, part) && comment.verdict.pictures?.find(({ on }) => on === part.id)?.key === seen) people.set(who, { comment, was, is: comment.verdict.said })
    else if (isYes(comment) && (people.get(who)?.is ?? 'lapsed') === 'lapsed') people.set(who, { comment, was, is: 'lapsed' })
  }
  return people
}

/** Whether one part of a page is approved: somebody's yes stands on it and nobody's lapsed there or
 *  asked for a change. `null` for one with nothing in it, which nobody could approve. */
export interface PartApproval {
  role?: string
  /** Of a part that is gone, by which its kind is known (`approvedOf`, `numberedRows.ts`). */
  title?: string
  yes: boolean | null
}

/** Each part of a page and whether it is approved, for a list to count in its own way (`approvedOf`,
 *  `numberedRows.ts`); undefined on a page nobody approved. */
export function partsApproved(doc: StudioDocument): PartApproval[] | undefined {
  const yeses = doc.comments?.filter((comment) => isYes(comment) && !comment.material) ?? []
  if (yeses.length === 0) return undefined
  // A part approved with the page and gone since: the page is not the one they approved.
  const last = new Map(yeses.filter(({ verdict }) => verdict?.whole).map((comment) => [answererOf(comment), comment]))
  const missed = new Map([...last.values()].flatMap(({ verdict }) => verdict!.covers.map((part) => [part.id, part])))
  const parts = doc.sections.map((part): PartApproval => {
    const answers = [...answersTo(doc, part).values()]
    const had = missed.delete(part.id)
    return { role: part.role, yes: part.body.trim() ? answers.length > 0 && answers.every(({ is }) => is === 'approved') : had ? false : null }
  })
  return [...parts, ...[...missed.values()].map(({ title }) => ({ title, yes: false }))]
}

/** Whether a page may have something for Catch up in a project of the writer's own (`catchUp.ts`): a
 *  question still open, or a change somebody asked for. */
export const asksSomething = (doc: StudioDocument): boolean => doc.comments?.some((comment) => comment.state === 'open' && (comment.for || comment.by || comment.verdict?.said === 'change')) === true

/** A short mark of a page's words, the same for the same words in any order. */
export function pageMark(doc: StudioDocument): string {
  let a = 7
  let b = 11
  for (const char of writtenSections(doc).map(read).sort().join('\n\n')) {
    a = Math.imul(a ^ char.codePointAt(0)!, 0x9e3779b1)
    b = Math.imul(b ^ (a >>> 15), 0x85ebca77) + a
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36)
}

/** The status as it stands: a page set to Final whose words have changed since is Revised, and
 *  Final again once they are back. One set to Final before this was kept stays Final. */
export const statusOf = (doc: StudioDocument): DocStatus =>
  doc.status === 'final' && doc.finalFor !== undefined && doc.finalFor !== pageMark(doc) ? 'revised' : doc.status

/** The page with this status chosen for it. */
export function withStatus(doc: StudioDocument, status: DocStatus): StudioDocument {
  if (status === statusOf(doc) && (status !== 'final' || doc.finalFor !== undefined)) return doc
  const { finalFor: _, ...rest } = doc
  return status === 'final' ? { ...rest, status, finalFor: pageMark(doc) } : { ...rest, status }
}

export function rangeCommentIntegrity(doc: StudioDocument): RangeCommentIntegrityIssue[] {
  const issues: RangeCommentIntegrityIssue[] = []
  const commentIds = new Set<string>()
  const anchorIds = new Set<string>()
  const sections = new Map(doc.sections.map((section) => [section.id, section]))
  for (const [index, comment] of (doc.comments ?? []).entries()) {
    const anchor = comment?.anchor
    const section = anchor ? sections.get(anchor.sectionId) : undefined
    if (!comment?.id?.trim() || commentIds.has(comment.id)) issues.push({ index, reason: 'duplicate-comment-id' })
    else commentIds.add(comment.id)
    if (!anchor?.id?.trim() || anchorIds.has(anchor.id)) issues.push({ index, reason: 'duplicate-anchor-id' })
    else anchorIds.add(anchor.id)
    if (!section) issues.push({ index, reason: 'owner' })
    if (!comment?.body?.trim()) issues.push({ index, reason: 'body' })
    if (comment?.state !== 'open' && comment?.state !== 'resolved') issues.push({ index, reason: 'state' })
    if (!isValidIsoTimestamp(comment?.createdAt) || !isValidIsoTimestamp(comment?.updatedAt)) issues.push({ index, reason: 'timestamp' })
    if (!repliesAreWhole(comment?.replies)) issues.push({ index, reason: 'reply' })
    if (anchor) for (const issue of durableTextRangeIntegrity(anchor, section?.body)) {
      issues.push({ index, reason: issue === 'id' || issue === 'state' ? 'range' : issue })
    }
  }
  return issues
}

export function removeRangeCommentsForSection(doc: StudioDocument, sectionId: string): StudioDocument {
  const here = (comment: RangeComment) => comment.anchor.sectionId === sectionId
  if (!doc.comments?.some(here)) return doc
  const home = doc.sections.find((section) => section.id !== sectionId)?.id
  const comments = doc.comments.flatMap((comment) =>
    !here(comment) ? comment : home && isYes(comment) ? { ...comment, anchor: { ...comment.anchor, sectionId: home } } : [],
  )
  const copy: StudioDocument = { ...doc, comments }
  if (comments.length === 0) delete copy.comments
  return copy
}

export function restoreRangeComments(doc: StudioDocument, sectionId: string, comments: readonly RangeComment[]): StudioDocument {
  if (comments.length === 0 || !doc.sections.some((section) => section.id === sectionId)) return doc
  const ids = new Set((doc.comments ?? []).flatMap((comment) => [comment.id, comment.anchor.id]))
  if (comments.some((comment) => comment.anchor.sectionId !== sectionId || ids.has(comment.id) || ids.has(comment.anchor.id))) return doc
  const next = { ...doc, comments: [...(doc.comments ?? []), ...structuredClone([...comments])] }
  return rangeCommentIntegrity(next).length === 0 ? next : doc
}

/* ---- breath/pause marks (ADR 0091, piece 2 of 3) ---------------------------------- */

/**
 * Place a breath mark at a caret position (ADR 0091 piece 2). A point, not a selection:
 * unlike `addRangeComment`, this never needs a non-empty range, and refuses only an
 * unknown section, an out-of-range or non-grapheme position, a blank id, or an id clash.
 */
export function createBreathMark(
  doc: StudioDocument,
  sectionId: string,
  position: number,
  stamp: { id: string },
): StudioDocument {
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  const captured = section ? captureBreathMark(sectionId, section.body, position, stamp.id) : null
  if (!captured || (doc.breathMarks ?? []).some((mark) => mark.id === stamp.id)) return doc
  return { ...doc, breathMarks: [...(doc.breathMarks ?? []), captured] }
}

export function removeBreathMark(doc: StudioDocument, id: string): StudioDocument {
  if (!(doc.breathMarks ?? []).some((mark) => mark.id === id)) return doc
  const breathMarks = (doc.breathMarks ?? []).filter((mark) => mark.id !== id)
  if (breathMarks.length === 0) {
    const copy = { ...doc }
    delete copy.breathMarks
    return copy
  }
  return { ...doc, breathMarks }
}

export const breathMarksForSection = (doc: StudioDocument, sectionId: string): BreathMark[] =>
  (doc.breathMarks ?? []).filter((mark) => mark.sectionId === sectionId)

/**
 * Remap every breath mark in one Section against its new body — the funnel `updateSection`
 * calls alongside every anchored family's own re-anchor, except this one shifts plain
 * offsets (`remapBreathMarks`) rather than re-matching a quote, which is why it takes
 * `previousBody` explicitly: the anchored family's own reanchor calls read the CURRENT
 * body straight off `doc.sections` because a quote is searched for in the new text, but
 * a plain-offset diff has nothing to search for and genuinely needs the OLD string —
 * which is already gone from `doc` by the time this runs inside `updateSection`.
 */
export function remapBreathMarksForSection(
  doc: StudioDocument,
  sectionId: string,
  previousBody: string,
  nextBody: string,
): StudioDocument {
  const current = breathMarksForSection(doc, sectionId)
  if (current.length === 0) return doc
  const remapped = remapBreathMarks(current, previousBody, nextBody)
  if (JSON.stringify(remapped) === JSON.stringify(current)) return doc
  const rest = (doc.breathMarks ?? []).filter((mark) => mark.sectionId !== sectionId)
  const breathMarks = [...rest, ...remapped]
  if (breathMarks.length === 0) {
    const copy = { ...doc }
    delete copy.breathMarks
    return copy
  }
  return { ...doc, breathMarks }
}

export function removeBreathMarksForSection(doc: StudioDocument, sectionId: string): StudioDocument {
  const breathMarks = (doc.breathMarks ?? []).filter((mark) => mark.sectionId !== sectionId)
  if (breathMarks.length === (doc.breathMarks ?? []).length) return doc
  const copy: StudioDocument = { ...doc, breathMarks }
  if (breathMarks.length === 0) delete copy.breathMarks
  return copy
}

export function restoreBreathMarks(doc: StudioDocument, sectionId: string, marks: readonly BreathMark[]): StudioDocument {
  if (marks.length === 0 || !doc.sections.some((section) => section.id === sectionId)) return doc
  const ids = new Set((doc.breathMarks ?? []).map((mark) => mark.id))
  if (marks.some((mark) => mark.sectionId !== sectionId || ids.has(mark.id))) return doc
  const next = { ...doc, breathMarks: [...(doc.breathMarks ?? []), ...structuredClone([...marks])] }
  return breathMarkIntegrity(next).length === 0 ? next : doc
}

/** Every structural problem in this document's breath marks — what `.ktb` validation refuses. */
export function breathMarkIntegrity(doc: StudioDocument): BreathMarkIntegrityIssue[] {
  const sections = new Map(doc.sections.map((section) => [section.id, section.body]))
  return breathMarkPositionIssues(doc.breathMarks ?? [], sections)
}

export interface MaterialPassageLinkStamp {
  linkId: string
  materialAnchorId: string
  manuscriptAnchorId: string
  now: string
}

export interface MaterialPassageLinkIntegrityIssue {
  index: number
  endpoint: 'link' | 'material' | 'manuscript'
  reason: 'duplicate-id' | 'owner' | 'range' | 'quote' | 'context' | 'state' | 'timestamp'
}

function sameCapturedRange(a: DurableTextRange, b: DurableTextRange): boolean {
  return a.start === b.start && a.end === b.end && a.quote === b.quote
}

export function addMaterialPassageLink(
  doc: StudioDocument,
  materialId: string,
  materialStart: number,
  materialEnd: number,
  sectionId: string,
  manuscriptStart: number,
  manuscriptEnd: number,
  stamp: MaterialPassageLinkStamp,
): StudioDocument {
  const material = (doc.materials ?? []).find((candidate) => candidate.id === materialId)
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  const materialAnchor = material
    ? captureDurableTextRange(material.body, materialStart, materialEnd, stamp.materialAnchorId)
    : null
  const manuscriptAnchor = section
    ? captureDurableTextRange(section.body, manuscriptStart, manuscriptEnd, stamp.manuscriptAnchorId)
    : null
  const ownedIds = new Set((doc.passageLinks ?? []).flatMap((link) => [link.id, link.material.id, link.manuscript.id]))
  if (
    !material || !section || !materialAnchor || !manuscriptAnchor ||
    !stamp.linkId.trim() || !isValidIsoTimestamp(stamp.now) ||
    ownedIds.has(stamp.linkId) || ownedIds.has(stamp.materialAnchorId) || ownedIds.has(stamp.manuscriptAnchorId)
  ) return doc
  const materialOwned: MaterialRangeAnchor = { ...materialAnchor, materialId }
  const manuscriptOwned: RangeAnchor = { ...manuscriptAnchor, sectionId }
  if ((doc.passageLinks ?? []).some((link) =>
    link.material.materialId === materialId && link.manuscript.sectionId === sectionId &&
    sameCapturedRange(link.material, materialOwned) && sameCapturedRange(link.manuscript, manuscriptOwned)
  )) return doc
  const link: MaterialPassageLink = {
    id: stamp.linkId,
    material: materialOwned,
    manuscript: manuscriptOwned,
    createdAt: stamp.now,
  }
  return answered({ ...doc, passageLinks: [...(doc.passageLinks ?? []), link] }, manuscriptOwned)
}

/** The document with the marks that asked for a source at these words taken off: one is linked
 *  there now (ADR 0257 VD-15). */
const answered = (doc: StudioDocument, { sectionId, start, end }: Pick<RangeAnchor, 'sectionId' | 'start' | 'end'>): StudioDocument => ({
  ...doc,
  sections: doc.sections.map((section) => (section.id === sectionId ? withoutSourceNeeds(section, start, end) : section)),
})

export function removeMaterialPassageLink(doc: StudioDocument, linkId: string): StudioDocument {
  if (!(doc.passageLinks ?? []).some((link) => link.id === linkId)) return doc
  const passageLinks = (doc.passageLinks ?? []).filter((link) => link.id !== linkId)
  const next: StudioDocument = { ...doc, passageLinks }
  if (passageLinks.length === 0) delete next.passageLinks
  return next
}

export const passageLinksForMaterial = (doc: StudioDocument, materialId: string): MaterialPassageLink[] =>
  (doc.passageLinks ?? []).filter((link) => link.material.materialId === materialId)

export const passageLinksForSection = (doc: StudioDocument, sectionId: string): MaterialPassageLink[] =>
  (doc.passageLinks ?? []).filter((link) => link.manuscript.sectionId === sectionId)

export function reanchorPassageLinksForSection(
  doc: StudioDocument,
  sectionId: string,
  nextBody: string,
  previousBody?: string,
): StudioDocument {
  let changed = false
  const passageLinks = (doc.passageLinks ?? []).map((link) => {
    if (link.manuscript.sectionId !== sectionId) return link
    const manuscript = { ...reanchorDurableTextRangeAfterEdit(link.manuscript, previousBody, nextBody, { cut: link.exact ? 'keep' : 'detach' }), sectionId }
    if (JSON.stringify(manuscript) === JSON.stringify(link.manuscript)) return link
    changed = true
    return { ...link, manuscript }
  })
  return changed ? { ...doc, passageLinks } : doc
}

export function reanchorPassageLinksForMaterial(
  doc: StudioDocument,
  materialId: string,
  nextBody: string,
): StudioDocument {
  let changed = false
  const passageLinks = (doc.passageLinks ?? []).map((link) => {
    if (link.material.materialId !== materialId) return link
    const material = { ...reanchorDurableTextRange(link.material, nextBody), materialId }
    if (JSON.stringify(material) === JSON.stringify(link.material)) return link
    changed = true
    return { ...link, material }
  })
  return changed ? { ...doc, passageLinks } : doc
}

export function reattachMaterialPassageEndpoint(
  doc: StudioDocument,
  linkId: string,
  endpoint: 'material' | 'manuscript',
  ownerId: string,
  start: number,
  end: number,
): StudioDocument {
  const ownerText = endpoint === 'material'
    ? (doc.materials ?? []).find((item) => item.id === ownerId)?.body
    : doc.sections.find((item) => item.id === ownerId)?.body
  if (ownerText === undefined) return doc
  let changed = false
  const passageLinks = (doc.passageLinks ?? []).map((link) => {
    if (link.id !== linkId) return link
    const anchor = link[endpoint]
    const storedOwner = endpoint === 'material' ? link.material.materialId : link.manuscript.sectionId
    if (storedOwner !== ownerId) return link
    const pinned = reattachDurableTextRange(anchor, ownerText, start, end)
    if (!pinned) return link
    changed = true
    return endpoint === 'material'
      ? { ...link, material: { ...pinned, materialId: ownerId } }
      : { ...link, manuscript: { ...pinned, sectionId: ownerId } }
  })
  if (!changed) return doc
  const next = { ...doc, passageLinks }
  return endpoint === 'manuscript' ? answered(next, { sectionId: ownerId, start, end }) : next
}

export function materialPassageLinkIntegrity(doc: StudioDocument): MaterialPassageLinkIntegrityIssue[] {
  const issues: MaterialPassageLinkIntegrityIssue[] = []
  const ids = new Set<string>()
  const materials = new Map((doc.materials ?? []).map((item) => [item.id, item]))
  const sections = new Map(doc.sections.map((item) => [item.id, item]))
  for (const [index, link] of (doc.passageLinks ?? []).entries()) {
    if (!link.id?.trim() || ids.has(link.id)) issues.push({ index, endpoint: 'link', reason: 'duplicate-id' })
    else ids.add(link.id)
    if (!isValidIsoTimestamp(link.createdAt)) issues.push({ index, endpoint: 'link', reason: 'timestamp' })
    for (const [endpoint, anchor, ownerText] of [
      ['material', link.material, materials.get(link.material?.materialId)?.body],
      ['manuscript', link.manuscript, sections.get(link.manuscript?.sectionId)?.body],
    ] as const) {
      if (!anchor?.id?.trim() || ids.has(anchor.id)) issues.push({ index, endpoint, reason: 'duplicate-id' })
      else ids.add(anchor.id)
      // A detached source end may outlive its material: removing a material detaches the
      // writing's links to it rather than refusing (ADR 0244 §6), and the words it held
      // are the link's own `quote`.
      const ownerGone = endpoint === 'material' && anchor?.state === 'detached'
      if (ownerText === undefined && !ownerGone) issues.push({ index, endpoint, reason: 'owner' })
      for (const issue of durableTextRangeIntegrity(anchor, ownerText)) {
        issues.push({
          index,
          endpoint,
          reason: issue === 'id' ? 'duplicate-id' : issue,
        })
      }
    }
  }
  return issues
}

export function removePassageLinksForSection(doc: StudioDocument, sectionId: string): StudioDocument {
  const passageLinks = (doc.passageLinks ?? []).filter((link) => link.manuscript.sectionId !== sectionId)
  if (passageLinks.length === (doc.passageLinks ?? []).length) return doc
  const next: StudioDocument = { ...doc, passageLinks }
  if (passageLinks.length === 0) delete next.passageLinks
  return next
}

export function restorePassageLinks(
  doc: StudioDocument,
  sectionId: string,
  links: readonly MaterialPassageLink[],
): StudioDocument {
  if (links.length === 0 || !doc.sections.some((section) => section.id === sectionId)) return doc
  const ids = new Set((doc.passageLinks ?? []).flatMap((link) => [link.id, link.material.id, link.manuscript.id]))
  if (links.some((link) => link.manuscript.sectionId !== sectionId || [link.id, link.material.id, link.manuscript.id].some((id) => ids.has(id)))) return doc
  const next = { ...doc, passageLinks: [...(doc.passageLinks ?? []), ...structuredClone([...links])] }
  return materialPassageLinkIntegrity(next).length === 0 ? next : doc
}

/* ---- a passage marked with keywords (ADR 0228) -------------------------------- */

/** The ids and the clock a mark needs, minted by the caller — this module stays pure. */
export interface MarkedPassageStamp {
  passageId: string
  anchorId: string
  now: string
}

/**
 * Mark a passage of one Material with a keyword, or add the keyword to the mark that
 * already covers those exact words. Returns the same document when the words cannot be
 * captured, when the keyword is blank, or when the passage already carries it.
 *
 * A keyword is stored trimmed and compared exactly, the same rule
 * `toggleSectionThread` uses for a section's own keywords.
 */
export function markPassage(
  doc: StudioDocument,
  materialId: string,
  start: number,
  end: number,
  keyword: string,
  stamp: MarkedPassageStamp,
): StudioDocument {
  const word = keyword.trim()
  const material = (doc.materials ?? []).find((candidate) => candidate.id === materialId)
  const anchor = material ? captureDurableTextRange(material.body, start, end, stamp.anchorId) : null
  if (!word || !material || !anchor || !stamp.passageId.trim() || !isValidIsoTimestamp(stamp.now)) return doc
  const owned: MaterialRangeAnchor = { ...anchor, materialId }
  const marked = doc.markedPassages ?? []
  const existing = marked.find(
    (passage) => passage.material.materialId === materialId && sameCapturedRange(passage.material, owned),
  )
  if (existing) {
    if (existing.keywords.includes(word)) return doc
    return {
      ...doc,
      markedPassages: marked.map((passage) =>
        passage === existing ? { ...passage, keywords: [...passage.keywords, word] } : passage,
      ),
    }
  }
  const ownedIds = new Set(marked.flatMap((passage) => [passage.id, passage.material.id]))
  if (ownedIds.has(stamp.passageId) || ownedIds.has(stamp.anchorId)) return doc
  const passage: MarkedPassage = {
    id: stamp.passageId,
    material: owned,
    keywords: [word],
    createdAt: stamp.now,
  }
  return { ...doc, markedPassages: [...marked, passage] }
}

/**
 * Take one keyword off a marked passage. The last keyword takes the record with it: a
 * mark with no keyword points at words for no stated reason, and the residue-free rule
 * every optional field here follows deletes the key when nothing is left.
 */
export function unmarkPassage(doc: StudioDocument, passageId: string, keyword: string): StudioDocument {
  const marked = doc.markedPassages ?? []
  const target = marked.find((passage) => passage.id === passageId)
  if (!target || !target.keywords.includes(keyword)) return doc
  const kept = target.keywords.filter((word) => word !== keyword)
  const markedPassages = kept.length === 0
    ? marked.filter((passage) => passage.id !== passageId)
    : marked.map((passage) => (passage.id === passageId ? { ...passage, keywords: kept } : passage))
  const next: StudioDocument = { ...doc, markedPassages }
  if (markedPassages.length === 0) delete next.markedPassages
  return next
}

export const markedPassagesForMaterial = (doc: StudioDocument, materialId: string): MarkedPassage[] =>
  (doc.markedPassages ?? []).filter((passage) => passage.material.materialId === materialId)

/** Re-pin every mark on one Material after its body was retyped — the twin of
 *  `reanchorPassageLinksForMaterial`, called from the same place. */
export function reanchorMarkedPassagesForMaterial(
  doc: StudioDocument,
  materialId: string,
  nextBody: string,
): StudioDocument {
  let changed = false
  const markedPassages = (doc.markedPassages ?? []).map((passage) => {
    if (passage.material.materialId !== materialId) return passage
    const material = { ...reanchorDurableTextRange(passage.material, nextBody), materialId }
    if (JSON.stringify(material) === JSON.stringify(passage.material)) return passage
    changed = true
    return { ...passage, material }
  })
  return changed ? { ...doc, markedPassages } : doc
}

/**
 * Patch a section's title, body, threads and/or formatting marks. Returns the same doc
 * reference if nothing matched.
 *
 * THE ONE FUNNEL for a body write, which is why the three anchored families re-anchor
 * here and why formatting marks are remapped here too (ADR 0035 §5). Two paths, and the
 * difference between them is who knows where the spans are:
 *
 *  · the CANVAS supplies `marks` with `body`, because ProseMirror carried them through
 *    the keystroke and knows exactly where every span landed. Nothing is inferred.
 *  · anything else — Find and Replace, a take swap, a back-catalogue import — supplies
 *    only `body`, and the marks are remapped conservatively against the old string.
 */
export function updateSection(
  doc: StudioDocument,
  sectionId: string,
  patch: {
    title?: string
    body?: string
    threads?: string[]
    marks?: readonly TextMark[]
    /**
     * Given, this REPLACES the section's directions rather than remapping the old ones
     * (ADR 0175) — the canvas passes it with every body it pushes out, because it is the
     * one place that knows which paragraph each override landed on after the keystroke.
     */
    paragraphDirections?: readonly ParagraphDirectionSpan[]
  },
): StudioDocument {
  let changed = false
  // Captured for the breath-mark remap below: by the time `sections` is built, `s.body`
  // (the string BEFORE this patch) is gone from the document — `next.sections` already
  // carries the new one. Every anchored family re-anchors by searching the NEW body for
  // its stored QUOTE, so it never needed the old string; a plain-offset remap genuinely
  // does (ADR 0035 §5's own `remapTextMarks(marks, before, after)` shape).
  let previousBody: string | undefined
  const sections = doc.sections.map((s) => {
    if (s.id !== sectionId) return s
    changed = true
    previousBody = s.body
    const next: Section = { ...s }
    if (patch.title !== undefined) next.title = patch.title
    if (patch.threads !== undefined) next.threads = patch.threads
    if (patch.body !== undefined) next.body = patch.body
    const body = next.body
    const marks =
      patch.marks !== undefined
        ? normaliseTextMarks(patch.marks, body)
        : patch.body !== undefined && patch.body !== s.body
          ? remapTextMarks(marksOf(s), s.body, body)
          : marksOf(s)
    // Residue-free: a section with nothing formatted keeps no key at all, so a document
    // that was formatted and then unformatted is byte-identical to one that never was.
    if (marks.length > 0) next.marks = marks
    else delete next.marks
    // The writer's per-paragraph direction rides the same rule as the formatting spans
    // above and for the same reason (ADR 0175): a body that changed under an override
    // has to carry the override with it, or a Replace all would silently hand every set
    // paragraph back to the browser's guess. Residue-free, like everything beside it.
    if (patch.paragraphDirections !== undefined) {
      const directions = readParagraphDirections(patch.paragraphDirections, body)
      if (directions.length > 0) next.paragraphDirections = directions
      else delete next.paragraphDirections
    } else if (patch.body !== undefined && patch.body !== s.body) {
      const directions = remapParagraphDirections(paragraphDirectionsOf(s), s.body, body)
      if (directions.length > 0) next.paragraphDirections = directions
      else delete next.paragraphDirections
    }
    return body === s.body ? next : placePins(next, (pin) => pinAfterEdit(pin, s.body, body))
  })
  if (!changed) return doc
  let next = { ...doc, sections }
  if (patch.body === undefined) return next
  // Every RANGE family gets `previousBody` too: this funnel is the one place holding both
  // bodies, so it is the one place that can see text typed exactly at an anchor's edge and
  // keep it outside (ADR 0245 §2: a record about words never takes it, where formatting
  // does), and see an edit made strictly INSIDE a range and remap the range through it
  // instead of detaching (ADR 0139 addendum, the Word/Docs standard), before the ordinary
  // quote re-match verifies uniqueness as it always has.
  next = reanchorCommentsForSection(next, sectionId, patch.body, previousBody)
  next = reanchorPassageLinksForSection(next, sectionId, patch.body, previousBody)
  // On-screen text, quote cards, shot rows AND do-not-translate marks ride the same
  // substrate as the two above, so they re-anchor in the same breath and detach by exactly
  // the same rules (ADR 0025, its addendum for the anchored shot list, and ADR 0072 for the
  // do-not-translate mark).
  next = reanchorScreenNotesForSection(next, sectionId, patch.body, previousBody)
  next = reanchorShotRowsForSection(next, sectionId, patch.body, previousBody)
  next = reanchorDoNotTranslateForSection(next, sectionId, patch.body, previousBody)
  // The pronunciation first-mention anchor rides the same substrate (ADR 0073) and the same
  // edge rule, but an edit INSIDE its word detaches it rather than remapping: it marks one
  // word's first mention, which must stay exactly that word. A rewrite detaches it but
  // keeps the TERM — its respelling and variant survive the detach.
  next = reanchorPronunciationTermsForSection(next, sectionId, patch.body, previousBody)
  // Breath marks (ADR 0091 piece 2) are NOT anchored — they remap by plain offset, the
  // same conservative rule a formatting mark's span uses, not a quote re-match, which is
  // why this one needs the OLD body explicitly rather than reading it off `next`.
  return remapBreathMarksForSection(next, sectionId, previousBody ?? patch.body, patch.body)
}

/**
 * Write a deliverables record back onto a document, residue-free: a record that has
 * gone empty removes the key rather than leaving `deliverables: {}` behind, and a
 * no-op returns the SAME document reference so callers can skip a write.
 */
export function withDeliverables(doc: StudioDocument, next: Deliverables): StudioDocument {
  const empty = isDeliverablesEmpty(next)
  if (empty && doc.deliverables === undefined) return doc
  if (doc.deliverables === next) return doc
  const copy: StudioDocument = { ...doc }
  if (empty) delete copy.deliverables
  else copy.deliverables = next
  return copy
}

/**
 * Write a runtime target back onto a document, residue-free: clearing the goal removes
 * the key rather than leaving `target: undefined` behind, and a no-op returns the SAME
 * document reference so callers can skip a write. The `withDeliverables` contract,
 * applied to the smallest record in the file.
 */
export function withRuntimeTarget(
  doc: StudioDocument,
  next: RuntimeTarget | undefined,
): StudioDocument {
  const current = doc.target
  if (next === undefined && current === undefined) return doc
  if (next === current) return doc
  if (
    next !== undefined && current !== undefined &&
    next.minutes === current.minutes && next.wpm === current.wpm
  ) return doc
  const copy: StudioDocument = { ...doc }
  if (next === undefined) delete copy.target
  else copy.target = next
  return copy
}

/**
 * Write the translations back onto a document, residue-free — the `withDeliverables`
 * contract applied again (de-personalization #6). An empty list removes the key, and a
 * no-op returns the SAME document reference so callers can skip a write.
 */
export function withTranslations(doc: StudioDocument, next: Translation[]): StudioDocument {
  const empty = isTranslationsEmpty(next)
  if (empty && doc.translations === undefined) return doc
  if (doc.translations === next) return doc
  const copy: StudioDocument = { ...doc }
  if (empty) delete copy.translations
  else copy.translations = next
  return copy
}

/** The document's translations, read tolerantly — the sibling of `deliverablesOf`. */
export function documentTranslations(doc: StudioDocument): Translation[] {
  return translationsOf(doc)
}

/**
 * Write the translator's notes back onto a document, residue-free (LEX-036) — the same
 * `withTranslations` contract: an empty map removes the key, and a no-op returns the
 * SAME document reference so callers can skip a write.
 */
export function withTranslatorNotes(doc: StudioDocument, next: TranslatorNotes): StudioDocument {
  const empty = isTranslatorNotesEmpty(next)
  if (empty && doc.translatorNotes === undefined) return doc
  if (doc.translatorNotes === next) return doc
  const copy: StudioDocument = { ...doc }
  if (empty) delete copy.translatorNotes
  else copy.translatorNotes = next
  return copy
}

/** Re-anchor every screen note in one Section against its new body. */
export function reanchorScreenNotesForSection(
  doc: StudioDocument,
  sectionId: string,
  nextBody: string,
  previousBody?: string,
): StudioDocument {
  if (doc.deliverables === undefined) return doc
  const current = deliverablesOf(doc)
  return withDeliverables(doc, reanchorScreenNotes(current, sectionId, nextBody, previousBody))
}

/** Re-anchor every shot row in one Section against its new body (ADR 0025 addendum). */
export function reanchorShotRowsForSection(
  doc: StudioDocument,
  sectionId: string,
  nextBody: string,
  previousBody?: string,
): StudioDocument {
  if (doc.deliverables === undefined) return doc
  const current = deliverablesOf(doc)
  return withDeliverables(doc, reanchorShotRows(current, sectionId, nextBody, previousBody))
}

/** Re-anchor every do-not-translate mark in one Section against its new body (ADR 0072). */
export function reanchorDoNotTranslateForSection(
  doc: StudioDocument,
  sectionId: string,
  nextBody: string,
  previousBody?: string,
): StudioDocument {
  if (doc.deliverables === undefined) return doc
  const current = deliverablesOf(doc)
  return withDeliverables(doc, reanchorDoNotTranslate(current, sectionId, nextBody, previousBody))
}

/** Re-anchor every anchored pronunciation term in one Section against its new body (ADR
 *  0073) — the term is kept, only its first-mention anchor moves or detaches. With
 *  `previousBody`, text typed at the word's edge stays outside it (ADR 0245 §2). */
export function reanchorPronunciationTermsForSection(
  doc: StudioDocument,
  sectionId: string,
  nextBody: string,
  previousBody?: string,
): StudioDocument {
  if (doc.deliverables === undefined) return doc
  const current = deliverablesOf(doc)
  return withDeliverables(doc, reanchorPronunciationTerms(current, sectionId, nextBody, previousBody))
}

/**
 * Drop everything the deliverables record holds FOR one section — its screen notes,
 * its shot row and its short plan. The move a Cut makes, so a removed section leaves
 * no orphan rows keyed to a section that is no longer there.
 */
export function removeDeliverablesForSection(
  doc: StudioDocument,
  sectionId: string,
): StudioDocument {
  if (doc.deliverables === undefined) return doc
  const current = deliverablesOf(doc)
  const next = removeSectionKeyedDeliverables(
    // Anchored pronunciation terms travel with the cut too (ADR 0073); unanchored,
    // document-wide terms are left in the standing list untouched.
    removePronunciationTermsForSection(
      removeDoNotTranslateForSection(
        removeShotRowsForSection(removeScreenNotesForSection(current, sectionId), sectionId),
        sectionId,
      ),
      sectionId,
    ),
    sectionId,
  )
  return withDeliverables(doc, next)
}

/** This section's deliverables, as the slice a Cut keeps. */
export function deliverablesSliceForSection(doc: StudioDocument, sectionId: string): Deliverables {
  return sliceDeliverablesForSection(deliverablesOf(doc), sectionId)
}

/**
 * Put a Cut's deliverables slice back with its section. Returns the SAME document when
 * the slice is empty or its identities conflict, so the caller can tell a refusal from
 * a no-op — the contract `restoreRangeComments` already has.
 */
export function restoreDeliverables(
  doc: StudioDocument,
  sectionId: string,
  slice: Deliverables | undefined,
): StudioDocument {
  if (!slice || isDeliverablesEmpty(slice)) return doc
  if (!doc.sections.some((section) => section.id === sectionId)) return doc
  const current = deliverablesOf(doc)
  const next = restoreDeliverablesForSection(current, sectionId, slice)
  if (next === current) return doc
  return withDeliverables(doc, next)
}

/**
 * Create one on-screen-text note or quote card over an exact body range, capturing its
 * quote through the shared durable-range substrate.
 *
 * Refuses exactly what `addRangeComment` refuses — no such section, a collapsed or
 * non-grapheme-aligned range, a blank or duplicate id — and returns the SAME document
 * on refusal, so a caller can tell that nothing happened.
 */
export function createScreenNote(
  doc: StudioDocument,
  sectionId: string,
  start: number,
  end: number,
  kind: ScreenNoteKind,
  stamp: ScreenNoteStamp,
): StudioDocument {
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  const captured = section ? captureDurableTextRange(section.body, start, end, stamp.anchorId) : null
  if (!section || !captured || !stamp.noteId.trim() || !stamp.anchorId.trim()) return doc
  if (!isValidIsoTimestamp(stamp.now)) return doc
  const current = deliverablesOf(doc)
  const next = addScreenNote(current, makeScreenNote(sectionId, kind, stamp, captured))
  if (next === current) return doc
  return withDeliverables(doc, next)
}

/**
 * Change one screen note's own text fields. `quoteText` is a quote card's authored text —
 * the outside voice's words the writer types (de-personalization #5).
 */
export function editScreenNote(
  doc: StudioDocument,
  id: string,
  field: 'primary' | 'secondary' | 'quoteText',
  value: string,
): StudioDocument {
  const current = deliverablesOf(doc)
  return withDeliverables(doc, setScreenNoteField(current, id, field, value))
}

/**
 * Set (or clear) a screen note's authored hold, in seconds (ADR 0078). `null` clears it,
 * returning the graphic to the pack's declared default hold at preview time.
 */
export function setScreenNoteHoldSeconds(
  doc: StudioDocument,
  id: string,
  holdSeconds: number | null,
): StudioDocument {
  const current = deliverablesOf(doc)
  const next = setScreenNoteHold(current, id, holdSeconds)
  if (next === current) return doc
  return withDeliverables(doc, next)
}

/**
 * Copy the linked source Material's exact words into a quote card's text (the "pull",
 * de-personalization #5). A one-time copy the writer can then edit, NOT a live link.
 * Returns the same document when there is nothing to pull (no link, or no quotation),
 * so the caller can tell nothing happened.
 */
export function pullScreenNoteSourceQuote(doc: StudioDocument, id: string): StudioDocument {
  const current = deliverablesOf(doc)
  const note = (current.screenNotes ?? []).find((candidate) => candidate.id === id)
  if (!note || note.kind !== 'quote-card') return doc
  const pull = screenNoteSourcePull(note, doc.passageLinks ?? [], quoteSourceLookup(doc.materials ?? []))
  if (pull.status !== 'available') return doc
  return withDeliverables(doc, setScreenNoteField(current, id, 'quoteText', pull.quotation))
}

/** Remove one screen note. */
export function deleteScreenNote(doc: StudioDocument, id: string): StudioDocument {
  if (doc.deliverables === undefined) return doc
  const current = deliverablesOf(doc)
  return withDeliverables(doc, removeScreenNote(current, id))
}

/**
 * Create one shot-list row over an exact body range, capturing its passage through the
 * shared durable-range substrate (ADR 0025 addendum) — the `createScreenNote` move, so a
 * shot row refuses and detaches by exactly the same rules as a screen note.
 */
export function createShotRow(
  doc: StudioDocument,
  sectionId: string,
  start: number,
  end: number,
  stamp: ShotRowStamp,
): StudioDocument {
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  const captured = section ? captureDurableTextRange(section.body, start, end, stamp.anchorId) : null
  if (!section || !captured || !stamp.rowId.trim() || !stamp.anchorId.trim()) return doc
  if (!isValidIsoTimestamp(stamp.now)) return doc
  const current = deliverablesOf(doc)
  const next = addShotRow(current, makeShotRow(sectionId, stamp, captured))
  if (next === current) return doc
  return withDeliverables(doc, next)
}

/** Change one shot row's hand-typed fields, by its own id. `delivery` is among them
 *  (`FR-U264`, ADR 0058) — the one seam every shot-row edit goes through. */
export function editShotRow(
  doc: StudioDocument,
  id: string,
  field: ShotRowField,
  value: string,
): StudioDocument {
  const current = deliverablesOf(doc)
  return withDeliverables(doc, setShotRowField(current, id, field, value))
}

/** Remove one shot row. */
export function deleteShotRow(doc: StudioDocument, id: string): StudioDocument {
  if (doc.deliverables === undefined) return doc
  const current = deliverablesOf(doc)
  return withDeliverables(doc, removeShotRow(current, id))
}

/**
 * Mark one exact body passage "keep as-is (do not translate)" over an exact range, capturing
 * its phrase through the shared durable-range substrate (LEX-037, ADR 0072) — the
 * `createShotRow` move, so it refuses and detaches by exactly the same rules as a shot row.
 */
export function createDoNotTranslate(
  doc: StudioDocument,
  sectionId: string,
  start: number,
  end: number,
  stamp: DoNotTranslateStamp,
): StudioDocument {
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  const captured = section ? captureDurableTextRange(section.body, start, end, stamp.anchorId) : null
  if (!section || !captured || !stamp.markId.trim() || !stamp.anchorId.trim()) return doc
  if (!isValidIsoTimestamp(stamp.now)) return doc
  const current = deliverablesOf(doc)
  const next = addDoNotTranslate(current, makeDoNotTranslate(sectionId, stamp, captured))
  if (next === current) return doc
  return withDeliverables(doc, next)
}

/** Remove one do-not-translate mark. */
export function deleteDoNotTranslate(doc: StudioDocument, id: string): StudioDocument {
  if (doc.deliverables === undefined) return doc
  const current = deliverablesOf(doc)
  return withDeliverables(doc, removeDoNotTranslate(current, id))
}

/**
 * Place a pronunciation guide at its FIRST MENTION over an exact body range (ADR 0073),
 * capturing the selected words through the shared durable-range substrate — the
 * `createDoNotTranslate` move, so it refuses and detaches by exactly the same rules. It
 * creates a NEW standing term pre-filled with the selection (the writer adds the
 * respelling); the term then lives in the Pronunciation list AND draws its inline guide.
 * Returns the term's id on success so the caller can open the list, or the same doc on any
 * refusal (unknown section, collapsed range, blank ids, bad timestamp, id clash).
 */
export function createPronunciationAnchor(
  doc: StudioDocument,
  sectionId: string,
  start: number,
  end: number,
  stamp: PronunciationAnchorStamp,
): StudioDocument {
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  const captured = section ? captureDurableTextRange(section.body, start, end, stamp.anchorId) : null
  if (!section || !captured || !stamp.termId.trim() || !stamp.anchorId.trim()) return doc
  if (!isValidIsoTimestamp(stamp.now)) return doc
  const current = deliverablesOf(doc)
  const next = addAnchoredPronunciationTerm(current, makeAnchoredPronunciationTerm(sectionId, stamp, captured))
  if (next === current) return doc
  return withDeliverables(doc, next)
}

/** Take the first-mention anchor off a pronunciation term, keeping the term (ADR 0073). */
export function detachPronunciationAnchor(doc: StudioDocument, termId: string): StudioDocument {
  if (doc.deliverables === undefined) return doc
  const current = deliverablesOf(doc)
  return withDeliverables(doc, clearPronunciationAnchor(current, termId))
}

/**
 * Give one section a role from its Format's structure — or take the role off again.
 *
 * The role is what a beat IS ("Hook", "Sponsor read"), and until now it could only be
 * set when the document was minted from its Format template. That was fine while every
 * role was seeded, and stopped being fine the moment a Format declared a role a script
 * does not start with (a sponsor read): a writer has to be able to say "this beat is
 * the sponsor read" about a section they wrote themselves.
 *
 * The caller decides which roles are on offer — this stays a pure setter, so core keeps
 * knowing nothing about any particular pack's vocabulary. Clearing DELETES the key
 * rather than storing an empty string (the `Section.reel` posture), and the SAME doc
 * comes back on a no-op.
 */
export function setSectionRole(
  doc: StudioDocument,
  sectionId: string,
  role: string | null,
): StudioDocument {
  return setOptionalSectionMark(doc, sectionId, 'role', role)
}

/**
 * Mark one section with a rung of its Format's ladder — or take the mark off again
 * (`Section.stage`, ADR 0216).
 *
 * The same setter as `setSectionRole` above, on the field beside it, and deliberately
 * the same one line of code: the two marks answer different questions but they are
 * stored, cleared and validated identically, and a second hand-written copy of the
 * clear-deletes-the-key logic is how the two would eventually drift apart.
 *
 * The caller decides which rungs are on offer, exactly as it decides which roles are —
 * core stays a pure setter and learns no vocabulary. Clearing DELETES the key rather
 * than storing an empty string, and the SAME doc comes back on a no-op.
 */
export function setSectionStage(
  doc: StudioDocument,
  sectionId: string,
  stage: string | null,
): StudioDocument {
  return setOptionalSectionMark(doc, sectionId, 'stage', stage)
}

/**
 * Write one OPTIONAL STRING mark on one section, residue-free — the shared body of
 * `setSectionRole` and `setSectionStage` above.
 *
 * The whole posture in one place: a blank, whitespace-only or `null` value DELETES the
 * key rather than storing an empty string (the `Section.reel` rule), an unchanged value
 * returns the SAME document so nothing downstream sees an edit that did not happen, and
 * the input is never mutated.
 */
function setOptionalSectionMark(
  doc: StudioDocument,
  sectionId: string,
  key: 'role' | 'stage',
  value: string | null,
): StudioDocument {
  const next = value?.trim() ?? ''
  let changed = false
  const sections = doc.sections.map((section) => {
    if (section.id !== sectionId) return section
    if (next) {
      if (section[key] === next) return section
      changed = true
      return { ...section, [key]: next }
    }
    if (section[key] === undefined) return section
    changed = true
    const cleared = { ...section }
    delete cleared[key]
    return cleared
  })
  return changed ? { ...doc, sections } : doc
}

/**
 * Toggle a named thread on a section — add it when absent, remove it when present.
 * The pure logic behind the tagging UI's chip add/remove. Reads a missing `threads`
 * as `[]` and always returns a section whose `threads` is a defined array; never
 * mutates the input.
 */
export function toggleSectionThread(section: Section, thread: string): Section {
  const threads = section.threads ?? []
  const next = threads.includes(thread)
    ? threads.filter((t) => t !== thread)
    : [...threads, thread]
  return { ...section, threads: next }
}

/**
 * Flip the reel mark on one section — mark it when it isn't, un-mark it when it is
 * (surface brief 002). The pure logic behind the Inspector's one toggle, the Edit-menu
 * row and anything else that later marks a moment.
 *
 * Un-marking REMOVES the field instead of storing `false`, so a section that has been
 * marked and un-marked is byte-identical to one that never was. Returns the SAME doc
 * reference (no-op) when the id matches nothing, and never mutates the input.
 */
export function toggleSectionReel(doc: StudioDocument, sectionId: string): StudioDocument {
  let changed = false
  const sections = doc.sections.map((s) => {
    if (s.id !== sectionId) return s
    changed = true
    if (s.reel !== true) return { ...s, reel: true }
    const next = { ...s }
    delete next.reel
    return next
  })
  return changed ? { ...doc, sections } : doc
}

/**
 * The marked sections, in DOCUMENT ORDER — what the Clips list shows and what the
 * Reels lens reads through. Order is the piece's own order (custom ordering comes
 * later, with lanes). Returns `[]` when nothing is marked.
 */
export function reelSections(doc: StudioDocument): Section[] {
  return doc.sections.filter((s) => s.reel === true)
}

/* ---- Promises (setup → payoff marks) ------------------------------------ */
/* Plain markers, in the same posture as the reel mark and Takes: pure functions,
 * `doc.promises ?? []` everywhere (the field is optional so older documents load
 * fine), a NEW doc back, the SAME doc back on a no-op, and nothing mutated. Every
 * one of them is meant to be run through the app's single edit door, so a mark and
 * an un-mark are each one ⌘Z step. */

/** How much of the setup's own words the stored preview keeps. */
const PROMISE_TEXT_MAX = 90

/**
 * The short line a promise is recognised by: the section's TITLE if it has one,
 * otherwise the first non-blank line of its prose, whitespace collapsed and capped.
 * (The same "recognise it by its head" rule the Takes list uses.)
 */
export function promiseSetupText(section: Pick<Section, 'title' | 'body'>): string {
  const fromTitle = section.title.replace(/\s+/g, ' ').trim()
  const line =
    fromTitle ||
    (section.body
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .find((l) => l.length > 0) ??
      '')
  return line.length > PROMISE_TEXT_MAX ? `${line.slice(0, PROMISE_TEXT_MAX)}…` : line
}

/** Injected id + clock for marking a setup (this file mints neither itself). */
export interface PromiseStamp {
  id: string
  /** ISO timestamp. */
  now: string
}

/**
 * MARK AS SETUP — record that this section promises something. Returns the SAME doc
 * (a no-op) when the id matches no section. A section MAY hold more than one setup:
 * one paragraph can plant two different things, and the app must not decide that for
 * the writer.
 */
export function addPromiseSetup(
  doc: StudioDocument,
  sectionId: string,
  stamp: PromiseStamp,
): StudioDocument {
  const section = doc.sections.find((s) => s.id === sectionId)
  if (!section) return doc
  const promise: StoryPromise = {
    id: stamp.id,
    setupSectionId: sectionId,
    setupText: promiseSetupText(section),
    createdAt: stamp.now,
  }
  return { ...doc, promises: [...(doc.promises ?? []), promise] }
}

/**
 * MARK AS PAYOFF — say which section keeps a given promise. Returns the SAME doc when
 * the promise or the section is unknown, or when that promise already points at this
 * very section. Re-pointing an already-paid promise at a different section is allowed
 * (the writer moved the payoff); it is one edit, and ⌘Z takes it back.
 */
export function markPromisePayoff(
  doc: StudioDocument,
  promiseId: string,
  sectionId: string,
): StudioDocument {
  const promises = doc.promises ?? []
  if (!doc.sections.some((s) => s.id === sectionId)) return doc
  let changed = false
  const next = promises.map((p) => {
    if (p.id !== promiseId || p.payoffSectionId === sectionId) return p
    changed = true
    return { ...p, payoffSectionId: sectionId }
  })
  return changed ? { ...doc, promises: next } : doc
}

/**
 * REOPEN — take the payoff mark off again, so the promise goes back to OPEN. Removes
 * the key rather than storing an empty value, so a promise that was paid off and
 * reopened is byte-identical to one that never was (the `Section.reel` posture).
 */
export function reopenPromise(doc: StudioDocument, promiseId: string): StudioDocument {
  const promises = doc.promises ?? []
  let changed = false
  const next = promises.map((p) => {
    if (p.id !== promiseId || p.payoffSectionId === undefined) return p
    changed = true
    const copy = { ...p }
    delete copy.payoffSectionId
    return copy
  })
  return changed ? { ...doc, promises: next } : doc
}

/** Take a promise mark off the piece entirely. Same doc back when the id is unknown. */
export function removePromise(doc: StudioDocument, promiseId: string): StudioDocument {
  const promises = doc.promises ?? []
  if (!promises.some((p) => p.id === promiseId)) return doc
  return { ...doc, promises: promises.filter((p) => p.id !== promiseId) }
}

/** Every promise still waiting for its payoff, oldest first — the Findings rows. */
export function openPromises(doc: StudioDocument): StoryPromise[] {
  return (doc.promises ?? []).filter((p) => p.payoffSectionId === undefined)
}

/** Every promise that has been paid off, oldest first. */
export function paidOffPromises(doc: StudioDocument): StoryPromise[] {
  return (doc.promises ?? []).filter((p) => p.payoffSectionId !== undefined)
}

/**
 * The promises whose setup section is marked on `sectionId` — what the Inspector
 * shows for the section the writer is in.
 */
export function promisesSetUpIn(doc: StudioDocument, sectionId: string): StoryPromise[] {
  return (doc.promises ?? []).filter((p) => p.setupSectionId === sectionId)
}

/* ---- Promises kept from another document of the job (ADR 0193) ----------- */

/** Injected id + clock for keeping a foreign promise (this file mints neither). */
export interface KeptPromiseStamp {
  id: string
  /** ISO timestamp. */
  now: string
}

/** What the writer is marking: the promise, and the document it was made in. */
export interface ForeignPromise {
  sourceDocumentId: string
  sourceTitle: string
  promiseId: string
  setupText: string
}

/**
 * KEEP IT HERE - record that this section pays off a promise made in another document of
 * the job. Same posture as every other mark: the SAME doc back on a no-op (an unknown
 * section, or this promise already kept by this very section), a NEW doc otherwise, and
 * one undo step through the app's single edit door.
 *
 * Re-pointing an already-kept promise at a different section is allowed and replaces the
 * row rather than adding a second: a promise is kept in one place, and the writer moved
 * the payoff.
 */
export function keepForeignPromise(
  doc: StudioDocument,
  promise: ForeignPromise,
  sectionId: string,
  stamp: KeptPromiseStamp,
): StudioDocument {
  if (!doc.sections.some((s) => s.id === sectionId)) return doc
  const rows = doc.keptPromises ?? []
  const existing = rows.find(
    (r) => r.sourceDocumentId === promise.sourceDocumentId && r.promiseId === promise.promiseId,
  )
  if (existing && existing.payoffSectionId === sectionId) return doc
  const row: KeptPromise = {
    id: existing ? existing.id : stamp.id,
    sourceDocumentId: promise.sourceDocumentId,
    sourceTitle: promise.sourceTitle,
    promiseId: promise.promiseId,
    setupText: promise.setupText,
    payoffSectionId: sectionId,
    createdAt: existing ? existing.createdAt : stamp.now,
  }
  const next = existing ? rows.map((r) => (r.id === existing.id ? row : r)) : [...rows, row]
  return { ...doc, keptPromises: next }
}

/**
 * TAKE THE MARK OFF - the way back, so the promise goes open again everywhere in the job.
 * Removes the key rather than storing an empty array, so a document that kept one and
 * gave it back is byte-identical to one that never did (the `Section.reel` posture).
 */
export function dropKeptPromise(doc: StudioDocument, id: string): StudioDocument {
  const rows = doc.keptPromises ?? []
  if (!rows.some((r) => r.id === id)) return doc
  const next = rows.filter((r) => r.id !== id)
  if (next.length > 0) return { ...doc, keptPromises: next }
  const copy = { ...doc }
  delete copy.keptPromises
  return copy
}

/** The foreign promises this document keeps, in the order they were marked. */
export function keptPromisesOf(doc: StudioDocument): KeptPromise[] {
  return doc.keptPromises ?? []
}

/* ---- Held Beats (measured silence associated with a Section) ------------ */

export interface HeldBeatStamp {
  id: string
  now: string
}

export interface HeldBeatIntegrityIssue {
  index: number
  id: string | null
  reason: 'id' | 'owner' | 'duration' | 'intention' | 'createdAt' | 'duplicate-id'
}

/** A valid ISO timestamp must parse and round-trip through Date without throwing. */
export function isValidIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0) return false
  const match = value.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,3}))?Z$/)
  if (!match) return false
  const time = Date.parse(value)
  if (!Number.isFinite(time)) return false
  const canonicalInput = `${match[1]}.${(match[2] ?? '').padEnd(3, '0')}Z`
  return new Date(time).toISOString() === canonicalInput
}

/** Report malformed local Held Beats without rewriting or silently normalising them. */
export function heldBeatIntegrity(doc: StudioDocument): HeldBeatIntegrityIssue[] {
  const sectionIds = new Set(doc.sections.map((section) => section.id))
  const seen = new Set<string>()
  const issues: HeldBeatIntegrityIssue[] = []
  for (const [index, beat] of (doc.heldBeats ?? []).entries()) {
    const id = typeof beat?.id === 'string' ? beat.id : null
    if (!id || id.trim().length === 0) issues.push({ index, id, reason: 'id' })
    else if (seen.has(id)) issues.push({ index, id, reason: 'duplicate-id' })
    else seen.add(id)
    if (typeof beat?.sectionId !== 'string' || !sectionIds.has(beat.sectionId)) {
      issues.push({ index, id, reason: 'owner' })
    }
    if (
      typeof beat?.durationSeconds !== 'number' ||
      !Number.isFinite(beat.durationSeconds) ||
      beat.durationSeconds <= 0
    ) {
      issues.push({ index, id, reason: 'duration' })
    }
    if (
      beat?.intention !== undefined &&
      (typeof beat.intention !== 'string' || beat.intention.trim().length === 0)
    ) {
      issues.push({ index, id, reason: 'intention' })
    }
    if (!isValidIsoTimestamp(beat?.createdAt)) issues.push({ index, id, reason: 'createdAt' })
  }
  return issues
}

/** Valid records only, preserving their document order; invalid local data remains untouched. */
export function validHeldBeats(doc: StudioDocument): HeldBeat[] {
  const bad = new Set(heldBeatIntegrity(doc).map((issue) => issue.index))
  return (doc.heldBeats ?? []).filter((_beat, index) => !bad.has(index))
}

export function heldBeatsForSection(doc: StudioDocument, sectionId: string): HeldBeat[] {
  return validHeldBeats(doc).filter((beat) => beat.sectionId === sectionId)
}

/** Add one valid record at the end of the document-owned order. Invalid input is a no-op. */
export function addHeldBeat(
  doc: StudioDocument,
  sectionId: string,
  durationSeconds: number,
  intention: string,
  stamp: HeldBeatStamp,
): StudioDocument {
  if (
    !doc.sections.some((section) => section.id === sectionId) ||
    stamp.id.trim().length === 0 ||
    (doc.heldBeats ?? []).some((beat) => beat.id === stamp.id) ||
    !Number.isFinite(durationSeconds) ||
    durationSeconds <= 0 ||
    !isValidIsoTimestamp(stamp.now)
  ) return doc
  const trimmed = intention.trim()
  const beat: HeldBeat = {
    id: stamp.id,
    sectionId,
    durationSeconds,
    createdAt: stamp.now,
  }
  if (trimmed.length > 0) beat.intention = trimmed
  return { ...doc, heldBeats: [...(doc.heldBeats ?? []), beat] }
}

export function updateHeldBeat(
  doc: StudioDocument,
  beatId: string,
  patch: { durationSeconds?: number; intention?: string },
): StudioDocument {
  if (
    patch.durationSeconds !== undefined &&
    (!Number.isFinite(patch.durationSeconds) || patch.durationSeconds <= 0)
  ) return doc
  let changed = false
  const heldBeats = (doc.heldBeats ?? []).map((beat) => {
    if (beat.id !== beatId) return beat
    const next = { ...beat }
    if (patch.durationSeconds !== undefined && patch.durationSeconds !== beat.durationSeconds) {
      next.durationSeconds = patch.durationSeconds
      changed = true
    }
    if (patch.intention !== undefined) {
      const intention = patch.intention.trim()
      if (intention.length > 0) {
        if (next.intention !== intention) changed = true
        next.intention = intention
      } else if (next.intention !== undefined) {
        delete next.intention
        changed = true
      }
    }
    return next
  })
  return changed ? { ...doc, heldBeats } : doc
}

/** Reorder two beats associated with the same Section; cross-Section moves are refused. */
export function reorderHeldBeat(doc: StudioDocument, beatId: string, toBeatId: string): StudioDocument {
  if (beatId === toBeatId) return doc
  const heldBeats = doc.heldBeats ?? []
  const from = heldBeats.findIndex((beat) => beat.id === beatId)
  const to = heldBeats.findIndex((beat) => beat.id === toBeatId)
  if (from < 0 || to < 0 || heldBeats[from]?.sectionId !== heldBeats[to]?.sectionId) return doc
  const next = [...heldBeats]
  const [moved] = next.splice(from, 1)
  if (!moved) return doc
  next.splice(to, 0, moved)
  return { ...doc, heldBeats: next }
}

export function removeHeldBeat(doc: StudioDocument, beatId: string): StudioDocument {
  const heldBeats = doc.heldBeats ?? []
  if (!heldBeats.some((beat) => beat.id === beatId)) return doc
  const next = heldBeats.filter((beat) => beat.id !== beatId)
  if (next.length === 0) {
    const copy = { ...doc }
    delete copy.heldBeats
    return copy
  }
  return { ...doc, heldBeats: next }
}

/** Remove every beat owned by a Section as part of that Section's Cut transition. */
export function removeHeldBeatsForSection(doc: StudioDocument, sectionId: string): StudioDocument {
  const heldBeats = doc.heldBeats ?? []
  if (!heldBeats.some((beat) => beat.sectionId === sectionId)) return doc
  const next = heldBeats.filter((beat) => beat.sectionId !== sectionId)
  if (next.length === 0) {
    const copy = { ...doc }
    delete copy.heldBeats
    return copy
  }
  return { ...doc, heldBeats: next }
}

/** Restore Cut-owned beats only when all ids and the owner are safe; otherwise no-op. */
export function restoreHeldBeats(
  doc: StudioDocument,
  sectionId: string,
  beats: readonly HeldBeat[],
): StudioDocument {
  if (beats.length === 0) return doc
  if (!doc.sections.some((section) => section.id === sectionId)) return doc
  const ids = new Set((doc.heldBeats ?? []).map((beat) => beat.id))
  if (
    beats.some(
      (beat) =>
        beat.sectionId !== sectionId ||
        ids.has(beat.id) ||
        beat.id.trim().length === 0 ||
        !Number.isFinite(beat.durationSeconds) ||
        beat.durationSeconds <= 0 ||
        (beat.intention !== undefined &&
          (typeof beat.intention !== 'string' || beat.intention.trim().length === 0)) ||
        !isValidIsoTimestamp(beat.createdAt),
    ) ||
    new Set(beats.map((beat) => beat.id)).size !== beats.length
  ) return doc
  return { ...doc, heldBeats: [...(doc.heldBeats ?? []), ...beats.map((beat) => structuredClone(beat))] }
}

/* ---- Two Clocks (ADR 0015) ---------------------------------------------- */
/* Nothing new is computed here. Both numbers already existed and were already shown,
 * just apart: the reading pace is the core's own default tempo, and the speaking pace
 * is the tempo the spoken formats already carry. Two Clocks puts them side by side so
 * "reads short, plays long" is visible by simple comparison. */

/** The pace a page is READ at — the core's own default (and the newsletter's tempo). */
export const READING_WPM = DEFAULT_WPM

/**
 * The pace a page is SPOKEN at — the value the video formats already set as their
 * `tempoWpm`. It lives here (not in the packs) only as the FALLBACK for a format that
 * doesn't name a spoken tempo of its own; a format that does always wins.
 */
export const SPEAKING_WPM = 150

/** The two paces one document is measured at. */
export interface ClockTempos {
  readingWpm: number
  speakingWpm: number
}

/**
 * Which of a Format's numbers is which clock, read straight off the Format DATA: a
 * SPOKEN format's own `tempoWpm` is the speaking clock; a read format's is the reading
 * clock. The clock the format does not name falls back to the core pace.
 *
 * The key is `isSpokenSurface` (ADR 0081), the studio's ONE answer to "are this
 * format's words said aloud". Until ADR 0169 this asked `lengthUnit === 'run-min' ||
 * 'sec'` instead — a second, coincidental spelling of the same question that happened
 * to agree with the predicate for every Format the packs declare, and would have
 * silently disagreed the day one measured a spoken format in words. `formatScope`'s
 * guard now fails the build if any Format makes the two disagree.
 *
 * `pace` is the WRITER's own answer, studio-wide (`pace.ts`, N6). It is optional and
 * absent by default, so every existing caller behaves exactly as it did; where a
 * number is present it REPLACES the Format's for that clock, because the point of the
 * setting is that this writer does not read or speak at the published average. It is
 * resolved here rather than at each surface so a total can never disagree with its own
 * parts — the status bar, the target readout, a marked Short's estimated length, the
 * chapter list and the handed-off files all reach this one function.
 */
export function clockTempos(
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): ClockTempos {
  const own = format?.tempoWpm
  const base: ClockTempos =
    !format || own === undefined
      ? { readingWpm: READING_WPM, speakingWpm: SPEAKING_WPM }
      : isSpokenSurface(format)
        ? { readingWpm: READING_WPM, speakingWpm: own }
        : { readingWpm: own, speakingWpm: SPEAKING_WPM }
  const mine = normalisePaceDefaults(pace)
  return {
    readingWpm: mine.readingWpm ?? base.readingWpm,
    speakingWpm: mine.speakingWpm ?? base.speakingWpm,
  }
}

/**
 * The pace a Format's OWN length unit is counted at — the number behind the status
 * bar's "5 min run" / "698 words" ticker.
 *
 * It is `clockTempos` read from one more angle rather than a fourth answer: a SPOKEN
 * format's ticker is the SPEAKING clock; anything else is read, so its ticker is the
 * reading clock. Both come from the same resolution and now the same predicate
 * (ADR 0169), which is what stops the ticker disagreeing with the Two Clocks
 * readout printed beside it — the exact defect the N6 walkthrough caught, with the bar
 * reading "Speaking ≈ 7 min" and "5 min run" at the same moment.
 *
 * With no pace of the writer's own it returns exactly what the old inline
 * `format?.tempoWpm ?? DEFAULT_WPM` returned, for every Format the packs declare.
 */
export function formatClockWpm(
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): number {
  const { readingWpm, speakingWpm } = clockTempos(format, pace)
  return isSpokenSurface(format) ? speakingWpm : readingWpm
}

/** Both clocks for one document, with the pace each was counted at. */
export interface TwoClocks extends ClockTempos {
  readingMinutes: number
  speakingMinutes: number
  heldSeconds: number
}

/** The whole document on both clocks (the same runtime proxy, at two paces). */
export function documentTwoClocks(
  doc: StudioDocument,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): TwoClocks {
  const { readingWpm, speakingWpm } = clockTempos(format, pace)
  return {
    readingWpm,
    speakingWpm,
    readingMinutes: documentRuntimeMinutes(doc, readingWpm),
    speakingMinutes: documentPlayableRuntimeMinutes(doc, speakingWpm, format),
    heldSeconds: heldBeatSeconds(doc, format),
  }
}

/** "Reading ≈ 5 min · Speaking ≈ 8 min" — the side-by-side readout. */
export function formatTwoClocks(clocks: TwoClocks): string {
  return `Reading ≈ ${formatMinutes(clocks.readingMinutes)} · Speaking ≈ ${formatMinutes(
    clocks.speakingMinutes,
  )}`
}

/* ---- the honest clock (ADR 0042) ----------------------------------------------- */

/**
 * Which rung of the pace ladder (ADR 0034/N6) answered a pace-bearing figure: this
 * script's OWN target beats the writer's studio-wide pace, which beats the Format's own
 * labelled clock. `document.ts` only ever resolves as far as `'writer' | 'format'` —
 * a runtime target is a document-level record `targets.ts` owns, one layer up, so
 * `paceBasis` there (which composes `speakingClockBasis` below) is the only place
 * `'target'` is ever returned.
 */
export type PaceRung = 'target' | 'writer' | 'format'

/** One pace-bearing figure's basis (ADR 0042 §1): the number, which rung answered, and
 *  the one sentence every surface renders instead of writing its own prose. */
export interface PaceBasis {
  /** The resolved words-a-minute this figure was counted at. */
  wpm: number
  rung: PaceRung
  /** The number and where it came from, as ONE complete, citation-bearing sentence. */
  sentence: string
  /** True exactly when `sentence` carries the Arabic caution (ADR 0042 §2). Never
   *  changes `wpm` — gates a sentence, not an arithmetic. */
  caution: boolean
}

/**
 * The SPEAKING clock's basis, resolved as far as `document.ts` can see it: the writer's
 * studio-wide pace beats the Format's own labelled clock (`targets.ts`'s `paceBasis`
 * adds the nearer, document-own TARGET rung on top of this).
 *
 * The Arabic caution (ADR 0042 §2) gates on exactly the three facts the ADR names, all
 * mechanical: (a) the manuscript is predominantly Arabic script, (b) this rung is
 * `'format'` — the writer has set no pace of their own, and (c) the resolved number IS
 * the English-cited constant (`SPEAKING_WPM`, which is the same 150 the video Formats'
 * own `tempoSource` cites) — never a language field, never a different number.
 */
export function speakingClockBasis(
  doc: StudioDocument,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): PaceBasis {
  const wpm = clockTempos(format, pace).speakingWpm
  if (normalisePaceDefaults(pace).speakingWpm !== undefined) {
    return { wpm, rung: 'writer', caution: false, sentence: `at ${wpm} words a minute — your pace.` }
  }
  const englishCited = wpm === SPEAKING_WPM
  const caution = englishCited && documentIsPredominantlyArabic(doc)
  if (caution) {
    return {
      wpm,
      rung: 'format',
      caution: true,
      sentence:
        `at ${wpm} words a minute — an English pace. Measured Arabic reads at ` +
        `${ARABIC_SPEAKING_BAND}; set your own pace to make these times yours.`,
    }
  }
  const cited = format?.tempoSource ? ` ${format.tempoSource}` : ''
  return { wpm, rung: 'format', caution: false, sentence: `at ${wpm} words a minute — the Format's clock.${cited}` }
}

/**
 * What the two numbers actually counted, in one plain sentence — the label that must
 * ride with any proxy (ADR 0004). Never a verdict, just the method.
 *
 * The speaking half renders `speakingClockBasis`'s own sentence (ADR 0042 §1) rather
 * than restating the number in this function's own words, so the tooltip and the basis
 * every other surface states can never drift apart; the reading half has no target rung
 * and no Arabic band to caution against (`ARABIC_SPEAKING_BAND` is a SPEAKING figure —
 * reading aloud — never a silent-reading one), so it states only which of the two rungs
 * it has (writer or Format) plainly.
 */
export function twoClocksMethod(
  doc: StudioDocument,
  format: Format | null | undefined,
  clocks: TwoClocks,
  pace: PaceDefaults | undefined = undefined,
): string {
  const speaking = speakingClockBasis(doc, format, pace)
  const readingIsOwn = normalisePaceDefaults(pace).readingWpm !== undefined
  const reading = `reading at ${clocks.readingWpm} words a minute${readingIsOwn ? ' (your pace)' : ''}.`
  const held =
    clocks.heldSeconds > 0
      ? ` Speaking includes ${formatHeldSeconds(clocks.heldSeconds)} of held silence you entered; reading excludes it.`
      : ' No held silence is counted.'
  return `Counted from your words: ${reading} Speaking ${speaking.sentence}${held}`
}

/**
 * What the READING number counted, for a Format whose words are never said out loud
 * (ADR 0169). The same sentence `twoClocksMethod` above builds for its reading half,
 * without the speaking half — because for a Newsletter, Thread or Article there is no
 * speaking half: the studio would be quoting a pace for a delivery that never happens.
 *
 * It carries no held-silence clause either. Held beats are a spoken instrument, and the
 * two written Formats that could reach this sentence declare no `held-beats` lane.
 */
export function readingClockMethod(
  clocks: TwoClocks,
  pace: PaceDefaults | undefined = undefined,
): string {
  const readingIsOwn = normalisePaceDefaults(pace).readingWpm !== undefined
  return `Counted from your words: reading at ${clocks.readingWpm} words a minute${
    readingIsOwn ? ' (your pace)' : ''
  }.`
}

/** A fresh empty section with a stable id — for "add a section". */
export function blankSection(title = ''): Section {
  return { id: newId(), title, body: '' }
}

/** Insert `section` at `index` (clamped into range). Returns a new doc. */
export function insertSectionAt(
  doc: StudioDocument,
  section: Section,
  index: number,
): StudioDocument {
  const i = Math.max(0, Math.min(index, doc.sections.length))
  const sections = [...doc.sections]
  sections.splice(i, 0, section)
  return { ...doc, sections }
}

/** Remove a section by id. Returns the SAME doc reference (no-op) if not found. */
export function removeSection(doc: StudioDocument, id: string): StudioDocument {
  if (!doc.sections.some((s) => s.id === id)) return doc
  return { ...doc, sections: doc.sections.filter((s) => s.id !== id) }
}

/**
 * Drop one section's birth record (ADR 0149) — the deletion sweep's move, beside
 * `removeDeliverablesForSection` and friends: a removed derived section leaves no link
 * keyed to a section that is no longer there. Residue-free: the last entry takes the
 * key with it. Returns the SAME document when there was nothing to remove, so a caller
 * can tell a no-op from a write (the `removeSection` contract).
 */
export function removeSectionLink(doc: StudioDocument, sectionId: string): StudioDocument {
  const links = doc.sectionLinks
  if (links === undefined || !(sectionId in links)) return doc
  const next = { ...links }
  delete next[sectionId]
  if (Object.keys(next).length === 0) {
    const cleared = { ...doc }
    delete cleared.sectionLinks
    return cleared
  }
  return { ...doc, sectionLinks: next }
}

/* ---- Materials (a first-class linked sibling of the draft) --------------- */
/* These mirror the section helpers above: pure, they read `doc.materials ?? []`
 * (the field is optional so older docs load fine), return a NEW doc, and mutate
 * nothing. */

/** A fresh empty material with a stable id — for "add a material". */
export function blankMaterial(): MaterialItem {
  return { id: newId(), title: '', sources: [], body: '' }
}

/** A fresh empty source row with a stable id — for "add a source". */
export function blankMaterialSource(): MaterialSource {
  return { id: newId(), text: '' }
}

/** Append `item` to the document's materials. Returns a new doc. */
export function addMaterial(doc: StudioDocument, item: MaterialItem): StudioDocument {
  return { ...doc, materials: [...(doc.materials ?? []), item] }
}

/** Read a material's sources tolerantly — a damaged or absent array reads as none. */
export function sourcesOf(material: MaterialItem): readonly MaterialSource[] {
  return Array.isArray(material.sources) ? material.sources : []
}

/**
 * The source lines a material actually records — trimmed, blanks dropped, in the
 * writer's own order. Every surface that LISTS a material's sources (the markdown
 * export's `## Sources` block, a description's sources block) reads this one function
 * rather than reaching into the array itself, so "what counts as a recorded source" has
 * one definition (ADR 0051 — one formula, one place).
 */
export function materialSourceTexts(material: MaterialItem): string[] {
  return [material.address ?? '', ...sourcesOf(material).map((source) => source.text)]
    .map((text) => text.trim())
    .filter((text) => text.length > 0)
}

/**
 * A material's ONE-LINE attribution — `Title — first source`, or whichever of the two
 * exists. This is what a quote card, a lower third and the hand-off page put under a
 * quotation, and it was four separate copies of the same six lines before ADR 0170
 * (`deliverableExports.ts`, `HandoffView.tsx`, `ScreenNotesView.tsx`, `PreviewLens.tsx`).
 *
 * It names the FIRST source, not all of them, and that is a decision rather than a
 * shortcut: an attribution line is one line of screen furniture, and a material resting
 * on six sources would render six citations under a quotation nobody can read. The
 * writer orders the list, so the first row is the one they put first, and every quote
 * card already lets them type their own attribution over the derived one
 * (`ScreenNotesView.tsx`) — so nothing here is lost, only defaulted.
 *
 * `isolate` wraps each part for bidi (`deliverableExports.ts` passes `isolateAuto`);
 * plain in-app surfaces pass nothing.
 */
export function materialAttribution(
  material: MaterialItem,
  isolate: (text: string) => string = (text) => text,
): string {
  const title = material.title.trim()
  const source = materialSourceTexts(material)[0] ?? ''
  if (title && source) return `${isolate(title)} — ${isolate(source)}`
  return isolate(title || source)
}

/**
 * A material as ONE CREDIT-LIST ENTRY — `Title — every source it records`, joined with
 * `; `. This is the other half of `materialAttribution`, and the difference between
 * them is the whole point of ADR 0170: a credit list is where the whole list belongs (a
 * description's sources block, the research hand-off file), an attribution line under a
 * quotation is where one of them does. Whitespace inside each part is flattened, so a
 * citation pasted across two lines still credits on one.
 */
export function materialCredit(material: MaterialItem): string {
  const title = material.title.trim().replace(/\s+/g, ' ')
  const sources = materialSourceTexts(material).map((text) => text.replace(/\s+/g, ' '))
  if (title && sources.length > 0) return `${title} — ${sources.join('; ')}`
  return title || sources.join('; ')
}

/** Patch a material's fields. Returns the same doc reference if nothing matched. */
export function updateMaterial(
  doc: StudioDocument,
  id: string,
  patch: { title?: string; sources?: MaterialSource[]; body?: string; file?: MaterialFile; address?: string; kind?: string },
): StudioDocument {
  const materials = doc.materials ?? []
  let changed = false
  const next = materials.map((m) => {
    if (m.id !== id) return m
    changed = true
    return { ...m, ...patch }
  })
  if (!changed) return doc
  const updated = { ...doc, materials: next }
  if (patch.body === undefined) return updated
  // Both records anchored into this body move together: the links, and the marks a
  // writer made before any draft existed (ADR 0228).
  return reanchorMarkedPassagesForMaterial(
    reanchorPassageLinksForMaterial(updated, id, patch.body),
    id,
    patch.body,
  )
}

/* ---- one material's sources: add, edit, remove, reorder ------------------------
 * Four pure ops rather than one `updateMaterial(id, { sources })` call from the UI, for
 * the same reason the section helpers exist: the rule for each act lives once, here,
 * where a test can reach it, instead of being rebuilt inside a component. Each returns
 * the SAME doc reference when it changes nothing, which is what lets the provider skip
 * an empty undo step.
 */

function withSources(
  doc: StudioDocument,
  materialId: string,
  next: (sources: readonly MaterialSource[]) => MaterialSource[] | null,
): StudioDocument {
  const materials = doc.materials ?? []
  const material = materials.find((m) => m.id === materialId)
  if (!material) return doc
  const replacement = next(sourcesOf(material))
  if (replacement === null) return doc
  return {
    ...doc,
    materials: materials.map((m) => (m.id === materialId ? { ...m, sources: replacement } : m)),
  }
}

/** Append one empty source row to a material. Returns the new row's id, or null. */
export function addMaterialSource(
  doc: StudioDocument,
  materialId: string,
  source: MaterialSource,
): StudioDocument {
  return withSources(doc, materialId, (sources) => [...sources, source])
}

/** Rewrite one source row's text. */
export function updateMaterialSource(
  doc: StudioDocument,
  materialId: string,
  sourceId: string,
  text: string,
): StudioDocument {
  return withSources(doc, materialId, (sources) => {
    if (!sources.some((source) => source.id === sourceId)) return null
    return sources.map((source) => (source.id === sourceId ? { ...source, text } : source))
  })
}

/** Take one source row off a material. */
export function removeMaterialSource(
  doc: StudioDocument,
  materialId: string,
  sourceId: string,
): StudioDocument {
  return withSources(doc, materialId, (sources) => {
    if (!sources.some((source) => source.id === sourceId)) return null
    return sources.filter((source) => source.id !== sourceId)
  })
}

/**
 * Move one source row by `delta` places (−1 up, +1 down). Clamped rather than wrapped:
 * pressing Up on the first row does nothing and returns the same doc, so the control
 * can be disabled from the same fact rather than from a second rule.
 */
export function moveMaterialSource(
  doc: StudioDocument,
  materialId: string,
  sourceId: string,
  delta: number,
): StudioDocument {
  return withSources(doc, materialId, (sources) => {
    const from = sources.findIndex((source) => source.id === sourceId)
    if (from === -1) return null
    const to = from + delta
    if (to < 0 || to >= sources.length) return null
    const next = [...sources]
    const [moved] = next.splice(from, 1)
    if (moved === undefined) return null
    next.splice(to, 0, moved)
    return next
  })
}

/**
 * THE RIGHTS AND SOURCING FIELDS' OWN LABELS, exactly as they read on screen before
 * ADR 0170 retired them (`MaterialReader.tsx`'s `MaterialFacts`). The migration below
 * carries each field's text into the sources list under the label the writer already
 * saw beside it — the words are the writer's, and the label is the one they were typed
 * under, so nothing is composed and nothing is guessed.
 *
 * Order is the order the panel showed them in: Sourcing's three, then Rights' three.
 */
const RETIRED_MATERIAL_FACTS: readonly { key: keyof LegacyMaterialFields; label: string }[] = [
  { key: 'acquisition', label: 'How you got this' },
  { key: 'accessLimits', label: 'Access limits' },
  { key: 'unknowns', label: 'What you don’t know about this' },
  { key: 'licenceSource', label: 'Licence' },
  { key: 'licenceNote', label: 'Restrictions' },
  { key: 'expiresOn', label: 'Expires' },
]

/**
 * Read one material forward from every shape it has ever had (ADR 0170) — the ONE
 * definition of that fold, called both by the `.ktb` reader (`ktb.ts`) and by the
 * open path (`migrateLegacyMaterials` below), so a file and a stored document can
 * never migrate two different ways.
 *
 * What it does, in order:
 *
 *  1. A material that already carries a `sources` array is returned untouched. That
 *     makes the whole thing IDEMPOTENT — running it twice is running it once — which
 *     is the property that lets it live on the open path with no "have I migrated yet"
 *     flag anywhere (the same posture `migrateDocTakes` takes).
 *  2. The legacy `source` line becomes the first source row, when it holds anything.
 *  3. Each of the six retired Sourcing/Rights facts that holds anything becomes its
 *     OWN source row, `Label: what the writer typed`. They are not dropped: ADR 0080
 *     shipped them, writers typed into them, and a retirement that silently deleted
 *     those words would be the one thing this repository's data posture refuses. They
 *     land somewhere the writer can read, edit and delete them, which invisible
 *     carried-through residue would not be. The ADR states this trade in its own words.
 *
 * Pure except for minting ids (like `blankMaterial`), so the state layer can apply it
 * on open without touching `updatedAt` or marking the document dirty.
 */
export function migrateLegacyMaterial(material: MaterialItem & LegacyMaterialFields): MaterialItem {
  if (Array.isArray(material.sources)) return material
  const rows: MaterialSource[] = []
  const legacy = material.source?.trim() ?? ''
  if (legacy) rows.push({ id: newId(), text: legacy })
  for (const fact of RETIRED_MATERIAL_FACTS) {
    const value = material[fact.key]?.trim() ?? ''
    if (value) rows.push({ id: newId(), text: `${fact.label}: ${value}` })
  }
  const next: MaterialItem & LegacyMaterialFields = { ...material, sources: rows }
  delete next.source
  for (const fact of RETIRED_MATERIAL_FACTS) delete next[fact.key]
  return next
}

/**
 * Read every material in a document forward (ADR 0170). Returns the SAME document
 * reference when nothing needed folding, so the open path can apply it unconditionally
 * without churning React state or the edit ledger.
 */
export function migrateLegacyMaterials(doc: StudioDocument): StudioDocument {
  const materials = doc.materials ?? []
  if (materials.every((material) => Array.isArray(material.sources))) return doc
  return { ...doc, materials: materials.map(migrateLegacyMaterial) }
}

/**
 * Fold a legacy freeform `notes` string into the Materials model — lossless (Charter:
 * nothing is lost) and idempotent. If `notes` is non-empty AND there are no materials
 * yet, move it into one material titled "Notes" and clear `notes`; otherwise return
 * the doc unchanged. Pure except for minting one id (like `blankMaterial`), so the
 * state layer can apply it on open without touching `updatedAt` or marking dirty.
 */
export function migrateLegacyNotes(doc: StudioDocument): StudioDocument {
  const notes = doc.notes ?? ''
  if (notes.length === 0) return doc
  if ((doc.materials ?? []).length !== 0) return doc
  return {
    ...doc,
    materials: [{ id: newId(), title: 'Notes', sources: [], body: notes }],
    notes: '',
  }
}

/**
 * The lanes that exist — the sorted, de-duped union of every section's threads. Drives
 * the manuscript's Lanes control, where picking one "solos" that thread. Reads a
 * missing `threads` as `[]`, and returns `[]` when nothing is tagged yet.
 */
export function documentThreads(doc: StudioDocument): string[] {
  const seen = new Set<string>()
  for (const section of doc.sections) {
    for (const thread of section.threads ?? []) seen.add(thread)
  }
  return [...seen].sort((a, b) => a.localeCompare(b))
}

/**
 * Every section carrying this keyword, in document order (ADR 0079, IDE-001/002) — the
 * "click a keyword → every section it's on" index the Inspector's Keywords card needed
 * and did not have. `documentThreads` above already aggregates the document's keywords
 * for the suggestion list; this answers the reverse question for ONE of them, reusing
 * the same `section.threads` field rather than a second index.
 */
export function sectionsWithThread(doc: StudioDocument, thread: string): Section[] {
  return doc.sections.filter((section) => (section.threads ?? []).includes(thread))
}

/**
 * EVERY KEYWORD ONE DOCUMENT CARRIES (ADR 0228) — its sections' and its marked
 * passages', sorted and de-duped as one list.
 *
 * `documentThreads` above reads only the sections, which was the whole vocabulary until
 * a passage could carry a keyword too. Both halves are one word in one job, so the
 * picker in the material reader and the Inspector's Keywords card offer the same list.
 */
export function documentKeywords(doc: StudioDocument): string[] {
  const seen = new Set<string>(documentThreads(doc))
  for (const passage of doc.markedPassages ?? []) {
    for (const keyword of passage.keywords) seen.add(keyword)
  }
  return [...seen].sort((a, b) => a.localeCompare(b))
}

/**
 * The same reading over the whole job — the documents the CALLER loaded, the posture
 * `findJobObservations` takes for the same reason: the studio holds summaries, not every
 * body, so nothing here reaches for a document that is not in hand.
 */
export function jobKeywords(docs: readonly StudioDocument[]): string[] {
  const seen = new Set<string>()
  for (const doc of docs) {
    for (const keyword of documentKeywords(doc)) seen.add(keyword)
  }
  return [...seen].sort((a, b) => a.localeCompare(b))
}

/** Total words across every section body (via the core length engine). */
export function documentWordCount(doc: StudioDocument): number {
  return doc.sections.reduce((sum, s) => sum + countWords(s.body), 0)
}

/**
 * The manuscript's length in CHARACTERS as a reader counts them — grapheme clusters,
 * the same rule every counted slot uses (`caps.ts`, ADR 0208).
 *
 * The twin of `documentWordCount` above, and it exists for the same reason: a Format
 * whose length unit is `'chars'` is measured in the thing its destination measures,
 * and no arithmetic over words and minutes can produce that number.
 */
export function documentCharacterCount(doc: StudioDocument): number {
  return doc.sections.reduce((sum, s) => sum + countGraphemes(s.body), 0)
}

/**
 * More than half the manuscript's letters are Arabic script (ADR 0042 §2).
 *
 * The ONE threshold named here, on purpose, so nothing hides a number inside a
 * condition: over 0.5 is "predominantly", any share at or under it is not. It gates
 * ONE thing — whether the pace basis sentence below adds the Arabic caution — and never
 * changes a count, a runtime minute or a word budget. No language is stored anywhere;
 * this is recomputed from the writer's own words every time it is asked.
 */
export const PREDOMINANTLY_ARABIC_SHARE = 0.5

/**
 * Is this document's manuscript predominantly Arabic script? See `PREDOMINANTLY_ARABIC_SHARE`.
 *
 * Summed per-section rather than joined into one string first (ADR 0131): the joined
 * manuscript is a fresh ~whole-document string on every call (any one section's edit
 * changes it), which would defeat `arabicLetterCounts`' own content-keyed cache in
 * `searchNormalization.ts` — that cache only pays off when the SAME text is asked about
 * again, and a single section's body is exactly that for every section the writer did not
 * just touch. Summing `{letters, arabicLetters}` counts across sections and dividing once
 * is the identical fraction a single scan of the join would produce (a ratio of sums, not
 * an average of per-section ratios — see `arabicLetterCounts`' own doc comment).
 */
/**
 * Does the manuscript carry ANY Arabic at all? The real condition for the Arabic
 * spelling check, which is about individual words and so helps a mostly-English script
 * with one Arabic passage exactly as much as an Arabic one — where
 * `documentIsPredominantlyArabic` above is the right gate for a manuscript-level
 * judgement like the speaking clock's caution (ADR 0042 §2) and the wrong one here.
 */
export function documentHasArabic(doc: StudioDocument): boolean {
  return doc.sections.some((section) => arabicLetterCounts(section.body).arabicLetters > 0)
}

export function documentIsPredominantlyArabic(doc: StudioDocument): boolean {
  let letters = 0
  let arabicLetters = 0
  for (const section of doc.sections) {
    const counts = arabicLetterCounts(section.body)
    letters += counts.letters
    arabicLetters += counts.arabicLetters
  }
  return letters > 0 && arabicLetters / letters > PREDOMINANTLY_ARABIC_SHARE
}

/** Total runtime minutes across every section body at a given tempo (honest proxy — ADR 0004). */
export function documentRuntimeMinutes(doc: StudioDocument, wpm: number): number {
  return doc.sections.reduce((sum, s) => sum + runtimeMinutesForText(s.body, wpm), 0)
}

/**
 * Does this Format declare the held-beats lane (ADR 0017)? Exported so the span derivers
 * in `derivedSpans.ts` read the same one predicate rather than repeating the lane check.
 */
export function declaresHeldBeats(format: Format | null | undefined): boolean {
  return format?.timelineLanes.includes('held-beats') === true
}

/** Exact valid writer-entered seconds, enabled only by Format data. */
export function heldBeatSeconds(doc: StudioDocument, format: Format | null | undefined): number {
  if (!declaresHeldBeats(format)) return 0
  return validHeldBeats(doc).reduce((total, beat) => total + beat.durationSeconds, 0)
}

/** The same, for one section. */
export function heldBeatSecondsIn(doc: StudioDocument, sectionId: string, format: Format | null | undefined): number {
  if (!declaresHeldBeats(format)) return 0
  return validHeldBeats(doc)
    .filter((beat) => beat.sectionId === sectionId)
    .reduce((total, beat) => total + beat.durationSeconds, 0)
}

/** Word-derived speaking proxy plus exact writer-entered held silence. */
export function documentPlayableRuntimeMinutes(
  doc: StudioDocument,
  wpm: number,
  format: Format | null | undefined,
): number {
  // A Format whose parts have lengths adds up its parts' (ADR 0238).
  if (plansLengths(format)) return doc.sections.reduce((sum, section) => sum + sectionPlayableRuntimeMinutes(doc, section, wpm, format), 0)
  return documentRuntimeMinutes(doc, wpm) + heldBeatSeconds(doc, format) / 60
}

export function formatHeldSeconds(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0
  return `${Number.isInteger(safe) ? safe : Number(safe.toFixed(2))} sec`
}

/** Total words across the MARKED sections only — the Reels lens header's first fact. */
export function reelWordCount(doc: StudioDocument): number {
  return reelSections(doc).reduce((sum, s) => sum + countWords(s.body), 0)
}

/**
 * How long ONE section plays: its own words at a pace, plus its own exact held silence
 * (ADR 0017). The same honest proxy the whole document is measured with, scoped to one
 * section — never a different formula (ADR 0004).
 *
 * It exists because a marked Short is one section and a writer comparing four of them
 * needs each one's length, not the total (ADR 0030). `reelRuntimeMinutes` below reduces
 * over it rather than repeating the arithmetic, so the parts always add up to the whole.
 *
 * Where the Format's parts have a length of their own, it is that (`plannedLength.ts`, ADR 0238).
 */
export function sectionPlayableRuntimeMinutes(
  doc: StudioDocument,
  section: Section,
  wpm: number,
  format?: Format | null,
): number {
  const heldSeconds = heldBeatSecondsIn(doc, section.id, format)
  if (plansLengths(format)) return (partLength(section, format, wpm, heldSeconds)?.seconds ?? 0) / 60
  return runtimeMinutesForText(section.body, wpm) + heldSeconds / 60
}

/** A section's time as the Outline and the lanes state it: its words', which leave its held
 *  silence out, or where parts have a length of their own, that (ADR 0238). */
export const sectionMinutes = (doc: StudioDocument, section: Section, wpm: number, format: Format | null | undefined): number =>
  plansLengths(format) ? sectionPlayableRuntimeMinutes(doc, section, wpm, format) : runtimeMinutesForText(section.body, wpm)

/**
 * Total runtime minutes across the MARKED sections only, at a given tempo — the same
 * honest proxy the status bar uses, measured over just the marked material (ADR 0004).
 */
export function reelRuntimeMinutes(
  doc: StudioDocument,
  wpm: number,
  format?: Format | null,
): number {
  return reelSections(doc).reduce(
    (sum, section) => sum + sectionPlayableRuntimeMinutes(doc, section, wpm, format),
    0,
  )
}

/**
 * FRONT TIME of one section: where it STARTS on the running clock, in whole seconds from
 * the start of the video, counted by summing the PLAYABLE runtime of every section before
 * it in document order (ADR 0051). The first section is always 0.
 *
 * The per-section length is `sectionPlayableRuntimeMinutes` — the one formula the whole
 * studio measures a section with (words at the pace + that section's held silence, ADR
 * 0017) — summed by the one cumulative primitive `frontTimes`. So a position and the
 * durations it adds up can never disagree (ADR 0004), and it equals the section's own
 * YouTube chapter start (`derivedChapters`), which is the same arithmetic.
 *
 * It exists because a marked Short is one section on that spine, so "when does this short
 * appear?" is well-defined (ADR 0030). A section not in the document has no position and
 * gets 0 rather than a guess.
 */
export function sectionFrontTimeSeconds(
  doc: StudioDocument,
  section: Section,
  wpm: number,
  format?: Format | null,
): number {
  const index = doc.sections.findIndex((candidate) => candidate.id === section.id)
  if (index < 0) return 0
  const seconds = doc.sections.map(
    (candidate) => sectionPlayableRuntimeMinutes(doc, candidate, wpm, format) * 60,
  )
  return frontTimes(seconds).starts[index] ?? 0
}
