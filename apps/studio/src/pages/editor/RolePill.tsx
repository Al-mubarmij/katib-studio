/**
 * "VIEW ONLY" AND "REQUEST EDIT ACCESS" (S-6b, S-16, S-17; ADR 0236 §1.8, the checkpoint's
 * screen 12) — at the top of the editor, for a person who may not edit the open shared project.
 * "Request edit access" opens the request's window (`NoAccessWindow.tsx`'s edit mode): a note to
 * the owner and "Send request". The owner and every editor then get the email with the note, and
 * the Share dialog shows the request. A viewer sees "View only" before it; a commenter sees the
 * mode button in its place (S-17, `app/suggesting.tsx`, which shows both). Nothing for an
 * editor, the owner, or the writer's own project.
 *
 * Precedent: Google Docs' "View only" with its "Request edit access"
 * (`reference/shared-projects-grounding-2026-09-23.md` part A §9;
 * `reference/patterns/a-waiting-access-request.md` rows 3 to 5), and Docs' mode button for a
 * commenter (`reference/patterns/suggesting-edits.md` row 1). The button wears the corner's one
 * control style, Share's (`account.css`). With no account (S-13) it opens sign-in first, since a
 * request is made by name.
 */
import { lazy, Suspense, useState } from 'react'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useStudio } from '@/features/session/StudioProvider'
import { infoNotice } from '@/features/session/notice'

const NoAccessWindow = lazy(() => import('@/pages/share/NoAccessWindow').then((m) => ({ default: m.NoAccessWindow })))

/** "Request edit access" and its window, for a viewer or a commenter. */
export function RequestEditAccess() {
  const { liveRole, liveWithoutAccount, activeProject, showNotice } = useStudio()
  const { openSignIn } = useAccountContext()
  const [asking, setAsking] = useState(false)
  if (liveRole !== 'viewer' && liveRole !== 'commenter') return null
  const sharedId = activeProject?.sharedId ?? null
  const requestEdit = () => {
    if (sharedId === null) return
    if (liveWithoutAccount) openSignIn()
    else setAsking(true)
  }
  return (
    <>
      <button type="button" className="ed-control share-button" onClick={requestEdit}>
        Request edit access
      </button>
      {asking && (
        <Suspense fallback={null}>
          <NoAccessWindow
            open
            mode="edit"
            projectId={sharedId}
            onSent={() => showNotice(infoNotice('Your request to edit was sent.'))}
            onClose={() => setAsking(false)}
          />
        </Suspense>
      )}
    </>
  )
}

/** A viewer's "View only", then "Request edit access". */
export function RolePill() {
  return (
    <>
      <span className="role-pill">View only</span>
      <RequestEditAccess />
    </>
  )
}
