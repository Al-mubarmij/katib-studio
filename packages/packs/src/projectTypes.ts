/**
 * First-party Project Type records (DATA, ADR 0002; contract in ADR 0023).
 *
 * A **project type** is the production kind of a whole project — "YouTube video" is one.
 * It is the level ABOVE a document Format, and the two must not be confused:
 *
 *   project type    "YouTube video"  the production you are making
 *   document Format "Video script"   the writing surface one document uses
 *
 * A *YouTube video project* contains a *Script document* in the *Video script format*.
 * A *Campaign project* contains a *Message document* in the *Message format*, plus every
 * asset cut from it — the first type in this file that is not a video at all (ADR 0158).
 *
 * A type is a template, never a gate: it declares which document(s) a new project
 * starts with, which root nodes its tree shows, which deliverable sets it declares,
 * and which publish recipe it will use. It is read at create time and at render time;
 * it never rewrites anything already on disk.
 *
 * `publishRecipeId` names a real registry (ADR 0027); `deliverableSetIds` is still
 * empty on purpose, and the field says why. A dangling id stays inert, exactly as the
 * Format pack's leaf ids do — it is never rendered as a promise that is kept.
 */

import type { ActiveConstraint, JobObservationId } from '@katib/core'

/**
 * The root nodes a project tree can show, as ids the tree resolves to a view.
 * `documents` and `materials` are the two every project has; the rest are declared by
 * a type, so a plain project never shows a node it has nothing behind.
 */
export type ProjectRootNodeId =
  /**
   * The one idea the whole job is decided by. It sits at the ROOT because the record
   * itself does now: a project is one video's job, and everything cut from the script
   * inherits its brief (ADR 0029, built in ADR 0037).
   */
  | 'brief'
  | 'documents'
  /**
   * The order this job's steps are meant to be read in, the writer's spacing between
   * them, and their reasons (ADR 0205). It sits at the ROOT for the Brief's own reason
   * above: a sequence is a fact about the JOB, not about any one document in it. Only a
   * type that also names a `sequenceProfileId` may list it — the profile is what says
   * which of the job's documents are steps at all.
   */
  | 'sequence'
  | 'materials'
  /**
   * The words this project spells its own way — the people in it, the places, a coined
   * term, a product, a show's own chosen spelling of a foreign name (ADR 0186).
   *
   * It is DECLARED here rather than shown everywhere, because that is what CLAUDE.md's
   * feature-availability rule asks of anything a project type might not want. Every type
   * shipped today declares it, INCLUDING the plain project, and that is a judgement about
   * writing rather than an oversight: the trade keeps this list for a book, a magazine
   * piece, a translation, a television series and a subtitled film alike
   * (research/writers-own-words-dictionaries-and-glossaries.md §§2-4), and a type that
   * seeds nothing still holds a writer's own names. A later type that genuinely has no
   * use for one leaves this out and shows no row, the way a type with no destination
   * shows no Packaging.
   */
  | 'terms'
  /**
   * Every keyword in the job, with the places that carry it, and the rename that merges
   * two of them into one (ADR 0229).
   *
   * It is DECLARED here for the reason `terms` above is declared, and every type shipped
   * today declares it for a reason of its own: a keyword already lives on a section in
   * every kind of project (`Section.threads`, ADR 0193), and a marked passage of a
   * source carries the same word (ADR 0228), so the thing behind this row exists
   * wherever there is writing. A video writer who marks interview passages reads them
   * across the whole job exactly as a copywriter does. The guard in
   * `keywordBoard.test.ts` makes a LATER type decide rather than inherit: one that
   * declines writes its reason there and shows no row.
   */
  | 'keywords'
  // The as-recorded/translated TRANSCRIPT root node was CUT (de-personalization #6):
  // what was actually said is a post-production record. Translations of the script now
  // live per-document under Deliverables (`deliverable.translations`), not at the project.

/**
 * The nodes that hang under EACH DOCUMENT rather than under the project (ADR 0037).
 *
 * Packaging and Deliverables were root nodes while a project held one document, and
 * ADR 0029 named the consequence of that being wrong: with two documents open, a row
 * labelled "Packaging" shows whichever one happens to be open and nothing says which.
 * The records were always document-owned (ADR 0024/0025); only their POSITION in the
 * tree was wrong, so this moves the row to sit under the document it acts on.
 *
 * `ProjectRootNodeId` deliberately no longer includes them: one fact, one home
 * (ADR 0013), and a type that could declare Packaging in two places would have two.
 */
export type ProjectDocumentNodeId = 'packaging' | 'deliverables'

/** One document a new project of this type starts with. */
export interface ProjectTypeDocumentSeed {
  /** Plain writer-facing name, e.g. "Script". Never an internal id. */
  title: string
  /**
   * The same name in another language, by code, where a named source gives it (ADR 0243
   * §2, read through core's `wordInLanguage`): what the document is titled in a project
   * set to that language, and what its title becomes when the language is set while the
   * title is still this one.
   */
  titleLabels?: Readonly<Record<string, string>>
  /** The Format it is written in, by pack id (e.g. `format.long-video`). */
  formatId: string
  /**
   * The document you land in when the project opens. Exactly one seed per type sets
   * this; `landingSeed` falls back to the first seed if none does.
   */
  landing?: boolean
  /**
   * Real content this document is born holding (N6, ADR 0034). Absent for every
   * ordinary type — a new Script starts empty and always has.
   *
   * It exists for the TUTORIAL type, which teaches by being an ordinary project that is
   * already filled in (Scrivener's pattern). Because it is pack DATA, the lesson is
   * text in this file rather than a special mode anywhere in the code: nothing in the
   * studio knows a tutorial project from any other, which is exactly what lets a writer
   * change it, break it and delete it.
   */
  content?: ProjectTypeSeedContent
  /**
   * The same content, fetched instead of carried (ADR 0196). A type whose seed is large
   * enough to be worth its own chunk declares this rather than `content`, and the caller
   * awaits it. Availability stays DATA either way (ADR 0002): the type still says it
   * seeds a document, it only says HOW the content arrives.
   */
  loadContent?: () => Promise<ProjectTypeSeedContent>
}

/** What a seeded document starts out holding. Mirrors core's `DocumentSeedContent`. */
export interface ProjectTypeSeedContent {
  sections?: readonly {
    title: string
    body: string
    /** One of the Format's own role ids. */
    role?: string
    /** Marked to become a Short. */
    reel?: boolean
  }[]
  materials?: readonly {
    title: string
    source?: string
    body: string
  }[]
  /** Brief values, keyed by the brief profile's own field ids. */
  brief?: Readonly<Record<string, string>>
}

export interface ProjectType {
  /** Stable id stored on the project (`metadata.projectTypeId`). Never renamed. */
  id: string
  /** Plain writer language, shown in File ▸ New project and in the project bar. */
  label: string
  /** One honest sentence for the menu row and the tree's project node. */
  blurb: string
  /**
   * Kept out of `File ▸ New project` (N6). Two types use it, for the same reason from
   * opposite ends: neither is a PRODUCTION a writer chooses between.
   *
   *  · The TUTORIAL is offered from Help, where Scrivener offers its own — it is not a
   *    kind of work, it is a thing to read.
   *  · The BLANK type is the resolver's fallback, not an offer (ADR 0023 §3). Every
   *    project with no stored type, and every project whose stored id belongs to a pack
   *    that is not installed, resolves to it. Deleting it would orphan them; offering it
   *    would ask the writer to choose "no production kind", which is not a choice.
   *
   * It is a display rule and nothing more: a project made from a hidden type is an
   * ordinary project in every other respect, and `projectTypeFor` still resolves it,
   * so one already on disk keeps working exactly as it did.
   */
  hidden?: boolean
  /** What a new project of this type starts with, in order. May be empty. */
  documents: readonly ProjectTypeDocumentSeed[]
  /**
   * The Formats a project of this type may hold **at most one** of (ADR 0029 — D1).
   *
   * A project is one video's JOB: the script, plus what is cut from it. The script
   * itself is one, so the YouTube video type names its Script Format here and `File ▸ Add
   * document ▸ Video script` greys itself once that Script exists. Every OTHER Format
   * stays offered, which is the point — a short, a newsletter version and a draft all
   * belong in the same project.
   *
   * It is a limit on what is OFFERED, never a rule applied to what is already on disk:
   * a project made before this existed and holding two Scripts keeps both and keeps
   * working (ADR 0023's lossless-migration rule). Absent or empty means no limit.
   */
  singleDocumentFormatIds?: readonly string[]
  /**
   * The Format of the ONE document in this job that the assets are cut from and that
   * goes in the hand-off, when the job may hold several of that Format (ADR 0231).
   *
   * IT IS SPLIT FROM THE CAP ABOVE BECAUSE ONE FIELD WAS DOING TWO JOBS. Until now
   * `singleDocumentFormatIds` also answered "which document is the source": the job
   * plan's `sourceDocumentId` (`EditorPage`) and the reach card's `isSource`
   * (`InspectorTab`) both read it, on the reasoning that the capped Format and the
   * source Format happened to be the same one Format. They are two facts — what a job
   * may hold at most one of, and which one of several the whole job is read against —
   * and one name for two facts is what ADR 0039 forbids, one level down. A campaign
   * holding two Messages with exactly one of them in the hand-off is the case that
   * separated them.
   *
   * WHY ONLY THE CAMPAIGN DECLARES IT. A YouTube video job holds one Script and may not
   * hold a second, so it has nothing to choose between and the cap alone is the honest
   * record (`oneScript.test.ts` is its regression proof). The tutorial type is a real
   * video job and says the same; the blank type caps nothing and sources nothing.
   * Absent means this type has no live document: every document it holds is its own,
   * and every one of them goes in the hand-off — which is what every project made
   * before this looked like.
   *
   * WHICH document is the live one is the PROJECT's own record, never the pack's
   * (`liveDocumentRecordOf`, `packages/core/src/project.ts`): the pack names the
   * Format, the writer names the document. `liveDocument.test.ts` makes every
   * registered type either declare this or write down why it does not.
   */
  liveDocumentFormatId?: string
  /**
   * The job-wide observations this type's Findings carry (ADR 0193), by id. They read
   * the WHOLE job - the source document and the assets cut from it - rather than one
   * document, and each one is a fact about marks the writer made, never a judgement
   * about the writing (ADR 0004).
   *
   * DATA per project type, which is the whole point (CLAUDE.md's feature-availability
   * rule; ADR 0002): the Campaign declares all three because a campaign is one idea and
   * the assets cut from it, and drift between them is the pain it exists to answer. The
   * YouTube video type declares none - a script's beats are not ideas its newsletter
   * must also carry, and its promises are paid off inside the script - so the reading
   * never runs there and no code anywhere asks what a campaign is.
   *
   * Absent or empty means this type makes no job-wide observations, which is what every
   * type made before this looked like.
   */
  jobObservations?: readonly JobObservationId[]
  /**
   * The job-scoped constraints a project of this type starts under (ADR 0227) — today,
   * the wording rules in its Craft drawer's rack.
   *
   * It is a SEED and not a setting: the list here is what a project reads while its
   * writer has written nothing of their own, and the first edit in the rack stores the
   * whole list on the project, so every rule can be reworded or deleted and none of them
   * comes back (`resolveJobConstraints`, `craftInstruments.ts`).
   *
   * This is the type's OWN seam rather than the document seeds above, because a wording
   * rule is a fact about the job and not about any document in it — the same level the
   * brief and the names and terms already sit at. Absent means this type seeds no rule,
   * which is what the video type and every type made before this means by saying
   * nothing: the rack is there, and it is empty until the writer writes one.
   */
  constraints?: readonly ActiveConstraint[]
  /**
   * The Formats this type offers FROM SCRATCH — a blank document, not derived from
   * anything (ADR 0207, completing ADR 0135's seam).
   *
   * `Format.standaloneCreation` says a Format CAN be born blank. It never said WHICH
   * kind of job offers it, because until now only one Format declared it and only one
   * project type existed to be wrong about. `File ▸ Add document` read every registered
   * Format that declared the capability, so a Campaign already offered "Add a Short" —
   * a video's companion, in a job with no video in it — and the second Format to declare
   * the capability would have put a campaign's row in a video's File menu. That is the
   * leak CLAUDE.md's feature-availability rule names: work done for one project type
   * inherited by another that should not have it.
   *
   * So the capability is DATA per project type, the way availability always is, and the
   * two facts have one home each: the Format says it can be born blank, the type says it
   * offers it. Absent or empty means this type offers no from-scratch creation at all,
   * which is what the fallback and the tutorial types mean by saying nothing.
   * `packs.test.ts` pins every id here to a Format that really declares the capability,
   * so a list can never offer a row the Format refuses.
   */
  standaloneFormatIds?: readonly string[]
  /** The tree's root nodes for this type, in display order. */
  rootNodes: readonly ProjectRootNodeId[]
  /**
   * The nodes shown under EACH of this type's documents, in display order (ADR 0037).
   * Absent or empty means a document row expands to its own records and nothing else,
   * which is what every project made before this looked like.
   *
   * A node still only appears when the type declares the profile behind it —
   * `packagingProfileId` and `deliverablesProfileId` below — so listing one here can
   * never produce a row with nothing behind it.
   */
  documentNodes?: readonly ProjectDocumentNodeId[]
  /**
   * Deliverable sets this type declares (ADR 0021). Deliberately still EMPTY, even
   * though a real set now exists: the engine checks the set against the FORMAT's own
   * `deliverableSetIds`, and the recipe a project publishes with is named once, by
   * `publishRecipeId` below. Declaring the same id in three places would be three
   * places to keep in step (ADR 0013 — one fact, one home).
   */
  deliverableSetIds: readonly string[]
  /**
   * What the edit needs from this kind of production, by deliverables-profile id
   * (ADR 0025). It is what the Deliverables node reads its child nodes, its shot-list
   * vocabulary, its caption norms and its on-screen-text conventions from.
   * Undefined means this type declares no deliverables — so it shows no Deliverables
   * node, exactly as an undeclared destination shows no Packaging node.
   *
   * NOT the same thing as `deliverableSetIds` above, despite the near-identical word.
   * That names Production Packet SETS in the ADR 0021 packet engine — a recipe for
   * assembling files with digests and a manifest, still empty. This names a DATA
   * record of what a writer fills in and hands over. They will meet when File ▸
   * Publish is built; until then they are separate and neither stands in for the other.
   */
  deliverablesProfileId?: string
  /**
   * Where this production is published, by packaging-profile id (ADR 0024). It is
   * what the Packaging node reads its limits, rules and preview surfaces from.
   * Undefined means this type has no declared destination — so it shows no
   * Packaging node, and none of those numbers exist for it.
   */
  packagingProfileId?: string
  /**
   * The few lines this kind of production is decided by, by brief-profile id (ADR
   * 0026). It is what the Brief node reads its fields, their order and their help from.
   * Undefined means this type declares no brief — so it shows no Brief node, exactly as
   * an undeclared destination shows no Packaging node.
   */
  briefProfileId?: string
  /**
   * Which named craft methods the Craft drawer offers this kind of production, by
   * craft-profile id (ADR 0192). It is what the drawer's Method picker reads its rows
   * from, in order.
   *
   * It exists because the catalogue used to be ONE list in core, shown to every project
   * — so the 15-beat story sheet stood in a copywriter's drawer and the copy scaffolds
   * would have stood in a scriptwriter's. Which methods a production kind is offered is
   * a fact about the production kind, so it is DATA here, exactly like the brief it is
   * briefed with and the destination it is packaged for (the feature-availability rule
   * in `CLAUDE.md`, sharpening ADR 0002).
   *
   * Undefined means this type names no methods, so the Method picker offers only what
   * every piece of writing carries whatever it is (the constraint rack). A dangling id
   * inside a profile stays inert, the same rule the Format pack's leaf ids follow.
   */
  craftProfileId?: string
  /**
   * Which of this type's documents are read one after another, and in the writer's
   * word for them, by sequence-profile id (ADR 0205). It is what the Sequence node
   * reads its steps from. Undefined means this type has no sequence — so it shows no
   * Sequence node and no step fields, exactly as an undeclared destination shows no
   * Packaging node.
   */
  sequenceProfileId?: string
  /**
   * What a handoff folder for this production kind holds, by publish-recipe id (ADR
   * 0027) — which files, in which folders, and which of them are the writer's own
   * material that stays behind. Undefined means this type has nothing to publish, so
   * File ▸ Publish is greyed rather than opening onto an empty folder.
   *
   * The same id is the deliverable SET the document's Format declares, because a
   * publish recipe is exactly ADR 0021's set: a named list of artifacts a Format
   * vouches for.
   */
  publishRecipeId?: string
}

/**
 * The plain project — what every project made before types existed already is, and what
 * the library's own `+ New project` still makes when no type is chosen. It seeds nothing
 * and shows only the two nodes every project really has, so an existing project gains no
 * node that has nothing behind it (the lossless-migration rule, ADR 0023).
 *
 * It is `hidden`, so File ▸ New project does not OFFER it: the studio's front door names
 * productions, and "no production kind" is not one. Nothing else about it changes — it is
 * still registered, still resolvable, and still what `projectTypeFor` falls back to for an
 * untyped project and for an id whose pack is not installed (ADR 0023 §3). Deleting it
 * would orphan every untyped project already on disk, which is why it is hidden and kept
 * rather than removed.
 */
export const BLANK_PROJECT_TYPE: ProjectType = {
  id: 'project.blank',
  label: 'Blank project',
  blurb: 'An empty project. Add documents as you go.',
  hidden: true,
  documents: [],
  // 'terms' joins the two nodes every project really has (ADR 0186). It is not a node
  // with nothing behind it — the thing behind it is the writer's own list, empty until
  // they put a word in it and honest about being empty until then — so ADR 0023's
  // lossless-migration rule is kept rather than bent: an existing project gains a place
  // to keep its own names, and no project on disk is rewritten to give it one.
  rootNodes: ['documents', 'materials', 'terms', 'keywords'],
  deliverableSetIds: [],
  // A blank project is whatever the writer makes of it, and what it made of it before
  // this field existed was the three story-structure methods — the only ones there
  // were. It keeps them, so an untyped project on disk opens showing exactly what it
  // showed yesterday (ADR 0023's lossless rule, applied to an offer rather than a file).
  craftProfileId: 'craft.story-structure',
}

/**
 * The YouTube video production: one script, packaged and handed to an edit. It starts
 * with a Script in the Video script format and lands you in it writing.
 *
 * The stored id stays `project.long-video` for ever — every project on disk carries it in
 * `metadata.projectTypeId`, and the 2026-08-20 rename was label-only, exactly as ADR 0023
 * §2's `format.long-video` → "Video script" rename was. The label names the platform as an
 * ADJECTIVE on the medium ("YouTube video"), which is both Google's own prescribed
 * trademark form and the pattern every design tool surveyed uses; bare "YouTube" is
 * already spoken for here as the publishing DESTINATION below.
 */
export const LONG_VIDEO_PROJECT_TYPE: ProjectType = {
  id: 'project.long-video',
  label: 'YouTube video',
  blurb: 'A video script, its packaging, and what the edit needs.',
  // «النص»: the Script's name in Arabic is split by register, not by variety: «النص» or
  // «السيناريو» in formal Arabic, «السكريبت» in creators' own
  // (`research/arabic-video-production-naming-conventions.md`, Script; re-checked by
  // variety on 2026-09-26, `arabic-words-found.md` §10). The owner chose «النص», 2026-09-26.
  documents: [{ title: 'Script', titleLabels: { ar: 'النص' }, formatId: 'format.long-video', landing: true }],
  // One video's job holds exactly ONE script (ADR 0029). It already seeded one; this is
  // what makes that intent enforceable rather than accidental. A follow-up video is a
  // new project, and everything cut FROM this script is still welcome here.
  singleDocumentFormatIds: ['format.long-video'],
  // The Short, and only the Short: an original Short is planned alongside the episode
  // and shot with it, so it is born blank rather than cut (ADR 0135). Naming this here
  // is what keeps a campaign's own from-scratch document out of a video's File menu
  // (ADR 0207) — before this line the row was every Format that declared the capability.
  standaloneFormatIds: ['format.short-video'],
  // Packaging and Deliverables left this list in N8: they are per-DOCUMENT and now sit
  // under each document, so the target is never ambiguous (ADR 0029 → ADR 0037).
  rootNodes: ['brief', 'documents', 'materials', 'terms', 'keywords'],
  documentNodes: ['packaging', 'deliverables'],
  // Stays empty on purpose — see the field's own note. The set is declared by the
  // Video script Format, and the recipe is named by `publishRecipeId` below.
  deliverableSetIds: [],
  // A long video is published to YouTube, so its Packaging node reads YouTube's own
  // limits and rules from that profile rather than from anything hardcoded (ADR 0024).
  packagingProfileId: 'packaging.youtube',
  // The four optional lines a video is decided by, as DATA (ADR 0026): the one idea,
  // who it is for, what they should do, and the angle.
  briefProfileId: 'brief.long-video',
  // What the edit needs from a long video, as DATA: which outputs its Deliverables
  // node offers, the footage vocabulary its shot list uses, and the published caption
  // and on-screen-text norms it states (ADR 0025).
  deliverablesProfileId: 'deliverables.long-video',
  // What a handoff folder for this kind of production holds, and what stays behind
  // (ADR 0027). The same id is what the Video script Format declares as its
  // deliverable SET, because a publish recipe is exactly ADR 0021's set: a named
  // list of artifacts a Format vouches for.
  // The three story-structure methods: an act ruler, the fifteen-step story sheet and
  // the scene card. They are the ones a script is written with (ADR 0192).
  craftProfileId: 'craft.story-structure',
  publishRecipeId: 'publish.long-video',
}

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
  label: 'Campaign',
  blurb: 'One message, and every asset cut from it, handed over as one deck.',
  documents: [{ title: 'Message', formatId: 'format.message', landing: true }],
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
  standaloneFormatIds: ['format.message', 'format.naming', 'format.microcopy'],
  // `terms` is declared here for the same reason every other shipped type declares it
  // (ADR 0186): a campaign carries the brand's own names, a coined product name and the
  // spelling this campaign has settled on, and none of those is a word any dictionary
  // holds. The guard in `namesAndTerms.test.ts` makes a new type decide rather than
  // inherit; this type decides yes.
  rootNodes: ['brief', 'documents', 'sequence', 'materials', 'terms', 'keywords'],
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

/** The document a new project of this type opens on — its landing seed, or the first. */
export function landingSeed(type: ProjectType): ProjectTypeDocumentSeed | undefined {
  return type.documents.find((seed) => seed.landing) ?? type.documents[0]
}

/**
 * Which Formats this project may not take another document of, given what it already
 * holds (ADR 0029). Pure: it is handed the Formats already in the project and returns
 * the subset that has reached its declared limit of one.
 *
 * The caller greys those rows rather than hiding them — a command that does not apply
 * is GREYED, never hidden (ADR 0013).
 */
export function formatsAtDocumentLimit(
  type: ProjectType,
  formatIdsInProject: readonly string[],
): string[] {
  const capped = type.singleDocumentFormatIds ?? []
  if (capped.length === 0) return []
  return capped.filter((formatId) => formatIdsInProject.includes(formatId))
}

/**
 * The Format of this type's live document, or null when it declares none (ADR 0231).
 *
 * A one-line lookup, and it exists so that no caller writes `type.liveDocumentFormatId
 * ?? something` of its own: the three readers of this fact — the hand-off's scope, the
 * job plan's source and the reach card — must all get the same answer to "does this kind
 * of job have a live document at all", and `undefined` is easy to read as "yes, and it is
 * undefined". Null means every document this job holds is its own.
 */
export function liveDocumentFormatFor(type: ProjectType): string | null {
  return type.liveDocumentFormatId ?? null
}

/**
 * Which Formats this type offers from scratch (ADR 0207). Pure: the type's own declared
 * list, intersected with what the Formats themselves say they can do, so a list that
 * names a Format which does not declare `standaloneCreation` offers nothing rather than
 * a row the Format refuses. Absent or empty means this type offers none.
 */
export function standaloneFormatsFor(
  type: ProjectType,
  formats: readonly { id: string; standaloneCreation?: boolean }[],
): string[] {
  const offered = type.standaloneFormatIds ?? []
  if (offered.length === 0) return []
  return offered.filter((id) =>
    formats.some((format) => format.id === id && format.standaloneCreation === true),
  )
}
