/**
 * Katib core — the shared type vocabulary.
 *
 * Ported from the `tableread` prototype's model, trimmed to what the monorepo
 * skeleton actually uses (ADR 0010). The RETIRED concepts are deliberately not
 * brought over: no `Mode` / `WriteView` (ADR 0003 retires modes) and no cosmetic
 * status scores (ADR 0004). The document / version / take / cut model grows here
 * with the walking skeleton (roadmap Phase 1) and the core domain (Phase 2).
 *
 * The two closed enums below — length unit and editor surface — are owned by the
 * core. A Format CHOOSES from them; a pack never extends them. That is the guard
 * against pack drift (ADR 0002: formats are DATA resolved by a registry).
 */

export type LengthUnit =
  | 'run-min'
  | 'sec'
  | 'read-min'
  | 'words'
  | 'chars'
  | 'posts'
  | 'lines'

export type EditorSurface =
  | 'prose'
  | 'teleprompter'
  | 'post-composer'
  | 'grid'
  | 'oneliners'
  | 'fountain'

/**
 * The closed set of checks the writing-checks engine runs (`checks.ts`).
 *
 * It lives HERE, beside `LengthUnit` and `EditorSurface`, because a Format now DECLARES
 * which of them run over a document written in it (`Format.checkIds`, ADR 0191) — so the
 * set is part of the vocabulary a pack chooses from, exactly like the other two closed
 * enums this file owns. Core owns it; a pack never extends it. `checks.ts` re-exports it,
 * so every existing importer is untouched.
 */
export type CheckId =
  | 'filler'
  | 'echo'
  | 'weak-opening'
  | 'number'
  | 'cliche'
  | 'filter-word'
  | 'coverage'
  | 'bidi'
  | 'arabic'
  // The writer's own declared constraints (ADR 0187).
  | 'constraint'
  // The copy checks (ADR 0191). The first two read the job's brief — the terms the
  // client says the copy must carry and the ones it may never — and the third reads a
  // word list of superlative claims.
  | 'must-say'
  | 'must-not-say'
  | 'superlative'
  // A name on the project's list written in more than one form (ADR 0257 VD-4). Its code is
  // `writtenForms.ts`, loaded when the checks run.
  | 'consistency'
  // An exact quote whose words are no longer its source's (ADR 0257 VD-5, `exactQuotes.ts`).
  | 'quote'
  // Words the writer marked as needing a source (ADR 0257 VD-15, `sourcesOfLines.ts`).
  | 'source-need'
  // A use of a motif that breaks the writer's own rule for it (ADR 0257 VD-16, `motifs.ts`).
  | 'motif'
  // A word the writer asked to be shown wherever the piece uses it (ADR 0257 VD-17).
  | 'review-list'
  // A place that says a fact as it was. No check makes it: it is what an Ignore on such a place is kept
  // under (ADR 0259 point 5, `ignoredPlaces.ts`).
  | 'fact'
  // The three the JOB makes rather than a passage (ADR 0193). They are check ids like
  // every other, so the Findings panel groups, filters and counts them with no special
  // case; what differs is where they come from. They are NEITHER declarable NOR
  // universal, because a Format is the wrong thing to ask: the question they answer is
  // about the whole job — the source document and every asset cut from it — so what
  // turns them on is `ProjectType.jobObservations`, and `runChecks` never produces one.
  | 'pillar'
  | 'payoff'
  | 'proof'
  // What one language's version of a section carries and the other lacks (ADR 0203).
  | 'translation'

export type TimelineLane =
  | 'sections'
  | 'threads'
  | 'promises'
  // The phrases the writer repeats on purpose, a tick at each use (ADR 0257 VD-16).
  | 'motifs'
  | 'curves'
  | 'reels'
  | 'held-beats'
  // Takes — the alternates kept for a section. Added N5, because it was the ONE
  // reading of the document with no cross-section view anywhere: threads, promises,
  // held beats and Shorts all have a lane, but takes were Inspector-only, one section
  // at a time (interaction QA finding 12). `sections` and `reels` stay in the union —
  // a Format may still declare them, and a document on disk may — but as of N5 none of
  // the three first-party Formats asks for either; see `packages/packs/src/formats.ts`.
  | 'takes'
  // Stages — the awareness-ladder ribbon (ADR 0216). The page's blocks in document
  // order, each showing the rung of the reader's ladder the writer marked it for, so a
  // long persuasive page can be read as the sequence of stages it climbs rather than as
  // one column of prose. It is the archive's own mapping of that overlay onto this
  // studio: "Structure overlays (awareness stages, framework beats) | Promise primitive
  // + timeline shelf | Repurpose as 'beat/stage coverage' lanes on a sales page"
  // (`docs/_archive/2026-08-12/studio-vision/market-research/
  // research-2026-08-11-copywriting-deliverables.md` line 183). Nothing is counted and nothing is
  // missing: a block the writer has not marked simply does not appear, exactly as an
  // untagged section does not appear in `threads` (ADR 0004).
  | 'stages'
  // Exposure — the footage-coverage bar (P7 Feature B, ADR 0095). A 1-D positioned bar
  // over the video's own estimated runtime showing which passages have footage marked
  // (`shotCoverage`, ADR 0078) and where the gaps are — a gap is left as a plain,
  // unmarked stretch of the bar, never a separate warning object. Not called "Coverage":
  // that word is already the Findings check for empty and short sections (`findCoverage`).
  | 'exposure'

/* ---- the counted slot: a cap somebody else published (ADR 0208) ------------
 * The SHAPES live here, with the rest of the shared vocabulary; the counting and
 * the sentences live in `caps.ts`. They are here rather than there so `SectionSlot`
 * and `Format` below can name a cap without this file importing the module that
 * imports it back.
 */

/** What a destination does when the writer goes past the cap. */
export type CapPosture =
  /** It will not accept the text at all. The writer must cut before they can publish. */
  | 'refuses'
  /** It accepts the whole text and shows part of it. The rest is behind a fold. */
  | 'truncates'

/**
 * What a destination counts, when the cap is a character cap.
 *
 * `graphemes` is the default and the honest one — user-perceived characters. The others
 * exist because some destinations publish their number in those terms, and
 * counting a writer's Arabic against a byte limit as though it were characters would
 * tell them they have room they do not have. `x` is X's own count, in which an emoji is two
 * and a web address 23 (`xCount.ts`).
 */
export type CountedIn = 'graphemes' | 'utf16' | 'bytes' | 'x'

/**
 * A maximum length somebody else publishes, with everything needed to state it
 * honestly to a writer.
 *
 * Used in three places, deliberately the same shape in all three:
 *  - `Format.hardCap` — the whole document's cap (a Short's 45 seconds).
 *  - `SectionSlot.cap` — one slot's cap, where a Format's sections ARE the
 *    destination's slots (fifteen headlines at thirty characters).
 *  - `PackagingFieldRule` in the packs — a destination profile's field cap.
 */
export interface LengthCap {
  /** The destination's maximum, in `unit`. Stating it is a fact, not a judgement. */
  max: number
  /**
   * What the maximum is measured in. Absent means `'chars'`, which is what every
   * field written before this shape existed meant.
   */
  unit?: LengthUnit
  /** How the destination counts characters. Absent means grapheme clusters. */
  countedIn?: CountedIn
  /** Where the limit is written down, in the destination's own plain words. */
  limitSource: string
  /**
   * What the destination does past the cap. ABSENT where the destination does not
   * say — an unstated posture is not "refuses", and guessing which wall a writer is
   * about to hit is exactly the invention ADR 0004 forbids.
   */
  posture?: CapPosture
  /** Where the posture is written down. Required in practice wherever `posture` is. */
  postureSource?: string
  /**
   * Roughly how much a reader SEES before it is cut off — an ESTIMATE, never a limit,
   * and always presented as one. Omitted where there is nothing honest to say.
   */
  visibleEstimate?: number
  /** Where the estimate came from, and why it is only an estimate. Omitted with it. */
  estimateSource?: string
  /**
   * A SECOND cap the destination states on the SAME field, in a different unit.
   *
   * Not a hypothetical. YouTube's Help pages say a description may be 5,000
   * CHARACTERS and its Data API reference says 5,000 BYTES (ADR 0024's own research
   * note). In English those are the same wall. In Arabic they are nowhere near it: a
   * letter is two UTF-8 bytes, so an Arabic description hits the API's 5,000 at about
   * 2,500 characters — and a studio counting only characters would tell that writer
   * they had 2,500 left of a field that will already be refused.
   *
   * So a field carries every cap its destination publishes, each with its own source,
   * and the readout is driven by whichever has the least headroom (`bindingCount`).
   */
  alsoCapped?: readonly LengthCap[]
}

/** A named empty slot in a Format's structure template (Hook, Context, CTA…). */
/** How a part of a spoken piece is said (ADR 0238): word for word, from notes, or unscripted. */
export type Said = 'read' | 'notes' | 'free'

export interface SectionSlot {
  role: string
  label: string
  /**
   * How a new part of this role is said, or `never` for one nobody says. A Format whose parts say
   * it has a length for each (`plannedLength.ts`); one whose parts do not, a video's, has none.
   */
  said?: Said | 'never'
  /** Each of its paragraphs is a question, and a line under it a follow-up (`askedQuestions.ts`). */
  asks?: true
  /** The length typed is something else's, a break's ads, and the part's words add their own. */
  lengthApart?: true
  /** A part of this role is read for someone who asked for things to be said (`partNotes.ts`). */
  mustSay?: true
  /** Nobody is asked to approve it: whoever answers a page does not see it, so it is in no count of
   *  what is approved (ADR 0258 point 15). */
  unasked?: true
  /** The guest is told of it: its title goes on the sheet they are sent (`guestSheet.ts`). */
  toGuest?: true
  /**
   * Each is a numbered row of the page with its words counted, and Return on an empty line starts
   * the next (`numberedRows.ts`, ADR 0258): what several are called, over the first of them in the
   * language the page is in, and beside how many there are.
   */
  rows?: {
    many: string
    manyIn?: Readonly<Record<string, string>>
    count: readonly [one: string, many: string]
    /** The row is a line of a table: this part is its first column and the parts with these roles are
     *  the others, in order. `one` is what a row is called. With `times` each is given its seconds,
     *  which the table adds up, and this is what stands over them. */
    across?: { roles: readonly string[]; one: string; oneIn?: Readonly<Record<string, string>>; times?: { head: string; headIn?: Readonly<Record<string, string>> } }
  }
  /** Someone who may not read its language works from it: the card that says what its words mean and
   *  its notes, and what the first of them is called (`Section.meaning`, ADR 0258). */
  meaning?: { card: string; label: string }
  /** What its words end up in, which somebody makes again when they change, and what who made it is
   *  called: "In the picture", "Picture by". */
  madeInto?: { where: string; by: string }
  min?: number
  max?: number
  hint?: string
  /**
   * The published length cap on ONE section of this role, where the destination
   * publishes one (ADR 0208).
   *
   * Not to be confused with `max` two lines up, which counts SECTIONS: `max: 1` means
   * "one hook post", and `cap: { max: 280, unit: 'chars', … }` means "that post may be
   * 280 characters". Both can be true of the same slot, and until this field existed
   * only one of them could be said — ADR 0038 had to leave X's 280 as prose inside
   * `hint` ("About 280 characters") because `Format.hardCap` means the whole document
   * and would have stated something false. A cap in a hint is a cap nothing counts.
   *
   * Absent is the normal case: most slots are a beat in a script, and a beat has no
   * published maximum.
   */
  cap?: LengthCap
  /**
   * `label` in a language other than English, by BCP 47 code — the SAME "English
   * default, language overlay" posture `publishChrome.ts` and `packs/deliverablesVocab.ts`
   * already take, and the shape ADR 0101's own remaining-work list named for exactly this
   * class of English-only pack data (ADR 0219).
   *
   * It exists because `label` is the word a new document's section is SEEDED with, and a
   * seeded title travels verbatim into every handed-off file. A writer who wrote a whole
   * campaign in Arabic and handed it off in Arabic still delivered a copy deck whose
   * Section column read "Proposition" and "Pillar" in Latin letters. This is the second
   * value that column needs.
   *
   * Absent is the normal case and means English, unchanged — and it is also the honest
   * answer for a role word with no attested Arabic form. A form is transcribed from a
   * named source or it is not declared; nothing here is composed to fill the table
   * (ADR 0219 §4 lists what came back with no source).
   */
  labels?: Readonly<Record<string, string>>
  /**
   * Does a NEW document of this Format start with one of these? Missing means yes,
   * which is what every slot written before this field meant.
   *
   * `false` says: this is a real kind of section this Format knows about, and the
   * writer can give a section that role — but a new document does not begin with one.
   * A sponsor read is the case that needs it: most videos have no sponsor, and seeding
   * an empty "Sponsor read" beat into every new script would be the studio deciding
   * something about the writer's video that it has no business deciding.
   */
  seed?: boolean
  /** No longer offered: a section that has the role keeps it and its name (ADR 0258). */
  past?: true
  /**
   * Why the one section with this job cannot be removed or joined, or its job changed, in the
   * words its greyed rows say. A template's "The episode" is the case: it holds the place of
   * every episode's own parts, so it moves among the others and nothing is written in it.
   */
  stays?: string
}

/** One part of a Format's structure in a language of its own (`Format.structureIn`). */
export interface StructurePart {
  /** The job it does: one of the Format's roles, or absent for a part with none. */
  role?: string
  /**
   * Its name: what a new section of it is titled, and its role's word on the page. Empty
   * for a part the writer names by what it says, as Arabic practice names an episode's
   * middle parts: its heading starts empty, and its role has no word on the page.
   */
  title: string
  /**
   * The role's word on the page where it is not the part's name: an Arabic episode's topic
   * starts with an empty heading, and is a «محور» once the writer has named it (ADR 0238).
   */
  word?: string
  /** `false` gives the role its word in this language and starts no document with the part. */
  seed?: false
}

/** A kind of piece a project hands over, and whether it owes every Must say line until the writer says
 *  otherwise (ADR 0259 point 6). Its label is a plural, as the end of a line reads it: Pages. */
export interface PieceKind {
  id: string
  label: string
  owes?: true
}

/**
 * A Format is pure DATA. One record reshapes the length ticker, the editor
 * surface, the starting structure — and (as they land) the preview / ship /
 * repurpose surfaces. Adding a format is adding a record, not editing components
 * (ADR 0002). Every format is a first-class starting point (ADR 0007).
 */
export interface Format {
  id: string
  /** Grouping only, e.g. 'long-video' | 'social' | 'newsletter'. */
  family: string
  label: string
  /** The unit the length ticker reads. */
  lengthUnit: LengthUnit
  /** Overrides the core default tempo; omitted where tempo is meaningless (a tagline). */
  tempoWpm?: number
  /**
   * Where `tempoWpm` comes from, in one cited sentence — the same posture as ADR 0024's
   * `estimateSource` (`packagingProfiles.ts`). Every writer-facing surface that states
   * this Format's pace names this sentence rather than restating the number's origin in
   * its own words (ADR 0042 §1). Omitted only where `tempoWpm` itself is (a tagline has
   * no pace to cite).
   */
  tempoSource?: string
  /**
   * The cap on the WHOLE document, where the destination publishes one — a Short's
   * 45 seconds, a single post's 280 characters (ADR 0038 fixed the "whole document"
   * meaning; ADR 0208 gave it the shared `LengthCap` shape).
   *
   * It carried `{ unit, value }` and nothing else until ADR 0208, which is why no
   * surface ever showed it: a bare number with no source and no posture cannot be
   * stated honestly to a writer, so it was declared and never read. `value` is now
   * `max`, the same word `SectionSlot.cap` and `PackagingFieldRule` use, because
   * three names for one number is how the studio ended up counting in three places.
   */
  hardCap?: LengthCap
  /**
   * The frame this Format's video previews in, `'16:9'` for landscape long-form or `'9:16'`
   * for a vertical Short (ADR 0076). DATA per Format (ADR 0002), so a 9:16 Short stops
   * previewing inside a 16:9 box: the Preview lens reads this into the stage's `aspect-ratio`.
   * A Format with no video frame (a newsletter, a thread) omits it, and the lens falls back
   * to 16:9.
   */
  aspectRatio?: '16:9' | '9:16'
  /**
   * The footage-type id the Preview lens's frame falls back to when a section carries no shot
   * mark and Frame is set to Auto (ADR 0076) — a `footage.*` id from the deliverables profile.
   * DATA per Format (ADR 0002): the Video script declares `'footage.talking-head'` because
   * that is the base shot its genre draws from; a Format with a different convention (or none)
   * omits it. Never interpreted by core; the lens resolves its label through the pack.
   */
  defaultFrameKind?: string
  /**
   * THE PAGE A DOCUMENT OF THIS FORMAT IS WORKED ON, where it is not the writing's (ADR 0261): a count
   * is answered, not typed. The id names the studio's parts that draw it (`partsOfTypes.ts`), which
   * come with the document whatever its project is. Such a document starts with no title, since its
   * page asks for one. Pack data (ADR 0002).
   */
  ownPage?: string
  /** What Find in project calls the words of that page that stand under none of its rows. */
  ownWords?: string
  /** Its own drawing of the page, wherever such a document is opened (`apps/studio`'s
   *  `partsOfTypes.ts`): a note has no headings. Pack data (ADR 0002). */
  drawnBy?: string
  /** What a page of this Format is sent as, wherever it is opened: an email, seen in an inbox before it is
   *  opened, or a phone message, charged by its letters (ADR 0259 point 11). It has what is said of either
   *  (`mergeFields.ts`, `phoneMessage.ts`). Pack data (ADR 0002). */
  sentAs?: 'email' | 'sms'
  /** The word for one that has gone to its readers, where one can: an email and a phone message are Sent, an ad
   *  is Published. It stands after Draft, Revised and Final, and is kept where a stage is
   *  (`StudioDocument.episodeStage`, `goneOut.ts`). A Format with `stages` says it there. Pack data (ADR 0002). */
  goesOut?: { id: string; label: string }
  /** Each part has the room it must fit in, as a number (`Section.room`): a string on a button, a line on a
   *  cup. Pack data (ADR 0002). */
  givesRoom?: true
  /** The kind of piece a page of it is, which decides what the Brief asks of it (`owes.ts`): one of the
   *  Brief's own `PieceKind`s, by its id. Absent where a page is owed nothing. Pack data (ADR 0002). */
  piece?: string
  /** Where words written with nothing chosen go when a page becomes one of these (`turnInto.ts`): the
   *  part that takes them; `each`, a part to a paragraph, of which the `first` may have a role of its own. */
  plainWords?: { role: string; first?: string; each?: true }
  /** Which core editor surface a new document of this Format mounts. */
  editorSurface: EditorSurface
  /** The empty structure a new document of this Format starts from. */
  structureTemplate: SectionSlot[]
  /**
   * THE STRUCTURE A NEW DOCUMENT STARTS FROM IN ANOTHER LANGUAGE, by BCP 47 code (ADR 0243
   * §2, the owner's ruling of 2026-09-26: "don't translate, think in arabic").
   *
   * Each language's list is its own: the parts that language's own writing practice builds
   * this kind of piece from, in its order, under its names. It is never `structureTemplate`
   * with its words swapped, so it may hold more parts or fewer, and name them its own way.
   * What joins the two is the role: each part says which of `structureTemplate`'s jobs it
   * does, so every feature that reads a role (the hook's checks, the call to action's cap,
   * the shot list's sections) finds it whatever the part is called. A part with no role is
   * a part of that language's piece the English one has no job for.
   *
   * The language's structure is its whole vocabulary on the page: a role it gives no named
   * part has no word there, so no English role word stands beside an Arabic heading.
   *
   * Absent for a language means the pack's own structure, in English. Read only through
   * core's `seedStructure`, `roleWordIn` and `withStructureIn` (`structureInLanguage.ts`).
   */
  structureIn?: Readonly<Record<string, readonly StructurePart[]>>
  /**
   * The parts a new document starts with, where they are not each seeding slot of
   * `structureTemplate` once (ADR 0238): an interview starts with two topics, and a page of
   * ideas with one part that has no job and no name. A language's own structure above is
   * read first.
   */
  starts?: readonly StructurePart[]
  /** What a part's Notes are for on this page, where that is not what the hand-off says of every page's
   *  (`PublishRecipe.sectionNote`). */
  partNotes?: { blurb: string; hint: string }
  /** The parts go by their names in the project's language wherever the studio lists them, the
   *  Inspector and the outline included, not only beside a heading (ADR 0238). */
  partsInLanguage?: true
  timelineLanes: TimelineLane[]
  /** Preview lens ids; the first is the Format's native default. */
  previewLenses: string[]
  shipPresets: string[]
  /** Optional Production Packet recipes. Missing means this Format declares none (ADR 0021). */
  deliverableSetIds?: string[]
  /**
   * The publishing DESTINATIONS this Format's own packaging is written for, by
   * packaging-profile id (ADR 0169). The exact shape of `deliverableSetIds` one line
   * above, and for the same reason: a project type names the destination its production
   * publishes to (`ProjectType.packagingProfileId`), and this says which Formats have
   * packaging to write FOR that destination. The Packaging node appears where the two
   * meet, and nowhere else.
   *
   * The Video script and the Short declare `'packaging.youtube'`, because a video really
   * is packaged there — a title, thumbnail words, a description, tags, chapters, a pinned
   * comment. A Newsletter, Thread or Article declares NONE, which is a decision rather
   * than an omission: what those Formats are packaged by is already their own writing.
   * A newsletter's subject line and preheader are the `subject` and `dek` slots in its
   * `structureTemplate`; a thread's advert is its hook post; an article's is its headline
   * and dek. Giving them a second, YouTube-shaped Packaging record would be one fact with
   * two homes (ADR 0013) — and the wrong fact, since none of them has a thumbnail.
   *
   * Absent or empty means this Format carries no packaging anywhere. The seam stays open:
   * a written destination profile, when one exists, is declared here as data and needs no
   * code change (ADR 0002).
   */
  packagingProfileIds?: readonly string[]
  /** Format ids this can derive into — the optional repurpose action reads these (ADR 0007). */
  repurposeTargets: string[]
  /**
   * What a document written in this Format is CALLED when another document is cut from
   * it — the word the derive menu names as its source ("Add document from Script").
   *
   * It exists because that word was a literal in the studio's command registry, and the
   * literal said "Script": the source role of ONE project type, read by a writer working
   * in any of them. A Campaign writer deriving an email from the campaign's Message was
   * told they were adding a document from a Script (ADR 0167).
   *
   * It is the writer-facing ROLE, not the Format's own `label`: a project's source
   * document is "Script", while the Format it is written in is "Video script" (ADR 0023's
   * two levels), so the two words are genuinely different and the menu wants this one.
   * Declared beside `repurposeTargets` above, because it is that field's other half —
   * one says what a document turns into, this one says what it is called while it does.
   * Omitted means the Format's own `label` stands in (`sourceRoleLabelFor`); a Format
   * that declares targets must declare it, which `deriveMenuSourceRole.test.ts` pins.
   */
  sourceRoleLabel?: string
  /**
   * What a sentence calls a document of this Format ("Materials beside the ad"), where the word
   * above in lower case will not do: a label with a company's name in it. Pack data (ADR 0002).
   */
  word?: string
  /** What one part of it is called where its parts are all of one kind and have no role: a joke. */
  part?: { one: string; count: readonly [one: string, several: string] }
  /**
   * How far along a document of this Format is, in the order it goes (ADR 0238): an episode is
   * a draft, then ready to record, recorded, edited and published. A document of the Format
   * says these in place of the studio's draft, revised and final, and starts at the first.
   * `count` is what a count of them says, one and several. `keepsNumber`: an episode that
   * reaches it keeps its number. `out`: it is where its readers are, and changing its words changes
   * nothing they have. `held`: it waits, whatever it was (ADR 0258 point 13). `answer`: what an
   * answer to the document sets it to, a yes or a change asked for. `rests`: once somebody has said
   * yes to the document, it stands while a yes covers its words and reads as `else` when none does;
   * the parts in `but` are not words anybody is asked about (ADR 0258 point 15). Pack data (ADR 0002);
   * read through `episodes.ts`.
   */
  stages?: readonly { id: string; label: string; count: readonly [one: string, several: string]; keepsNumber?: true; out?: true; held?: true; answer?: 'approved' | 'change'; rests?: { else: string; but: readonly string[] } }[]
  /**
   * The structure-slot role whose sections declare the JOB's named lanes (ADR 0193) -
   * a Message's `pillar`. Declared only by a Format written to be CUT FROM, and only
   * where its slots really do name the ideas every asset carries.
   *
   * It is what makes a Pillar and a thread one mechanism rather than two: the slot's own
   * title is the lane name, a section cut from it arrives carrying that name as a thread
   * (`derivedDocument.ts`), and the job's findings read the two together
   * (`jobFindings.ts`). A Video script declares none, because a script's sections are
   * beats and a beat is not an idea the newsletter must also carry - so the reading is
   * silent there, which is the feature-availability rule doing its job as data (ADR 0002).
   */
  laneRole?: string
  /**
   * Whether a document made from this one starts empty (ADR 0258 point 6): the target's own
   * parts and the lane it was started from, with none of this document's words. A Message
   * declares it, since a page made from it says the idea its own way. A script does not: its
   * newsletter is the script rewritten.
   */
  targetsStartEmpty?: true
  /**
   * The structure-slot role whose sections hold what a claim can rest on (ADR 0193) - a
   * Message's `proof`. The sibling of `laneRole` above and declared with it, for the
   * trade rule the copy studio is built around: never make a claim bigger than your
   * proof (`reference/copywriting-studio/01-pains-and-answers.md` section 3).
   *
   * The studio never says a claim is TRUE (ADR 0004). What it reads is the birth record:
   * which asset was cut from which proof, and which proof no asset was cut from.
   */
  proofRole?: string
  /**
   * Whether a document of this Format can be created from scratch inside a project —
   * a blank document, not derived from anything (ADR 0135). A project holds one video's
   * job (ADR 0029), so from-scratch creation is a per-Format CAPABILITY the pack
   * declares, never a menu offered for every Format: a Short declares it because an
   * original Short is planned alongside the episode and shot with it (related by
   * production, not derivation); every other Format is derive-only by omission. The
   * sibling of `repurposeTargets` above — that field says what a document turns INTO,
   * this one says what can be made WITHOUT turning from anything. DATA per Format
   * (ADR 0002), the same optional shape as `aspectRatio` and `deliverableSetIds`.
   */
  standaloneCreation?: boolean
  /**
   * Whether a section of this Format can be MARKED as a Short — "this moment could stand
   * on its own" (surface brief 002) — and promoted into its own Short document (ADR 0037
   * §4). A per-Format CAPABILITY the pack declares (ADR 0149 phase 2b, register row 55a),
   * the same optional shape as `standaloneCreation` above: only a long-form video has
   * moments to cut into vertical shorts, so only the Video script declares it. A Short is
   * already a short, and a Newsletter/Thread/Article is text — all omit it, so
   * "Mark as a Short" greys there rather than acting on a format it does not belong to.
   * Deliberately NOT a `timelineLanes` entry — `'reels'` was removed from lanes on
   * purpose (formats.ts) and must not be resurrected there (the leakage audit's own note).
   */
  reelCapable?: boolean
  /**
   * Whether a section of this Format is a KEYED STRING — its title is the key somebody
   * else looks the string up by, and its body is the string itself (ADR 0212).
   *
   * The one fact that separates a product-copy sheet from every other document in the
   * studio. Elsewhere a section title is a heading a reader sees; here it is an
   * identifier a developer types, and the file the campaign hands the developer is built
   * out of those pairs. `keysOf` in `outPages.ts`, which names every string of `strings.csv`
   * and `strings.json`, reads this and nothing else, so core still holds no list of Format ids and a
   * second product-copy Format — a mobile app's strings, a device's on-screen text —
   * gets the same hand-off by declaring the same word (CLAUDE.md's
   * availability-is-data rule).
   *
   * Optional, and absent means what every Format before this one meant: an ordinary
   * document whose section titles are headings. It is deliberately NOT `editorSurface`:
   * the writing surface is the same continuous prose canvas every other Format uses
   * (ADR 0014), and the reserved `'grid'` member stays unspent — leaving the canvas is
   * what ADR 0201 backed out.
   */
  keyedStrings?: boolean
  /**
   * The LADDER whose rungs a section of this Format may be marked with, by ladder id —
   * the `stages` lane's data half (ADR 0216).
   *
   * The same optional shape as `deliverableSetIds` and `packagingProfileIds` above, and
   * for the same reason: which capabilities a kind of writing carries is DATA in the
   * pack, never a control wired to appear everywhere because the studio has one project
   * type today (`CLAUDE.md`'s feature-availability rule, sharpening ADR 0002). Only the
   * sales page declares one, because the reader's stage is what orders a long persuasive
   * page and is nothing at all in a video script.
   *
   * Core never resolves it and never reads a rung: a section stores the rung's id in
   * `Section.stage` as a plain string, exactly as it stores `role`, and the caller reads
   * the offered rungs from the pack (`ladderFor`). An id this build cannot resolve shows
   * no control and marks nothing, which is the inert-dangling-id rule the Format pack's
   * leaf ids already follow.
   */
  sectionLadderId?: string
  /**
   * WHICH WRITING CHECKS RUN over a document written in this Format (ADR 0191).
   *
   * Until this field the engine ran ONE list over every document, whatever it was
   * (`checks.ts`'s `runChecks`), which is the hardcoding CLAUDE.md's feature-availability
   * rule names: a capability that belongs to some kinds of writing and not others has to
   * be DECLARED in the data that says which kinds carry it. A copy check that reads a
   * client's must-say terms has no business firing on a video script, and would have,
   * because nothing said where it belonged.
   *
   * The same optional shape as `deliverableSetIds` and `packagingProfileIds` above, and
   * the same reading: absent or empty means this Format declares NONE. Every Format the
   * studio ships declares its list, which `formatChecks.test.ts` pins — so an omission is
   * a defect the build catches rather than a Format that quietly stops being checked.
   *
   * Two checks are NOT declarable and never appear here: Bidi and Arabic. Their real
   * condition is has-Arabic-content, not what kind of writing this is, and they gate
   * themselves on it paragraph by paragraph (`findArabicHygiene`'s own note). Naming them
   * per Format would be the wrong gate — the same rule that says a genuinely universal
   * capability is gated on the real condition and not on nothing. `DECLARABLE_CHECKS` in
   * `checks.ts` is the set this field may hold.
   */
  checkIds?: readonly CheckId[]
  methodTags: string[]
}

/**
 * True when this document's Format is SPOKEN, teleprompter-read content (C-082,
 * ADR 0002/ADR 0081) — the one fact that decides whether a teleprompter script, a
 * spoken-pace chapter clock, a shot list or a caption draft mean anything for a
 * document of this Format at all.
 *
 * Reads `Format.editorSurface`, already shipped pack data (`packages/packs/src/
 * formats.ts`) — no new field, and no per-format list of ids anywhere in core. An
 * absent/unresolved Format reads as NOT spoken, the "when in doubt, no" posture
 * `publish.ts`'s own data predicates take: it is safer to omit a video artifact than to
 * hand a text document paperwork for a shoot that isn't one.
 *
 * It lives HERE, beside the `EditorSurface` enum it reads, rather than in `publish.ts`
 * where ADR 0081 first wrote it, because two files that `publish.ts` itself imports need
 * the same one predicate and cannot read it back the other way without a cycle:
 * `deliverableExports.ts`, the hand-off page's serializer (ADR 0156), and `document.ts`,
 * whose `clockTempos`/`formatClockWpm` decide which of a Format's numbers is which clock
 * (ADR 0169). Same name, same behaviour, same public export from `@katib/core`; only the
 * file moved, and `publish.ts` re-exports it so every existing import path still resolves.
 */
export function isSpokenSurface(format: Format | null | undefined): boolean {
  return format?.editorSurface === 'teleprompter'
}

/**
 * True when this document's Format keeps KEYED STRINGS rather than prose sections
 * (ADR 0212) — the one fact that decides whether the campaign's developer file means
 * anything for a document of this Format at all.
 *
 * Reads `Format.keyedStrings`, pack data like every other capability, and takes the same
 * "when in doubt, no" posture `isSpokenSurface` above takes for the same reason: an
 * absent or unresolved Format reads as ordinary prose, so a document nobody declared as
 * strings is never handed over as a strings file with its headings mistaken for keys.
 */
export function hasKeyedStrings(format: Format | null | undefined): boolean {
  return format?.keyedStrings === true
}

/**
 * Does this Format state a pace at all — the second of the two questions a clock surface
 * has to ask, beside `isSpokenSurface`'s "is it said aloud" (ADR 0215).
 *
 * `tempoWpm` is optional, and its absence has always MEANT something: the field's own
 * declaration above says it is "omitted where tempo is meaningless (a tagline)". A naming
 * sheet, a strings sheet and a search ad each omit it for exactly that reason, and each
 * says so where it is declared. Nothing read the omission, though, so `clockTempos`
 * (`document.ts`) handed those Formats the core's fallback reading rate and every surface
 * downstream printed "Reading ≈ 0 min" — the same shape ADR 0169 removed one layer up,
 * where the fallback SPEAKING rate was being quoted for a Format nobody says out loud.
 *
 * A Format with no `tempoWpm` is not a Format whose pace is zero. It is a Format that has
 * said the question does not apply. An absent or unresolved Format reads as stating no
 * pace, the same "when in doubt, no" posture `isSpokenSurface` takes: a document whose
 * Format nothing answers to is the last thing that should be handed a number.
 */
export function statesAPace(format: Format | null | undefined): boolean {
  return format?.tempoWpm !== undefined
}

/**
 * A paragraph's kind, inferred deterministically. This drives the length proxy
 * only (dialogue reads faster, description slower). It is an honestly-labeled
 * proxy, never a quality score (ADR 0004).
 */
export type BlockKind = 'dialogue' | 'action' | 'interiority' | 'description'

export interface Block {
  id: string
  kind: BlockKind
  text: string
  /** Per-block direction for the bidi engine. Defaults to 'auto'. */
  dir?: 'ltr' | 'rtl' | 'auto'
}
