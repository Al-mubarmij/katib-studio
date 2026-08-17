import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'

/**
 * The studio's ONE inline-rename behaviour, shared by the library's document row and
 * project header and by the editor's project bar — so a writer renames everything the
 * same way, and there is one place to fix if that way ever changes. (It lived under
 * `pages/library/` until the project bar needed it; a page may not import from another
 * page, so it moved here rather than being copied.)
 *
 * The behaviour, unchanged from the document row it was lifted out of (ADR 0003:
 * non-modal, direct manipulation — no dialog, no separate edit screen):
 *  - the field opens focused with the text selected, ready to be typed over;
 *  - Enter commits, Escape cancels and restores the old text;
 *  - clicking away commits, exactly like Finder;
 *  - a blank (or unchanged) name is silently kept as-is — nothing ever loses its name.
 *
 * The `settled` flag is why Enter does not commit twice: Enter commits and then blurs
 * the field, and the blur would otherwise commit a second time. Commit and cancel are
 * a run-once pair per rename.
 */
export interface InlineRename {
  isEditing: boolean
  draft: string
  setDraft: (value: string) => void
  inputRef: RefObject<HTMLInputElement | null>
  /** Open the field (pencil, double-click, or a freshly created row). */
  start: () => void
  /** Keep the typed name (Enter, or clicking away). */
  commit: () => void
  /** Put the old name back (Escape). */
  cancel: () => void
  /** Wire straight onto the input: handles Enter and Escape. */
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
}

export function useInlineRename(
  value: string,
  onCommit: (next: string) => void,
  /** Open for editing the moment it appears — used by a just-created project. */
  startOpen = false,
): InlineRename {
  const [isEditing, setIsEditing] = useState(startOpen)
  const [draft, setDraft] = useState(value)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const settledRef = useRef(false)

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [isEditing])

  function start() {
    settledRef.current = false
    setDraft(value)
    setIsEditing(true)
  }

  function commit() {
    if (settledRef.current) return
    settledRef.current = true
    const next = draft.trim()
    setIsEditing(false)
    if (next && next !== value) onCommit(next)
  }

  function cancel() {
    if (settledRef.current) return
    settledRef.current = true
    setIsEditing(false)
    setDraft(value)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      cancel()
    }
  }

  return { isEditing, draft, setDraft, inputRef, start, commit, cancel, onKeyDown }
}
