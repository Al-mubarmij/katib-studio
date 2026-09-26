/**
 * Where an invitation's Open lands when it is read with a GET (PH-0, ADR 0247 point 10): the
 * rule `accountRoutes.ts` answers the Open by, in a file of its own with no Worker types, so the
 * studio's real-browser check (`apps/studio/e2e/invitationOnAPhone.spec.ts`) answers the Open
 * with the same code the server runs.
 */

/** An Open's token: Better Auth's 32 letters (`generateRandomString(32, "a-z", "A-Z")`, the
 *  installed plugin's own code), with room either side. */
export const INVITATION_TOKEN_SHAPE = /^[A-Za-z0-9_-]{16,256}$/

/**
 * The link's `errorCallbackURL`, the project's link naming the invited address (its
 * `callbackURL` when it names none), with the link's `token` added. `null` when the link carries
 * no token of the right shape, or names no address on one of the studio's origins: the Open
 * never sends anyone, or its token, anywhere else.
 */
export function invitationLanding(url: URL, allowedOrigins: readonly string[]): string | null {
  const token = url.searchParams.get('token') ?? ''
  const target = url.searchParams.get('errorCallbackURL') ?? url.searchParams.get('callbackURL')
  if (!INVITATION_TOKEN_SHAPE.test(token) || !target) return null
  let landing: URL
  try {
    landing = new URL(target)
  } catch {
    return null
  }
  if (!allowedOrigins.includes(landing.origin)) return null
  landing.searchParams.set('token', token)
  return landing.toString()
}
