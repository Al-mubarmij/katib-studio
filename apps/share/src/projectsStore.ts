/**
 * Shared projects (S-2) — the D1-backed reads and writes over `0003_shared_projects.sql`
 * that this unit needs: a person's role on a project (`projectRoles.ts`), and clearing a
 * person out of every project before their account is deleted. The same split as
 * `pagesStore.ts`: `PROJECTS_SQL` is exported once, as data, so
 * `projectsStore.sqlite.test.ts` runs the SAME query text against a real SQLite engine.
 * S-3 to S-8 add their own queries here as they add routes; S-3 added creating a project.
 */

import { isGeneralAccess, isProjectRole, type ProjectAccessReader, type ProjectAccessRow, type ProjectRole } from './projectRoles'

/** `access_request.state`'s three values (`migrations/0003_shared_projects.sql`'s own CHECK). */
export type AccessRequestState = 'pending' | 'granted' | 'declined'
const ACCESS_REQUEST_STATES: readonly AccessRequestState[] = ['pending', 'granted', 'declined']
function isAccessRequestState(value: string): value is AccessRequestState {
  return (ACCESS_REQUEST_STATES as readonly string[]).includes(value)
}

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
  /** S-3: a new shared project, general access off, and its owner's `owner` row. */
  insertProject: `INSERT INTO shared_project (id, name, owner_user_id, general_access, created_at, updated_at) VALUES (?, ?, ?, 'off', ?, ?)`,
  insertOwner: `INSERT INTO project_member (project_id, user_id, role, added_at) VALUES (?, ?, 'owner', ?)`,
  /** S-3: takes back a project whose content could not be stored; its member rows go with it. */
  deleteProject: `DELETE FROM shared_project WHERE id = ?`,
  /** S-4: "Download your data" — every project this person belongs to, with its own name. */
  membershipsFor: `SELECT m.project_id AS project_id, p.name AS project_name, m.role AS role, m.added_at AS added_at
    FROM project_member m
    JOIN shared_project p ON p.id = m.project_id
    WHERE m.user_id = ?
    ORDER BY m.added_at`,
  /** S-4: the invitations this person sent (never one addressed TO them — an invitation is
   *  by email, not by account, until it is accepted, and accepting is S-5's own route). */
  invitationsSentBy: `SELECT id, project_id AS project_id, email, role, created_at AS created_at, expires_at AS expires_at, accepted_at AS accepted_at
    FROM invitation
    WHERE invited_by = ?
    ORDER BY created_at`,
  /** S-4: the requests to join a project this person made. */
  accessRequestsBy: `SELECT project_id AS project_id, created_at AS created_at, state
    FROM access_request
    WHERE user_id = ?
    ORDER BY created_at`,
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

export interface NewSharedProject {
  id: string
  name: string
  ownerUserId: string
  at: number
}

/** What `POST /api/projects` (S-3, `projectRoutes.ts`) needs: the project's row with its owner, and
 *  taking it back when its content could not be stored. */
export interface ProjectCreator {
  createProject(project: NewSharedProject): Promise<void>
  deleteProject(projectId: string): Promise<void>
}

/** S-4: "Download your data" (`GET /api/account/export`, `accountRoutes.ts`) — everything
 *  this table set knows about one person, beside their account row (Better Auth's own
 *  table, read by the route itself from the session). */
export interface AccountExportMembership {
  projectId: string
  projectName: string
  role: ProjectRole
  addedAt: number
}

export interface AccountExportInvitation {
  id: string
  projectId: string
  email: string
  role: ProjectRole
  createdAt: number
  expiresAt: number
  acceptedAt: number | null
}

export interface AccountExportAccessRequest {
  projectId: string
  createdAt: number
  state: AccessRequestState
}

export interface AccountExport {
  memberships: AccountExportMembership[]
  invitationsSent: AccountExportInvitation[]
  accessRequests: AccountExportAccessRequest[]
}

export interface AccountExportReader {
  exportFor(userId: string): Promise<AccountExport>
}

export interface ProjectStore extends ProjectAccessReader, ProjectCreator, AccountExportReader {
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

  async createProject(project: NewSharedProject): Promise<void> {
    // One batch, one transaction: the project never exists without its owner.
    await this.db.batch([
      this.db.prepare(PROJECTS_SQL.insertProject).bind(project.id, project.name, project.ownerUserId, project.at, project.at),
      this.db.prepare(PROJECTS_SQL.insertOwner).bind(project.id, project.ownerUserId, project.at),
    ])
  }

  async deleteProject(projectId: string): Promise<void> {
    await this.db.prepare(PROJECTS_SQL.deleteProject).bind(projectId).run()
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

  async exportFor(userId: string): Promise<AccountExport> {
    const [memberships, invitationsSent, accessRequests] = await Promise.all([
      this.db.prepare(PROJECTS_SQL.membershipsFor).bind(userId).all<MembershipRow>(),
      this.db.prepare(PROJECTS_SQL.invitationsSentBy).bind(userId).all<InvitationRow>(),
      this.db.prepare(PROJECTS_SQL.accessRequestsBy).bind(userId).all<AccessRequestRow>(),
    ])
    return {
      memberships: memberships.results.map(rowToMembership),
      invitationsSent: invitationsSent.results.map(rowToInvitation),
      accessRequests: accessRequests.results.map(rowToAccessRequest),
    }
  }
}

interface MembershipRow {
  project_id: string
  project_name: string
  role: string
  added_at: number
}

function rowToMembership(row: MembershipRow): AccountExportMembership {
  if (!isProjectRole(row.role)) throw new Error(`Unknown role: ${row.role}`)
  return { projectId: row.project_id, projectName: row.project_name, role: row.role, addedAt: row.added_at }
}

interface InvitationRow {
  id: string
  project_id: string
  email: string
  role: string
  created_at: number
  expires_at: number
  accepted_at: number | null
}

function rowToInvitation(row: InvitationRow): AccountExportInvitation {
  if (!isProjectRole(row.role)) throw new Error(`Unknown role: ${row.role}`)
  return {
    id: row.id,
    projectId: row.project_id,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    acceptedAt: row.accepted_at,
  }
}

interface AccessRequestRow {
  project_id: string
  created_at: number
  state: string
}

function rowToAccessRequest(row: AccessRequestRow): AccountExportAccessRequest {
  if (!isAccessRequestState(row.state)) throw new Error(`Unknown access request state: ${row.state}`)
  return { projectId: row.project_id, createdAt: row.created_at, state: row.state }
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
