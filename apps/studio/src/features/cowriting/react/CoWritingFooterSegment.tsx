/**
 * The footer's one line that says writing together is on.
 *
 * Once the Write together window is closed nothing else in the chrome says so, and until
 * it is ended anyone who holds the invitation can write on the page. So the fact sits
 * where the page's other standing facts sit (the saved state, the length), as plain text
 * in the footer's own idiom: no icon (the footer's icon cluster is over its budget) and
 * no control (ending it is the window's, `File ▸ Write together…`).
 *
 * Precedent: Google Docs keeps who is in the document in view the whole time it is
 * shared (docs/studio/research/several-people-on-one-piece-of-writing.md §1).
 */
import { useCoWritingHostContext } from './CoWritingHostContext'

export function CoWritingFooterSegment() {
  const host = useCoWritingHostContext()
  const snapshot = host.snapshot
  if (!snapshot || snapshot.status === 'ended') return null
  const count = snapshot.people.length
  return (
    <>
      <span className="ed-statusbar-sep" aria-hidden="true" />
      <span className="ed-statusbar-item">
        {count <= 1 ? 'Writing together · only you' : `Writing together · ${count} people`}
      </span>
    </>
  )
}
