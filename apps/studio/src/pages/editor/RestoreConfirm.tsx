import { restoreSentence } from './versionHistoryActs'

/** The inline confirm of a restore (C-026): the one true sentence about the way back. */
export function RestoreConfirm({ shared, onRestore, onCancel }: { shared: boolean; onRestore: () => void; onCancel: () => void }) {
  return (
    <div className="ed-versions-restore-confirm">
      <p className="w-note ed-versions-restore-note">{restoreSentence(shared)}</p>
      <button type="button" className="ed-control ed-control--accent" onClick={onRestore}>
        Restore
      </button>
      <button type="button" className="ed-control" onClick={onCancel}>
        Cancel
      </button>
    </div>
  )
}
