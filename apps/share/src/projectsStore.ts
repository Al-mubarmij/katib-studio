/**
 * Shared projects (S-2) — the D1-backed reads and writes over `0003_shared_projects.sql`
 * that this unit needs: a person's role on a project (`projectRoles.ts`), and clearing a
 * person out of every project before their account is deleted. The same split as
 * `pagesStore.ts`: `PROJECTS_SQL` is exported once, as data, so
 * `projectsStore.sqlite.test.ts` runs the SAME query text against a real SQLite engine.
 * S-3 to S-8 add their own queries here as they add routes.
 */

import { isGeneralAccess, isProjectRole, type ProjectAccessReader, type ProjectAccessRow } from './projectRoles'

export const PROJECTS_SQL = {
  accessFor: `SELECT p.general_access AS general_access, m.role AS member_role
    FROM shared_project p
    LEFT JOIN project_member m ON m.project_id = p.id AND m.user_id = ?
    WHERE p.id = ?`,
  /** Projects this person owns that someone else is also a member of. */
  countOwnedWithOthers: `SELECT COUNT(*) AS count FROM shared_project p
    WHERE p.owner_user_id = ?
    AND EXISTS (SELECT 1 FROM project_member m WHERE m.project_id = p.id AND m.user_id != ?)`,
  /** Projects this person owns alone; their members, invitations and requests go with them (ON DELETE CASCADE). */
  deleteOwnedAlone: `DELETE FROM shared_project
    WHERE owner_user_id = ?
    AND NOT EXISTS (SELECT 1 FROM project_member m WHERE m.project_id = shared_project.id AND m.user_id != ?)`,
  deleteMemberships: `DELETE FROM project_member WHERE user_id = ?`,
  deleteAccessRequests: `DELETE FROM access_request WHERE user_id = ?`,
  clearInvitedBy: `UPDATE invitation SET invited_by = NULL WHERE invited_by = ?`,
} as const

export interface AccessRow {
  general_access: string
  member_role: string | null
}

/** A D1 row to `ProjectAccessRow`, refusing any value the migration's CHECKs would not allow. */
export function rowToAccess(row: AccessRow): ProjectAccessRow {
  if (!isGeneralAccess(row.general_access)) throw new Error(`Unknown general access value: ${row.general_access}`)
  if (row.member_role !== null && !isProjectRole(row.member_role)) throw new Error(`Unknown role: ${row.member_role}`)
  return { generalAccess: row.general_access, memberRole: row.member_role }
}

export interface ProjectStore extends ProjectAccessReader {
  countProjectsOwnedWithOthers(userId: string): Promise<number>
  /**
   * In one batch: deletes the projects this person owns alone, their memberships and their
   * requests for access, and clears them as the sender of any invitation.
   */
  removePersonFromProjects(userId: string): Promise<void>
}

export class D1ProjectStore implements ProjectStore {
  constructor(private readonly db: D1Database) {}

  async accessFor(projectId: string, userId: string): Promise<ProjectAccessRow | null> {
    const row = await this.db.prepare(PROJECTS_SQL.accessFor).bind(userId, projectId).first<AccessRow>()
    return row ? rowToAccess(row) : null
  }

  async countProjectsOwnedWithOthers(userId: string): Promise<number> {
    const row = await this.db.prepare(PROJECTS_SQL.countOwnedWithOthers).bind(userId, userId).first<{ count: number }>()
    return row?.count ?? 0
  }

  async removePersonFromProjects(userId: string): Promise<void> {
    // D1 runs a batch as one transaction: all of it lands, or none of it.
    await this.db.batch([
      this.db.prepare(PROJECTS_SQL.deleteOwnedAlone).bind(userId, userId),
      this.db.prepare(PROJECTS_SQL.deleteMemberships).bind(userId),
      this.db.prepare(PROJECTS_SQL.deleteAccessRequests).bind(userId),
      this.db.prepare(PROJECTS_SQL.clearInvitedBy).bind(userId),
    ])
  }
}

export type AccountDeletionOutcome = { ok: true } | { ok: false; reason: 'owns-shared-project' }

/**
 * Run before an account is deleted. A person who owns a project that other people are in
 * is refused until they transfer it or stop sharing it (S-8): deleting them would leave
 * those people with a project nobody owns. Otherwise their memberships go, and so do the
 * projects they own alone, which nobody else can reach; their own device keeps its copy.
 */
export async function releaseProjectsBeforeAccountDeletion(store: ProjectStore, userId: string): Promise<AccountDeletionOutcome> {
  if ((await store.countProjectsOwnedWithOthers(userId)) > 0) return { ok: false, reason: 'owns-shared-project' }
  await store.removePersonFromProjects(userId)
  return { ok: true }
}
