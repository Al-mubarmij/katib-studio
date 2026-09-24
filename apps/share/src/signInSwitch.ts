/**
 * The switch (ADR 0236 §5): open, everyone may sign in (the owner's ruling of 2026-09-24);
 * closed, only the addresses on an allow-list can. Two variables, read strictly: `SIGN_IN` is `"open"` or anything else, which
 * means `"allow-list"` (the safe default, so a typo never opens sign-in to everyone);
 * `SIGN_IN_ALLOW` is a comma-separated list of email addresses, compared without case,
 * as Better Auth itself lowercases every address it stores.
 *
 * `GET /api/switch` answers `{ "signIn": "open", "google": true|false }` or
 * `{ "signIn": "allow-list", "google": true|false }`, for the studio (S-4) to decide
 * whether to show Sign in at all, and whether to offer "Continue with Google" once it
 * does. `google` is a fact about the server's configuration (both its secrets set,
 * `auth.ts`), not about the switch, so it is passed in rather than read from the switch
 * itself.
 */

export type SignInMode = 'allow-list' | 'open'

export interface SignInSwitch {
  readonly mode: SignInMode
  /** May this address sign in? Always true once the switch is open. */
  allows(email: string): boolean
}

export interface SignInSwitchVars {
  SIGN_IN?: string
  SIGN_IN_ALLOW?: string
}

export function readSignInSwitch(vars: SignInSwitchVars): SignInSwitch {
  const mode: SignInMode = vars.SIGN_IN?.trim() === 'open' ? 'open' : 'allow-list'
  const allowed = new Set(
    (vars.SIGN_IN_ALLOW ?? '')
      .split(',')
      .map((address) => address.trim().toLowerCase())
      .filter((address) => address !== ''),
  )
  return {
    mode,
    allows: (email) => mode === 'open' || allowed.has(email.trim().toLowerCase()),
  }
}

export function switchPayload(signInSwitch: SignInSwitch, googleOffered: boolean): { signIn: SignInMode; google: boolean } {
  return { signIn: signInSwitch.mode, google: googleOffered }
}
