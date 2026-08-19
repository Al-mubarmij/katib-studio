import { useEffect, useRef, useState, type RefObject } from 'react'

/**
 * The studio's ONE inline danger-confirm — the GitHub/iOS pattern: a destructive
 * one-click action becomes two clicks, in place, never a modal. First click swaps the
 * row's own actions to "Delete “X”? [Delete] [Cancel]"; the second click either does the
 * thing or backs out. Escape and an outside click both cancel (C-026), matching the
 * dismissal `ManuscriptMasthead`'s Lanes menu already uses.
 *
 * Shared by the library's empty-project delete and the Versions tab's restore — both are
 * destructive with no undo of their own, unlike document Delete (Trash + Undo already
 * covers that one, so it is deliberately left alone).
 */
export interface InlineConfirm {
  isConfirming: boolean
  /** Attach to the element the confirm step replaces — an outside click cancels it. */
  ref: RefObject<HTMLElement | null>
  /** First click of the danger action: swap the row into its confirm step. */
  request: () => void
  /** Second click: run the action and close the confirm step. */
  confirm: () => void
  /** Escape, an outside click, or a Cancel button: back out — nothing happens. */
  cancel: () => void
}

export function useInlineConfirm(onConfirm: () => void): InlineConfirm {
  const [isConfirming, setIsConfirming] = useState(false)
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!isConfirming) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsConfirming(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsConfirming(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [isConfirming])

  function request() {
    setIsConfirming(true)
  }
  function confirm() {
    setIsConfirming(false)
    onConfirm()
  }
  function cancel() {
    setIsConfirming(false)
  }

  return { isConfirming, ref, request, confirm, cancel }
}
