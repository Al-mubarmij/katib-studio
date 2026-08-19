import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from 'react'
import { buildVersionTree, type DocumentVersion, type VersionNode } from '@katib/core'
import { useInlineConfirm } from '@/shared/useInlineConfirm'

/**
 * The Versions tab — "restore a past save" (as in Google Docs), shown as the version
 * GRAPH: each save chains from the one before it, and saving after restoring an older
 * version starts a new branch off that node ("what if I'd gone another way"). Branches
 * are made visible by indenting children under their parent. A milestone you name with
 * "Lock draft" reads distinctly (a lock glyph + its name); plain auto-saves show just
 * their timestamp. Names are edited in place. No modals, no scores or colour dots.
 */
interface VersionsTabProps {
  versions: DocumentVersion[]
  comparisonSelection: readonly string[]
  onComparisonSelectionChange: (ids: string[]) => void
  onCompare: () => void
  onRestore: (versionId: string) => void
  onRename: (versionId: string, label: string) => void
  onLock: (label: string) => void
}

/** How deep the tree may visually indent before it stops (keeps a long line on-panel). */
const MAX_INDENT_DEPTH = 6
const DEFAULT_LOCK_NAME = 'Locked draft'

/** A named milestone reads as a name; a plain auto-save's label is just its timestamp. */
function isMilestone(v: DocumentVersion): boolean {
  return v.label !== v.createdAt
}

/** Depth-first, parents before children, so each row can indent by its own depth. */
function flatten(nodes: VersionNode[]): VersionNode[] {
  const rows: VersionNode[] = []
  const walk = (list: VersionNode[]) => {
    for (const node of list) {
      rows.push(node)
      walk(node.children)
    }
  }
  walk(nodes)
  return rows
}

function LockGlyph() {
  return (
    <svg
      className="ed-versions-lock"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" strokeLinecap="round" />
    </svg>
  )
}

interface VersionRowProps {
  node: VersionNode
  comparisonIndex: number
  onComparisonToggle: (versionId: string) => void
  onRestore: (versionId: string) => void
  onRename: (versionId: string, label: string) => void
}

function VersionRow({ node, comparisonIndex, onComparisonToggle, onRestore, onRename }: VersionRowProps) {
  const v = node.version
  const milestone = isMilestone(v)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(v.label)
  const inputRef = useRef<HTMLInputElement | null>(null)
  // Restore fires immediately but is not itself undoable in the ordinary sense — it IS
  // one more entry in the session undo stack (`commitSnapshot`'s default `record: true`,
  // verified against `restoreDocumentWithCuts`), so the same two-step inline confirm as
  // the library's project delete applies here, PLUS the one true sentence that names the
  // way back (C-026).
  const restoreConfirm = useInlineConfirm(() => onRestore(v.id))
  // Enter commits and then blurs the field, which would otherwise commit a second
  // time; this flag makes commit/cancel a run-once pair per rename (mirrors the
  // library's DocumentCard inline rename).
  const settledRef = useRef(false)

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  function startEdit() {
    settledRef.current = false
    setDraft(v.label)
    setEditing(true)
  }
  function commit() {
    if (settledRef.current) return
    settledRef.current = true
    const next = draft.trim()
    setEditing(false)
    if (next && next !== v.label) onRename(v.id, next)
  }
  function cancel() {
    if (settledRef.current) return
    settledRef.current = true
    setEditing(false)
    setDraft(v.label)
  }
  function onKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      commit()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      cancel()
    }
  }

  const depth = Math.min(node.depth, MAX_INDENT_DEPTH)
  const style = { '--ed-v-depth': depth } as CSSProperties

  return (
    <li className="ed-versions-item" style={style} ref={restoreConfirm.ref as RefObject<HTMLLIElement>}>
      <label className="w-label ed-versions-compare-choice">
        <input
          type="checkbox"
          checked={comparisonIndex !== -1}
          aria-label={`Select ${v.label} for comparison`}
          onChange={() => onComparisonToggle(v.id)}
        />
        <span>{comparisonIndex === 0 ? 'A' : comparisonIndex === 1 ? 'B' : 'Select'}</span>
      </label>
      {milestone &&
        (editing ? (
          <input
            ref={inputRef}
            className="w-row-title ed-versions-name-input"
            value={draft}
            aria-label="Version name"
            dir="auto"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={commit}
          />
        ) : (
          <button
            type="button"
            className="w-row-title ed-versions-name"
            title="Rename this milestone"
            onClick={startEdit}
          >
            <LockGlyph />
            <span className="ed-versions-name-text" dir="auto">
              {v.label}
            </span>
          </button>
        ))}
      <div className="w-value ed-versions-when">{new Date(v.createdAt).toLocaleString()}</div>
      <div className="w-meta ed-versions-meta">{v.wordCount.toLocaleString()} words</div>
      {restoreConfirm.isConfirming ? (
        <div className="ed-versions-restore-confirm">
          <p className="w-note ed-versions-restore-note">
            Restore this version? Your current draft stays one Undo (⌘Z) away.
          </p>
          <button type="button" className="ed-control ed-control--accent" onClick={restoreConfirm.confirm}>
            Restore
          </button>
          <button type="button" className="ed-control" onClick={restoreConfirm.cancel}>
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="ed-control ed-versions-restore"
          onClick={restoreConfirm.request}
        >
          Restore this version
        </button>
      )}
    </li>
  )
}

function LockDraftBar({ onLock }: { onLock: (label: string) => void }) {
  const [name, setName] = useState('')

  function lock() {
    onLock(name.trim() || DEFAULT_LOCK_NAME)
    setName('')
  }
  function onKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      lock()
    }
  }

  return (
    <div className="ed-versions-lockbar">
      <input
        className="ed-input ed-versions-lock-input"
        value={name}
        aria-label="Name this draft"
        placeholder="Name this draft"
        dir="auto"
        onChange={(e) => setName(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <button type="button" className="ed-control ed-control--accent ed-versions-lock-btn" onClick={lock}>
        Lock draft
      </button>
    </div>
  )
}

export function VersionsTab({
  versions,
  comparisonSelection,
  onComparisonSelectionChange,
  onCompare,
  onRestore,
  onRename,
  onLock,
}: VersionsTabProps) {
  const rows = flatten(buildVersionTree(versions))
  const selectedVersions = comparisonSelection
    .map((id) => versions.find((version) => version.id === id))
    .filter((version): version is DocumentVersion => version !== undefined)
  const compareReady = selectedVersions.length === 2 && selectedVersions[0]!.id !== selectedVersions[1]!.id
  function toggleComparison(versionId: string) {
    if (comparisonSelection.includes(versionId)) {
      onComparisonSelectionChange(comparisonSelection.filter((id) => id !== versionId))
    } else if (comparisonSelection.length < 2) {
      onComparisonSelectionChange([...comparisonSelection, versionId])
    }
  }
  return (
    <div className="ed-versions">
      <LockDraftBar onLock={onLock} />
      <div className="ed-versions-compare" aria-label="Compare saved versions">
        <p className="w-meta ed-versions-compare-copy">Choose two saved versions to compare exact text.</p>
        <div className="w-value ed-versions-compare-picked">
          <span>{selectedVersions[0] ? `A: ${selectedVersions[0].label}` : 'A: not chosen'}</span>
          <span>{selectedVersions[1] ? `B: ${selectedVersions[1].label}` : 'B: not chosen'}</span>
        </div>
        <button type="button" className="ed-control ed-versions-compare-btn" disabled={!compareReady} onClick={onCompare}>
          Compare A and B
        </button>
      </div>
      {rows.length === 0 ? (
        <p className="w-empty ed-versions-empty">
          No saved versions yet. Each time you save, a version is kept here — or lock a
          named draft above.
        </p>
      ) : (
        <ul className="ed-versions-list">
          {rows.map((node) => (
            <VersionRow
              key={node.version.id}
              node={node}
              comparisonIndex={comparisonSelection.indexOf(node.version.id)}
              onComparisonToggle={toggleComparison}
              onRestore={onRestore}
              onRename={onRename}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
