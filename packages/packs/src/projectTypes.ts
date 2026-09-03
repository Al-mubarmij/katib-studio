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
 * A *Copy deck project* contains a *Copy deck document* in the *Copy deck format* — the
 * first type in this file that is not a video at all (ADR 0155).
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
  | 'materials'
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
  rootNodes: ['documents', 'materials'],
  deliverableSetIds: [],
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
  documents: [{ title: 'Script', formatId: 'format.long-video', landing: true }],
  // One video's job holds exactly ONE script (ADR 0029). It already seeded one; this is
  // what makes that intent enforceable rather than accidental. A follow-up video is a
  // new project, and everything cut FROM this script is still welcome here.
  singleDocumentFormatIds: ['format.long-video'],
  // Packaging and Deliverables left this list in N8: they are per-DOCUMENT and now sit
  // under each document, so the target is never ambiguous (ADR 0029 → ADR 0037).
  rootNodes: ['brief', 'documents', 'materials'],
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
  publishRecipeId: 'publish.long-video',
}

/**
 * THE COPY DECK — the first project type that is not a video (roadmap row 0, ADR 0155).
 *
 * A copywriter is engaged per project — a website, a campaign, one asset — and hands over
 * ONE document: a copy deck, holding every piece of copy for that project, laid out so the
 * client can approve it and the designer can build from it without asking what goes where
 * (`research/copywriting-deliverables-and-tools.md` §1, checked 2026-09-03, three
 * practitioner sources agreeing). So a project of this type is one client job, its one
 * document is the deck, and its hand off is the deck.
 *
 * WHAT IT DELIBERATELY DOES NOT DECLARE, each an absence with a reason rather than a gap:
 *  · NO `packagingProfileId`. A deck has no publishing destination the studio knows —
 *    nobody uploads a copy deck anywhere — so it shows no Packaging node, exactly as the
 *    field's own note says an undeclared destination does. The video's YouTube limits are
 *    a fact about YouTube, and this is the first type that proves they never leaked.
 *  · NO `deliverablesProfileId` yet. The designer's per-page notes are the deck's most
 *    load-bearing convention and they are unit 2's whole subject; declaring the profile
 *    before it exists would put a node in the tree with nothing behind it.
 *  · NO teleprompter, shot list, caption draft or Shorts anywhere. Every one of those is
 *    gated on the FORMAT being spoken or reel-capable (ADR 0081, ADR 0149 phase 2b), and
 *    `format.copy-deck` is neither, so they gate themselves off with no rule written here.
 *
 * The `documentNodes` line declares Deliverables and nothing else. It is inert until unit
 * 2 lands the profile — the tree only draws a node when the type declares BOTH the node
 * and the profile behind it — so it is a declaration of where the node will sit, never a
 * row that opens onto nothing.
 */
export const COPY_DECK_PROJECT_TYPE: ProjectType = {
  id: 'project.copy-deck',
  label: 'Copy deck',
  blurb: 'Every piece of copy for one client project, ready to approve and hand to a designer.',
  documents: [{ title: 'Copy deck', formatId: 'format.copy-deck', landing: true }],
  // One job, one deck — the same rule, for the same reason, that gives a YouTube video
  // project exactly one Script (ADR 0029). A second client project is a second project.
  singleDocumentFormatIds: ['format.copy-deck'],
  rootNodes: ['brief', 'documents', 'materials'],
  documentNodes: ['deliverables'],
  // Empty on purpose, exactly as the video type's is — see the field's own note. The set
  // is declared by the Copy deck Format, and the recipe is named by `publishRecipeId`.
  deliverableSetIds: [],
  // The client's brief, in the six lines a copy deck's own front matter recaps (ADR 0026,
  // ADR 0155): what the copy must do, the one idea, who it is for, what they should do,
  // the tone of voice, and what must and must not be said.
  briefProfileId: 'brief.copy-deck',
  // What a hand-off folder for a copy deck holds: the deck itself, and the writer's own
  // material named and left behind (ADR 0027). The same id is the deliverable SET the
  // Copy deck Format declares.
  publishRecipeId: 'publish.copy-deck',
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

/** Does this type's tree show that root node? Pure lookup over the declared list. */
export function showsRootNode(type: ProjectType, node: ProjectRootNodeId): boolean {
  return type.rootNodes.includes(node)
}
