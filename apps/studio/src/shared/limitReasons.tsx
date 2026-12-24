/**
 * THE REASON BESIDE EVERY CONTROL A ROLE KEEPS THE READER FROM (ADR 0236 §1.8; `projectLimit.ts`),
 * for as many of them as a surface has. The studio's one tooltip says it on hover, on the
 * keyboard's focus and on a press with the mouse; a press by a finger or a pen says it as the
 * notice a dimmed act on a phone's bar gives (`dimmedReason.ts`). The sentence itself stands once
 * on the page, unseen, for every limited control to be described by.
 *
 * Fetched only where the project has a limit: an editor's page never loads it.
 */
import { useEffect } from 'react'
import { sayDimmedReason } from './dimmedReason'
import { LIMIT_REASON_ID } from './projectLimit'
import { useTooltip } from './Tooltip'

const limited = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('[data-limited]') : null)

export default function LimitReasons({ reason }: { reason: string }) {
  const { bubble, enter, leave, focus, blur, say } = useTooltip(reason)
  useEffect(() => {
    let over: HTMLElement | null = null
    let touched = false
    const onOver = (event: PointerEvent) => {
      const next = limited(event.target)
      if (next === over) return
      if (over) leave(event)
      over = next
      if (next) enter(next, event)
    }
    const onDown = (event: PointerEvent) => {
      touched = event.pointerType !== 'mouse'
    }
    const onClick = (event: MouseEvent) => {
      const on = limited(event.target)
      if (!on) return
      if (touched) sayDimmedReason(reason)
      else say(on)
    }
    const onFocus = (event: FocusEvent) => {
      const on = limited(event.target)
      if (on) focus(on, on)
    }
    document.addEventListener('pointerover', onOver)
    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('click', onClick, true)
    document.addEventListener('focusin', onFocus)
    document.addEventListener('focusout', blur)
    return () => {
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerdown', onDown, true)
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('focusout', blur)
    }
  }, [reason, enter, leave, focus, blur, say])
  return (
    <>
      <span id={LIMIT_REASON_ID} hidden>
        {reason}
      </span>
      {bubble}
    </>
  )
}
