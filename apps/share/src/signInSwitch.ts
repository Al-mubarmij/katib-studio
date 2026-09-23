/**
 * The switch (ADR 0236 §5): until S-11 opens it, only the addresses on an allow-list can
 * sign in. Two variables, read strictly: `SIGN_IN` is `"open"` or anything else, which
 * means `"allow-list"` (the safe default, so a typo never opens sign-in to everyone);
 * `SIGN_IN_ALLOW` is a comma-separated list of email addresses, compared without case,
 * as Better Auth itself lowercases every address it stores.
 *
 * `GET /api/switch` answers `{ "signIn": "open" }` or `{ "signIn": "allow-list" }`, for the
 * studio (S-4) to decide whether to show Sign in at all. It never lists the addresses.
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

export function switchPayload(signInSwitch: SignInSwitch): { signIn: SignInMode } {
  return { signIn: signInSwitch.mode }
}
