/**
 * What a person's role in a shared project keeps them from, in the studio's words (S-6b; ADR
 * 0236 §1.8): a viewer reads, a commenter reads and comments, an editor and the owner do
 * everything inside the project. Every greyed command, every greyed comment control and every
 * refusal the studio says reads its sentence here (sign in first, `commentLimits.ts`), and
 * every one asks the one roles table (`may`, `@katib/core/sharedProject/roles`) whether the
 * limit applies, never a list of its own.
 * Google Docs is the precedent: "View only" and "Commenting", with the same limits
 * (`reference/shared-projects-grounding-2026-09-23.md` part A §9).
 *
 * Small and free of the shared projects' engine, so the menus and the provider can read it
 * from the first screen without loading anything on demand.
 */
import { may, type ProjectRole } from '@katib/core/sharedProject/roles'

/** Why this role may not do this, or `null` when it may (or there is no role: the writer's own). */
export function roleLimit(role: ProjectRole | null, ability: 'edit' | 'comment'): string | null {
  if (role === null || may(role, ability)) return null
  if (role === 'viewer') return ability === 'comment' ? 'You can view this project but not comment on it.' : 'You can view this project but not change it.'
  return 'You can comment on this project but not change it.'
}

/** Why a commenter may not change a comment someone else wrote. */
export const OWN_COMMENTS_ONLY = 'You can change only your own comments.'
