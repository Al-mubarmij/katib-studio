/**
 * Shared projects (S-2) — the D1-backed reads and writes over `0003_shared_projects.sql`
 * that this unit needs: a person's role on a project (`projectRoles.ts`), and clearing a
 * person out of every project before their account is deleted. The same split as
 * `pagesStore.ts`: `PROJECTS_SQL` is exported once, as data, so
 * `projectsStore.sqlite.test.ts` runs the SAME query text against a real SQLite engine.
 * S-3 to S-8 add their own queries here as they add routes; S-3 added creating a project,
 * S-5 the sharing: a person's projects, the people with access and pending invitations,
 * inviting, roles, removal, general access, requests for access, and turning a person's
 * pending invitations into memberships the first time they sign in with that address; S-8 the
 * members: an ownership transfer and its answer, leaving, and a project leaving the server
 * when its owner deletes it (`0004_ownership_transfer.sql`); S-12 the owner's Trash (a project
 * moved there stays open to everyone else until it is deleted forever, `0006_project_trash.sql`),
 * the project's name following its own record, and each person's list saying when a project was
 * shared with them and how many people are in it; S-12b each project's type in that list
 * (`0007_project_type.sql`).
 */

import {
  effectiveRole,
  isGeneralAccess,
  isGrantableRole,
  isProjectRole,
  type GeneralAccess,
  type GrantableRole,
  type ProjectAccessReader,
  type ProjectAccessRow,
  type ProjectRole,
} from './projectRoles'
import { PAGES_REMEMBERED, type CatchUpStore } from './catchUpRoutes'
import type { NoticeDirectory } from './commentNoticeMailer'
import { DEFAULT_NOTICE_SETTING, isNoticeChoice, type NoticeSetting } from './noticeSettings'
import { parseEmailLang } from './signInCodeEmail'
import { VISITOR_OPENS, type VisitorLimiter } from './limits'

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
  /** Every project this person owns, whose server data goes with the account (S-12,
   *  `deleting-an-account-that-owns-shared-items.md`: the confirmation has named them). */
  owned: `SELECT p.id AS id FROM shared_project p WHERE p.owner_user_id = ? ORDER BY p.created_at, p.id`,
  /** Every project this person owns; their members, invitations and requests go with them (ON DELETE CASCADE). */
  deleteOwned: `DELETE FROM shared_project WHERE owner_user_id = ?`,
  /** S-8: every ownership transfer to or from this person, before their account goes. */
  deleteTransfersOf: `DELETE FROM ownership_transfer WHERE from_user_id = ? OR to_user_id = ?`,
  deleteMemberships: `DELETE FROM project_member WHERE user_id = ?`,
  /** S-9: which comment emails the person chose, before their account goes. */
  deleteNoticeChoice: `DELETE FROM notification_choice WHERE user_id = ?`,
  deleteAccessRequests: `DELETE FROM access_request WHERE user_id = ?`,
  clearInvitedBy: `UPDATE invitation SET invited_by = NULL WHERE invited_by = ?`,
  /** S-3: a new shared project, general access off, and its owner's `owner` row. */
  insertProject: `INSERT INTO shared_project (id, name, owner_user_id, general_access, created_at, updated_at, project_type, bytes, trashed_at) VALUES (?, ?, ?, 'off', ?, ?, ?, ?, ?)`,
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
  accessRequestsBy: `SELECT project_id AS project_id, created_at AS created_at, state, note
    FROM access_request
    WHERE user_id = ?
    ORDER BY created_at`,
  /** S-5: the projects this person is a member of, with their owner's name, newest change first;
   *  S-12: when each was shared with them, whether its owner has put it in the Trash, and how
   *  many people are in it; S-12b: its type. */
  projectsFor: `SELECT p.id AS id, p.name AS name, p.owner_user_id AS owner_id, u.name AS owner_name, u.email AS owner_email,
      p.general_access AS general_access, m.role AS member_role, p.updated_at AS updated_at,
      m.added_at AS shared_at, p.trashed_at AS trashed_at, p.project_type AS project_type,
      (SELECT COUNT(*) FROM project_member x WHERE x.project_id = p.id) AS members
    FROM project_member m
    JOIN shared_project p ON p.id = m.project_id
    JOIN "user" u ON u.id = p.owner_user_id
    WHERE m.user_id = ?
    ORDER BY p.updated_at DESC, p.id`,
  /** S-5: one project's own row, with its owner's name; S-12: whether it is in the Trash. */
  projectById: `SELECT p.id AS id, p.name AS name, p.owner_user_id AS owner_id, u.name AS owner_name, u.email AS owner_email,
      p.general_access AS general_access, p.updated_at AS updated_at, p.trashed_at AS trashed_at
    FROM shared_project p
    JOIN "user" u ON u.id = p.owner_user_id
    WHERE p.id = ?`,
  /** S-5: the people with access by membership, the owner first. */
  peopleOf: `SELECT m.user_id AS user_id, u.name AS name, u.email AS email, m.role AS role
    FROM project_member m
    JOIN "user" u ON u.id = m.user_id
    WHERE m.project_id = ?
    ORDER BY CASE m.role WHEN 'owner' THEN 0 ELSE 1 END, m.added_at, u.email`,
  /** S-5: invitations to addresses with no account yet, still waiting. */
  pendingOf: `SELECT id, email, role FROM invitation
    WHERE project_id = ? AND accepted_at IS NULL
    ORDER BY created_at, email`,
  userIdByEmail: `SELECT id FROM "user" WHERE email = ?`,
  memberRole: `SELECT role FROM project_member WHERE project_id = ? AND user_id = ?`,
  /** A person who is already a member keeps the role they have. */
  addMember: `INSERT INTO project_member (project_id, user_id, role, added_at) VALUES (?, ?, ?, ?)
    ON CONFLICT (project_id, user_id) DO NOTHING`,
  /** A second invitation to an address still waiting changes the one it has. */
  updatePendingByEmail: `UPDATE invitation SET role = ?, invited_by = ?
    WHERE project_id = ? AND email = ? AND accepted_at IS NULL`,
  /**
   * `token_hash` holds the invitation's own id and `expires_at` the largest time: both columns
   * are NOT NULL from S-2, which planned a token in the invitation's link that would lapse. The
   * link is the project's own link instead, and signing in with the invited address proves it
   * is theirs, so no token exists and nothing reads either column; a pending invitation stands
   * until it is accepted or taken back, as a pending share does in Google Docs.
   */
  insertPending: `INSERT INTO invitation (id, project_id, email, role, invited_by, token_hash, created_at, expires_at, accepted_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
  setMemberRole: `UPDATE project_member SET role = ? WHERE project_id = ? AND user_id = ? AND role != 'owner'`,
  removeMember: `DELETE FROM project_member WHERE project_id = ? AND user_id = ? AND role != 'owner'`,
  setPendingRole: `UPDATE invitation SET role = ? WHERE id = ? AND project_id = ? AND accepted_at IS NULL`,
  removePending: `DELETE FROM invitation WHERE id = ? AND project_id = ? AND accepted_at IS NULL`,
  setGeneralAccess: `UPDATE shared_project SET general_access = ? WHERE id = ?`,
  /** Every member's role, for the project's object when access changes. */
  memberRoles: `SELECT user_id AS user_id, role FROM project_member WHERE project_id = ?`,
  /**
   * The first time someone signs in with a verified address, every invitation still waiting for
   * that address becomes a membership at the invited role (a membership already held stays as
   * it is), and the invitations are marked accepted.
   */
  claimPending: `INSERT INTO project_member (project_id, user_id, role, added_at)
    SELECT i.project_id, u.id, i.role, ?
    FROM invitation i
    JOIN "user" u ON u.email = i.email
    WHERE u.id = ? AND u.emailVerified = 1 AND i.accepted_at IS NULL
    ON CONFLICT (project_id, user_id) DO NOTHING`,
  acceptPending: `UPDATE invitation SET accepted_at = ?
    WHERE accepted_at IS NULL AND email = (SELECT email FROM "user" WHERE id = ? AND emailVerified = 1)`,
  /** Asking again after a decline asks again; the note asked with is the one kept (S-16). */
  requestAccess: `INSERT INTO access_request (project_id, user_id, created_at, state, note) VALUES (?, ?, ?, 'pending', ?)
    ON CONFLICT (project_id, user_id) DO UPDATE SET state = 'pending', created_at = excluded.created_at, note = excluded.note`,
  /** Requests still waiting from people who may not edit yet: no member at all, or a viewer
   *  or a commenter asking to edit (S-6b). */
  pendingRequests: `SELECT r.user_id AS user_id, u.name AS name, u.email AS email, r.created_at AS created_at, r.note AS note
    FROM access_request r
    JOIN "user" u ON u.id = r.user_id
    WHERE r.project_id = ? AND r.state = 'pending'
    AND NOT EXISTS (SELECT 1 FROM project_member m WHERE m.project_id = r.project_id AND m.user_id = r.user_id AND m.role IN ('owner', 'editor'))
    ORDER BY r.created_at`,
  resolveRequest: `UPDATE access_request SET state = ? WHERE project_id = ? AND user_id = ? AND state = 'pending'`,
  /** A person's name and address, for the emails that name them. */
  personById: `SELECT id, name, email FROM "user" WHERE id = ?`,
  /** When a change was last written to a project's history (the object, `projectRoom.ts`). */
  touchProject: `UPDATE shared_project SET updated_at = ? WHERE id = ? AND updated_at < ?`,
  /** S-12: the project's name, as its own record in the object now holds it (a rename). */
  renameProject: `UPDATE shared_project SET name = ? WHERE id = ?`,
  /** S-12: the owner moves the project to the Trash; the others keep their access. */
  trashProject: `UPDATE shared_project SET trashed_at = ? WHERE id = ? AND trashed_at IS NULL`,
  /** S-12: Restore, out of the Trash, shared as it was. */
  restoreProject: `UPDATE shared_project SET trashed_at = NULL WHERE id = ? AND trashed_at IS NOT NULL`,
  /** S-12b: every project its owner moved to the Trash at or before a time, the oldest first,
   *  for the daily purge (`purgeTrashedProjects`, `sharingRoutes.ts`). */
  // ACCT-1: a project that arrived already in the Trash (from the browser's) keeps the time it
  // went there, and its 30 days count from its arrival, `created_at`: whichever is later.
  trashedBefore: `SELECT id FROM shared_project WHERE trashed_at IS NOT NULL AND trashed_at <= ? AND created_at <= ? ORDER BY trashed_at, id`,
  /** S-8: the ownership transfer waiting on a project, if any. */
  transferOf: `SELECT from_user_id, to_user_id, created_at FROM ownership_transfer WHERE project_id = ?`,
  /** One transfer at a time: asking again replaces the one waiting. */
  putTransfer: `INSERT INTO ownership_transfer (project_id, from_user_id, to_user_id, created_at) VALUES (?, ?, ?, ?)
    ON CONFLICT (project_id) DO UPDATE SET from_user_id = excluded.from_user_id, to_user_id = excluded.to_user_id, created_at = excluded.created_at`,
  deleteTransfer: `DELETE FROM ownership_transfer WHERE project_id = ?`,
  /** A transfer to one person, taken back when they decline it, leave or are removed. */
  deleteTransferTo: `DELETE FROM ownership_transfer WHERE project_id = ? AND to_user_id = ?`,
  /**
   * Accepting a transfer, four statements in one batch, each landing only while the transfer
   * is still waiting for this person from the project's owner: the owner becomes an editor,
   * the person the owner (never while another owner row stands), the project names its new
   * owner (only once that row is theirs), and the transfer is done.
   */
  acceptOldOwner: `UPDATE project_member SET role = 'editor'
    WHERE project_id = ? AND role = 'owner'
    AND user_id = (SELECT t.from_user_id FROM ownership_transfer t JOIN shared_project p ON p.id = t.project_id
      WHERE t.project_id = ? AND t.to_user_id = ? AND p.owner_user_id = t.from_user_id)`,
  acceptNewOwner: `UPDATE project_member SET role = 'owner'
    WHERE project_id = ? AND user_id = ?
    AND EXISTS (SELECT 1 FROM ownership_transfer WHERE project_id = ? AND to_user_id = ?)
    AND NOT EXISTS (SELECT 1 FROM project_member WHERE project_id = ? AND role = 'owner')`,
  acceptProjectOwner: `UPDATE shared_project SET owner_user_id = ?
    WHERE id = ? AND EXISTS (SELECT 1 FROM project_member WHERE project_id = ? AND user_id = ? AND role = 'owner')`,
  /** S-8, deleting for everyone: everyone but the owner out, and nobody let back in. */
  removeAllButOwner: `DELETE FROM project_member WHERE project_id = ? AND role != 'owner'`,
  deleteInvitations: `DELETE FROM invitation WHERE project_id = ?`,
  deleteRequests: `DELETE FROM access_request WHERE project_id = ?`,
  /** S-9: which comment emails a person chose, and in which language (`0005_notification_choice.sql`). */
  noticeChoiceOf: `SELECT comments, lang FROM notification_choice WHERE user_id = ?`,
  putNoticeChoice: `INSERT INTO notification_choice (user_id, comments, lang, updated_at) VALUES (?, ?, ?, ?)
    ON CONFLICT (user_id) DO UPDATE SET comments = excluded.comments, lang = excluded.lang, updated_at = excluded.updated_at`,
  // ---- C9-7: when a member last opened each page (`0013_page_opened.sql`) ----
  openedBy: `SELECT page_id, at FROM page_opened WHERE project_id = ? AND user_id = ?`,
  /** A member's alone, and of no more pages than are remembered. */
  markOpened: `INSERT INTO page_opened (project_id, user_id, page_id, at)
    SELECT m.project_id, m.user_id, ?, ? FROM project_member m
    WHERE m.project_id = ? AND m.user_id = ?
      AND (SELECT COUNT(*) FROM page_opened o WHERE o.project_id = m.project_id AND o.user_id = m.user_id) < ?
    ON CONFLICT (project_id, user_id, page_id) DO UPDATE SET at = MAX(at, excluded.at)`,
  pagesOpenedBy: `SELECT project_id, page_id, at FROM page_opened WHERE user_id = ? ORDER BY project_id, at`,
  // ---- G-2: limits on use (`0009_limits.sql`, `limits.ts`) ----
  /** What a person sent in the hours after `?` (the last 24 buckets, with the current one). */
  sentSince: `SELECT COALESCE(SUM(count), 0) AS n FROM sent_by_person WHERE user_id = ? AND hour > ?`,
  addSent: `INSERT INTO sent_by_person (user_id, hour, count) VALUES (?, ?, ?)
    ON CONFLICT (user_id, hour) DO UPDATE SET count = sent_by_person.count + excluded.count`,
  /** The projects a person first shared with someone else in one hour. */
  sharedInHour: `SELECT COALESCE(SUM(count), 0) AS n FROM shared_by_person WHERE user_id = ? AND hour = ?`,
  addShared: `INSERT INTO shared_by_person (user_id, hour, count) VALUES (?, ?, 1)
    ON CONFLICT (user_id, hour) DO UPDATE SET count = shared_by_person.count + 1`,
  /** Someone else is first added to the project: once, the first time. */
  markFirstShared: `UPDATE shared_project SET first_shared_at = ? WHERE id = ? AND first_shared_at IS NULL`,
  /** A project's people, its invitations waiting, and whether someone else was ever added. */
  projectCounts: `SELECT p.first_shared_at AS first_shared_at,
      (SELECT COUNT(*) FROM project_member m WHERE m.project_id = p.id) AS members,
      (SELECT COUNT(*) FROM invitation i WHERE i.project_id = p.id AND i.accepted_at IS NULL) AS waiting
    FROM shared_project p WHERE p.id = ?`,
  /** What the projects a person owns hold on the server. */
  bytesOwnedBy: `SELECT COALESCE(SUM(bytes), 0) AS n FROM shared_project WHERE owner_user_id = ?`,
  /** What the projects of this project's owner hold, this one among them. */
  bytesOfOwnerOf: `SELECT COALESCE(SUM(b.bytes), 0) AS n FROM shared_project p JOIN shared_project b ON b.owner_user_id = p.owner_user_id WHERE p.id = ?`,
  setBytes: `UPDATE shared_project SET bytes = ? WHERE id = ?`,
  /** A request from this person still waiting on the project. */
  requestWaiting: `SELECT 1 AS waiting FROM access_request WHERE project_id = ? AND user_id = ? AND state = 'pending'`,
  trimSentBefore: `DELETE FROM sent_by_person WHERE hour < ?`,
  trimSharedBefore: `DELETE FROM shared_by_person WHERE hour < ?`,
  /** A person's counts go with their account. */
  deleteSentOf: `DELETE FROM sent_by_person WHERE user_id = ?`,
  deleteSharedOf: `DELETE FROM shared_by_person WHERE user_id = ?`,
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
  /** S-12b: the studio's project type, as the project's own record names it, or `null`. */
  type: string | null
  /** G-2: what it holds on arriving, until its object writes the real figure; 0 when unsaid. */
  bytes?: number
  /** ACCT-1: when a project from the browser's Trash went there; absent or `null` for any other. */
  trashedAt?: number | null
}

/** What `POST /api/projects` (S-3, `projectRoutes.ts`) needs: the project's row with its owner, and
 *  taking it back when its content could not be stored; since G-2, what the projects a person
 *  owns already hold, for the 1 GB (`limits.ts`). */
export interface ProjectCreator {
  createProject(project: NewSharedProject): Promise<void>
  deleteProject(projectId: string): Promise<void>
  bytesOwnedBy(userId: string): Promise<number>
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
  /** The note the person wrote with it (S-16), `''` for none. */
  note: string
}

export interface AccountExport {
  memberships: AccountExportMembership[]
  invitationsSent: AccountExportInvitation[]
  accessRequests: AccountExportAccessRequest[]
  /** C9-7: when they last opened each page of the projects they are in. */
  pagesOpened: { projectId: string; pageId: string; at: number }[]
}

export interface AccountExportReader {
  exportFor(userId: string): Promise<AccountExport>
}

export interface ProjectStore extends ProjectAccessReader, ProjectCreator, AccountExportReader {
  /** The ids of every project this person owns, shared with others or not. */
  projectsOwned(userId: string): Promise<string[]>
  /** S-5: every invitation still waiting for this person's verified address becomes a membership. */
  claimPending(userId: string, at: number): Promise<void>
  /**
   * In one batch: deletes every project this person owns, every ownership transfer to or
   * from them, their memberships, their choice of comment emails (S-9), their requests for
   * access and their counts on the limits (G-2), and clears them as the sender of any invitation.
   */
  removePersonFromProjects(userId: string): Promise<void>
}

export class D1ProjectStore implements ProjectStore {
  constructor(private readonly db: D1Database) {}

  async accessFor(projectId: string, userId: string): Promise<ProjectAccessRow | null> {
    const row = await this.db.prepare(PROJECTS_SQL.accessFor).bind(userId, projectId).first<AccessRow>()
    return row ? rowToAccess(row) : null
  }

  async projectsOwned(userId: string): Promise<string[]> {
    const rows = await this.db.prepare(PROJECTS_SQL.owned).bind(userId).all<{ id: string }>()
    return rows.results.map((row) => row.id)
  }

  async createProject(project: NewSharedProject): Promise<void> {
    // One batch, one transaction: the project never exists without its owner.
    await this.db.batch([
      this.db.prepare(PROJECTS_SQL.insertProject).bind(project.id, project.name, project.ownerUserId, project.at, project.at, project.type, project.bytes ?? 0, project.trashedAt ?? null),
      this.db.prepare(PROJECTS_SQL.insertOwner).bind(project.id, project.ownerUserId, project.at),
    ])
  }

  async deleteProject(projectId: string): Promise<void> {
    await this.db.prepare(PROJECTS_SQL.deleteProject).bind(projectId).run()
  }

  async bytesOwnedBy(userId: string): Promise<number> {
    const row = await this.db.prepare(PROJECTS_SQL.bytesOwnedBy).bind(userId).first<{ n: number }>()
    return Number(row?.n ?? 0)
  }

  async claimPending(userId: string, at: number): Promise<void> {
    // One batch, one transaction: the memberships and the invitations marked accepted together.
    await this.db.batch([
      this.db.prepare(PROJECTS_SQL.claimPending).bind(at, userId),
      this.db.prepare(PROJECTS_SQL.acceptPending).bind(at, userId),
    ])
  }

  async removePersonFromProjects(userId: string): Promise<void> {
    // D1 runs a batch as one transaction: all of it lands, or none of it.
    await this.db.batch([
      this.db.prepare(PROJECTS_SQL.deleteOwned).bind(userId),
      this.db.prepare(PROJECTS_SQL.deleteTransfersOf).bind(userId, userId),
      this.db.prepare(PROJECTS_SQL.deleteMemberships).bind(userId),
      this.db.prepare(PROJECTS_SQL.deleteNoticeChoice).bind(userId),
      this.db.prepare(PROJECTS_SQL.deleteAccessRequests).bind(userId),
      this.db.prepare(PROJECTS_SQL.clearInvitedBy).bind(userId),
      // G-2: what they sent and shared was counted for them alone.
      this.db.prepare(PROJECTS_SQL.deleteSentOf).bind(userId),
      this.db.prepare(PROJECTS_SQL.deleteSharedOf).bind(userId),
    ])
  }

  async exportFor(userId: string): Promise<AccountExport> {
    const [memberships, invitationsSent, accessRequests, pagesOpened] = await Promise.all([
      this.db.prepare(PROJECTS_SQL.membershipsFor).bind(userId).all<MembershipRow>(),
      this.db.prepare(PROJECTS_SQL.invitationsSentBy).bind(userId).all<InvitationRow>(),
      this.db.prepare(PROJECTS_SQL.accessRequestsBy).bind(userId).all<AccessRequestRow>(),
      this.db.prepare(PROJECTS_SQL.pagesOpenedBy).bind(userId).all<{ project_id: string; page_id: string; at: number }>(),
    ])
    return {
      memberships: memberships.results.map(rowToMembership),
      invitationsSent: invitationsSent.results.map(rowToInvitation),
      accessRequests: accessRequests.results.map(rowToAccessRequest),
      pagesOpened: pagesOpened.results.map(({ project_id, page_id, at }) => ({ projectId: project_id, pageId: page_id, at })),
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
  note: string
}

function rowToAccessRequest(row: AccessRequestRow): AccountExportAccessRequest {
  if (!isAccessRequestState(row.state)) throw new Error(`Unknown access request state: ${row.state}`)
  return { projectId: row.project_id, createdAt: row.created_at, state: row.state, note: row.note }
}

// ---------------------------------------------------------------------------
// Sharing (S-5)
// ---------------------------------------------------------------------------

/** What `invitation.expires_at` holds: the largest time, so nothing lapses (see `insertPending`). */
export const PENDING_STANDS_UNTIL = Number.MAX_SAFE_INTEGER

/** One project in a person's list: their role on it (membership and the link together). */
export interface ProjectListing {
  id: string
  name: string
  role: ProjectRole
  ownerId: string
  ownerName: string
  updatedAt: number
  /** S-12: when it was shared with this person (their membership's start), for "Shared with me". */
  sharedAt: number
  /** S-12: when its owner moved it to the Trash, or `null`. */
  trashedAt: number | null
  /** S-12: how many people are in it, the owner among them. */
  members: number
  /** S-12b: the studio's project type, or `null` when the project's record named none. */
  type: string | null
}

/** A project's own row, as the sharing routes need it. */
export interface ProjectSummary {
  id: string
  name: string
  ownerId: string
  ownerName: string
  generalAccess: GeneralAccess
  updatedAt: number
  /** S-12: when its owner moved it to the Trash, or `null`. */
  trashedAt: number | null
}

export interface ProjectPersonRow {
  userId: string
  name: string
  email: string
  role: ProjectRole
}

export interface PendingRow {
  id: string
  email: string
  role: GrantableRole
}

export interface WaitingRequest {
  userId: string
  name: string
  email: string
  createdAt: number
  /** The note with the request (S-16), `''` for none. */
  note: string
}

export interface PersonRow {
  id: string
  name: string
  email: string
}

/** An ownership transfer waiting for its answer (S-8). */
export interface TransferRow {
  fromUserId: string
  toUserId: string
  createdAt: number
}

export interface SharingStore extends ProjectAccessReader {
  projectsFor(userId: string): Promise<ProjectListing[]>
  /** What the projects a person owns hold on the server, the ones in the Trash too (ACCT-7). */
  bytesOwnedBy(userId: string): Promise<number>
  project(projectId: string): Promise<ProjectSummary | null>
  people(projectId: string): Promise<ProjectPersonRow[]>
  pending(projectId: string): Promise<PendingRow[]>
  person(userId: string): Promise<PersonRow | null>
  userIdByEmail(email: string): Promise<string | null>
  memberRole(projectId: string, userId: string): Promise<ProjectRole | null>
  /** `false` when the person was already a member (their role is left as it is). */
  addMember(projectId: string, userId: string, role: GrantableRole, at: number): Promise<boolean>
  /** A new pending invitation, or the role of the one already waiting for this address. */
  putPending(invitation: { id: string; projectId: string; email: string; role: GrantableRole; invitedBy: string; at: number }): Promise<void>
  /** `false` when there is no such member, or they are the owner. */
  setMemberRole(projectId: string, userId: string, role: GrantableRole): Promise<boolean>
  removeMember(projectId: string, userId: string): Promise<boolean>
  setPendingRole(projectId: string, invitationId: string, role: GrantableRole): Promise<boolean>
  removePending(projectId: string, invitationId: string): Promise<boolean>
  setGeneralAccess(projectId: string, access: GeneralAccess): Promise<void>
  memberRoles(projectId: string): Promise<Record<string, ProjectRole>>
  requestAccess(projectId: string, userId: string, at: number, note: string): Promise<void>
  pendingRequests(projectId: string): Promise<WaitingRequest[]>
  /** `false` when there is no request waiting from this person. */
  resolveRequest(projectId: string, userId: string, state: 'granted' | 'declined'): Promise<boolean>
  touch(projectId: string, at: number): Promise<void>
  /** S-8: the ownership transfer waiting on the project, or `null`. */
  transfer(projectId: string): Promise<TransferRow | null>
  /** Asks `toUserId` to become the owner, in place of any transfer waiting. */
  putTransfer(projectId: string, transfer: TransferRow): Promise<void>
  /** `false` when no transfer was waiting. */
  cancelTransfer(projectId: string): Promise<boolean>
  /** The person it waits for declines it; `false` when none waits for them. */
  declineTransfer(projectId: string, toUserId: string): Promise<boolean>
  /** The person it waits for accepts it: both owner columns change in one batch. `false` when
   *  no transfer waits for them from the project's owner, and nothing changed. */
  acceptTransfer(projectId: string, toUserId: string): Promise<boolean>
  /** Deleting for everyone (S-8): everyone but the owner out, every invitation, request and
   *  transfer gone, and the link closed, in one batch. */
  endSharing(projectId: string): Promise<void>
  /** S-12: into the owner's Trash; `false` when it was there already. */
  trashProject(projectId: string, at: number): Promise<boolean>
  /** S-12: out of the Trash; `false` when it was not there. */
  restoreProject(projectId: string): Promise<boolean>
  /** S-12b: the projects moved to the Trash at or before `at`, the oldest first. */
  trashedBefore(at: number): Promise<string[]>
  /** The project's row, and with it the owner's (ON DELETE CASCADE). */
  deleteProject(projectId: string): Promise<void>
  // ---- G-2: limits on use (`limits.ts`) ----
  /** What the person sent in the hours after `afterHour`. */
  sentSince(userId: string, afterHour: number): Promise<number>
  addSent(userId: string, hour: number, count: number): Promise<void>
  /** The projects the person first shared with someone else in `hour`. */
  sharedInHour(userId: string, hour: number): Promise<number>
  /** Someone other than the owner is added to the project: `true` the first time only, which is
   *  then counted for `userId` in `hour`. */
  markFirstShared(projectId: string, userId: string, at: number, hour: number): Promise<boolean>
  /** The project's people, its invitations waiting, and whether it was ever shared with someone
   *  else; `null` for no such project. */
  projectCounts(projectId: string): Promise<ProjectCounts | null>
  /** A request from this person is waiting on the project. */
  requestWaiting(projectId: string, userId: string): Promise<boolean>
}

/** A project's counts for its limits (G-2). */
export interface ProjectCounts {
  members: number
  waiting: number
  firstSharedAt: number | null
}

interface ListingRow {
  id: string
  name: string
  owner_id: string
  owner_name: string
  owner_email: string
  general_access: string
  member_role: string
  updated_at: number
  shared_at: number
  trashed_at: number | null
  members: number
  project_type: string | null
}

interface SummaryRow {
  id: string
  name: string
  owner_id: string
  owner_name: string
  owner_email: string
  general_access: string
  updated_at: number
  trashed_at: number | null
}

/** A person's name as the others see it: the address, when they have not given one. */
/**
 * The visitors' count (S-13, `VISITOR_OPENS` in `limits.ts`), in Better Auth's own `rateLimit`
 * table (`0002_accounts.sql`) and in its own way: a row per key with its count and the time of
 * its last counted open; a window past starts the count again, and an open past `max` is
 * refused and not counted. Better Auth's own pruning of old rows takes these too.
 */
export class D1VisitorLimiter implements VisitorLimiter {
  constructor(private readonly db: D1Database) {}

  async consume(key: string, nowMs: number): Promise<boolean> {
    const { windowMs, max } = VISITOR_OPENS
    await this.db.prepare('INSERT OR IGNORE INTO "rateLimit" ("id", "key", "count", "lastRequest") VALUES (?, ?, 0, ?)').bind(key, key, nowMs).run()
    const counted = await this.db
      .prepare(
        `UPDATE "rateLimit" SET "count" = CASE WHEN ? - "lastRequest" >= ? THEN 1 ELSE "count" + 1 END, "lastRequest" = ?
          WHERE "key" = ? AND (? - "lastRequest" >= ? OR "count" < ?) RETURNING "count"`,
      )
      .bind(nowMs, windowMs, nowMs, key, nowMs, windowMs, max)
      .all<{ count: number }>()
    return counted.results.length > 0
  }
}

export function shownName(name: string, email: string): string {
  return name.trim() === '' ? email : name
}

function rowToListing(row: ListingRow): ProjectListing {
  const access = rowToAccess({ general_access: row.general_access, member_role: row.member_role })
  // A member always has a role, so the stronger of their two routes in is never null.
  const role = access.memberRole!
  return {
    id: row.id,
    name: row.name,
    role: effectiveRole(role, access.generalAccess)!,
    ownerId: row.owner_id,
    ownerName: shownName(row.owner_name, row.owner_email),
    updatedAt: row.updated_at,
    sharedAt: row.shared_at,
    trashedAt: row.trashed_at ?? null,
    members: Number(row.members),
    type: row.project_type ?? null,
  }
}

function rowToSummary(row: SummaryRow): ProjectSummary {
  if (!isGeneralAccess(row.general_access)) throw new Error(`Unknown general access value: ${row.general_access}`)
  return {
    id: row.id,
    name: row.name,
    ownerId: row.owner_id,
    ownerName: shownName(row.owner_name, row.owner_email),
    generalAccess: row.general_access,
    updatedAt: row.updated_at,
    trashedAt: row.trashed_at ?? null,
  }
}

function roleOf(value: string): ProjectRole {
  if (!isProjectRole(value)) throw new Error(`Unknown role: ${value}`)
  return value
}

function grantableOf(value: string): GrantableRole {
  if (!isGrantableRole(value)) throw new Error(`Unknown invitation role: ${value}`)
  return value
}

export class D1SharingStore implements SharingStore {
  private readonly access: D1ProjectStore

  constructor(private readonly db: D1Database) {
    this.access = new D1ProjectStore(db)
  }

  accessFor(projectId: string, userId: string): Promise<ProjectAccessRow | null> {
    return this.access.accessFor(projectId, userId)
  }

  async projectsFor(userId: string): Promise<ProjectListing[]> {
    const rows = await this.db.prepare(PROJECTS_SQL.projectsFor).bind(userId).all<ListingRow>()
    return rows.results.map(rowToListing)
  }

  async project(projectId: string): Promise<ProjectSummary | null> {
    const row = await this.db.prepare(PROJECTS_SQL.projectById).bind(projectId).first<SummaryRow>()
    return row ? rowToSummary(row) : null
  }

  async people(projectId: string): Promise<ProjectPersonRow[]> {
    const rows = await this.db.prepare(PROJECTS_SQL.peopleOf).bind(projectId).all<{ user_id: string; name: string; email: string; role: string }>()
    return rows.results.map((row) => ({ userId: row.user_id, name: row.name, email: row.email, role: roleOf(row.role) }))
  }

  async pending(projectId: string): Promise<PendingRow[]> {
    const rows = await this.db.prepare(PROJECTS_SQL.pendingOf).bind(projectId).all<{ id: string; email: string; role: string }>()
    return rows.results.map((row) => ({ id: row.id, email: row.email, role: grantableOf(row.role) }))
  }

  async person(userId: string): Promise<PersonRow | null> {
    return (await this.db.prepare(PROJECTS_SQL.personById).bind(userId).first<PersonRow>()) ?? null
  }

  async userIdByEmail(email: string): Promise<string | null> {
    const row = await this.db.prepare(PROJECTS_SQL.userIdByEmail).bind(email).first<{ id: string }>()
    return row?.id ?? null
  }

  async memberRole(projectId: string, userId: string): Promise<ProjectRole | null> {
    const row = await this.db.prepare(PROJECTS_SQL.memberRole).bind(projectId, userId).first<{ role: string }>()
    return row ? roleOf(row.role) : null
  }

  async addMember(projectId: string, userId: string, role: GrantableRole, at: number): Promise<boolean> {
    const result = await this.db.prepare(PROJECTS_SQL.addMember).bind(projectId, userId, role, at).run()
    return result.meta.changes > 0
  }

  async putPending(invitation: { id: string; projectId: string; email: string; role: GrantableRole; invitedBy: string; at: number }): Promise<void> {
    const updated = await this.db
      .prepare(PROJECTS_SQL.updatePendingByEmail)
      .bind(invitation.role, invitation.invitedBy, invitation.projectId, invitation.email)
      .run()
    if (updated.meta.changes > 0) return
    await this.db
      .prepare(PROJECTS_SQL.insertPending)
      .bind(invitation.id, invitation.projectId, invitation.email, invitation.role, invitation.invitedBy, invitation.id, invitation.at, PENDING_STANDS_UNTIL)
      .run()
  }

  async setMemberRole(projectId: string, userId: string, role: GrantableRole): Promise<boolean> {
    return (await this.db.prepare(PROJECTS_SQL.setMemberRole).bind(role, projectId, userId).run()).meta.changes > 0
  }

  async removeMember(projectId: string, userId: string): Promise<boolean> {
    // One batch: a transfer waiting for the person goes with their membership (S-8).
    const [removed] = await this.db.batch([
      this.db.prepare(PROJECTS_SQL.removeMember).bind(projectId, userId),
      this.db.prepare(PROJECTS_SQL.deleteTransferTo).bind(projectId, userId),
    ])
    return (removed?.meta.changes ?? 0) > 0
  }

  async setPendingRole(projectId: string, invitationId: string, role: GrantableRole): Promise<boolean> {
    return (await this.db.prepare(PROJECTS_SQL.setPendingRole).bind(role, invitationId, projectId).run()).meta.changes > 0
  }

  async removePending(projectId: string, invitationId: string): Promise<boolean> {
    return (await this.db.prepare(PROJECTS_SQL.removePending).bind(invitationId, projectId).run()).meta.changes > 0
  }

  async setGeneralAccess(projectId: string, access: GeneralAccess): Promise<void> {
    await this.db.prepare(PROJECTS_SQL.setGeneralAccess).bind(access, projectId).run()
  }

  async memberRoles(projectId: string): Promise<Record<string, ProjectRole>> {
    const rows = await this.db.prepare(PROJECTS_SQL.memberRoles).bind(projectId).all<{ user_id: string; role: string }>()
    return Object.fromEntries(rows.results.map((row) => [row.user_id, roleOf(row.role)]))
  }

  async requestAccess(projectId: string, userId: string, at: number, note: string): Promise<void> {
    await this.db.prepare(PROJECTS_SQL.requestAccess).bind(projectId, userId, at, note).run()
  }

  async pendingRequests(projectId: string): Promise<WaitingRequest[]> {
    const rows = await this.db
      .prepare(PROJECTS_SQL.pendingRequests)
      .bind(projectId)
      .all<{ user_id: string; name: string; email: string; created_at: number; note: string }>()
    return rows.results.map((row) => ({ userId: row.user_id, name: row.name, email: row.email, createdAt: row.created_at, note: row.note }))
  }

  async resolveRequest(projectId: string, userId: string, state: 'granted' | 'declined'): Promise<boolean> {
    return (await this.db.prepare(PROJECTS_SQL.resolveRequest).bind(state, projectId, userId).run()).meta.changes > 0
  }

  async touch(projectId: string, at: number): Promise<void> {
    await this.db.prepare(PROJECTS_SQL.touchProject).bind(at, projectId, at).run()
  }

  async transfer(projectId: string): Promise<TransferRow | null> {
    const row = await this.db
      .prepare(PROJECTS_SQL.transferOf)
      .bind(projectId)
      .first<{ from_user_id: string; to_user_id: string; created_at: number }>()
    return row ? { fromUserId: row.from_user_id, toUserId: row.to_user_id, createdAt: row.created_at } : null
  }

  async putTransfer(projectId: string, transfer: TransferRow): Promise<void> {
    await this.db.prepare(PROJECTS_SQL.putTransfer).bind(projectId, transfer.fromUserId, transfer.toUserId, transfer.createdAt).run()
  }

  async cancelTransfer(projectId: string): Promise<boolean> {
    return (await this.db.prepare(PROJECTS_SQL.deleteTransfer).bind(projectId).run()).meta.changes > 0
  }

  async declineTransfer(projectId: string, toUserId: string): Promise<boolean> {
    return (await this.db.prepare(PROJECTS_SQL.deleteTransferTo).bind(projectId, toUserId).run()).meta.changes > 0
  }

  async acceptTransfer(projectId: string, toUserId: string): Promise<boolean> {
    // D1 runs a batch as one transaction; each statement lands only while the one before it did.
    const results = await this.db.batch([
      this.db.prepare(PROJECTS_SQL.acceptOldOwner).bind(projectId, projectId, toUserId),
      this.db.prepare(PROJECTS_SQL.acceptNewOwner).bind(projectId, toUserId, projectId, toUserId, projectId),
      this.db.prepare(PROJECTS_SQL.acceptProjectOwner).bind(toUserId, projectId, projectId, toUserId),
      this.db.prepare(PROJECTS_SQL.deleteTransferTo).bind(projectId, toUserId),
    ])
    return (results[2]?.meta.changes ?? 0) > 0
  }

  async endSharing(projectId: string): Promise<void> {
    await this.db.batch([
      this.db.prepare(PROJECTS_SQL.removeAllButOwner).bind(projectId),
      this.db.prepare(PROJECTS_SQL.deleteInvitations).bind(projectId),
      this.db.prepare(PROJECTS_SQL.deleteRequests).bind(projectId),
      this.db.prepare(PROJECTS_SQL.deleteTransfer).bind(projectId),
      this.db.prepare(PROJECTS_SQL.setGeneralAccess).bind('off', projectId),
    ])
  }

  async trashProject(projectId: string, at: number): Promise<boolean> {
    return (await this.db.prepare(PROJECTS_SQL.trashProject).bind(at, projectId).run()).meta.changes > 0
  }

  async restoreProject(projectId: string): Promise<boolean> {
    return (await this.db.prepare(PROJECTS_SQL.restoreProject).bind(projectId).run()).meta.changes > 0
  }

  async deleteProject(projectId: string): Promise<void> {
    await this.db.prepare(PROJECTS_SQL.deleteProject).bind(projectId).run()
  }

  async trashedBefore(at: number): Promise<string[]> {
    const rows = await this.db.prepare(PROJECTS_SQL.trashedBefore).bind(at, at).all<{ id: string }>()
    return rows.results.map((row) => row.id)
  }

  /** S-12: the project's name in every person's list, from its own record (`projectRoom.ts`). */
  async rename(projectId: string, name: string): Promise<void> {
    await this.db.prepare(PROJECTS_SQL.renameProject).bind(name, projectId).run()
  }

  // ---- G-2: limits on use ----

  async sentSince(userId: string, afterHour: number): Promise<number> {
    const row = await this.db.prepare(PROJECTS_SQL.sentSince).bind(userId, afterHour).first<{ n: number }>()
    return Number(row?.n ?? 0)
  }

  async addSent(userId: string, hour: number, count: number): Promise<void> {
    if (count <= 0) return
    await this.db.prepare(PROJECTS_SQL.addSent).bind(userId, hour, count).run()
  }

  async sharedInHour(userId: string, hour: number): Promise<number> {
    const row = await this.db.prepare(PROJECTS_SQL.sharedInHour).bind(userId, hour).first<{ n: number }>()
    return Number(row?.n ?? 0)
  }

  async markFirstShared(projectId: string, userId: string, at: number, hour: number): Promise<boolean> {
    const marked = (await this.db.prepare(PROJECTS_SQL.markFirstShared).bind(at, projectId).run()).meta.changes > 0
    if (marked) await this.db.prepare(PROJECTS_SQL.addShared).bind(userId, hour).run()
    return marked
  }

  async projectCounts(projectId: string): Promise<ProjectCounts | null> {
    const row = await this.db
      .prepare(PROJECTS_SQL.projectCounts)
      .bind(projectId)
      .first<{ first_shared_at: number | null; members: number; waiting: number }>()
    return row ? { members: Number(row.members), waiting: Number(row.waiting), firstSharedAt: row.first_shared_at ?? null } : null
  }

  async requestWaiting(projectId: string, userId: string): Promise<boolean> {
    return (await this.db.prepare(PROJECTS_SQL.requestWaiting).bind(projectId, userId).first<{ waiting: number }>()) !== null
  }

  /** What the projects of this project's owner hold, this one among them (the object's check
   *  before a new document, `projectRoom.ts`). */
  async bytesOwnedBy(userId: string): Promise<number> {
    const row = await this.db.prepare(PROJECTS_SQL.bytesOwnedBy).bind(userId).first<{ n: number }>()
    return Number(row?.n ?? 0)
  }

  async bytesOfOwnerOf(projectId: string): Promise<number> {
    const row = await this.db.prepare(PROJECTS_SQL.bytesOfOwnerOf).bind(projectId).first<{ n: number }>()
    return Number(row?.n ?? 0)
  }

  /** What the project holds on the server, as its object measured it at its last history write. */
  async setBytes(projectId: string, bytes: number): Promise<void> {
    await this.db.prepare(PROJECTS_SQL.setBytes).bind(Math.max(0, Math.round(bytes)), projectId).run()
  }

  /** The daily purge: the hourly counts older than `hour`. */
  async trimCountsBefore(hour: number): Promise<void> {
    await this.db.batch([this.db.prepare(PROJECTS_SQL.trimSentBefore).bind(hour), this.db.prepare(PROJECTS_SQL.trimSharedBefore).bind(hour)])
  }
}

// ---------------------------------------------------------------------------
// Comment emails (S-9)
// ---------------------------------------------------------------------------

/** The Notifications window's own read and write (`GET|PUT /api/account/notifications`). */
export interface NoticeChoiceStore {
  /** The person's choice, or the default ("Replies and mentions", in English) when they made none. */
  noticeSetting(userId: string): Promise<NoticeSetting>
  setNoticeSetting(userId: string, setting: NoticeSetting, at: number): Promise<void>
}

/**
 * Everything comment emails read from D1 (`commentNotices.ts`): the project and its people, from
 * the sharing store's own queries, and each person's choice.
 */
export class D1NoticeStore implements NoticeDirectory, NoticeChoiceStore, CatchUpStore {
  private readonly sharing: D1SharingStore

  constructor(private readonly db: D1Database) {
    this.sharing = new D1SharingStore(db)
  }

  project(projectId: string): Promise<ProjectSummary | null> {
    return this.sharing.project(projectId)
  }

  people(projectId: string): Promise<ProjectPersonRow[]> {
    return this.sharing.people(projectId)
  }

  person(userId: string): Promise<PersonRow | null> {
    return this.sharing.person(userId)
  }

  async noticeSetting(userId: string): Promise<NoticeSetting> {
    const row = await this.db.prepare(PROJECTS_SQL.noticeChoiceOf).bind(userId).first<{ comments: string; lang: string }>()
    if (!row || !isNoticeChoice(row.comments)) return DEFAULT_NOTICE_SETTING
    return { choice: row.comments, lang: parseEmailLang(row.lang) }
  }

  async openedBy(projectId: string, userId: string): Promise<Record<string, number>> {
    const rows = await this.db.prepare(PROJECTS_SQL.openedBy).bind(projectId, userId).all<{ page_id: string; at: number }>()
    return Object.fromEntries(rows.results.map(({ page_id, at }) => [page_id, at]))
  }

  async markOpened(projectId: string, userId: string, pages: readonly string[], at: number): Promise<void> {
    await this.db.batch(pages.map((page) => this.db.prepare(PROJECTS_SQL.markOpened).bind(page, at, projectId, userId, PAGES_REMEMBERED)))
  }

  async setNoticeSetting(userId: string, setting: NoticeSetting, at: number): Promise<void> {
    await this.db.prepare(PROJECTS_SQL.putNoticeChoice).bind(userId, setting.choice, setting.lang, at).run()
  }
}

/**
 * Run before an account is deleted (S-12, `deleting-an-account-that-owns-shared-items.md`, on
 * Notion's model and Google's: what the person owns goes with the account). The studio's
 * confirmation has named the projects others are in; nothing is refused. Every project the
 * person owns goes, shared or not, for everyone in it, with its data on the server (`purge`,
 * S-8: the project's object and its history), as when an owner deletes a project forever; the
 * person is removed from everyone else's. A project whose data could not be reached stays
 * unreachable, its rows gone.
 */
export async function releaseProjectsBeforeAccountDeletion(
  store: ProjectStore,
  userId: string,
  purge?: (projectId: string) => Promise<boolean>,
): Promise<void> {
  const owned = purge ? await store.projectsOwned(userId) : []
  await store.removePersonFromProjects(userId)
  for (const projectId of owned) await purge!(projectId)
}
