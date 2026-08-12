import { type DocumentVersion } from '@katib/core'

/**
 * The Versions tab — "restore a past save" (as in Google Docs), re-homed from the
 * old slide-in panel into the Properties dock. Each explicit save records a
 * snapshot; pick one to bring it back as the working copy (it becomes unsaved until
 * you save again). The restore logic is unchanged.
 */
interface VersionsTabProps {
  versions: DocumentVersion[]
  onRestore: (versionId: string) => void
}

export function VersionsTab({ versions, onRestore }: VersionsTabProps) {
  if (versions.length === 0) {
    return (
      <p className="ed-versions-empty">
        No saved versions yet. Each time you save, a version is kept here.
      </p>
    )
  }
  return (
    <ul className="ed-versions-list">
      {versions.map((v) => (
        <li key={v.id} className="ed-versions-item">
          <div className="ed-versions-when">{new Date(v.createdAt).toLocaleString()}</div>
          <div className="ed-versions-meta">{v.wordCount.toLocaleString()} words</div>
          <button
            type="button"
            className="ed-versions-restore"
            onClick={() => onRestore(v.id)}
          >
            Restore this version
          </button>
        </li>
      ))}
    </ul>
  )
}
