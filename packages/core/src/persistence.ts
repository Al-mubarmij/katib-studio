/**
 * Katib core — the persistence PORT (ADR 0011). The domain depends on this
 * interface, not on any storage technology. Adapters implement it: browser-local
 * IndexedDB now, a server later — swapping the store never touches a feature
 * (dependency inversion). Front-end-first, but real (not frozen mock) — ADR 0005.
 */
import { type DocumentAncestry, type PartApproval, type StudioDocument } from './document'
import { type SequenceStep } from './sequence'
import { type Project } from './project'

/** A lightweight row for the library list — avoids loading every full body to draw the list. */
export interface DocumentSummary {
  id: string
  title: string
  formatId: string
  status: string
  updatedAt: string
  wordCount: number
  /**
   * Which project the document is filed under. Carried in the summary so the library
   * can GROUP without loading every full body. Absent means "the default project" —
   * see `projectId` on `StudioDocument` and `projectIdOf` in project.ts.
   */
  projectId?: string
  /**
   * Where this document came from, when it came from another one — carried here for the
   * same reason `projectId` is: the Shorts lens has to say "already a document" beside a
   * short that has been promoted (ADR 0037 §4), and it cannot load every body to find
   * out. Absent for every document written before this and for every ordinary one.
   */
  ancestry?: DocumentAncestry
  /**
   * Where this document sits in its job's sequence (ADR 0205) — carried here for
   * `projectId`'s and `ancestry`'s own reason two fields up: the Sequence view draws a
   * whole job's steps, their spacing and their reasons, and it cannot load every body
   * to do it. Absent on every document nobody has sequenced.
   */
  sequenceStep?: SequenceStep
  /** The idea an episode was started from (ADR 0238), carried so the idea can name its episode. */
  fromIdea?: string
  /** When a page of the Notebook went out, carried so its list can be drawn without the pages. */
  publishedAt?: string
  /** The day and the hour it is for, carried for the Notebook's Calendar and its row. */
  day?: string
  hour?: string
  /** Where it stands by its Format's stages, or that it has gone out, carried for the same row. */
  episodeStage?: string
  /** Who an email is sent to, carried for its row in the Sequence. */
  goesTo?: string
  /** Which of its parts are approved (`partsApproved`), carried for the project tree to count. */
  approved?: PartApproval[]
  /** It holds a question, or a request for a change (`asksSomething`), so Catch up reads it. */
  asks?: boolean
  /** The first of the last days its words have (`firstEnds`), so Catch up reads it then. */
  until?: string
  /** It stores a material from before they were the project's, so the project's list reads it (`projectMaterials.ts`). */
  keepsMaterials?: true
  /** It names a material, by a link or a mark, so what a material is used in reads it. */
  namesMaterials?: true
}

/** The storage contract every adapter fulfils. */
export interface DocumentRepository {
  /** All documents, as summaries. Newest-updated first is the adapter's job. */
  list(): Promise<DocumentSummary[]>
  /** One full document, or undefined if it does not exist. */
  get(id: string): Promise<StudioDocument | undefined>
  /** Every document in full, in one read, for a search of all the writing. A store without it is asked
   *  for each. */
  whole?(): Promise<StudioDocument[]>
  /** Create-or-replace the whole document (explicit-save checkpoint — DEV-D-025). */
  save(doc: StudioDocument): Promise<void>
  /** Remove a document permanently. */
  delete(id: string): Promise<void>
}

/** Every document in full: in one read where the store has one, and one after another where it has not. */
export async function wholeOf(documents: DocumentRepository): Promise<StudioDocument[]> {
  if (documents.whole) return documents.whole()
  const each = await Promise.all((await documents.list()).map(({ id }) => documents.get(id)))
  return each.filter((doc) => doc !== undefined)
}

/**
 * The projects PORT — a sibling of `DocumentRepository`, not a replacement (ADR 0012:
 * projects are a container BESIDE the documents, and the document stays the atom).
 * Deliberately tiny: a project is a name and an order, so there is no `get` — the
 * whole list is a handful of small records and the library always reads all of them.
 *
 * The DEFAULT project is never required to be stored: a store that has never been
 * written to answers with an empty list, and the reader supplies the default (see
 * `withDefaultProject`). Storing it only ever happens if the writer RENAMES it.
 */
export interface ProjectRepository {
  /** Every stored project. Ordering is the caller's business (see `withDefaultProject`). */
  list(): Promise<Project[]>
  /** Create-or-replace one project. */
  save(project: Project): Promise<void>
  /**
   * Remove a project record. This NEVER touches documents — a project is only ever
   * deleted once it is empty (the no-cascade rule), which the caller enforces.
   */
  delete(id: string): Promise<void>
}
