/**
 * What keeps a person from a comment in a shared project, in the studio's words: the role's
 * reason and a commenter's own comments only (`roleLimits.ts`), and, with no account (S-13),
 * sign in first. Read only by the comment controls, so these lines load with them and not at start.
 */
import type { ProjectRole } from '@katib/core/sharedProject/roles'
import { OWN_COMMENTS_ONLY, roleLimit } from './roleLimits'

/** Why this person may not change a comment or a reply they may not change: the role's reason,
 *  with no account the words of the button in the box's place (`SignInToComment.tsx`; no
 *  comment is changed without one), else a commenter's. */
export function commentChangeLimit(role: ProjectRole | null, withoutAccount: boolean): string {
  return roleLimit(role, 'comment') ?? (withoutAccount ? 'Sign in to comment.' : OWN_COMMENTS_ONLY)
}
