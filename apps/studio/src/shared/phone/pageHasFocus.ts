/**
 * WHETHER THE WRITING'S PAGE HOLDS THE FOCUS: on a phone, the keyboard is up (the only sign a
 * web page has of it, `phone-keyboard-findings.md` §4.4). One `document`-level listener
 * (ADR 0046, one pattern one implementation), shared by the document's top bar
 * (`pages/phone/documentScreen.tsx`, which of its three states the page is in) and the bar on
 * the keyboard (`pages/editor/canvas/FormattingToolbar.tsx`, whether it shows). A tiny file with
 * no other import, so the desk's eager bundle can afford it even though the top bar itself is
 * fetched only at a phone's size (ADR 0129).
 */
import { useEffect, useState } from 'react'

export function usePageHasFocus(): boolean {
  const [has, setHas] = useState(false)
  useEffect(() => {
    const inPage = (target: EventTarget | null) => target instanceof Element && target.closest('.pc-editor') !== null
    const onIn = (event: FocusEvent) => setHas(inPage(event.target))
    const onOut = (event: FocusEvent) => setHas(inPage(event.relatedTarget))
    setHas(inPage(document.activeElement))
    document.addEventListener('focusin', onIn)
    document.addEventListener('focusout', onOut)
    return () => {
      document.removeEventListener('focusin', onIn)
      document.removeEventListener('focusout', onOut)
    }
  }, [])
  return has
}
