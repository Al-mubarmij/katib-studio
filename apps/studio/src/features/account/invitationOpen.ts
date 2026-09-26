/**
 * Spending an invitation's Open (PH-0, ADR 0247 point 10; `journeys/the-phone-wall.md`, step 2).
 *
 * The Open lands on the project's link naming the invited address and carrying its link,
 * `&token=`, having spent nothing on the way (`apps/share/src/accountRoutes.ts`), so a phone
 * behind the wall and a mail scanner leave it whole. The studio spends it here, with a request
 * of its own, `POST /api/invitation/open`, before it first reads the session
 * (`react/useAccountState.ts`), so the first answer is the invited person's.
 *
 * It loads only when the address the tab opened on carries `token=`, not at the start (ADR 0129's
 * method): the account hook imports it then. Plain `fetch` with `credentials: "include"`, as
 * `accountClient.ts` calls the server, from the same `VITE_SHARE_SERVER_URL`.
 */

const SERVER_URL = (import.meta.env.VITE_SHARE_SERVER_URL as string | undefined) ?? 'https://share.katibstudio.com'

/** The link an invitation's Open lands with: `&token=` beside the project's `?project=`, Better
 *  Auth's 32 letters with room either side, or `null`. */
export function invitationTokenIn(search: string): string | null {
  const params = new URLSearchParams(search)
  const value = params.get('token') ?? ''
  return params.has('project') && /^[A-Za-z0-9_-]{16,256}$/.test(value) ? value : null
}

/**
 * Spends the invitation's link the address carries, if it carries one, and signs its invited
 * address in. `false` when there is none, for a link used already or out of date, and for the
 * network: the session read after it says who is signed in either way, and a link that could not
 * sign in goes on to the code step for the invited address (`useProjectLink.ts`).
 */
export async function openInvitation(search: string): Promise<boolean> {
  const token = invitationTokenIn(search)
  if (token === null) return false
  try {
    const response = await fetch(`${SERVER_URL}/api/invitation/open`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
    return response.ok
  } catch {
    return false
  }
}
