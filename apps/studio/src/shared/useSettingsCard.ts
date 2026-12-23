/**
 * THE SETTINGS CARD under a view's gear (`.ed-gear`, `editor.css`): the Teleprompter's, Preview's
 * and Read Aloud's. Escape puts it away, from a control inside it too, and hands the keyboard back
 * to the gear; so does a press anywhere else. It hangs from the gear's end, and where that would
 * cut its start off at the pane's edge it moves in.
 */
import { useEffect, useLayoutEffect, useRef } from 'react'
import { answerKey, keyAnswered } from './answeredKeys'

export function useSettingsCard(open: boolean, setOpen: (open: boolean) => void) {
  const gearRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const card = gearRef.current?.querySelector<HTMLElement>('.ed-gear__card')
    if (!open || !card) return
    let edge = 0
    for (let el = card.parentElement; el; el = el.parentElement) {
      if (getComputedStyle(el).overflowX !== 'visible') edge = Math.max(edge, el.getBoundingClientRect().left)
    }
    const cut = edge + 8 - card.getBoundingClientRect().left
    if (cut > 0) card.style.insetInlineEnd = `${-cut}px`
  }, [open])

  useEffect(() => {
    if (!open) return
    const gear = gearRef.current
    const onPress = (event: Event) => {
      if (!gear?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || keyAnswered(event)) return
      answerKey(event)
      setOpen(false)
      gear?.querySelector('button')?.focus()
    }
    document.addEventListener('pointerdown', onPress)
    // Before the view's own keys: the innermost thing closes first.
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('pointerdown', onPress)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [open, setOpen])

  return gearRef
}
