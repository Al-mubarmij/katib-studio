/**
 * The people here, and the way out (T1-3b, ADR 0235). A small, always-on strip, not a
 * popover or a dialog — it gates nothing, so it needs neither `useFocusTrap` nor
 * `floatingMenu`, the two homes `patterns.test.ts` would otherwise send a measured or
 * trapped surface to. T1-4 owns its final styling and words; this is the working shape.
 *
 * Precedent: Google Docs' own always-on avatar row, cited in
 * `research/a-link-that-lets-a-guest-work.md`.
 */
import { useSyncExternalStore } from 'react'
import type { CoWritingSession } from '../session'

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
      <ul aria-label="The people here">
        {snapshot.people.map((who) => (
          <li key={who.peer}>{who.isYou ? `${who.name} (you)` : who.name}</li>
        ))}
      </ul>
      <button type="button" onClick={onLeave}>
        Leave
      </button>
    </div>
  )
}
