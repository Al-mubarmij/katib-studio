/**
 * Rows for the shared-project tests, written straight into a migrated `node:sqlite`
 * database (`sqliteD1.ts`). S-2 has no route that creates a project, a member, an
 * invitation or a request, so the tests put them in place with plain SQL, against the
 * real tables of `0002_accounts.sql` and `0003_shared_projects.sql`. Not a `.test.ts`
 * file: no assertions live here.
 */

import type { DatabaseSync } from 'node:sqlite'
import type { GeneralAccess, ProjectRole } from '../projectRoles'

const AT = 1_790_000_000_000

export function insertUser(db: DatabaseSync, id: string, email = `${id}@example.com`): void {
  const now = new Date(AT).toISOString()
  db.prepare(`INSERT INTO "user" (id, name, email, emailVerified, image, createdAt, updatedAt) VALUES (?, ?, ?, 1, NULL, ?, ?)`)
    .run(id, id, email, now, now)
}

/** A project and its owner's `owner` row, as S-5 will create them: together. */
export function insertProject(db: DatabaseSync, id: string, ownerId: string, generalAccess: GeneralAccess = 'off'): void {
  db.prepare(`INSERT INTO shared_project (id, name, owner_user_id, general_access, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(id, `Project ${id}`, ownerId, generalAccess, AT, AT)
  insertMember(db, id, ownerId, 'owner')
}

export function insertMember(db: DatabaseSync, projectId: string, userId: string, role: ProjectRole): void {
  db.prepare(`INSERT INTO project_member (project_id, user_id, role, added_at) VALUES (?, ?, ?, ?)`).run(projectId, userId, role, AT)
}

export function insertInvitation(db: DatabaseSync, id: string, projectId: string, invitedBy: string, email = `${id}@example.com`): void {
  db.prepare(`INSERT INTO invitation (id, project_id, email, role, invited_by, token_hash, created_at, expires_at, accepted_at) VALUES (?, ?, ?, 'editor', ?, ?, ?, ?, NULL)`)
    .run(id, projectId, email, invitedBy, `hash-${id}`, AT, AT + 86_400_000)
}

export function insertAccessRequest(db: DatabaseSync, projectId: string, userId: string): void {
  db.prepare(`INSERT INTO access_request (project_id, user_id, created_at, state) VALUES (?, ?, ?, 'pending')`).run(projectId, userId, AT)
}

export function count(db: DatabaseSync, sql: string, ...params: string[]): number {
  return Number((db.prepare(sql).get(...params) as { n: number }).n)
}

/**
 * Project ids by sender and create key, as `keyedProjectId` gives the Worker one, but readable:
 * the first time a person makes a project with a key, `mint` names it (`shared-1`, `shared-2`...),
 * and the same person with the same key is given that id again.
 */
export function idsByCreateKey(mint: () => string): (userId: string, createKey: string) => Promise<string> {
  const ids = new Map<string, string>()
  return (userId, createKey) => {
    const key = `${userId}\n${createKey}`
    let id = ids.get(key)
    if (id === undefined) {
      id = mint()
      ids.set(key, id)
    }
    return Promise.resolve(id)
  }
}

/** A create key, as a studio mints one for each project it makes on the account. */
export function newCreateKey(): string {
  return crypto.randomUUID()
}

/** A request's body as the studio sends it: a project made on the account carries its create
 *  key (`sharingClient.ts`'s `createSharedProject`), unless the test gave one or means none. */
export function withCreateKey(method: string, path: string, body: unknown): unknown {
  if (method !== 'POST' || path !== '/api/projects' || typeof body !== 'object' || body === null || Array.isArray(body) || 'createKey' in body) return body
  return { ...body, createKey: newCreateKey() }
}
