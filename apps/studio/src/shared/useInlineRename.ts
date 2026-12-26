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
  /** Show the field with the keyboard left where it is: the name is offered, not asked for. */
  offer: () => void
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
  /**
   * Told once per rename that the writer ANSWERED, whichever way — `kept` is true for
   * Enter or a click away, false for Escape, and `typed` is the trimmed draft.
   *
   * It exists so a caller that needs to know the rename ended does not have to write
   * its own Enter/Escape handler to find out. `ProjectBar` did exactly that: it used
   * this hook for its state and then hand-rolled the key handling beside it, because
   * "the writer settled on a name" was the one thing the hook did not report. That
   * made it one of four hand-rolled copies of Enter-commits in the studio (F4).
   *
   * It fires even when the name did not change — keeping a name IS an answer, which is
   * what stops the project bar asking again on the next save.
   */
  onSettle?: (kept: boolean, typed: string) => void,
): InlineRename {
  const [isEditing, setIsEditing] = useState(startOpen)
  const [draft, setDraft] = useState(value)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const settledRef = useRef(false)
  const offeredRef = useRef(false)

  useEffect(() => {
    if (isEditing && !offeredRef.current) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [isEditing])

  function open(offered: boolean) {
    offeredRef.current = offered
    settledRef.current = false
    setDraft(value)
    setIsEditing(true)
  }
  const start = () => open(false)
  const offer = () => open(true)

  function commit() {
    if (settledRef.current) return
    settledRef.current = true
    const next = draft.trim()
    setIsEditing(false)
    if (next && next !== value) onCommit(next)
    onSettle?.(true, next)
  }

  function cancel() {
    if (settledRef.current) return
    settledRef.current = true
    setIsEditing(false)
    setDraft(value)
    onSettle?.(false, draft.trim())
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

  return { isEditing, draft, setDraft, inputRef, start, offer, commit, cancel, onKeyDown }
}
