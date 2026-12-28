/**
 * THE NOTEBOOK'S OWN ACTS (ADR 0262), fetched with the press: which project it is, a note that is in
 * no store until something is typed in it, and the note last written in.
 */
import { isHomeProject, NOTE_FORMAT_ID, projectIdOf, type DocumentSummary, type Project, type StudioDocument } from '@katib/core'

/** The writer's Notebook: the account's where it is here, else this browser's. */
export const homeOf = (projects: readonly Project[]): Project | undefined =>
  projects.find((project) => isHomeProject(project) && project.sharedId !== undefined) ?? projects.find(isHomeProject)

/** Its notes, the last written in first; or what went out from it, the last out first. */
export function notesOf(documents: readonly DocumentSummary[], projects: readonly Project[], published = false): DocumentSummary[] {
  const known = new Map(projects.map((project) => [project.id, project]))
  // Writing whose project is gone is found here, as it always was (`groupDocumentsByProject`).
  return documents
    .filter((document) => (document.publishedAt !== undefined) === published && (isHomeProject(known.get(projectIdOf(document)) ?? { metadata: undefined }) || !known.has(projectIdOf(document))))
    .sort((a, b) => (b.publishedAt ?? b.updatedAt).localeCompare(a.publishedAt ?? a.updatedAt) || a.id.localeCompare(b.id))
}

export const newestNote = (documents: readonly DocumentSummary[], projects: readonly Project[]): DocumentSummary | undefined => notesOf(documents, projects)[0]

/** A new note, not stored: undefined where the studio's part for it could not be fetched. */
export async function startANote(
  projects: readonly Project[],
  makeDocument: (formatId: string, projectId: string, title?: string, content?: undefined, shape?: undefined, keep?: boolean) => Promise<StudioDocument>,
): Promise<StudioDocument | undefined> {
  const home = homeOf(projects)
  return home && makeDocument(NOTE_FORMAT_ID, home.id, undefined, undefined, undefined, false).catch(() => undefined)
}
