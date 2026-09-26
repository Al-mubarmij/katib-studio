/**
 * DUPLICATE (the library journey's row 5, `reference/patterns/journeys/the-library.md`): a
 * second project, "the same name with a mark", the mark Descript's "(Copy)". One act for a
 * writer's own project (`StudioProvider`'s `duplicateProject`) and a shared one
 * (`useSharedProjectActions`' `duplicate`, S-12): the project and its documents go out
 * through the `.ktb` bundle a download writes and come back through the import that reads
 * one, so every id is fresh, and the history stays with the original.
 *
 * It loads when a writer duplicates, not at the start (ADR 0129's method).
 */
import type { DocumentRepository, Project, ProjectRepository } from '@katib/core'
// The door's type, not the archive's: the archive is never imported where it is not fetched (ADR 0190).
import type { StudioStorage } from '@/shared/persistence/studioStorage'

/** A copy's name: the original's, followed by the mark. */
export function nameOfCopy(title: string): string {
  return `${title} (Copy)`
}

/**
 * Copy `project` and its documents from `documents` into this library, as a project named
 * `nameOfCopy`. Hands back how many documents the copy holds.
 */
export async function duplicateProject(
  project: Project,
  documents: DocumentRepository,
  projects: ProjectRepository,
  store: StudioStorage,
  now: string,
): Promise<number> {
  // The archive is fetched as every other `.ktb` act fetches it (ADR 0190), through the
  // stores it is handed (the storage door, ADR 0235 §4).
  const { exportProjectToKtb, importKtbIntoLibrary, KATIB_APP_VERSION } = await import('@/shared/persistence/ktbArchive')
  const bundle = await exportProjectToKtb(documents, {
    now,
    appVersion: KATIB_APP_VERSION,
    project,
    store,
    // The history stays with the original.
    listVersions: () => [],
  })
  const named = { ...bundle, project: { ...bundle.project, title: nameOfCopy(project.title) } }
  const { imported } = await importKtbIntoLibrary(JSON.stringify(named), documents, { projectRepository: projects, store })
  return imported
}
