/**
 * DOWNLOAD A COPY (File ▸ Export, and a project's own menu): one project as a `.ktb` file, with the open page as it
 * stands. Fetched with the first copy (ADR 0129). Answers false where the writer closed the Save window.
 */
import type { DocumentRepository, Project, StudioDocument } from '@katib/core'
import type { StudioStorage } from '@/shared/persistence/studioStorage'

export async function downloadProject(project: Project, repository: DocumentRepository, visibleDocument: StudioDocument | null, storage: StudioStorage, now: string): Promise<boolean> {
  const { exportProjectToKtb, KATIB_APP_VERSION, saveKtb, suggestedKtbFileName } = await import('@/shared/persistence/ktbArchive')
  // A project on the account: the copy carries its materials' files whole, fetching any
  // this device never held from the project's place (`projectFiles.ts`).
  const { sharedId } = project
  const store = sharedId === undefined ? storage : { ...storage, materialFiles: (await import('@/features/sharing/projectFiles')).filesFromServer(storage.materialFiles, sharedId) }
  const bundle = await exportProjectToKtb(repository, { now, appVersion: KATIB_APP_VERSION, project, visibleDocument, store })
  return saveKtb(bundle, suggestedKtbFileName(bundle.project.title))
}
