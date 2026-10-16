/**
 * Opens sign-in, for a control that asks for it ("Sign in to comment", S-13); nothing outside
 * an `AccountProvider`, where a component is drawn alone. A file of its own, so it loads with
 * the comment controls that read it and not at start.
 */
import { useContext } from 'react'
import { AccountReactContext } from './AccountContext'

const NO_SIGN_IN = () => {}

export function useOpenSignIn(): () => void {
  return useContext(AccountReactContext)?.openSignIn ?? NO_SIGN_IN
}
