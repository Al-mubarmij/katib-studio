import { useEffect, useRef, useState, type RefObject } from 'react'
import { focusableWithin } from './focusableWithin'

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
 *
 * The confirm step's own first button takes focus the moment it appears — the same
 * `useInlineRename` promise applied here: the row's original trigger button unmounts
 * the instant the swap happens, so without this a keyboard user's focus silently drops
 * to `<body>` and a screen reader announces nothing about what just appeared. Landing
 * on the danger button rather than Cancel matches the hook's own "second click" framing
 * (GitHub's pattern): the writer already stated intent with the first click, so a
 * keyboard user's very next Enter completes it exactly as a mouse user's second click
 * would, at the same spot.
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
    if (ref.current) focusableWithin(ref.current)[0]?.focus()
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
