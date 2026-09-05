/**
 * ktbFileName — the one sanitizer that turns a project's title into a `.ktb`
 * filename, kept in its own module so the two callers that need only a NAME
 * (`backupFolderStore.ts`'s rotation, and the export command before it has any
 * bytes) do not have to load the whole archive to get one.
 *
 * It lived in `ktbArchive.ts` until ADR 0190 moved that file off the startup
 * chunk; the rule it encodes is unchanged, and `ktbArchive.ts` re-exports it so
 * every existing caller still reads it from where it always was.
 */
import { KTB_EXTENSION } from '@katib/core'

/** A project title reduced to letters, numbers, spaces, `_` and `-`, plus `.ktb`. */
export function suggestedKtbFileName(projectTitle: string): string {
  const base = projectTitle.trim().replace(/[^\p{L}\p{N} _-]+/gu, '').trim() || 'katib-project'
  return `${base}${KTB_EXTENSION}`
}
