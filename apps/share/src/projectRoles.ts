/**
 * A shared project's four roles and what each may do, as data (ADR 0236 §1 points 8 and 9,
 * and part A §2 of `reference/shared-projects-grounding-2026-09-23.md`, which found the
 * same ladder in Google Docs, Figma and Notion): an editor does everything inside the
 * project; a commenter reads and comments; a viewer reads; only the owner shares onward,
 * changes roles, removes people, stops sharing and transfers ownership. Any member but
 * the owner can leave; the owner transfers ownership or stops sharing instead.
 *
 * Two questions, and nothing else: `roleOn` answers "what role does this person have on
 * this project", `may` answers "may this role do this". S-3's project server asks both
 * before it accepts a change, and S-6 greys out the commands a role cannot use
 * (`whyDisabled`) from the same table, so the rule lives here once.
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

/** The one read `roleOn` needs: the project's general access and this person's membership. */
export interface ProjectAccessRow {
  generalAccess: GeneralAccess
  memberRole: ProjectRole | null
}

export interface ProjectAccessReader {
  /** `null` when there is no such project. */
  accessFor(projectId: string, userId: string): Promise<ProjectAccessRow | null>
}

/** What role does this person have on this project? `null`: none, or no such project. */
export async function roleOn(reader: ProjectAccessReader, projectId: string, userId: string): Promise<ProjectRole | null> {
  const row = await reader.accessFor(projectId, userId)
  return row ? effectiveRole(row.memberRole, row.generalAccess) : null
}
