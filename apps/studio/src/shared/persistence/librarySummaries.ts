/**
 * THE LIBRARY'S ROW FOR A DOCUMENT, and which stored records can have one (roadmap row L13).
 *
 * A store hands back whatever was written to it. Until L13 the library sorted and summarised
 * every record as a whole `StudioDocument`, so ONE record missing its change time or its
 * sections threw for all of them, and the writer's whole library read as "could not be
 * loaded". Now a record the library cannot read is left out of the list and left where it is:
 * nothing is deleted or rewritten, and the console names what was passed over.
 *
 * The same for a project's record (`readableProjects`), which the project list sorts by
 * `createdAt` and reads `documentIds` of.
 */
import { asksSomething, firstEnds, partsApproved, documentWordCount, statusOf, type DocumentSummary, type Project, type StudioDocument } from '@katib/core'

export function summarise(doc: StudioDocument): DocumentSummary {
  return {
    id: doc.id,
    title: doc.title,
    formatId: doc.formatId,
    status: statusOf(doc),
    updatedAt: doc.updatedAt,
    wordCount: documentWordCount(doc),
    // Carried so the library can group without loading every body. Absent on
    // everything written before projects existed — read as "the default project".
    projectId: doc.projectId,
    // Carried for the same reason: the Shorts lens says "already a document" beside a
    // promoted short without loading every body to find out (ADR 0037 §4).
    ...(doc.ancestry === undefined ? {} : { ancestry: doc.ancestry }),
    // Carried for the same reason: the Sequence view draws a whole job's steps and
    // their spacing without loading every body (ADR 0205).
    ...(doc.sequenceStep === undefined ? {} : { sequenceStep: doc.sequenceStep }),
    // Carried for the same reason: an idea names the episode made from it (ADR 0238).
    ...(doc.fromIdea === undefined ? {} : { fromIdea: doc.fromIdea }),
    // Carried for the same reason: the Notebook's lists part what is out from what is not (ADR 0262).
    ...(doc.publishedAt === undefined ? {} : { publishedAt: doc.publishedAt }),
    // And which of them have a day, without which it has no Calendar.
    ...(doc.day === undefined ? {} : { day: doc.day }),
    ...(doc.hour === undefined ? {} : { hour: doc.hour }),
    ...(doc.episodeStage === undefined ? {} : { episodeStage: doc.episodeStage }),
    ...(doc.goesTo === undefined ? {} : { goesTo: doc.goesTo }),
    // Carried for the same reason: the project tree says how much of each page is approved.
    // And which pages have a question in them, for Catch up to read (ADR 0259 point 7).
    ...(doc.comments?.length ? { approved: partsApproved(doc), asks: asksSomething(doc) } : {}),
    ...untilOf(doc),
    // And which pages the project's materials are read from, and what each is used in (ADR 0259 point 2).
    ...(doc.materials?.length ? { keepsMaterials: true as const } : {}),
    ...(doc.links?.length || doc.passageLinks?.length || doc.markedPassages?.length || doc.comments?.some(({ material }) => material) ? { namesMaterials: true as const } : {}),
  }
}

/** And which have words with a last day (ADR 0259 point 8). */
const untilOf = (doc: StudioDocument): Pick<DocumentSummary, 'until'> => {
  const until = firstEnds(doc)
  return until === undefined ? {} : { until }
}

/** The record's row, or `null` for a record the library cannot read. */
export function readableSummary(record: unknown): DocumentSummary | null {
  if (typeof record !== 'object' || record === null) return null
  const doc = record as Partial<StudioDocument>
  if (typeof doc.id !== 'string' || typeof doc.title !== 'string' || typeof doc.updatedAt !== 'string' || !Array.isArray(doc.sections)) return null
  try {
    return summarise(doc as StudioDocument)
  } catch {
    return null
  }
}

/** Newest-updated first; tie-break by id so equal timestamps have a stable order. */
export function newestFirst(a: DocumentSummary, b: DocumentSummary): number {
  return b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id)
}

/** What a record calls itself, for the console. */
function nameOf(record: unknown): string {
  const id = typeof record === 'object' && record !== null && 'id' in record ? record.id : undefined
  return typeof id === 'string' ? id : '(no id)'
}

/** The rows of the records a store holds, newest first, without the ones it cannot read. */
export function readableSummaries(records: readonly unknown[]): DocumentSummary[] {
  const rows: DocumentSummary[] = []
  const passedOver: string[] = []
  for (const record of records) {
    const row = readableSummary(record)
    if (row) rows.push(row)
    else passedOver.push(nameOf(record))
  }
  if (passedOver.length > 0) console.error('Documents the library could not read were left out of the list', passedOver)
  return rows.sort(newestFirst)
}

/** The project records the project list can read; the rest are left out, and left where they are. */
export function readableProjects(records: readonly unknown[]): Project[] {
  const projects: Project[] = []
  const passedOver: string[] = []
  for (const record of records) {
    const project = record as Partial<Project> | null
    if (
      typeof project === 'object' &&
      project !== null &&
      typeof project.id === 'string' &&
      typeof project.title === 'string' &&
      typeof project.createdAt === 'string' &&
      Array.isArray(project.documentIds)
    ) {
      projects.push(project as Project)
    } else {
      passedOver.push(nameOf(record))
    }
  }
  if (passedOver.length > 0) console.error('Projects the library could not read were left out of the list', passedOver)
  return projects
}
