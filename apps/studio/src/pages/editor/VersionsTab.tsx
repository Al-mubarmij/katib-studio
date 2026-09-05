import { useState, type CSSProperties, type RefObject } from 'react'
import { buildVersionTree, type DocumentVersion, type VersionNode } from '@katib/core'
import { LockIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { useInlineRename } from '@/shared/useInlineRename'

/**
 * The Versions tab — "restore a past save" (as in Google Docs), shown as the version
 * GRAPH: each save chains from the one before it, and saving after restoring an older
 * version starts a new branch off that node ("what if I'd gone another way"). Branches
 * are made visible by indenting children under their parent. A milestone you name with
 * "Name this draft" reads distinctly (a lock glyph + its name); plain auto-saves show just
 * their timestamp. Names are edited in place. No modals, no scores or colour dots.
 *
 * Precedent: research/trash-and-version-history-patterns.md — Google Docs' named-version
 * naming/restore convention, combined here with a Git-style commit graph; no single
 * surveyed writing tool ships both together, so the synthesis is worth a quick owner
 * look rather than treated as fully settled. The CHANGE NOTE on a row is
 * research/copywriting-deliverables-and-tools.md §1: a copy deck past the first draft
 * carries the writer's own prose notes on what changed instead of inline track changes,
 * because "tracking changes becomes distracting if there are more than a few small
 * changes" — the practitioners' own words, given identically by two independent sources.
 * Its FORM is the Inspector's comment composer, unchanged (`InspectorTab.tsx`, the
 * `.ed-comment-compose` form): a real `<form>`, one `<textarea class="ed-input"
 * dir="auto">`, a submit and a Cancel. Prose about a thing, committed on purpose.
 */
interface VersionsTabProps {
  versions: DocumentVersion[]
  comparisonSelection: readonly string[]
  onComparisonSelectionChange: (ids: string[]) => void
  onCompare: () => void
  onRestore: (versionId: string) => void
  onRename: (versionId: string, label: string) => void
  /** Write (or clear) one version's change note — the writer's own account (ADR 0198). */
  onDescribe: (versionId: string, note: string) => void
  onLock: (label: string) => void
}

/** How deep the tree may visually indent before it stops (keeps a long line on-panel). */
const MAX_INDENT_DEPTH = 6
// The fallback when the field is submitted blank — the studio's own "Untitled project"/
// "Untitled material" family. It said "Locked draft" until ADR 0134 retired the word
// Lock from this feature's wording (the const name is code, not a label; it stays).
const DEFAULT_LOCK_NAME = 'Untitled draft'

/**
 * A named milestone reads as a name; a plain auto-save's label is just its timestamp.
 *
 * Exported (P10, ADR 0096) — `VersionComparisonLens.tsx` used to print `version.label`
 * raw for every version, milestone or not, so an unnamed auto-save showed a machine
 * ISO timestamp on one line and the SAME moment humanised two lines below it. One
 * check, reused rather than re-written a second time (ADR 0046).
 */
export function isMilestone(v: DocumentVersion): boolean {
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
  return <LockIcon className="ed-versions-lock" />
}

interface VersionRowProps {
  node: VersionNode
  comparisonIndex: number
  onComparisonToggle: (versionId: string) => void
  onRestore: (versionId: string) => void
  onRename: (versionId: string, label: string) => void
  onDescribe: (versionId: string, note: string) => void
}

/**
 * WHAT CHANGED IN THIS VERSION, in the writer's own words (ADR 0198, roadmap M7).
 *
 * Written on purpose, never generated: the studio counts the sections and the words on
 * its own and prints those beside this, but the sentence saying what the round was for
 * is the writer's, in either script, and the copy deck's start-here page prints it
 * verbatim. That is the whole of the trade's own convention — a deck past the first
 * draft states what changed in prose (`research/copywriting-deliverables-and-tools.md`
 * §1) — so a paraphrase written by the studio would be the one thing the convention is
 * for, invented.
 *
 * Closed until asked for, because a textarea on every row of a long graph is a wall.
 * Submitting an empty field CLEARS the note, which is the same gesture as writing one
 * and needs no second control.
 */
function VersionNote({ version, onDescribe }: { version: DocumentVersion; onDescribe: (versionId: string, note: string) => void }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(version.note ?? '')
  const note = version.note ?? ''
  // A named milestone is known by its name; an unnamed save by the same humanised
  // moment the row already prints, so the field never announces a raw ISO string.
  const subject = isMilestone(version) ? version.label : new Date(version.createdAt).toLocaleString()

  if (editing) {
    return (
      <form
        className="ed-versions-note-form"
        onSubmit={(event) => {
          event.preventDefault()
          onDescribe(version.id, draft)
          setEditing(false)
        }}
      >
        {/* The field IS what the writer just asked for; not focusing it drops a keyboard
            user onto <body> (ADR 0044 finding 6), the same deliberate site the comment
            composer already takes. The directive sits on the ATTRIBUTE, because that is
            the line the rule reports — the composer's own one-line element hides that. */}
        <textarea
          className="ed-input ed-versions-note-field"
          // eslint-disable-next-line jsx-a11y/no-autofocus -- the writer asked for this field; see above
          autoFocus
          dir="auto"
          aria-label={`What changed in ${subject}`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <div className="ed-versions-note-actions">
          <button type="submit" className="ed-control ed-control--accent">
            Save
          </button>
          <button
            type="button"
            className="ed-control"
            onClick={() => {
              setDraft(note)
              setEditing(false)
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    )
  }

  return (
    <div className="ed-versions-note">
      {note ? (
        <p className="w-prose ed-versions-note-text" dir="auto">
          {note}
        </p>
      ) : null}
      <button
        type="button"
        className="ed-control ed-versions-note-btn"
        aria-label={`${note ? 'Edit' : 'Say'} what changed in ${subject}`}
        onClick={() => {
          setDraft(note)
          setEditing(true)
        }}
      >
        {note ? 'Edit what changed' : 'Say what changed'}
      </button>
    </div>
  )
}

function VersionRow({ node, comparisonIndex, onComparisonToggle, onRestore, onRename, onDescribe }: VersionRowProps) {
  const v = node.version
  const milestone = isMilestone(v)
  // Restore fires immediately but is not itself undoable in the ordinary sense — it IS
  // one more entry in the session undo stack (`commitSnapshot`'s default `record: true`,
  // verified against `restoreDocumentWithCuts`), so the same two-step inline confirm as
  // the library's project delete applies here, PLUS the one true sentence that names the
  // way back (C-026).
  const restoreConfirm = useInlineConfirm(() => onRestore(v.id))
  /**
   * The studio's ONE inline rename (F4). This row used to carry a line-for-line copy of
   * `useInlineRename` — its own `editing`/`draft`/`inputRef`, its own `settledRef`
   * run-once pair, its own Enter/Escape handler — with a comment saying it mirrored the
   * library's card. A comment saying "this is a copy" is not reuse, and the copy is how
   * a rename here quietly drifts from a rename anywhere else. The shared hook is the
   * same behaviour, and `app/patterns.test.ts` now fails the build on a fourth copy.
   */
  const rename = useInlineRename(v.label, (next) => onRename(v.id, next))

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
        (rename.isEditing ? (
          <input
            ref={rename.inputRef}
            className="w-row-title ed-versions-name-input"
            value={rename.draft}
            aria-label="Version name"
            dir="auto"
            onChange={(e) => rename.setDraft(e.target.value)}
            onKeyDown={rename.onKeyDown}
            onBlur={rename.commit}
          />
        ) : (
          <Tooltip label="Rename this milestone">
            <button type="button" className="w-row-title ed-versions-name" onClick={rename.start}>
              <LockGlyph />
              <span className="ed-versions-name-text" dir="auto">
                {v.label}
              </span>
            </button>
          </Tooltip>
        ))}
      <div className="w-value ed-versions-when">{new Date(v.createdAt).toLocaleString()}</div>
      <div className="w-meta ed-versions-meta">{v.wordCount.toLocaleString()} words</div>
      <VersionNote version={v} onDescribe={onDescribe} />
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

/**
 * Type a name, press Enter or the button — A REAL FORM (F4).
 *
 * This is not a rename (there is no old value to put back), it is a one-line submit,
 * and HTML has done that since forms existed: a text field plus a submit button
 * submits on Enter with no key handler at all. It used to hand-roll one, which made it
 * the third of four copies of "Enter commits this field" in the studio — and a copy is
 * a thing that can quietly stop working while its neighbours keep going. The comment
 * composer in the Inspector already uses exactly this shape.
 */
function LockDraftBar({ onLock }: { onLock: (label: string) => void }) {
  const [name, setName] = useState('')

  return (
    <form
      className="ed-versions-lockbar"
      onSubmit={(event) => {
        event.preventDefault()
        onLock(name.trim() || DEFAULT_LOCK_NAME)
        setName('')
      }}
    >
      <input
        className="ed-input ed-versions-lock-input"
        value={name}
        aria-label="Name this draft"
        placeholder="Name this draft"
        dir="auto"
        onChange={(e) => setName(e.target.value)}
      />
      <button type="submit" className="ed-control ed-control--accent ed-versions-lock-btn">
        Name this draft
      </button>
    </form>
  )
}

export function VersionsTab({
  versions,
  comparisonSelection,
  onComparisonSelectionChange,
  onCompare,
  onRestore,
  onRename,
  onDescribe,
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
          No saved versions yet. Each time you save, a version is kept here — or name
          this draft above.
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
              onDescribe={onDescribe}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
