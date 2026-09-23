/**
 * A shared project's four roles and what each may do, as data (ADR 0236 §1 points 8 and 9,
 * and part A §2 of `reference/shared-projects-grounding-2026-09-23.md`, which found the
 * same ladder in Google Docs, Figma and Notion): an editor does everything inside the
 * project; a commenter reads and comments; a viewer reads; only the owner shares onward,
 * changes roles, removes people, stops sharing and transfers ownership. Any member but
 * the owner can leave; the owner transfers ownership or stops sharing instead.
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
  'edit',
  'share',
  'change-role',
  'remove-member',
  'stop-sharing',
  'transfer-ownership',
  'leave',
] as const
export type ProjectAbility = (typeof PROJECT_ABILITIES)[number]

export const ROLE_ABILITIES: Readonly<Record<ProjectRole, readonly ProjectAbility[]>> = {
  owner: ['read', 'comment', 'edit', 'share', 'change-role', 'remove-member', 'stop-sharing', 'transfer-ownership'],
  editor: ['read', 'comment', 'edit', 'leave'],
  commenter: ['read', 'comment', 'leave'],
  viewer: ['read', 'leave'],
}

/** Strongest first — the order a person's two routes in (membership, the link) are compared by. */
const ROLE_RANK: Readonly<Record<ProjectRole, number>> = { owner: 3, editor: 2, commenter: 1, viewer: 0 }

export function isProjectRole(value: unknown): value is ProjectRole {
  return typeof value === 'string' && (PROJECT_ROLES as readonly string[]).includes(value)
}

export function isGeneralAccess(value: unknown): value is GeneralAccess {
  return typeof value === 'string' && (GENERAL_ACCESS_VALUES as readonly string[]).includes(value)
}

/** May a person with `role` (or with no role at all) do `ability`? */
export function may(role: ProjectRole | null, ability: ProjectAbility): boolean {
  return role !== null && ROLE_ABILITIES[role].includes(ability)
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
