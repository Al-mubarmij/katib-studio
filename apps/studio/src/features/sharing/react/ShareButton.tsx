/**
 * THE SHARE BUTTON (S-5) — "Share" at the top right of the editor, just before the account
 * corner, and the same act as File ▸ Share… (`file.share`). Shown only when accounts are
 * shown at all (the server's switch is open, or the address carries `?preview=shared`, S-4's
 * rule), so a writer who never signs in sees the editor exactly as before. Signed out, it
 * reads "Sign in to share" and the press opens Sign in (`AppShell.tsx` opens S-4's window;
 * ADR 0237 C-2), in the corner where a signed-in person has Share.
 *
 * Precedent: Google Docs' own Share button at the top right of the document, beside the
 * account control (`reference/shared-projects-grounding-2026-09-23.md` part A §1; ADR 0236 §1
 * point 2, the checkpoint's screen 3), and, signed out, tldraw's "Sign in to share", copied
 * from `docs/studio/reference/patterns/sign-in-when-an-app-works-signed-out.md` row 1 (ADR
 * 0237). Its look is the Sign in button's (`account.css`), one control style for the corner.
 */
import { useAccountContext } from '@/features/account/react/AccountContext'

export function ShareButton({ onShare }: { onShare: () => void }) {
  const account = useAccountContext()
  if (account.status.kind !== 'signed-in' && account.status.kind !== 'signed-out') return null
  return (
    <button type="button" className="ed-control share-button" onClick={onShare}>
      {account.status.kind === 'signed-out' ? 'Sign in to share' : 'Share'}
    </button>
  )
}
