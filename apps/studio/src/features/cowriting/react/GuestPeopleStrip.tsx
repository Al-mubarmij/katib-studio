/**
 * The people here, and the way out (T1-3b/T1-4, ADR 0235). A small, always-on strip, not
 * a popover or a dialog — it gates nothing, so it needs neither `useFocusTrap` nor
 * `floatingMenu`, the two homes `patterns.test.ts` would otherwise send a measured or
 * trapped surface to.
 *
 * The list itself is `PeopleList` — the SAME component the writer's own window renders,
 * so a colour swatch beside the name is not something the guest's screen and the
 * writer's window each composed on their own.
 *
 * Precedent: Google Docs' own always-on avatar row, cited in
 * `research/a-link-that-lets-a-guest-work.md`.
 */
import { useSyncExternalStore } from 'react'
import type { CoWritingSession } from '../session'
import { PeopleList } from './PeopleList'

export function GuestPeopleStrip({
  session,
  onLeave,
}: {
  session: CoWritingSession
  onLeave: () => void
}) {
  const snapshot = useSyncExternalStore(
    (listener) => session.subscribe(listener),
    () => session.snapshot(),
  )

  return (
    <div className="cowriting-people-strip">
      <PeopleList people={snapshot.people} />
      <button type="button" className="cowriting-leave" onClick={onLeave}>
        Leave
      </button>
    </div>
  )
}
