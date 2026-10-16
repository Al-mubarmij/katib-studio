/**
 * "SIGN IN TO COMMENT" (S-13) — in place of the comment box, for someone in a shared project by
 * its link with no account, on the desk and the phone; it opens sign-in, and once they are in
 * the project opens again as them (`useOpenSharedProject.ts`). Precedent: tldraw's button and
 * its words (`reference/patterns/sign-in-when-an-app-works-signed-out.md` row 2), the form
 * `a-link-visitor-without-an-account.md` row 9 follows; Canva, Notion and FigJam ask the same.
 * It stands where a role that comments would have the box or the Reply field.
 */
import { useOpenSignIn } from '@/features/account/react/useOpenSignIn'

export function SignInToComment({ className = 'ed-control' }: { className?: string }) {
  const openSignIn = useOpenSignIn()
  return (
    <button type="button" className={className} onClick={openSignIn}>
      Sign in to comment
    </button>
  )
}
