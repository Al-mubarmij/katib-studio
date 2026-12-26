/**
 * A shared project's four roles and what each may do, as data (ADR 0236 §1 points 8 and 9,
 * and part A §2 of `reference/shared-projects-grounding-2026-09-23.md`, which found the
 * same ladder in Google Docs, Figma and Notion): an editor does everything inside the
 * project; a commenter reads, comments and suggests; a viewer reads.
 *
 * Sharing is the top editing role's, as in all three products: an editor (and the owner)
 * invites people, changes a person's role and removes a person, but never touches the
 * owner, whose role and place only an ownership transfer changes ("an editor can't change
 * the owner", Google Docs). The owner alone transfers ownership and deletes the project.
 * Any member but the owner can leave; the owner transfers ownership or deletes it instead.
 * S-2 had sharing, role changes and removal with the owner alone, stricter than every
 * precedent; S-5 corrected it to this (the S-5 brief, from part A §2).
 *
 * S-2 wrote this table in `apps/share/src/projectRoles.ts`; S-3 moved it here, as the brief
 * asks, because the project server and the studio both read it: the server checks every
 * change against the sender's role, and S-6 greys out the commands a role cannot use
 * (`whyDisabled`) from the same table, so the rule lives here once. `apps/share` keeps only
 * `roleOn`, the question that needs its database, and re-exports the rest.
 */

export const PROJECT_ROLES = ['owner', 'editor', 'commenter', 'viewer'] as const
export type ProjectRole = (typeof PROJECT_ROLES)[number]

/** What anyone with the project's link gets: nothing, or one of the three non-owner roles. */
export const GENERAL_ACCESS_VALUES = ['off', 'editor', 'commenter', 'viewer'] as const
export type GeneralAccess = (typeof GENERAL_ACCESS_VALUES)[number]

export const PROJECT_ABILITIES = [
  'read',
  'comment',
  // Suggesting (S-17): Google Docs' cheat sheet gives it to the editor and the commenter, never
  // the viewer ("Commenter: suggest, comment"; `reference/patterns/suggesting-edits.md`).
  'suggest',
  'edit',
  'share',
  'change-role',
  'remove-member',
  'transfer-ownership',
  'delete-project',
  // Taking a material out of every earlier version too, for everyone (ADR 0259 point 2): nobody
  // can bring it back, so it is the owner's, as deleting the project is.
  'delete-for-good',
  'leave',
] as const
export type ProjectAbility = (typeof PROJECT_ABILITIES)[number]

export const ROLE_ABILITIES: Readonly<Record<ProjectRole, readonly ProjectAbility[]>> = {
  owner: ['read', 'comment', 'suggest', 'edit', 'share', 'change-role', 'remove-member', 'transfer-ownership', 'delete-project', 'delete-for-good'],
  editor: ['read', 'comment', 'suggest', 'edit', 'share', 'change-role', 'remove-member', 'leave'],
  commenter: ['read', 'comment', 'suggest', 'leave'],
  viewer: ['read', 'leave'],
}

/** The three roles a person is given by sharing, by a request's approval or by the link: every
 *  role but the owner's, which only an ownership transfer gives (S-8). */
export const GRANTABLE_ROLES = ['editor', 'commenter', 'viewer'] as const
export type GrantableRole = (typeof GRANTABLE_ROLES)[number]

/** Strongest first — the order a person's two routes in (membership, the link) are compared by. */
const ROLE_RANK: Readonly<Record<ProjectRole, number>> = { owner: 3, editor: 2, commenter: 1, viewer: 0 }

export function isProjectRole(value: unknown): value is ProjectRole {
  return typeof value === 'string' && (PROJECT_ROLES as readonly string[]).includes(value)
}

export function isGrantableRole(value: unknown): value is GrantableRole {
  return typeof value === 'string' && (GRANTABLE_ROLES as readonly string[]).includes(value)
}

export function isGeneralAccess(value: unknown): value is GeneralAccess {
  return typeof value === 'string' && (GENERAL_ACCESS_VALUES as readonly string[]).includes(value)
}

/** May a person with `role` (or with no role at all) do `ability`? */
export function may(role: ProjectRole | null, ability: ProjectAbility): boolean {
  return role !== null && ROLE_ABILITIES[role].includes(ability)
}

/**
 * May a person with `role` change the role of, or remove, a member whose role is `target`?
 * Only with the ability itself, and never the owner: an editor manages everyone else, and
 * the owner's own row changes only by an ownership transfer (S-8).
 */
export function mayManageMember(role: ProjectRole | null, ability: 'change-role' | 'remove-member', target: ProjectRole): boolean {
  return may(role, ability) && target !== 'owner'
}

/**
 * A person's role on a project, from its two routes in: their own membership, and the
 * project's general access by link. The stronger one applies, so a viewer on a project
 * whose link gives editors gets to edit, as anyone else with the link would.
 */
export function effectiveRole(memberRole: ProjectRole | null, generalAccess: GeneralAccess): ProjectRole | null {
  const linkRole = generalAccess === 'off' ? null : generalAccess
  if (memberRole === null) return linkRole
  if (linkRole === null) return memberRole
  return ROLE_RANK[linkRole] > ROLE_RANK[memberRole] ? linkRole : memberRole
}
