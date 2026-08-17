/**
 * First-party Project Type records (DATA, ADR 0002; contract in ADR 0023).
 *
 * A **project type** is the production kind of a whole project — "Long video" is one.
 * It is the level ABOVE a document Format, and the two must not be confused:
 *
 *   project type   "Long video"     the production you are making
 *   document Format "Video script"  the writing surface one document uses
 *
 * A *Long video project* contains a *Script document* in the *Video script format*.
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
  | 'brief'
  | 'documents'
  | 'materials'
  | 'packaging'
  | 'deliverables'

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
}

export interface ProjectType {
  /** Stable id stored on the project (`metadata.projectTypeId`). Never renamed. */
  id: string
  /** Plain writer language, shown in File ▸ New project and in the project bar. */
  label: string
  /** One honest sentence for the menu row and the tree's project node. */
  blurb: string
  /** What a new project of this type starts with, in order. May be empty. */
  documents: readonly ProjectTypeDocumentSeed[]
  /** The tree's root nodes for this type, in display order. */
  rootNodes: readonly ProjectRootNodeId[]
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
 * The plain project — what every project made before types existed already is, and
 * what File ▸ New project makes when no type is chosen. It seeds nothing and shows
 * only the two nodes every project really has, so an existing project gains no node
 * that has nothing behind it (the lossless-migration rule, ADR 0023).
 */
export const BLANK_PROJECT_TYPE: ProjectType = {
  id: 'project.blank',
  label: 'Blank project',
  blurb: 'An empty project. Add documents as you go.',
  documents: [],
  rootNodes: ['documents', 'materials'],
  deliverableSetIds: [],
}

/**
 * The long-video (YouTube) production: one script, packaged and handed to an edit.
 * It starts with a Script in the Video script format and lands you in it writing.
 */
export const LONG_VIDEO_PROJECT_TYPE: ProjectType = {
  id: 'project.long-video',
  label: 'Long video',
  blurb: 'A video script, its packaging, and what the edit needs.',
  documents: [{ title: 'Script', formatId: 'format.long-video', landing: true }],
  rootNodes: ['brief', 'documents', 'materials', 'packaging', 'deliverables'],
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

/** The document a new project of this type opens on — its landing seed, or the first. */
export function landingSeed(type: ProjectType): ProjectTypeDocumentSeed | undefined {
  return type.documents.find((seed) => seed.landing) ?? type.documents[0]
}

/** Does this type's tree show that root node? Pure lookup over the declared list. */
export function showsRootNode(type: ProjectType, node: ProjectRootNodeId): boolean {
  return type.rootNodes.includes(node)
}
