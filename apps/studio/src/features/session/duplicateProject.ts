/**
 * DUPLICATE (the library journey's row 5, `reference/patterns/journeys/the-library.md`): a
 * second project, "the same name with a mark", the mark Descript's "(Copy)". One act for a
 * writer's own project (`StudioProvider`'s `duplicateProject`) and a shared one
 * (`useSharedProjectActions`' `duplicate`, S-12): the project and its documents go out
 * through the `.ktb` bundle a download writes and come back through the import that reads
 * one, so every id is fresh, and the history stays with the original. So does what went out: nobody has the
 * copy's words (ADR 0259 point 9).
 *
 * WHAT COMES ALONG IS ASKED where there is something to choose (ADR 0259 point 13): which pages and facts, and
 * whether the questions, the comments, the days and the versions do (`@katib/core/copyChoice`). The copy keeps
 * which project it was made from, and each page which page.
 *
 * It loads when a writer duplicates, not at the start (ADR 0129's method).
 */
import { projectIdOf, type DocumentRepository, type Project, type ProjectRepository, type StudioDocument } from '@katib/core'
import { saysWhere, somethingToChoose, toChoose, withChosen, type CopyChoice, type ToChoose } from '@katib/core/copyChoice'
import { asNobodys } from '@katib/core/handOver'
import { timeZoneOf, todayIn } from '@katib/core/posts'
import { formatFor } from '@katib/packs'
// The door's type, not the archive's: the archive is never imported where it is not fetched (ADR 0190).
import type { StudioStorage } from '@/shared/persistence/studioStorage'

/** A copy's name: the original's, followed by the mark. */
export function nameOfCopy(title: string): string {
  return `${title} (Copy)`
}

/** Puts the question, and answers with what was chosen, or null where the writer did not go on. */
export type AskWhatComes = (there: ToChoose, project: Project) => Promise<CopyChoice | null>

/**
 * Copy `project` and its documents from `documents` into this library, as a project named
 * `nameOfCopy` or as the writer named it when she was asked. Hands back how many documents the copy
 * holds, and the copy's id, which a signed-in studio hands to the one mover (ACCT-2), as it does every
 * project it makes; or null where she did not go on.
 */
export async function duplicateProject(
  project: Project,
  documents: DocumentRepository,
  projects: ProjectRepository,
  store: StudioStorage,
  now: string,
  ask: AskWhatComes,
): Promise<{ imported: number; projectId: string | null } | null> {
  const its = (await documents.list()).filter((summary) => projectIdOf(summary) === project.id).map(({ id }) => id)
  const pages = (await Promise.all(its.map((id) => documents.get(id)))).filter((page): page is StudioDocument => Boolean(page))
  const { versions } = store
  const there = toChoose({ ...project, documentIds: [...project.documentIds.filter((id) => its.includes(id)), ...its.filter((id) => !project.documentIds.includes(id))] }, pages, {
    versions: its.reduce((sum, id) => sum + versions.listVersions(id).length, 0),
    today: todayIn(timeZoneOf(project) ?? undefined, new Date(now)),
    title: nameOfCopy(project.title),
    formatOf: formatFor,
  })
  const chosen = somethingToChoose(there) ? await ask(there, project) : { ...there.first, days: true }
  if (chosen === null) return null
  // The archive is fetched as every other `.ktb` act fetches it (ADR 0190), through the
  // stores it is handed (the storage door, ADR 0235 §4).
  const { exportProjectToKtb, importKtbIntoLibrary, KATIB_APP_VERSION } = await import('@/shared/persistence/ktbArchive')
  const bundle = await exportProjectToKtb(documents, {
    now,
    appVersion: KATIB_APP_VERSION,
    project,
    store,
    // The history stays with the original, unless it was asked for.
    ...(chosen.versions ? {} : { listVersions: () => [] }),
  })
  const copy = saysWhere(withChosen({ ...bundle, project: asNobodys(bundle.project) }, chosen, formatFor), project, now)
  // A copy of what is here, whole: what another project deleted for good is not asked (C9-4).
  const { imported, projectIds } = await importKtbIntoLibrary(JSON.stringify(copy), documents, { projectRepository: projects, store: { ...store, viewState: undefined } })
  return { imported, projectId: projectIds[0] ?? null }
}
