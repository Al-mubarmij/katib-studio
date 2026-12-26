/**
 * A DOCUMENT MADE FROM THE ONE OPEN: a Format its own Format is made into (N9, ADR 0038), and a
 * marked section as its own Short (ADR 0037 §4). Both are made here, named and filed in the same
 * project; `StudioProvider` keeps them and says so.
 *
 * It loads when a writer makes one, not at the start (ADR 0129's method, the seam
 * `projectLanguageAct.ts` uses).
 */
import {
  deliverablesOf,
  deriveDocumentFromSource,
  disambiguateDocumentTitle,
  fileDocumentInProject,
  projectIdOf,
  projectTypeIdOf,
  promoteShortToDocument,
  shortPlanFor,
  type DocumentVersion,
  type Format,
  type Project,
  type StudioDocument,
} from '@katib/core'
import { deliverablesProfileFor, formatFor, projectLanguageChoiceFor, projectTypeFor } from '@katib/packs'

/** What the project says of the new document: its language, its type, and the names in it. */
export interface MadeIn {
  project: Project | null | undefined
  siblingTitles: string[]
  now: string
}

/** A second document of a type, made before either is renamed, takes a numeral (G14, ADR 0063
 *  addendum), and it belongs to the project of the one it was made from. */
const filed = (made: StudioDocument, format: Format, source: StudioDocument, { siblingTitles }: MadeIn): StudioDocument =>
  fileDocumentInProject({ ...made, title: disambiguateDocumentTitle(made.title, format.label, siblingTitles) }, projectIdOf(source))

/**
 * The document `target` makes of `source`, on the target's own structure in the project's
 * language (ADR 0243 §2).
 *
 * WHERE THE SOURCE'S FORMAT SAYS ITS DOCUMENTS START EMPTY (`targetsStartEmpty`, ADR 0258), it
 * takes none of the source's words: it is started from `sectionId`, the section the writer is
 * in, when that is one of the source's lanes, and carries the lane's name. Anywhere else the
 * words are copied, and each part cut from a lane arrives named for it (ADR 0193).
 *
 * The stamp names the source's newest SAVED version, not its live state. The words copied are
 * the live ones, which is why the guard's sentence says the source has been SAVED since rather
 * than claiming the words differ. A source never saved has none, and the stamp invents none.
 */
export function documentFrom(source: StudioDocument, target: Format, sectionId: string | null, newestVersion: DocumentVersion | undefined, into: MadeIn): StudioDocument {
  const { laneRole, targetsStartEmpty } = formatFor(source.formatId)
  const lane = source.sections.find((section) => section.id === sectionId && section.role !== undefined && section.role === laneRole)
  return filed(
    deriveDocumentFromSource({
      source,
      target,
      language: projectLanguageChoiceFor(into.project).language,
      ...(laneRole === undefined ? {} : { sourceLaneRole: laneRole }),
      ...(targetsStartEmpty ? { startEmptyOn: lane?.title.trim() || null } : {}),
      ...(newestVersion ? { sourceVersion: { id: newestVersion.id, label: newestVersion.label, createdAt: newestVersion.createdAt } } : {}),
      now: into.now,
      mintId: () => crypto.randomUUID(),
    }),
    target,
    source,
    into,
  )
}

/**
 * The marked section `sectionId` of `source` as its own Short, or null where the section is not
 * marked or the project's type makes no Short into a document. Which Format it becomes is pack
 * DATA (`deliverablesProfile.shortDocument`), and its opening is named in the project's language.
 */
export function shortFrom(source: StudioDocument, sectionId: string, into: MadeIn): StudioDocument | null {
  const section = source.sections.find((candidate) => candidate.id === sectionId)
  const { project } = into
  const spec = deliverablesProfileFor(projectTypeFor(project ? projectTypeIdOf(project) : null).deliverablesProfileId)?.shortDocument
  if (section?.reel !== true || !spec) return null
  const format = formatFor(spec.formatId)
  return filed(
    promoteShortToDocument({
      source,
      section,
      plan: shortPlanFor(deliverablesOf(source), sectionId),
      format,
      language: projectLanguageChoiceFor(project).language,
      now: into.now,
      mintId: () => crypto.randomUUID(),
    }),
    format,
    source,
    into,
  )
}
