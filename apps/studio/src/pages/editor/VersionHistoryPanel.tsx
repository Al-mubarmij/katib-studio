import { type DocumentVersion } from '@katib/core'
import './versions.css'

/**
 * Version history — the familiar "restore a past save" panel (as in Google Docs).
 * Each explicit save records a snapshot; pick one to bring it back as the working
 * copy (it becomes unsaved until you save again). Styling is minimal on purpose.
 */
export function VersionHistoryPanel({
  versions,
  onRestore,
  onClose,
}: {
  versions: DocumentVersion[]
  onRestore: (versionId: string) => void
  onClose: () => void
}) {
  return (
    <aside className="ed-versions" aria-label="Version history">
      <div className="ed-versions-head">
        <span>Version history</span>
        <button type="button" onClick={onClose} aria-label="Close version history">
          ×
        </button>
      </div>
      {versions.length === 0 ? (
        <p className="ed-versions-empty">
          No saved versions yet. Each time you save, a version is kept here.
        </p>
      ) : (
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
      )}
    </aside>
  )
}
