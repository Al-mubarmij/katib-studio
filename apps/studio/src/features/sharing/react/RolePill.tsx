/**
 * "VIEW ONLY" AND "COMMENTING" (S-6b; ADR 0236 §1.8, the checkpoint's screen 12) — at the top
 * of the editor, for a person who may not edit the open shared project, with "Ask to edit",
 * which sends S-5's access request for the editor's role: the owner and every editor get the
 * email, and the Share dialog shows the request with Approve. Nothing for an editor, the
 * owner, or the writer's own project.
 *
 * Precedent: Google Docs' "View only" and "Commenting" with its request for edit access, and
 * Figma's "Ask to edit" in the toolbar (`reference/shared-projects-grounding-2026-09-23.md`
 * part A §9). "Ask to edit" wears the corner's one control style, Share's (`account.css`). With
 * no account (S-13) it opens sign-in first, since a request is made by name.
 */
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useStudio } from '@/features/session/StudioProvider'
import { errorNotice, infoNotice } from '@/features/session/notice'

export function RolePill() {
  const { liveRole, liveWithoutAccount, activeProject, showNotice } = useStudio()
  const { openSignIn } = useAccountContext()
  if (liveRole !== 'viewer' && liveRole !== 'commenter') return null
  const sharedId = activeProject?.sharedId
  const askToEdit = async () => {
    if (sharedId === undefined) return
    if (liveWithoutAccount) {
      openSignIn()
      return
    }
    const { requestAccess } = await import('../sharingClient')
    const outcome = await requestAccess(sharedId)
    showNotice(outcome.ok ? infoNotice('Your request to edit was sent.') : errorNotice(outcome.message))
  }
  return (
    <>
      <span className="role-pill">{liveRole === 'viewer' ? 'View only' : 'Commenting'}</span>
      <button type="button" className="ed-control share-button" onClick={() => void askToEdit()}>
        Ask to edit
      </button>
    </>
  )
}
